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
  id: 'kernel-checks',
  title: 'The kernel checks an address you give it',
  objective: 'Say what a system call does with an address that is not the process\u2019s.',
  intro: [
    'A program gives the kernel addresses: `write(1, a, 5)` asks it to write the 5 bytes at address `a`. Here `a` is 0x40000000, about 1 GB, far past the end of the process\u2019s memory.',
    {strong: 'The C here:', text: '`0x` starts a number written in hexadecimal. `(char *)0x40000000` is that number used as an address.'},
  ],
  focus: [8],
  program: c(`  char *a = (char *)0x40000000;
  int n = write(1, a, 5);
  printf("%d\\n", n);
`),
  output: true,
  question: {
    line: 8,
    text: 'What will Output show?',
    choices: [
      {value: 'A', label: 'Nothing: xv6 stops the program',
        mistake: 'The kernel uses the address as it is, and the program is stopped for it',
        head: 'You chose A, but the program goes on.',
        text: 'The kernel checked the address before it used it, and the program went on to line 9.'},
      {value: 'B', output: '-1',
        mistake: 'A bad address makes every kernel say -1, as for a missing file',
        head: 'You chose B, but Output shows 0.',
        text: 'This kernel wrote the bytes that it could read from the process, none, and gave back how many it wrote. Another kernel may give back -1.'},
      {value: 'C', output: '0', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'The kernel found no bytes of the process at that address, so it wrote none, and `write` gave back 0.'},
    ],
    none: {head: 'Output shows 0.',
      text: 'The kernel found no bytes of the process at that address, so it wrote none, and `write` gave back 0.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Before the kernel writes the bytes, it copies them from the process\u2019s memory, and for each address it checks that it is in that memory. 0x40000000 is not, so the kernel copied nothing.',
    '`write` gives back how many bytes it wrote, so `n` was 0, and the program went on to line 9. The answer 0 is this kernel\u2019s: another kernel may give back -1 for the same call.',
    'Without the check, a program could make the kernel read or change memory that is not the program\u2019s. So the kernel checks every address that a system call gets from a process.',
  ],
  tries: ['Change `a` on line 8 to `"hello"`. Guess what Output shows now, and then run the program.'],
  takeaway: 'The kernel checks every address that a program gives it, and uses only addresses in the process\u2019s own pages.',
  fix: {
    lang: 'c',
    focus: [12],
    goal: ['Output should show this line:', {code: 'ok'},
      'The program puts `ok` into its new memory, but it gives `write` the wrong address, and Output shows nothing. Give `write` the address of the letters.'],
    program: c(`  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\\n';
  write(1, end, 3);
`),
    expect: {out: 'ok'},
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bsbrk\s*\(\s*4096\s*\))`, text: 'Keep `sbrk(4096)`: the program should write the letters into the memory that it asked for.'},
      {source: String.raw`^(?<![^])(?![^]*\bp\s*\[\s*0\s*\]\s*=\s*'o'\s*;)`, text: 'Keep `p[0] = \'o\';` and the lines under it: the program should write the letters into its memory.'},
      {source: String.raw`\bwrite\s*\(\s*1\s*,\s*"|\bprintf\s*\(`, text: 'Keep `write(1, ..., 3)` with an address: the program should show the bytes that it put into its memory.'},
    ],
    hints: [
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*\bwrite\s*\(`, text: '`write` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.'},
      {phase: 'output', out: '^$', source: String.raw`\bwrite\s*\(\s*1\s*,\s*end\b`, text: 'Nothing showed. `end` holds the end of the memory, the address right after the 4096 bytes. The kernel found no bytes of the process there, so `write` wrote nothing. Which variable holds the address of the letters?',
        more: 'Change `end` to `p` in the `write`.'},
      {phase: 'output', out: '^$', source: String.raw`^(?<![^])(?![^]*\bwrite\s*\()`, text: 'Nothing showed: no line writes the letters any more. Keep `write(1, p, 3);`, with the address where the letters are, as the line before `exit(0);`.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. Does `write` get the address where the letters are, `p`?'},
      {phase: 'output', out: '^o\\n?$', text: 'Only `o` showed. `write` writes as many bytes as its last number says: 3, for `o`, `k` and the new line.'},
      {phase: 'output', text: 'Output should show exactly `ok`. Put back the lines that write the letters as they were, and give `write` the address `p`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['write(1, end, 3)', 'write(1, p, 3)']],
      why: '`p` holds the address where the letters are, in the process\u2019s memory, so the kernel can copy them.'},
    pass: 'The kernel copied the bytes from an address in the process\u2019s memory, and wrote them.',
  },
};
