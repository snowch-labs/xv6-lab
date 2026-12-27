// SPDX-License-Identifier: MIT
// Checks runtime/kernel-link.mjs on the path that TinyCC's objects take: the GOT. It compiles
// every kernel file with tcc.wasm, as the page does, and links the objects twice: with the page's
// linker, and with GNU ld (kernel.ld plus "/DISCARD/ : { *(.eh_frame) }"). The two put the GOT's
// cells in another order, so where .text differs, each difference must be an auipc and ld pair
// that loads from the GOT, and the cell it loads must hold the same address in both images.
// .rodata and the .data before the GOT must be the same. tools/runtime-assets.sh runs it.
//   node tests/kernel-got.mjs XV6_DIR TCC_WASM NOEH_LD
import {readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {linkKernel} from '../runtime/kernel-link.mjs';
import {compile, prepare, EXTRA} from '../runtime/kernel-build.mjs';

const [dir, wasm, script] = process.argv.slice(2);
const files = {...EXTRA};
for (const f of readdirSync(`${dir}/kernel`)) if (/\.(c|S|h)$/.test(f)) files[`kernel/${f}`] = readFileSync(`${dir}/kernel/${f}`, 'utf8');
const names = readFileSync(`${dir}/Makefile`, 'utf8').match(/^OBJS = \\\n([^]*?)\n\n/m)[1].match(/\$K\/(\w+)\.o/g).map(s => s.slice(3));
const module = await WebAssembly.compile(readFileSync(wasm));
const objects = [];
for (const name of names) {
  const base = `kernel/${name.replace(/\.o$/, '')}`, path = `${base}.c` in files ? `${base}.c` : `${base}.S`;
  objects.push({name, bytes: (await compile(module, path, prepare(path, files))).bytes});
}
objects.push({name: 'tccsync.o', bytes: (await compile(module, 'tccsync.S', EXTRA['tccsync.S'])).bytes});
const ours = linkKernel(objects);
const tmp = mkdtempSync(join(tmpdir(), 'kernel-got-'));
for (const o of objects) writeFileSync(join(tmp, o.name), o.bytes);
execFileSync('riscv64-linux-gnu-ld', ['-z', 'max-page-size=4096', '-T', script, '-o', join(tmp, 'gnu'), ...objects.map(o => join(tmp, o.name))], {stdio: ['ignore', 'ignore', 'ignore']});
const gnu = new Uint8Array(readFileSync(join(tmp, 'gnu')));
rmSync(tmp, {recursive: true});

// Loaded sections by name: {address, bytes}; and a reader of 8 bytes at an address.
function image(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), u64 = o => Number(v.getBigUint64(o, true));
  const at = u64(40), size = v.getUint16(58, true), names = at + v.getUint16(62, true) * size, found = {};
  for (let i = 0; i < v.getUint16(60, true); i++) {
    const o = at + i * size; let s = u64(names + 24) + v.getUint32(o, true), e = s; while (bytes[e]) e++;
    if (v.getUint32(o + 4, true) === 1 && u64(o + 8) & 2) found[new TextDecoder().decode(bytes.subarray(s, e))] = {address: u64(o + 16), offset: u64(o + 24), bytes: bytes.subarray(u64(o + 24), u64(o + 24) + u64(o + 32))};
  }
  const cell = a => { for (const s of Object.values(found)) if (a >= s.address && a + 8 <= s.address + s.bytes.length) return v.getBigUint64(s.offset + a - s.address, true); return null; };
  return {found, cell};
}
const A = image(gnu), B = image(ours);
let bad = 0;
const fail = text => { if (bad++ < 10) console.log(text); };
for (const s of ['.text', '.rodata']) if (!A.found[s] || A.found[s].address !== B.found[s].address || A.found[s].bytes.length !== B.found[s].bytes.length) fail(`${s}: not at the same place, or not of the same size`);
const x = A.found['.text'].bytes, y = B.found['.text'].bytes, base = A.found['.text'].address;
const word = (b, i) => b[i] | b[i + 1] << 8 | b[i + 2] << 16 | b[i + 3] << 24;
// The address that an auipc at i and the ld after it load from, or null.
const target = (b, i) => {
  const u = word(b, i), l = word(b, i + 4);
  if ((u & 0x7f) !== 0x17 || (l & 0x707f) !== 0x3003 || ((l >> 15) & 31) !== ((u >> 7) & 31)) return null;
  return base + i + (u & 0xfffff000) + (l >> 20);
};
let pairs = 0;
for (let i = 0; i < x.length; i += 4) if (word(x, i) !== word(y, i)) {
  const p = word(x, i) !== word(y, i) && (target(x, i) !== null ? i : i - 4);
  const ta = target(x, p), tb = target(y, p);
  if (ta === null || tb === null) { fail(`.text 0x${(base + i).toString(16)}: differs, and is not a GOT load`); continue; }
  const va = A.cell(ta), vb = B.cell(tb);
  if (va === null || va !== vb) fail(`.text 0x${(base + p).toString(16)}: the GOT cells hold ${va?.toString(16)} and ${vb?.toString(16)}`);
  else pairs++;
  if (p === i) i += 4;
}
// Every GOT load, also where both linkers chose the same offset, must load the same address.
for (let i = 0; i + 8 <= x.length; i += 2) {
  const ta = target(x, i); if (ta === null) continue;
  const tb = target(y, i), va = A.cell(ta), vb = tb === null ? null : B.cell(tb);
  if (va !== null && va !== vb) fail(`.text 0x${(base + i).toString(16)}: a GOT load gives ${va.toString(16)} and ${vb?.toString(16)}`);
}
if (!A.found['.rodata'].bytes.every((c, i) => c === B.found['.rodata'].bytes[i])) fail('.rodata: differs');
const da = A.found['.data'].bytes, db = B.found['.data'].bytes;
if (A.found['.data'].address !== B.found['.data'].address || !da.every((c, i) => c === db[i])) fail('.data: differs before the GOT');
console.log(bad ? `${bad} differences` : `the same as GNU ld, but for the GOT: ${pairs} GOT loads agree`);
process.exit(bad ? 1 : 0);
