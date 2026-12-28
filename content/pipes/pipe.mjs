// SPDX-License-Identifier: MIT
import {PIPE} from '../pictures.mjs';

// Every program of this chapter starts with these lines, and ends with exit(0) and a brace.
const c = body => `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
${body}  exit(0);
}
`;

export default {
  id: 'pipe',
  title: 'A pipe has two ends',
  objective: 'Say which end of a pipe gives back the bytes written into it.',
  intro: [
    '`pipe(fds)` asks the kernel for a pipe: a place in the kernel that holds bytes. It has two ends, and each end is a descriptor. Bytes go in at the write end, `fds[1]`, and come out at the read end, `fds[0]`. Here one process writes into the pipe and then reads from it.',
    {strong: 'The C here:', text: '`int fds[2];` is room for two `int`s, `fds[0]` and `fds[1]`. `pipe(fds)` puts a descriptor into each. `n` holds what `read` gave back, and `write(1, buf, n)` writes that many bytes of `buf` to Output.'},
    PIPE,
  ],
  focus: [11],
  program: c(`  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "hi", 2);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  write(1, "\\n", 1);
`),
  output: true,
  question: {
    line: 11,
    text: 'What does the `read` on line 11 get? What will Output show?',
    choices: [
      {value: 'A', label: 'An empty line: the `read` gets nothing',
        mistake: 'A pipe joins two processes, so a process cannot read back what it wrote',
        head: 'You chose A, but Output shows `hi`.',
        text: 'The `read` got the 2 bytes that line 10 wrote into the pipe. Any process with the read end can read them, also the one that wrote them.'},
      {value: 'B', output: 'hi', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Line 10 wrote 2 bytes in at the write end, and line 11 took them out at the read end.'},
      {value: 'C', label: 'Nothing: the program waits at line 11 for ever',
        mistake: 'A read from a pipe waits until another process writes',
        head: 'You chose C, but Output shows `hi`.',
        text: 'The pipe already held the 2 bytes of line 10, so the `read` took them at once.'},
    ],
    none: {head: 'Output shows `hi`.',
      text: 'Line 10 wrote 2 bytes in at the write end, and line 11 took them out at the read end.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 9 made a pipe, and put its two descriptors into `fds`: `fds[0]` is 3, the read end, and `fds[1]` is 4, the write end. Descriptors 0, 1 and 2 were already open.',
    'Line 10 wrote `hi` into the pipe. The kernel kept the 2 bytes in the pipe. Line 11 read them out at the other end, and `read` gave back 2. So line 12 wrote `hi` to Output.',
    'Each end does one job. A `write` to `fds[0]`, or a `read` from `fds[1]`, gives back -1.',
    'One process can use a pipe, as here. A pipe is made to join two processes, and the next lessons show how.',
  ],
  tries: ['Change `fds[0]` on line 11 to `fds[1]`. Guess what Output shows now, and then run the program.'],
  takeaway: 'A pipe has two ends. Bytes written into the write end, `fds[1]`, come out of the read end, `fds[0]`, in the order that they went in.',
  fix: {
    lang: 'c',
    focus: [10, 11],
    goal: ['Output should show this line:', {code: 'ok'},
      'The program should send `ok` through the pipe and show what comes out. Output is empty. Look at which end each call uses.'],
    program: c(`  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[0], "ok\\n", 3);
  int n = read(fds[1], buf, 10);
  write(1, buf, n);
`),
    expect: {out: 'ok'},
    // Other words go through the pipe: the program must show what came out of it, not a typed text.
    also: [{change: ['"ok\\n", 3', '"yes\\n", 4'], expect: {out: 'yes'},
      general: 'Output is right here, but with `"yes\\n", 4` in the `write` the program should show `yes`, and it does not. Show what the `read` got from the pipe.'}],
    without: [
      {source: String.raw`^(?<![^])(?![^]*"ok\\n", 3)`, text: 'Keep `"ok\\n", 3` in the `write` into the pipe: the check also runs your program with other words there.'},
      {source: String.raw`\bwrite\s*\(\s*1\s*,\s*"(?!\\n")|\bprintf\s*\(\s*"[^"]*ok`, text: 'Let the words come out of the pipe: write `buf`, what the `read` got, and not a text that you typed.'},
    ],
    hints: [
      {phase: 'endless', source: String.raw`^(?<![^])(?=(?:(?!\bpipe\s*\(\s*fds\s*\))[^])*\b(?:write|read)\s*\(\s*fds)`, text: 'The program did not end. It uses `fds` before `pipe(fds)` has put the two ends there, and a call on `fds` before `pipe(fds)` goes to another descriptor, not to the pipe. So the bytes that the `read` waits for never come. Call `pipe(fds);` before the program uses `fds`.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?=[^]*\bwrite\s*\(\s*fds\s*\[\s*0\s*\])(?=[^]*\bread\s*\(\s*fds\s*\[\s*0\s*\])`, text: 'The program did not end. The `read` from `fds[0]` waits, because the pipe is empty: the `write` into `fds[0]`, the read end, put nothing in, and gave back -1. Which end takes bytes in?',
        more: 'Write into `fds[1]`, and read from `fds[0]`.'},
      {phase: 'endless', text: 'The program did not end. Is a `read` from the pipe waiting for bytes that no `write` put in? Write `ok` into `fds[1]`, the write end, before you read from `fds[0]`.'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*\bwrite\s*\(\s*1\s*,\s*buf`, text: 'The `write` of `buf` to Output stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.'},
      {phase: 'output', out: '^$', source: String.raw`^(?<![^])(?![^]*\bwrite\s*\(\s*1\s*,\s*buf)`, text: 'Output is empty: no line writes `buf` to Output any more. Keep `write(1, buf, n);` after the `read`.'},
      {phase: 'output', out: '^$', source: String.raw`\bread\s*\(\s*fds\s*\[\s*1\s*\]`, text: 'Output is empty: the `read` got no bytes. It reads from `fds[1]`, the write end, and a `read` from that end gives back -1. Which end gives bytes out?',
        more: 'Write into `fds[1]`, and read from `fds[0]`.'},
      {phase: 'output', out: '^$', text: 'Output is empty: the `read` got no bytes. Does the `write` put `ok` into `fds[1]`, and does the `read` take it from `fds[0]`?'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['write(fds[0], "ok\\n", 3)', 'write(fds[1], "ok\\n", 3)'], ['read(fds[1], buf, 10)', 'read(fds[0], buf, 10)']],
      why: 'Bytes go in at the write end, `fds[1]`, and come out at the read end, `fds[0]`.'},
    pass: 'The bytes went in at the write end and came out at the read end.',
  },
};
