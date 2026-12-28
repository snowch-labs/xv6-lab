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

// A check of p against -1, in any of the ways that C allows.
const CHECK = String.raw`\bp\s*==\s*\(\s*char\s*\*\s*\)\s*-\s*1|\(\s*char\s*\*\s*\)\s*-\s*1\s*==\s*p\b|\bp\s*==\s*-\s*1|\(\s*(?:int|uint64|long)\s*\)\s*p\s*==\s*-\s*1|\(\s*(?:int|long)\s*\)\s*p\s*<\s*0`;

export default {
  id: 'no-memory',
  title: 'When there is no memory',
  objective: 'Say what `sbrk` gives back when the kernel has not enough memory.',
  intro: [
    'The simulated computer has 16 MB of memory. Line 7 asks for 100,000,000 bytes, about 100 MB.',
    {strong: 'The C here:', text: '`(char *)-1` is -1 written as an address. `sbrk` gives back an address, so this is how it says -1. An `if` without braces runs only the one line under it, and `else` runs the line under it when the `if` does not run its own.'},
  ],
  focus: [7],
  program: c(`  char *p = sbrk(100000000);
  if (p == (char *)-1)
    printf("no memory\\n");
  else
    printf("got it\\n");
`),
  output: true,
  question: {
    line: 7,
    text: 'What will Output show?',
    choices: [
      {value: 'A', output: 'got it',
        mistake: 'The kernel gives any amount, and finds the memory later',
        head: 'You chose A, but Output shows `no memory`.',
        text: 'xv6 finds a page for every byte at once, when `sbrk` asks. 100 MB is more than it has.'},
      {value: 'B', output: 'no memory', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The kernel had not enough memory, so `sbrk` gave back -1.'},
      {value: 'C', label: 'Nothing: xv6 stops the program',
        mistake: 'Asking for too much memory stops the program',
        head: 'You chose C, but the program goes on.',
        text: 'A system call that fails gives back -1, as in lesson {fail}, and the program goes on.'},
    ],
    none: {head: 'Output shows `no memory`.',
      text: 'The kernel had not enough memory, so `sbrk` gave back -1.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'The kernel looked for pages for 100 MB and ran out. It gave back the pages that it had found, and `sbrk` gave back -1. So line 9 ran.',
    'The process\u2019s memory is as it was before line 7: its end did not move.',
    'The address -1 is far past the end of any process\u2019s memory. A program that uses it is stopped, as in lesson {bad-address}.',
  ],
  tries: ['Change 100000000 to 1000000, which is about 1 MB. Guess what Output shows now, and then run the program.'],
  takeaway: 'When the kernel has not enough memory, `sbrk` gives back -1. Check it before you use the memory.',
  fix: {
    lang: 'c',
    focus: [8],
    goal: ['Output should show this line, and the program should end with exit status 1:', {code: 'no memory'},
      'The program uses `p` without a check, and xv6 stops it. When `sbrk` fails, let the program say `no memory` and end with exit status 1. When it works, the program should go on as it does now.',
      {strong: 'The C here:', text: '`exit(1);` ends the program with exit status 1, which says that something went wrong.'}],
    program: c(`  char *p = sbrk(100000000);
  p[0] = 'a';
  printf("done\\n");
`),
    expect: {out: 'no memory', status: 1},
    // With a size that fits, the program should use the memory and say done.
    also: [{change: ['100000000', '4096'], expect: {out: 'done'},
      hints: [
        {ended: 'crash', text: 'Output is right here, but with `sbrk(4096)`, which works, the program shows `done` and then runs on past the end of `main`, and xv6 stops it. Keep `exit(0);` as its last line.'},
        {out: 'no memory', text: 'Output is right here, but with `sbrk(4096)`, which works, the program still says `no memory`. Say it only when `p` is -1: is the test `p == (char *)-1`, and is the `printf` of `no memory` in the braces of the `if`?'},
        {ended: 'other', out: '^$', text: 'Output is right here, but with `sbrk(4096)`, which works, the program ends with exit status 1 and shows nothing. Let only the lines of the check run when `p` is -1: put them in the braces of the `if`.'},
        {ended: 'other', text: 'Output is right here, but with `sbrk(4096)`, which works, the program should show `done` and end with exit status 0. Keep `exit(0);` as its last line.'},
        {ended: 'exit', out: '^$', text: 'Output is right here, but with `sbrk(4096)`, which works, the program shows nothing. Is the `printf` of `done` still there, and does `exit(0);` stand below it, as the last line?'},
      ],
      general: 'Output is right here, but with `sbrk(4096)`, which works, the program should go on, use `p`, and show `done` once, as it did before. Keep `p[0] = \'a\';` and the `printf` of `done` after the check.'}],
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bsbrk\s*\(\s*100000000\s*\))`, text: 'Keep `sbrk(100000000)`: the check also runs your program with a size that fits.'},
      {source: String.raw`\)[ \t]*\{(?:(?!\})[^])*\bexit\s*\(\s*1\s*\)\s*;(?:(?!\})[^])*\bp\s*\[\s*0\s*\]\s*=`, text: '`p[0] = \'a\';` stands after `exit(1);` in the braces of the `if`, so it never runs. Put it after the `}`, where the program goes on when `sbrk` works.'},
      {source: String.raw`^(?<![^])(?![^]*\bp\s*\[\s*0\s*\]\s*=\s*'a'\s*;)`, text: 'Keep `p[0] = \'a\';`: when `sbrk` works, the program should use its memory.'},
    ],
    hints: [
      {phase: 'crash', source: ENDS + String.raw`[^]*(?<!\)\s*)\bp\s*<\s*0\b`, text: 'xv6 stopped the program at `p[0] = \'a\';`. An address is never less than 0, so the check did not see -1. Compare `p == (char *)-1`.'},
      {phase: 'crash', source: ENDS + String.raw`[^]*(?:\bp\s*==\s*0\b|\bp\s*==\s*\(\s*char\s*\*\s*\)\s*0\b|!\s*p\b)`, text: 'xv6 stopped the program at `p[0] = \'a\';`. `sbrk` gives back -1 when it fails, not 0. Compare `p == (char *)-1`.'},
      {phase: 'crash', source: ENDS + String.raw`[^]*\bp\s*\[\s*0\s*\][^]*(?:${CHECK})`, text: 'xv6 stopped the program at `p[0] = \'a\';`, before it came to the check. Put the check right under the line of `sbrk`.'},
      {phase: 'crash', source: ENDS + `[^]*(?:${CHECK})`, text: 'xv6 stopped the program at `p[0] = \'a\';`. The check saw -1, but the program went on to use `p`. When `p` is -1, end the program with `exit(1);` after the `printf`: put the two lines in braces under the `if`.'},
      {phase: 'crash', source: ENDS, text: 'xv6 stopped the program at `p[0] = \'a\';`: `sbrk` failed and gave back -1, which is not an address of the process. Check `p` before you use it.',
        more: 'Under the line of `sbrk`, add `if (p == (char *)-1) {`, then `printf("no memory\\n");` and `exit(1);`, and then `}`.'},
      {phase: 'status', out: '^no memory\\n?$', text: 'Output is right, but the program ends with the wrong exit status. After the line, end it with `exit(1);`.'},
      {phase: 'status', status: 0, text: 'The program ended with exit status 0, which says that all went well. When `sbrk` fails, end it with `exit(1);`.'},
      {phase: 'output', out: 'done', text: 'Output shows `done`, but `sbrk` failed. When `p` is -1, the program should say `no memory` and end there, with `exit(1);`.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. When `p` is -1, the program should show `no memory` with `printf`, and then end with `exit(1);`.'},
      {phase: 'output', text: 'Look at the words in Output. It should show exactly `no memory`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  char *p = sbrk(100000000);\n', '  char *p = sbrk(100000000);\n  if (p == (char *)-1) {\n    printf("no memory\\n");\n    exit(1);\n  }\n']],
      why: 'The program checks what `sbrk` gave back before it uses the memory, and ends with exit status 1 when there is none.'},
    pass: 'The program checks what `sbrk` gave back before it uses the memory.',
  },
};
