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

export default {
  id: 'read-on',
  title: 'Each read goes on',
  objective: 'Say where a second `read` of the same file starts.',
  intro: [
    '`read(fd, buf, 4)` asks the kernel for 4 bytes of the file, and puts them into `buf`. The file README starts with the words `xv6 is a re-implementation`.',
    {strong: 'The C here:', text: '`char buf[4];` is room for 4 bytes, named `buf`. `write(1, buf, 4)` writes those 4 bytes to Output, as in lesson {write}.'},
  ],
  focus: [11],
  program: c(`  char buf[4];
  int fd = open("README", 0);
  read(fd, buf, 4);
  write(1, buf, 4);
  read(fd, buf, 4);
  write(1, buf, 4);
  write(1, "\\n", 1);
`),
  output: true,
  question: {
    line: 11,
    text: 'Which bytes does the second `read` get? What will Output show?',
    choices: [
      {value: 'A', output: 'xv6 xv6',
        mistake: 'Each read starts at the beginning of the file',
        head: 'You chose A, but Output shows `xv6 is a`.',
        text: 'The second `read` went on where the first one stopped.'},
      {value: 'B', output: 'xv6 is a', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The second `read` went on where the first one stopped, at the fifth byte.'},
      {value: 'C', output: 'xv6',
        mistake: 'An open file can be read only once',
        head: 'You chose C, but Output shows `xv6 is a`.',
        text: 'The second `read` got the next 4 bytes of the file, and line 12 wrote them.'},
    ],
    none: {head: 'Output shows `xv6 is a`.',
      text: 'The second `read` went on where the first one stopped, at the fifth byte.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'The kernel keeps a position for each open file: where the next `read` starts. `open` set it to 0, the first byte.',
    'Line 9 read bytes 0 to 3, `xv6 ` with its space, and moved the position on by 4. So line 11 read the next 4 bytes, `is a`.',
    '`read` gives back how many bytes it read. At the end of the file no bytes are left, and it gives back 0.',
  ],
  tries: ['Change the 4 on line 9 to 2, and the 4 on line 10 to 2. Guess what Output shows now, and then run the program.'],
  takeaway: 'The kernel keeps a position for each open file, and each `read` moves it on by the bytes that it read. At the end of the file, `read` gives back 0.',
  fix: {
    lang: 'c',
    focus: [10],
    goal: ['Output should show this line:', {code: '2059 bytes'},
      'README has 2059 bytes. The program should count them, but it reads only once, 100 bytes. Let it read again and again, until `read` gives back 0, and add up what each `read` gives back.',
      {strong: 'The C here:', text: '`while (n > 0) { ... }` runs the lines in its braces again and again, as long as `n` is more than 0. `total = total + n;` adds `n` to `total`.'}],
    program: c(`  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  total = total + n;
  printf("%d bytes\\n", total);
`),
    expect: {out: '2059 bytes'},
    // Reads of another size: a count that loops a fixed number of times does not fit both.
    also: [{change: ['100', '7'], expect: {out: '2059 bytes'},
      general: 'Output is right here, but with `buf[7]` and `read(fd, buf, 7)` the program should still count 2059 bytes, and it does not. Read until `read` gives back 0, and add up what each `read` gives back, whatever the size of a `read`.'}],
    without: [
      {source: String.raw`\b2059\b`, text: 'Let the program count the bytes that `read` gives back, and not show a number that you typed.'},
      {source: String.raw`^(?<![^])(?![^]*\bread\s*\(\s*fd\s*,\s*buf\s*,\s*100\s*\))`, text: 'Keep `read(fd, buf, 100)`: the check also runs your program with reads of another size.'},
      {source: String.raw`^(?<![^])(?![^]*\bchar\s+buf\s*\[\s*100\s*\])`, text: 'Keep `char buf[100];`: the check also runs your program with reads of another size.'},
    ],
    hints: [
      {phase: 'endless', source: String.raw`\bwhile\b`, text: 'The program did not end: the loop goes round for ever. Does it read again in each round, `n = read(fd, buf, 100);`, and does its test stop it when `read` gives back 0, as `n > 0` does?'},
      {phase: 'output', out: '^100 bytes$', text: 'Output shows 100 bytes: the program read once, the first 100 bytes of the file. Read again, until `read` gives back 0.',
        more: 'Put line 11 in a loop that reads again: `while (n > 0) {`, then `total = total + n;` and `n = read(fd, buf, 100);`, then `}`.'},
      {phase: 'output', out: '^0 bytes$', text: 'Output shows 0 bytes. Does `total = total + n;` stand inside the braces of the loop, so that each round adds what `read` gave back?'},
      {phase: 'output', out: '^-?\\d+ bytes$', text: 'The count is not 2059. Add what each `read` gives back to `total` once, read again until `read` gives back 0, and then show `total`.'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*\bprintf\s*\(`, text: 'The `printf` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  total = total + n;\n', '  while (n > 0) {\n    total = total + n;\n    n = read(fd, buf, 100);\n  }\n']],
      why: 'Each `read` goes on where the last one stopped, so the loop reads the whole file, 100 bytes at a time, until `read` gives back 0.'},
    pass: 'The loop read on until `read` gave back 0, and added up every byte of the file.',
  },
};
