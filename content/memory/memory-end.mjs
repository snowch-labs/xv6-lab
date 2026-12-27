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

// Asks for 4097 to 5000 bytes, also as 4096 + n: p[5000] is past them, but in the same page, so xv6 does not stop it.
const TOO_FEW = String.raw`\bsbrk\s*\(\s*(?:409[7-9]|4[1-9]\d\d|5000|4096\s*\+\s*(?:[1-9]\d?|[1-8]\d\d|90[0-4]))\s*\)`;

export default {
  id: 'memory-end',
  title: 'Past the end of the memory',
  objective: 'Say what happens when a process uses an address past the end of its memory.',
  intro: [
    'Line 7 asks for 4096 bytes. They are `p[0]` to `p[4095]`, so line 8 writes to the last of them. Line 10 writes to `p[4096]`, the byte after them.',
  ],
  focus: [10],
  program: c(`  char *p = sbrk(4096);
  p[4095] = 'a';
  printf("last byte\\n");
  p[4096] = 'b';
  printf("one more\\n");
`),
  output: true,
  question: {
    line: 10,
    until: 'crash',
    text: 'What will Output show?',
    choices: [
      {value: 'A', output: 'last byte\none more',
        mistake: 'Memory grows by itself when a program uses it',
        head: 'You chose A, but `one more` does not show.',
        text: 'The kernel gives memory only when the program asks for it with `sbrk`. Writing past the end is not asking.'},
      {value: 'B', label: '`last byte`, and then xv6 stops the program', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Line 8 wrote to the last byte that the program has. Line 10 wrote past it, and xv6 stopped the program there.'},
      {value: 'C', label: 'Nothing: xv6 stops the program at line 8',
        mistake: 'p[4095] is already past the end, as if the 4096 bytes were p[1] to p[4096]',
        head: 'You chose C, but `last byte` shows.',
        text: 'The 4096 bytes are `p[0]` to `p[4095]`, so line 8 wrote to the last of them.'},
    ],
    none: {head: 'Output shows `last byte`, and then xv6 stops the program.',
      text: 'Line 8 wrote to the last byte that the program has. Line 10 wrote past it, and xv6 stopped the program there.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 7 asked for 4096 bytes: `p[0]` to `p[4095]`. Line 8 wrote to the last of them, and line 9 ran.',
    'Line 10 wrote to the byte after them, past the end of the process\u2019s memory. That address is not the process\u2019s, so the processor stopped there and handed over to the kernel. xv6 ended the process, and line 11 never ran.',
    'A process can use only the memory that it has. The memory of other processes and of the kernel is never its, so it cannot change them.',
    'The kernel gives memory in whole pages of 4096 bytes. If a program asks for 100 bytes, a few bytes past them may still be in its page, and xv6 does not stop it there. Use only the bytes that you asked for.',
  ],
  tries: ['Change 4096 to 8192 on line 7. Guess what Output shows now, and then run the program.'],
  takeaway: 'A process may use only the memory that it asked for. Past the end of its pages, xv6 stops it.',
  fix: {
    lang: 'c',
    focus: [7],
    goal: ['Output should show this line:', {code: 'z'},
      'The program writes to `p[0]` and to `p[5000]`, so it needs 5001 bytes. Change it so that it asks for enough memory.',
      {strong: 'The C here:', text: '`%c` in the text of `printf` shows one character.'}],
    program: c(`  char *p = sbrk(4096);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\\n", p[5000]);
`),
    expect: {out: 'z'},
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bp\s*\[\s*5000\s*\]\s*=)`, text: 'Keep `p[5000] = \'z\';`: the program needs that byte. Ask for enough memory that it has it.'},
      {source: String.raw`^(?<![^])(?![^]*\bsbrk\s*\()`, text: 'Keep `sbrk`: the program should ask the kernel for the memory that it uses.'},
      {source: TOO_FEW, text: 'Output is right, but `p[5000]` is past the bytes that the program asked for: `sbrk(n)` gives `p[0]` to `p[n - 1]`. The kernel gave a whole page, so xv6 did not stop the program this time. Ask for at least 5001 bytes.'},
    ],
    hints: [
      {phase: 'crash', source: ENDS + String.raw`[^]*\bsbrk\s*\(\s*4096\s*\)`, text: 'xv6 stopped the program at `p[5000] = \'z\';`. The program asked for 4096 bytes, `p[0]` to `p[4095]`, so `p[5000]` is past the end. Ask for more on the line of `sbrk`.',
        more: 'Change `sbrk(4096)` to `sbrk(8192)`.'},
      {phase: 'crash', source: ENDS, text: 'xv6 stopped the program: it used an address past the end of its memory. `p[5000]` is in the memory only if `sbrk` gave at least 5001 bytes.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. Is `printf("%c\\n", p[5000]);` still there?'},
      {phase: 'output', out: '^a\\n?$', text: 'Output shows `a`, the byte at `p[0]`. Show `p[5000]`, where the program put `z`.'},
      {phase: 'output', text: 'Output should show only `z`, the byte at `p[5000]`. Put back the lines under `sbrk` as they were.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['sbrk(4096)', 'sbrk(8192)']],
      why: 'Now the process has 8192 bytes, `p[0]` to `p[8191]`, and `p[5000]` is one of them.'},
    pass: 'The process asked for every byte that it uses.',
  },
};
