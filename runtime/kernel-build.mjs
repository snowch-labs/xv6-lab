// SPDX-License-Identifier: MIT
// Builds the xv6 kernel in the page from the learner's kernel/ files.
//   const kernel = await buildKernel({compiler, files, original, prebuilt, objects})
// - compiler: tcc.wasm, as a WebAssembly.Module or bytes;
// - files: path -> text of every file of kernel/ as the learner has it (.c, .S, .h, Makefile not needed);
// - original: the same files as the course ships them;
// - prebuilt: object name -> bytes, the kernel objects of the course's own build (GCC);
// - objects: the object names in the order of the Makefile's OBJS, entry.o first.
// A file is compiled again, with TinyCC, when it or a header it includes differs from the
// original; the other objects are the prebuilt ones. Returns {image, compiled, messages}, or
// throws an Error whose `messages` are the compiler's lines.
import {linkKernel} from './kernel-link.mjs';
import {linesOf} from './kernel-lines.mjs';

// What TinyCC needs besides the kernel's own files: its stdarg.h (printf.c includes it), and
// GCC's __sync built-ins, which xv6 uses and TinyCC does not have.
export const EXTRA = {
  'stdarg.h': '#ifndef _STDARG_H\n#define _STDARG_H\ntypedef __builtin_va_list va_list;\n#define va_start __builtin_va_start\n#define va_arg __builtin_va_arg\n#define va_copy __builtin_va_copy\n#define va_end __builtin_va_end\n#endif\n',
  'tccsync.S': `/* GCC's __sync built-ins that xv6 uses, for files that TinyCC builds. */
.text
.globl __sync_synchronize
__sync_synchronize:
	fence rw, rw
	ret
.globl __sync_lock_test_and_set
__sync_lock_test_and_set:   /* int (int *p, int v): swap, acquire */
	amoswap.w.aq a0, a1, (a0)
	ret
.globl __sync_lock_release
__sync_lock_release:        /* void (int *p): store 0, release */
	fence rw, w
	sw zero, 0(a0)
	ret
`,
};

const includes = text => [...text.matchAll(/^\s*#\s*include\s*["<]([^">]+)[">]/gm)].map(m => m[1]);
const keyOf = (name, files) => name in files ? name : `kernel/${name}`;

// The file with its headers put in place, each once, with #line so that messages name the
// right file and line.
export function prepare(path, files) {
  const seen = new Set();
  const expand = (text, at) => text.split('\n').map((line, i) => {
    const m = line.match(/^\s*#\s*include\s*["<]([^">]+)[">]/);
    if (!m) return line;
    const key = keyOf(m[1], files);
    if (!(key in files)) throw Object.assign(new Error(`${at}:${i + 1}: there is no header ${m[1]}`), {messages: [`${at}:${i + 1}: there is no header ${m[1]}`]});
    if (seen.has(key)) return '';
    seen.add(key);
    return `#line 1 "${key}"\n${expand(files[key], key)}\n#line ${i + 2} "${at}"`;
  }).join('\n');
  // The __sync built-ins come from tccsync.S: declared, so that TinyCC does not warn about code
  // that the learner did not write.
  const sync = path.endsWith('.c') ? 'void __sync_synchronize(void); int __sync_lock_test_and_set(volatile void *, int); void __sync_lock_release(volatile void *);\n' : '';
  return `${sync}#line 1 "${path}"\n${expand(files[path], path)}`;
}

// Every header a file reads, through the headers it includes.
function reads(path, files, seen = new Set()) {
  for (const h of includes(files[path] ?? '')) { const k = keyOf(h, files); if (!seen.has(k)) { seen.add(k); reads(k, files, seen); } }
  return seen;
}

// TinyCC names a file of a #line from the folder of the file it compiles: kernel/kernel/x.c.
const tidy = line => line.replace(/^(?:kernel\/)+(?=kernel\/)/, '');

// Compiles one file with a new instance of tcc.wasm. Resolves to {bytes, messages}.
// `debug` adds DWARF line tables (-gdwarf), which leave the code as it is.
export async function compile(module, path, text, debug = false) {
  let instance, line = '';
  const messages = [], decoder = new TextDecoder();
  const imports = {env: {
    jsConsoleLogWrite: (p, n) => { line += decoder.decode(new Uint8Array(instance.exports.memory.buffer, p, n)); },
    jsConsoleLogFlush: () => { messages.push(tidy(line)); line = ''; },
  }};
  instance = await WebAssembly.instantiate(module, imports);
  const put = s => { const b = new TextEncoder().encode(s + '\0'), p = instance.exports.allocUint8(b.length); new Uint8Array(instance.exports.memory.buffer, p, b.length).set(b); return p; };
  try {
    const p = instance.exports.compile_program(put(JSON.stringify(['-c', '-nostdinc', '-fno-common', ...(debug ? ['-gdwarf'] : []), path])), put(text));
    const n = new DataView(instance.exports.memory.buffer).getUint32(p, true);
    if (line) messages.push(tidy(line));
    if (!n) throw new Error('no object');
    return {bytes: new Uint8Array(instance.exports.memory.buffer, p + 4, n).slice(), messages};
  } catch (error) {
    if (line) messages.push(tidy(line));
    const said = messages.filter(m => /:\d+: (error|warning)/.test(m));
    throw Object.assign(new Error(said.at(-1) ?? `${path}: the compiler stopped (${error.message})`), {messages});
  }
}

export async function buildKernel({compiler, files, original, prebuilt, objects}) {
  const module = compiler instanceof WebAssembly.Module ? compiler : await WebAssembly.compile(compiler);
  const all = {...EXTRA, ...files};
  const was = path => original[path] ?? EXTRA[path];
  const changed = path => all[path] !== was(path) || [...reads(path, all)].some(h => all[h] !== was(h));
  const compiled = [], messages = [], list = [];
  for (const name of objects) {
    const base = `kernel/${name.replace(/\.o$/, '')}`, path = `${base}.c` in all ? `${base}.c` : `${base}.S`;
    if (!(path in all)) throw new Error(`${name}: there is no ${base}.c or ${base}.S`);
    if (!changed(path) && prebuilt[name]) { list.push({name, bytes: prebuilt[name]}); continue; }
    const out = await compile(module, path, prepare(path, all), true);
    compiled.push(path); messages.push(...out.messages.filter(Boolean));
    list.push({name, bytes: out.bytes});
  }
  if (compiled.length) list.push({name: 'tccsync.o', bytes: (await compile(module, 'tccsync.S', EXTRA['tccsync.S'])).bytes});
  // The source lines of what was compiled here, for a panic: [{address, file, line}].
  const placed = {}, image = linkKernel(list, placed), lines = [];
  for (const o of list) if (o.name !== 'tccsync.o' && !Object.is(o.bytes, prebuilt[o.name])) lines.push(...linesOf(o.bytes, i => placed[o.name][i]));
  lines.sort((a, b) => a.address - b.address);
  return {image, compiled, messages, lines};
}
