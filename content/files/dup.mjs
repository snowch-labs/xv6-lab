// SPDX-License-Identifier: MIT

// Every program of this chapter starts with these lines, and ends with exit(0) and a brace.
const c = body => `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
${body}  exit(0);
}
`;

// The program to fix also opens a file to write it, so it needs the names of kernel/fcntl.h.
const cw = body => `#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
${body}  exit(0);
}
`;

export default {
  id: 'dup',
  title: 'Two descriptors for one open file',
  objective: 'Say where a read through a descriptor from `dup` starts.',
  intro: [
    '`dup(a)` gives back a second descriptor for the open file that `a` stands for. Here the program reads 4 bytes through `a`, and then 4 through `b`. README starts with the words `xv6 is a re-implementation`.',
  ],
  focus: [9],
  program: c(`  char buf[4];
  int a = open("README", 0);
  int b = dup(a);
  read(a, buf, 4);
  write(1, buf, 4);
  read(b, buf, 4);
  write(1, buf, 4);
  write(1, "\\n", 1);
`),
  output: true,
  question: {
    line: 12,
    text: 'Which bytes does the `read` through `b` get? What will Output show?',
    choices: [
      {value: 'A', output: 'xv6 xv6',
        mistake: 'dup opens the file again, with a position of its own',
        head: 'You chose A, but Output shows `xv6 is a`.',
        text: '`b` has no position of its own. The `read` through `b` went on where the `read` through `a` stopped.'},
      {value: 'B', output: 'xv6 is a', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`a` and `b` share one position, so the `read` through `b` went on where the `read` through `a` stopped.'},
      {value: 'C', output: 'xv6',
        mistake: 'Only the descriptor that open gave back can read the file',
        head: 'You chose C, but Output shows `xv6 is a`.',
        text: '`b` stands for the same open file as `a`, and it can read it as `a` can.'},
    ],
    none: {head: 'Output shows `xv6 is a`.',
      text: '`a` and `b` share one position, so the `read` through `b` went on where the `read` through `a` stopped.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    '`dup` did not open the file again. `a` and `b`, 3 and 4 here, are two descriptors for one open file, and that open file has one position.',
    'Line 10 read `xv6 ` through `a`, and moved the position to 4. So line 12, through `b`, read on from there: `is a`.',
    'Each `open` makes an open file of its own. A second `open("README", 0)` would start at byte 0 again.',
  ],
  tries: ['Change `dup(a)` on line 9 to `open("README", 0)`. Guess what Output shows now, and then run the program.'],
  takeaway: '`dup` gives a second descriptor for the same open file, and the two share its position. Each `open` makes an open file with a position of its own.',
  fix: {
    lang: 'c',
    focus: [10],
    goal: ['Output should show these lines:', {code: 'one\ntwo'},
      'The program writes two lines into a new file, `log`: `one` through `a`, and `two` through `b`. Then it reads the file and shows it. But only `two` is in the file. Change the program so that `two` goes after `one`, and keep both `write`s.',
      {strong: 'The C here:', text: '`kernel/fcntl.h` gives names to the ways to open a file. `O_CREATE | O_WRONLY` asks `open` to make the file if there is none, and to open it for writing. `write(1, buf, n)` writes the `n` bytes that `read` gave back.'}],
    program: cw(`  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = open("log", how);
  write(a, "one\\n", 4);
  write(b, "two\\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
`),
    expect: {out: 'one\ntwo'},
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bwrite\s*\(\s*a\s*,\s*"one\\n"\s*,\s*4\s*\))`, text: 'Keep `write(a, "one\\n", 4);`: the program should write `one` through `a`.'},
      {source: String.raw`^(?<![^])(?![^]*\bwrite\s*\(\s*b\s*,\s*"two\\n"\s*,\s*4\s*\))`, text: 'Keep `write(b, "two\\n", 4);`: the program should write `two` through `b`.'},
      {source: String.raw`\bb\s*=\s*a\s*;`, text: 'That gives `b` the number of a descriptor that the program has already, the one of `a`, so the program writes through one descriptor only. Let `b` be a second descriptor for the open file of `a`.'},
      {source: String.raw`\bb\s*=\s*\d+\s*;`, text: 'That gives `b` a number that you typed. A program does not guess descriptor numbers: let `b` be a second descriptor for the open file of `a`, the one that `dup(a)` gives back.'},
      {source: String.raw`\bwrite\s*\(\s*1\s*,\s*"|\bprintf\s*\(|^(?<![^])(?![^]*\bwrite\s*\(\s*1\s*,\s*buf\b)`, text: 'Keep `write(1, buf, n);`: the program should show what it read from the file.'},
      {source: String.raw`^(?<![^])(?![^]*\bread\s*\(\s*r\s*,)`, text: 'Keep `read(r, buf, 20)`: the program should show what is in the file.'},
    ],
    hints: [
      {phase: 'build', message: 'unsupported header', text: 'This page has only the headers of xv6. Use the three `#include` lines of the program as it was.'},
      {phase: 'build', message: String.raw`'O_(?:CREATE|WRONLY)' undeclared`, text: '`O_CREATE` and `O_WRONLY` are named in `kernel/fcntl.h`. Keep `#include "kernel/fcntl.h"` above `#include "user/user.h"`.'},
      {phase: 'output', out: '^two$', source: String.raw`\bb\s*=\s*open\s*\(`, text: 'Only `two` is in the file. `a` and `b` come from two `open`s, so each has a position of its own, and both start at byte 0: `two` was written at byte 0, over `one`. Which call gives a second descriptor for the same open file?',
        more: 'Change line 10 to `int b = dup(a);`.'},
      {phase: 'output', out: '^two$', text: 'Only `two` is in the file: it was written at byte 0, over `one`. `b` should share the position of `a`: make it with `dup(a)`.'},
      {phase: 'output', out: '^two\\none$', text: '`two` came first. Keep `write(a, "one\\n", 4);` above `write(b, "two\\n", 4);`.'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*\bwrite\s*\(\s*1\b`, text: '`write(1, buf, n);` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. Do both `write`s stand above the `open` of `r`, and does `write(1, buf, n);` come after the `read`?'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  int b = open("log", how);\n', '  int b = dup(a);\n']],
      why: '`dup(a)` gives a second descriptor for the open file of `a`, so the two share one position, and `two` goes where `one` ended.'},
    pass: '`a` and `b` share one position, so the second `write` went on where the first one stopped.',
  },
};
