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

const GIVE_BACK = String.raw`\bsbrk\s*\(\s*-\s*4096\s*\)`;

export default {
  id: 'give-back',
  title: 'Give memory back',
  objective: 'Say whether a process can still use memory that it gave back.',
  intro: [
    '`sbrk` with a negative number gives memory back to the kernel. Line 9 gives back the 4096 bytes that line 7 asked for. Then line 10 reads `p[0]` again.',
    {strong: 'The C here:', text: '`%c` in the text of `printf` shows one character.'},
  ],
  focus: [9],
  program: c(`  char *p = sbrk(4096);
  p[0] = 'a';
  sbrk(-4096);
  printf("%c\\n", p[0]);
`),
  output: true,
  question: {
    line: 10,
    until: 'crash',
    text: 'What will Output show?',
    choices: [
      {value: 'A', output: 'a',
        mistake: 'Giving memory back only changes a number, and the bytes stay where they were',
        head: 'You chose A, but `a` does not show.',
        text: 'The bytes are no longer the process\u2019s. Reading them stops the program, as writing past the end did.'},
      {value: 'B', label: 'Nothing: xv6 stops the program', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The page is no longer the process\u2019s, so reading `p[0]` stopped the program.'},
      {value: 'C', label: 'An empty line, because the kernel cleared the byte',
        mistake: 'Memory that was given back is cleared, but the process can still read it',
        head: 'You chose C, but nothing shows.',
        text: 'The process cannot read the bytes at all now. Reading them stopped the program.'},
    ],
    none: {head: 'Nothing shows: xv6 stops the program.',
      text: 'The page is no longer the process\u2019s, so reading `p[0]` stopped the program.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 9 gave the page back. The kernel took it out of the process\u2019s memory, and the end moved back to where it was before line 7. So `p` now holds an address past the end.',
    'Line 10 read from there, and xv6 stopped the process, as it did for a write in lesson {memory-end}.',
    'The kernel can now give that page to any process that asks. An address in memory that was given back must not be used again.',
  ],
  tries: ['Put a copy of line 10 above line 9. Guess what Output shows now, and then run the program.'],
  takeaway: '`sbrk` with a negative number gives memory back. After that, the process must not use it.',
  fix: {
    lang: 'c',
    focus: [11],
    goal: ['Output should show this line:', {code: 'ok'},
      'The program puts `ok` into a page of its own, writes it, and gives the page back when it no longer needs it. But Output shows nothing. Change the program so that it shows `ok`, and still gives the page back.'],
    program: c(`  char *p = sbrk(4096);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\\n';
  sbrk(-4096);
  write(1, p, 3);
`),
    expect: {out: 'ok'},
    without: [
      {source: String.raw`^(?<![^])(?![^]*${GIVE_BACK})`, text: 'Keep `sbrk(-4096);`: the program should give the page back when it no longer needs it.'},
      {source: String.raw`^(?<![^])(?![^]*\bp\s*\[\s*0\s*\]\s*=\s*'o'\s*;)`, text: 'Keep `p[0] = \'o\';` and the lines under it: the program should write the letters into its page.'},
      {source: String.raw`\bwrite\s*\(\s*1\s*,\s*"|\bprintf\s*\(`, text: 'Keep `write(1, p, 3)`: the program should show the bytes that it put into its page.'},
      {source: String.raw`${GIVE_BACK}[^]*\bsbrk\s*\(\s*4096\s*\)`, text: 'The program gives the page back and then asks for one again. Ask once, and give it back once, after `write`.'},
      {source: String.raw`${GIVE_BACK}[^]*${GIVE_BACK}`, text: 'The program gives back 4096 bytes twice, but it asked for them only once, so one of the two gives back memory that it had from the start. Give the page back once, after `write`.'},
    ],
    hints: [
      {phase: 'output', out: '^$', source: String.raw`${GIVE_BACK}[^]*\bwrite\s*\(`, text: 'Nothing showed. `sbrk(-4096)` gave the page back before `write` came to it. The kernel then could not read the bytes at `p`, so `write` wrote nothing.',
        more: 'Move `sbrk(-4096);` below `write(1, p, 3);`.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. Is `write(1, p, 3);` still there, after the three letters?'},
      {phase: 'output', out: '^o\\n?$', text: 'Only `o` showed. `write` writes as many bytes as its last number says: 3, for `o`, `k` and the new line.'},
      {phase: 'output', text: 'Output should show exactly `ok`. Put back the lines that write the letters as they were.'},
      {phase: 'crash', source: ENDS, text: 'xv6 stopped the program: it used an address that is not in its memory. Use `p` only after `sbrk(4096)` and before `sbrk(-4096)`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  sbrk(-4096);\n  write(1, p, 3);\n', '  write(1, p, 3);\n  sbrk(-4096);\n']],
      why: 'Now `write` reads the bytes while the page is still the process\u2019s, and the page goes back after that.'},
    pass: 'The program used its page first, and gave it back when it no longer needed it.',
  },
};
