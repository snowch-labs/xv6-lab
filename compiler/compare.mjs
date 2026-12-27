// SPDX-License-Identifier: MIT
// Compiles the same programs with two builds of tcc.wasm and reports every difference in the
// object or in the message. Both run through the same compiler.js, as the runtime uses them.
//   node compiler/compare.mjs OLD.wasm NEW.wasm WORKBENCH_DIR HEADERS.json [PROGRAMS.json]
// WORKBENCH_DIR holds compiler.js and build.js; HEADERS.json maps "kernel/x.h" to its text.
// PROGRAMS.json, if given, is a list of {name, kind, source, context}; more are added here.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const [oldPath, newPath, workbench, headersPath, programsPath] = process.argv.slice(2);
const {compileObject, prepareSource} = await import(pathToFileURL(resolve(workbench, 'compiler.js')));
const {kernelPrelude} = await import(pathToFileURL(resolve(workbench, 'build.js')));
const files = JSON.parse(readFileSync(headersPath, 'utf8'));
const builds = {old: readFileSync(oldPath), new: readFileSync(newPath)};
const programs = programsPath ? JSON.parse(readFileSync(programsPath, 'utf8')) : [];

const user = body => `#include "kernel/types.h"\n#include "user/user.h"\n\nint\nmain(void)\n{\n${body}\n  exit(0);\n}\n`;
const extra = {
  'float and long double constants': user('  double d = 1.5; long double l = 2.25L; float f = 0.1f;\n  printf("%d\\n", (int)(d + l + f));'),
  'hex, octal, char and string escapes': user('  int a = 0x1f, b = 017; char c = \'\\n\';\n  printf("%d %d %d \\t\\"q\\"\\n", a, b, c);'),
  'static and global data': '#include "kernel/types.h"\n#include "user/user.h"\nstatic int counter = 3;\nint table[4] = {1, 2, 3, 4};\nchar *names[] = {"a", "bb"};\nint\nmain(void)\n{\n  static int calls;\n  calls++;\n  printf("%d %d %s\\n", counter, table[2], names[1]);\n  exit(0);\n}\n',
  'struct, switch, loops, goto': user('  struct { int x; char y[3]; } s = {1, "ab"};\n  for (int i = 0; i < 3; i++) switch (i) { case 0: s.x++; break; default: s.x += i; }\n  int n = 0;\nagain:\n  if (++n < 3) goto again;\n  printf("%d %s %d\\n", s.x, s.y, n);'),
  'long long and unsigned arithmetic': user('  long long a = 1LL << 40; unsigned u = 4000000000u;\n  printf("%d %d\\n", (int)(a >> 38), (int)(u / 1000000));'),
  'a warning: implicit declaration': user('  Fork();'),
  'error: undeclared': user('  x = 1;'),
  'error: missing semicolon': user('  printf("a\\n")\n  printf("b\\n");'),
  'error: missing quotation mark': user('  printf("a\\n);'),
  'error: stray backslash': user('  \\ printf("a\\n");'),
  'error: no closing brace': user('  if (1) {').replace(/}\n$/, ''),
  'error: too many arguments': '#include "kernel/types.h"\n#include "user/user.h"\nint f(int a) { return a; }\nint\nmain(void)\n{\n  f(1, 2);\n  exit(0);\n}\n',
  'error: bad type': user('  struct nosuch s;\n  s.x = 1;'),
  'error: #error': '#error stop here\n',
  'error: unknown preprocessor line': '#bogus\n',
  'warning then error': user('  Fork();\n  y = 2;'),
  'a large program': user(Array.from({length: 120}, (_, i) => `  printf("line ${i} %d\\n", ${i});`).join('\n')),
  'empty file': '',
};
for (const [name, source] of Object.entries(extra)) programs.push({name, kind: 'user', source});

async function compile(wasm, {kind, source, context}) {
  const input = kind === 'user' ? prepareSource(source, files, 'user/workbench.c')
    : kernelPrelude(files, context) + `\n#line ${context?.offset || 20} "${context?.file || 'kernel/sysproc.c'}"\n` + source;
  const file = kind === 'user' ? 'user/workbench.c' : context?.file || 'kernel/sysproc.c';
  try { return {object: Buffer.from((await compileObject(wasm, input, file)).bytes).toString('hex')}; }
  catch (error) { return {message: error.message}; }
}

let same = 0;
const differ = [];
for (const program of programs) {
  const a = await compile(builds.old, program), b = await compile(builds.new, program);
  if (a.object === b.object && a.message === b.message) { same++; continue; }
  differ.push({name: program.name, old: a.message ?? `object of ${a.object.length / 2} bytes`, new: b.message ?? `object of ${b.object.length / 2} bytes`});
}
console.log(`${programs.length} programs: ${same} the same, ${differ.length} different`);
for (const d of differ) console.log(`- ${d.name}\n  old: ${d.old}\n  new: ${d.new}`);
process.exitCode = differ.length ? 1 : 0;
