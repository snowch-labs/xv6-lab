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
  id: 'exit',
  title: 'End a program with exit',
  objective: 'Say which lines run when `exit` comes before the last line.',
  intro: [
    'Line 8 calls `exit(0)`. It asks the kernel to end the process: the running program. The `0` is the exit status, which says that all went well.',
  ],
  focus: [8],
  program: c(`  printf("one\\n");
  exit(0);
  printf("two\\n");
`),
  output: true,
  question: {
    line: 8,
    text: 'What will Output show?',
    choices: [
      {value: 'A', output: 'one\ntwo',
        mistake: 'exit only marks the end, and the program still runs to its last line',
        head: 'You chose A, but `two` does not show.',
        text: 'The program does not go on after `exit`. Line 9 never runs.'},
      {value: 'B', output: 'one', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Line 8 ended the process, so line 9 never ran.'},
      {value: 'C', label: 'Nothing',
        mistake: 'exit throws away what the program has shown',
        head: 'You chose C, but `one` shows.',
        text: 'What line 7 showed stays in Output. Only the lines after `exit` do not run.'},
    ],
    none: {head: 'Output shows only `one`.',
      text: 'Line 8 ended the process, so line 9 never ran.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 7 showed `one`. Then line 8 ended the process. The kernel does not go back to a program after `exit`, so line 9 never ran.',
    'What line 7 showed had already gone to Output, so it stays there.',
    'Line 10 has a second `exit(0)`, the one that every program here ends with. The program never reached it.',
  ],
  tries: ['Move line 8 above line 7. Guess what Output shows now, and then run the program.'],
  takeaway: '`exit` ends the process at once. No line after it runs.',
  fix: {
    lang: 'c',
    focus: [8],
    goal: ['Output should show these three lines:', {code: 'load\nsave\nquit'}, 'This program stops too early. Change it so that all three lines show.'],
    program: c(`  printf("load\\n");
  exit(0);
  printf("save\\n");
  printf("quit\\n");
`),
    expect: {out: 'load\nsave\nquit'},
    without: [
      {source: String.raw`exit\s*\([^)]*\)\s*;[^]*\bprintf\b`, out: '^load\\nsave\\nquit\\n?$', text: 'Output is right, but a `printf` still stands after an `exit`, where it can never run. The program\'s only `exit(0)` should be its last line.'},
    ],
    hints: [
      {phase: 'output', out: '^load$', source: String.raw`exit\s*\([^)]*\)\s*;[^]*\bprintf\b`, text: 'Only `load` shows. Line 8 ends the process, so the lines after it never run. Which line should end the program?',
        more: 'Delete line 8. The `exit(0)` on the last line ends the program after all three lines.'},
      {phase: 'status', source: String.raw`exit\s*\([^)]*\)\s*;[^]*\bprintf\b`, text: 'The program ended at an `exit` that stands before a `printf`, with an exit status that is not 0, and the lines after it never ran. Only the last line should end the program, with `exit(0)`.'},
      {phase: 'output', source: String.raw`exit\s*\([^)]*\)\s*;[^]*\bprintf\b`, text: 'A `printf` still stands after an `exit`. Nothing after `exit` runs, because the process ends there.'},
      {phase: 'output', out: '[A-Za-z]', text: 'Look at the words in Output. Each line should be exactly `load`, `save` or `quit`, in this order.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  printf("load\\n");\n  exit(0);\n', '  printf("load\\n");\n']],
      why: 'Now the only `exit(0)` is on the last line, so all three `printf` lines run first.'},
    pass: 'A program ends where `exit` is, so its `exit(0)` comes last.',
  },
};
