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

// A crash hint fits only a program that still ends with exit(0): without it, main runs on past its
// end, and the page's own words say so.
const ENDS = String.raw`(?<![^])(?=[^]*\bexit\s*\(\s*0\s*\)\s*;\s*\}\s*(?![^]))`;

// The answer's p comes from sbrk(4096) or from sbrk(0) above it.
const P_FROM_SBRK0_BELOW = String.raw`sbrk\s*\(\s*4096\s*\)\s*;\s*char\s*\*\s*p\s*=\s*sbrk\s*\(\s*0\s*\)`;

export default {
  id: 'sbrk',
  title: 'Ask for more memory with sbrk',
  objective: 'Say what `sbrk` gives back.',
  intro: [
    'A process\u2019s memory runs from address 0 up to an end. `sbrk(n)` asks the kernel for `n` bytes more, right after the end. `sbrk(0)` asks for none: it only gives back where the end is now.',
    {strong: 'The C here:', text: '`char *old` is a variable that holds an address: a pointer. `p - old` is the number of bytes from the address in `old` to the one in `p`.'},
  ],
  focus: [8],
  program: c(`  char *old = sbrk(0);
  char *p = sbrk(4096);
  char *now = sbrk(0);
  int a = p - old;
  int b = now - old;
  printf("%d %d\\n", a, b);
`),
  output: true,
  question: {
    line: 8,
    text: 'What does `sbrk(4096)` give back? What will Output show?',
    choices: [
      {value: 'A', output: '4096 4096',
        mistake: 'sbrk gives back the new end of the memory',
        head: 'You chose A, but the first number is 0.',
        text: '`sbrk(4096)` gave back the old end, where the new bytes start. That is the address in `old`.'},
      {value: 'B', output: '0 4096', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`sbrk(4096)` gave back where the new bytes start, the old end. The end itself moved 4096 bytes on.'},
      {value: 'C', output: '0 0',
        mistake: 'The end of the memory is fixed when the program starts',
        head: 'You chose C, but the second number is 4096.',
        text: 'The end moved: `sbrk(0)` on line 9 finds it 4096 bytes after `old`.'},
    ],
    none: {head: 'Output shows `0 4096`.',
      text: '`sbrk(4096)` gave back where the new bytes start, the old end. The end itself moved 4096 bytes on.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 7 found where the memory ends. Line 8 asked for 4096 bytes more. The kernel put them right after the old end, and `sbrk` gave back the address of the first new byte, the same address as `old`. So `a` is 0.',
    'Line 9 asked where the end is now: 4096 bytes after `old`. So `b` is 4096.',
    'Every program gets more memory this way. On xv6, `malloc` asks for its memory with `sbrk` too.',
  ],
  tries: ['Change 4096 to 100 on line 8. Guess what Output shows now, and then run the program.'],
  takeaway: '`sbrk(n)` with a positive `n` asks the kernel for `n` bytes more. When it gets them, it gives back the address where they start.',
  fix: {
    lang: 'c',
    focus: [7, 8],
    goal: ['Output should show this line:', {code: 'hi'},
      'The program asks for 4096 bytes, and then writes `hi` into them. But `p` does not hold the address of the new bytes, and xv6 stops the program. Change it so that `p` holds the address where the new bytes start.',
      {strong: 'The C here:', text: '`p[0] = \'h\';` puts the letter h into the byte at the address in `p`, and `p[1]` is the byte after it. `write(1, p, 3)` writes the 3 bytes from that address, as in lesson {write}.'}],
    program: c(`  sbrk(4096);
  char *p = sbrk(0);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\\n';
  write(1, p, 3);
`),
    expect: {out: 'hi'},
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bsbrk\s*\()`, text: 'Keep `sbrk`: the program should write `hi` into memory that it asked the kernel for.'},
      {source: String.raw`^(?<![^])(?![^]*\bp\s*\[\s*0\s*\]\s*=\s*'h'\s*;)`, text: 'Keep `p[0] = \'h\';` and the lines under it: the program should write the letters into the new memory.'},
      {source: String.raw`\bwrite\s*\(\s*1\s*,\s*"`, text: 'Write the bytes at `p` with `write(1, p, 3)`, not a text in quotation marks: the program should show what it put into its new memory.'},
      {source: String.raw`\bprintf\s*\(`, text: 'Keep `write(1, p, 3)`: the program should show what it put into its new memory.'},
    ],
    hints: [
      {phase: 'crash', source: ENDS + '[^]*' + P_FROM_SBRK0_BELOW, text: 'xv6 stopped the program at `p[0] = \'h\';`. `sbrk(0)` comes after `sbrk(4096)`, so it gives back the new end, and `p[0]` is the first byte past the end. Which call gives back where the new bytes start?',
        more: 'Delete `sbrk(4096);`, and change `sbrk(0)` to `sbrk(4096)`: then `p` holds the address that `sbrk(4096)` gives back.'},
      {phase: 'crash', source: ENDS + String.raw`(?![^]*\bsbrk\s*\(\s*[1-9])`, text: 'xv6 stopped the program at `p[0] = \'h\';`. The program asks for no bytes now, so `p[0]` is past the end of its memory. Keep `sbrk(4096)`, and let `p` hold what it gives back.'},
      {phase: 'crash', source: ENDS, text: 'xv6 stopped the program: it wrote to an address past the end of its memory. `p` should hold the address that `sbrk(4096)` gives back.'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*\bwrite\s*\(`, text: '`write` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. Is `write(1, p, 3);` still there, after the three letters?'},
      {phase: 'output', out: '^h\\n?$', text: 'Only `h` showed. `write` writes as many bytes as its last number says: 3, for `h`, `i` and the new line.'},
      {phase: 'pass', source: String.raw`\bsbrk\s*\(\s*4096\s*\)\s*;\s*char\s*\*\s*p\s*=\s*sbrk\s*\(\s*4096\s*\)`, text: 'Right, but the program now asks for 4096 bytes twice, and uses only the second ones. One line, `char *p = sbrk(4096);`, is enough.'},
      {phase: 'output', out: '[A-Za-z]', text: 'Look at the letters in Output. It should show exactly `hi`. Put back the lines that write the letters as they were.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  sbrk(4096);\n  char *p = sbrk(0);', '  char *p = sbrk(4096);']],
      why: '`sbrk(4096)` gives back the address where the new bytes start, so `p` points at them.'},
    pass: '`p` holds the address that `sbrk` gave back: the first of the new bytes.',
  },
};
