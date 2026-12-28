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

// The open stays inside the braces of the for: each round opens the file again.
const OPEN_IN_LOOP = String.raw`\bfor\s*\([^)]*\)\s*\{[^{}]*\bopen\s*\(`;

export default {
  id: 'descriptors',
  title: 'Open a file, and close it',
  objective: 'Say which number `open` gives back after a `close`.',
  intro: [
    '`open` gives back a small number for the file that it opened: a file descriptor. The program then uses that number for the file. `close(a)` tells the kernel that the program is done with the descriptor in `a`.',
    {strong: 'The C here:', text: 'The `0` in `open("README", 0)` means: open the file only to read it. `README` is a file that xv6 has.'},
  ],
  focus: [10],
  program: c(`  int a = open("README", 0);
  int b = open("README", 0);
  close(a);
  int c = open("README", 0);
  printf("%d %d %d\\n", a, b, c);
`),
  output: true,
  question: {
    line: 10,
    text: 'What will Output show?',
    choices: [
      {value: 'A', output: '3 4 5',
        mistake: 'Each open gets a new number, and a number is never used again',
        head: 'You chose A, but `c` is 3.',
        text: '`close(a)` freed the number 3, and the next `open` got it again.'},
      {value: 'B', output: '3 4 3', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`close(a)` freed the number 3, and `open` gives back the lowest number that is free.'},
      {value: 'C', output: '0 1 0',
        mistake: 'The first file that a program opens gets the number 0',
        head: 'You chose C, but the first number is 3.',
        text: '0, 1 and 2 are in use when a program starts, so the first file got 3.'},
    ],
    none: {head: 'Output shows `3 4 3`.',
      text: '`close(a)` freed the number 3, and `open` gives back the lowest number that is free.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'A program starts with three descriptors open, all for the console: 0 to read what is typed, 1 for Output, as in `write(1, ...)`, and 2 for error messages.',
    '`open` gives back the lowest number that is free. So line 7 got 3, and line 8 got 4.',
    'Line 9 closed 3, so 3 was free again, and line 10 got it.',
    'A descriptor is the process\u2019s own: in xv6 a process has room for 16 of them, from 0 to 15.',
  ],
  tries: ['Delete line 9, `close(a);`. Guess what Output shows now, and then run the program.'],
  takeaway: '`open` gives back the lowest descriptor that is free. `close` frees a descriptor, and the next `open` can get it again.',
  fix: {
    lang: 'c',
    focus: [9],
    goal: ['Output should show this line:', {code: 'opened 20 times'},
      'The program opens README 20 times, once in each round of a loop, but `open` fails before the end. Change the program so that every `open` works.',
      {strong: 'The C here:', text: '`for (int i = 0; i < 20; i++) { ... }` runs the lines in its braces 20 times. `fd < 0` is true when `open` gave back -1. `n++;` adds 1 to `n`, and `exit(1);` ends the program with exit status 1.'}],
    program: c(`  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\\n");
      exit(1);
    }
    n++;
  }
  printf("opened %d times\\n", n);
`),
    expect: {out: 'opened 20 times'},
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bi\s*<\s*20\b)`, text: 'Keep `i < 20`: the program should open the file 20 times.'},
      {source: String.raw`^(?<![^])(?![^]*${OPEN_IN_LOOP})`, text: 'Keep `int fd = open("README", 0);` inside the braces of the `for`: the program should open the file in each round.'},
      {source: String.raw`^(?<![^])(?![^]*\bif\s*\(\s*fd\s*(?:<\s*0|==\s*-\s*1)\s*\))`, text: 'Keep the check `if (fd < 0)`: it says when `open` fails.'},
      {source: String.raw`^(?<![^])(?![^]*\bif\s*\(\s*fd[^)]*\)\s*\{[^{}]*\bexit\s*\(\s*1\s*\))(?![^]*\bclose\s*\()`, text: 'Keep `printf("open failed\\n");` and `exit(1);` in the braces of the check, as they were. The program still runs out of descriptors, too: no line gives one back. Add `close(fd);` inside the braces of the `for`, after the check.'},
      {source: String.raw`^(?<![^])(?![^]*\bif\s*\(\s*fd[^)]*\)\s*\{[^{}]*\bexit\s*\(\s*1\s*\))`, text: 'Keep `printf("open failed\\n");` and `exit(1);` in the braces of the check: when an `open` fails, the program should say so and end there.'},
      {source: String.raw`"opened 20`, text: 'Keep `printf("opened %d times\\n", n);`: the program should show how many times it opened the file.'},
    ],
    hints: [
      {phase: 'status', status: 1, out: '^open failed$', source: String.raw`\bclose\s*\(`, text: '`open` still fails. `close` should run in every round, so that each round gives its descriptor back before the next `open`. Does `close(fd);` stand in the braces of the `for` itself, after the `}` of the check, where it runs in every round?'},
      {phase: 'status', status: 1, out: '^open failed$', text: '`open` failed in round 14. A process has room for 16 descriptors, and 0, 1 and 2 were in use from the start. Each round opens the file again, and no round gives its descriptor back.',
        more: 'Add `close(fd);` inside the braces of the `for`, under `n++;`.'},
      {phase: 'status', status: 0, out: 'open failed', text: '`open` failed, but the program went on. Keep `exit(1);` under the `printf` of `open failed`, and give each descriptor back with `close(fd);` in the loop.'},
      {phase: 'status', status: 1, out: '^$|open failed', text: 'The program ended with exit status 1, at the `exit(1);` of the check: an `open` failed. A process has room for 16 descriptors. Give each one back with `close(fd);` inside the braces of the `for`.'},
      {phase: 'output', out: 'open failed', text: '`open` failed in some round. A process has room for 16 descriptors. Give each one back with `close(fd);` inside the braces of the `for`.'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*\bprintf\s*\(\s*"opened`, text: 'The `printf` of `opened` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.'},
      {phase: 'output', out: '^opened -?\\d+ times$', text: 'The count is not 20. In each of the 20 rounds, the program should open the file and add 1 to `n`, once.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['    n++;\n', '    n++;\n    close(fd);\n']],
      why: 'Each round gives its descriptor back with `close`, so the next `open` gets the same number again.'},
    pass: 'Each round closed its descriptor, so the next `open` could get the same number again.',
  },
};
