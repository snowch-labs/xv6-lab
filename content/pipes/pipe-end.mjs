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

const CLOSE1 = String.raw`\bclose\s*\(\s*fds\s*\[\s*1\s*\]\s*\)`;
// The child's block, `if (fork() == 0) {` up to its first `}`, holds a close of fds[1].
const IN_CHILD = String.raw`\bfork\s*\(\s*\)\s*==\s*0\s*\)\s*\{[^}]*` + CLOSE1;
// The parent closes fds[1] after the child's block and before its second read.
const IN_TIME = String.raw`\bexit\s*\(\s*0\s*\)\s*;\s*\}(?:(?!\bb\s*=\s*read\b)[^])*` + CLOSE1;

export default {
  id: 'pipe-end',
  title: 'The end of a pipe',
  objective: 'Say when a `read` from a pipe gives back 0.',
  intro: [
    'Here the parent makes a pipe, and then a child with `fork`. The child writes 2 bytes into the pipe and ends. The parent reads from the pipe twice.',
    'At the end of a file, `read` gives back 0. A pipe has an end too.',
  ],
  focus: [16],
  program: c(`  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "hi", 2);
    exit(0);
  }
  int n = read(fds[0], buf, 10);
  printf("read %d\\n", n);
  n = read(fds[0], buf, 10);
  printf("then %d\\n", n);
`),
  output: true,
  question: {
    line: 16,
    until: 'endless',
    text: 'What does the second `read`, on line 16, do?',
    choices: [
      {value: 'A', output: 'read 2\nthen 0',
        mistake: 'read gives back 0 as soon as the writer has ended',
        head: 'You chose A, but the program shows `read 2` and then waits.',
        text: 'The parent\u2019s own write end was still open, so the `read` on line 16 waited for more bytes. The page stopped the program.'},
      {value: 'B', label: 'It shows `read 2`, and then waits for ever', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The parent\u2019s own write end was still open, so the `read` on line 16 waited for more bytes. The page stopped the program.'},
      {value: 'C', output: 'read 2\nthen -1',
        mistake: 'A read from an empty pipe is an error',
        head: 'You chose C, but the program shows `read 2` and then waits.',
        text: 'A `read` from an empty pipe is no error: it waits for bytes. The parent\u2019s own write end was still open, so it waited for ever, and the page stopped the program.'},
    ],
    none: {head: 'The program shows `read 2`, and then waits.',
      text: 'The parent\u2019s own write end was still open, so the `read` on line 16 waited for more bytes. The page stopped the program.'},
  },
  run: 'Choose Run. The page stops a program that has not ended after 60 million steps of the simulated computer, which takes a few seconds. Then read Output.',
  why: [
    'Line 10 made a child. `fork` copied the parent\u2019s descriptors, so the child had both ends of the same pipe too. Line 11 wrote `hi` into the pipe, and line 12 ended the child. When a process ends, the kernel closes its descriptors.',
    'Line 14 got the 2 bytes. At line 16 the pipe was empty. `read` gives back 0, the end of the pipe, only when the pipe is empty and every write end is closed. The parent\u2019s own `fds[1]` was still open, and the parent might still write with it. So the `read` waited for bytes that never came.',
    'A process should close the ends of a pipe that it does not use.',
  ],
  tries: ['Add `close(fds[1]);` in the child, after its `write`. Guess whether the program ends now, and then run it.'],
  takeaway: 'A `read` from an empty pipe gives back 0 only when every write end is closed, in every process that has one. So close the ends of a pipe that a process does not use.',
  fix: {
    lang: 'c',
    focus: [15],
    goal: ['Output should show this line:', {code: '3 then 0'},
      'The child writes 3 bytes and ends. The parent should get them with its first `read`, and then 0, the end of the pipe, with its second. But the program never ends.'],
    program: c(`  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\\n", a, b);
`),
    expect: {out: '3 then 0'},
    // The child writes another number of bytes: the parent must show what its reads gave back.
    also: [{change: ['"abc", 3', '"hello", 5'], expect: {out: '5 then 0'},
      general: 'Output is right here, but with `"hello", 5` in the child\u2019s `write` the parent should show `5 then 0`, and it does not. Show what the two `read`s gave back.'}],
    without: [
      {source: String.raw`^(?<![^])(?![^]*"abc", 3)`, text: 'Keep `"abc", 3` in the child\u2019s `write`: the check also runs your program with other bytes there.'},
      {source: String.raw`^(?<![^])(?![^]*\bint\s+b\s*=\s*read\s*\(\s*fds\s*\[\s*0\s*\]\s*,\s*buf\s*,\s*10\s*\)\s*;)`, text: 'Keep `int b = read(fds[0], buf, 10);`: the second `read` is the one that should give back 0.'},
      {source: String.raw`^(?<![^])(?![^]*\bprintf\s*\(\s*"%d then %d\\n"\s*,\s*a\s*,\s*b\s*\)\s*;)`, text: 'Keep the line `printf("%d then %d\\n", a, b);` as it is: it shows what the two `read`s gave back.'},
    ],
    hints: [
      {phase: 'output', source: String.raw`^(?<![^])(?![^]*\bpipe\s*\(\s*fds\s*\)[^]*\bfork\s*\()`, text: 'The program does not call `pipe(fds);` before `fork()`, so parent and child do not share one pipe. Call `pipe(fds);` first: `fork` copies its two ends into the child.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?![^]*\bpipe\s*\(\s*fds\s*\)[^]*\bfork\s*\()`, text: 'The program did not end. It does not call `pipe(fds);` before `fork()`, so parent and child do not share one pipe. Call `pipe(fds);` first: `fork` copies its two ends into the child.'},
      {phase: 'endless', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;\s*\}[^]*\bexit\s*\(\s*0\s*\)\s*;[^]*${CLOSE1}`, text: 'The program still does not end. The parent\u2019s `close(fds[1])` stands after its `exit(0);`, and nothing after `exit` runs, because the process ends there. Close it before the parent reads.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?![^]*${IN_TIME})(?=[^]*${IN_CHILD})`, text: 'The program still does not end. A `close(fds[1])` in the child\u2019s block could close only the child\u2019s write end. The parent has its own, a copy from `fork`, and its second `read` waits while that one is open.',
        more: 'Add `close(fds[1]);` in the parent: after the `}` of the child\u2019s block, and before the parent reads.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?![^]*${IN_TIME})(?=[^]*\bb\s*=\s*read\b[^]*${CLOSE1})`, text: 'The program still does not end. The parent closes `fds[1]` only after its second `read`, and that `read` waits while the write end is open. Close it before the parent reads.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?![^]*${IN_TIME})`, text: 'The program did not end: the parent\u2019s second `read` waits. The pipe is empty, but a write end is still open. Which process still has a write end that it does not use?',
        more: 'The parent has its own `fds[1]`, a copy from `fork`. Add `close(fds[1]);` in the parent: after the `}` of the child\u2019s block, and before the parent reads.'},
      {phase: 'output', out: '^-1 then -1$', source: String.raw`\bclose\s*\(\s*fds\s*\[\s*0\s*\]\s*\)\s*;\s*int\s+a\b`, text: 'The parent closed `fds[0]`, its read end, so both of its `read`s gave back -1. Close `fds[1]`, the write end, which the parent does not use.'},
      {phase: 'output', out: '^0 then 0$', source: String.raw`^(?<![^])(?=[^]*${CLOSE1}[^]*\bfork\s*\()`, text: 'The child\u2019s `write` put nothing into the pipe. `close(fds[1])` comes before `fork`, so the child has no write end either, and its `write` gave back -1. Close the parent\u2019s write end after `fork`, in the parent.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  int a = read', '  close(fds[1]);\n  int a = read']],
      why: 'Now the parent has no write end. When the child has ended, no write end is open, and the second `read` gives back 0.'},
    pass: 'The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.',
  },
};
