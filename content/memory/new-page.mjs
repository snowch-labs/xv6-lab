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

const GIVE_BACK = String.raw`\bsbrk\s*\(\s*-\s*4096\s*\)`;

export default {
  id: 'new-page',
  title: 'A new page holds zeros',
  objective: 'Say what a process finds in memory that it has just asked for.',
  intro: [
    '`sbrk` with a negative number gives memory back to the kernel. Line 9 gives back the 4096 bytes that line 7 asked for, with the `a` in them. Line 10 asks for 4096 bytes again.',
    {strong: 'The C here:', text: '`p = sbrk(4096);` puts a new address into the pointer `p`. `printf` with `%d` shows the byte `p[0]` as a number.'},
  ],
  focus: [10],
  program: c(`  char *p = sbrk(4096);
  p[0] = 'a';
  sbrk(-4096);
  p = sbrk(4096);
  printf("%d\\n", p[0]);
`),
  output: true,
  question: {
    line: 10,
    text: 'What will Output show?',
    choices: [
      {value: 'A', output: '97',
        mistake: 'Memory that comes back from the kernel still holds what was in it before',
        head: 'You chose A, but Output shows 0.',
        text: '97 is the number of the letter `a`. But the kernel fills every page that `sbrk` gives a process with zeros, so the `a` is gone.'},
      {value: 'B', label: 'Nothing: xv6 stops the program',
        mistake: 'Memory that was given back can never be asked for again',
        head: 'You chose B, but the program goes on.',
        text: 'Line 10 asked for new memory, and got it. A process may read every byte that `sbrk` gave it.'},
      {value: 'C', output: '0', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'The kernel filled the new page with zeros before it gave it to the process.'},
    ],
    none: {head: 'Output shows 0.',
      text: 'The kernel filled the new page with zeros before it gave it to the process.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 9 gave the page back, and the end of the memory moved back to where it was before line 7. Line 10 asked for a page again, at the same address.',
    '`sbrk` gets memory from the kernel in whole pages of 4096 bytes, and the kernel fills each new page with zeros before the process gets it. So `p[0]` was 0, though the program had put an `a` there.',
    'It may even be the same page as before: the kernel takes the page that was given back last. The zeros make sure that `sbrk` never shows a process what another process, or the kernel, left in a page.',
  ],
  tries: ['Delete line 9. Guess what Output shows now, and then run the program.'],
  takeaway: 'A new page that `sbrk` gives a process holds only zeros. What was in a whole page that it gave back is gone.',
  fix: {
    lang: 'c',
    focus: [11, 12],
    goal: ['Output should show this line:', {code: 'ok'},
      'The program puts `ok` into a page, gives the page back, asks for one again, and writes what it finds there. It still needs the bytes when it gives the page back. Change it so that it shows `ok`, and still gives the page back.'],
    program: c(`  char *p = sbrk(4096);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\\n';
  sbrk(-4096);
  p = sbrk(4096);
  write(1, p, 3);
`),
    expect: {out: 'ok'},
    without: [
      {source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*${GIVE_BACK}`, text: '`sbrk(-4096);` stands after `exit(0);`, so it never runs, and the page is never given back. Put `exit(0);` back as the last line.'},
      {source: String.raw`^(?<![^])(?![^]*${GIVE_BACK})`, text: 'Keep `sbrk(-4096);`: the program should give the page back when it no longer needs it.'},
      {source: String.raw`^(?<![^])(?![^]*\bp\s*\[\s*0\s*\]\s*=\s*'o'\s*;)`, text: 'Keep `p[0] = \'o\';` and the lines under it: the program should write the letters into its page.'},
      {source: String.raw`\bwrite\s*\(\s*1\s*,\s*"|\bprintf\s*\(`, text: 'Keep `write(1, p, 3)`: the program should show the bytes that it put into its page.'},
      {source: String.raw`^(?<![^])(?![^]*\bsbrk\s*\(\s*4096\s*\)[^]*\bsbrk\s*\(\s*4096\s*\))[^]*${GIVE_BACK}[^]*${GIVE_BACK}`, text: 'The program gives back 4096 bytes twice, but it asked for them only once, so one of the two gives back memory that it had from the start. Give the page back once, after `write`.'},
      {source: String.raw`${GIVE_BACK}[^]*\bp\s*=\s*sbrk[^]*\bp\s*\[\s*0\s*\]\s*=`, text: 'The program puts the letters into the new page again. Show the letters that it put into the first page: write them before it gives that page back.'},
    ],
    hints: [
      {phase: 'output', out: '^\u2400\u2400\u2400$', text: 'Output shows three zero bytes. They come from the new page: the kernel filled it with zeros, so the letters are gone. Write the bytes before the page goes back.',
        more: 'Move `write(1, p, 3);` up, above `sbrk(-4096);`.'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*\bwrite\s*\(`, text: '`write` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. Is `write(1, p, 3);` still there, and does `p` hold an address in the process\u2019s memory when `write` comes?'},
      {phase: 'output', out: '^o\\n?$', text: 'Only `o` showed. `write` writes as many bytes as its last number says: 3, for `o`, `k` and the new line.'},
      {phase: 'output', text: 'Output should show exactly `ok`. Put back the lines that write the letters as they were, and write them before the page goes back.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  sbrk(-4096);\n  p = sbrk(4096);\n  write(1, p, 3);\n', '  write(1, p, 3);\n  sbrk(-4096);\n']],
      why: 'Now `write` reads the bytes while the first page is still the process\u2019s, and the page goes back after that.'},
    pass: 'The program used its bytes before it gave the page back. A new page would have held only zeros.',
  },
};
