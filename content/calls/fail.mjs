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
  id: 'fail',
  title: 'A call that fails gives back -1',
  objective: 'Say what a system call gives back when it fails.',
  intro: [
    'A system call can fail. Line 7 asks the kernel to open a file named `nosuch`, but xv6 has no file with that name.',
    {strong: 'The C here:', text: '`int fd = open("nosuch", 0);` keeps what `open` gives back in a variable named `fd`. The `0` means: open the file only to read it. On line 8, `printf` writes the number in `fd` where `%d` stands in the text.'},
  ],
  focus: [7],
  program: c(`  int fd = open("nosuch", 0);
  printf("%d\\n", fd);
`),
  output: true,
  question: {
    line: 7,
    text: 'What will Output show?',
    choices: [
      {value: 'A', output: '0',
        mistake: 'A call that fails gives back nothing, which is 0',
        head: 'You chose A, but Output shows -1.',
        text: '0 is a real result for some calls. A failed call says so with -1.'},
      {value: 'B', output: '-1', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`open` could not open the file, so it gave back -1.'},
      {value: 'C', label: 'Nothing, because the program crashes',
        mistake: 'A call that fails stops the program',
        head: 'You chose C, but the program goes on.',
        text: 'A failed call does not stop the program. It gives back -1, and line 8 shows it.'},
    ],
    none: {head: 'Output shows -1.',
      text: '`open` could not open the file, so it gave back -1.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'There is no file named `nosuch`, so the kernel could not open it. `open` gave back -1, and line 8 showed it.',
    'The program did not crash. It went on to line 8 and line 9. A failed system call only gives back -1. What to do then is up to the program.',
    'When a file does exist, `open` gives back a small number, 3 or more, that the program then uses for the file. A later chapter is about that number.',
  ],
  tries: ['Change `nosuch` to `README`, a file that xv6 has. Guess what Output shows now, and then run the program.'],
  takeaway: 'A system call that fails gives back -1, and the program goes on. Check the result before you use it.',
  fix: {
    lang: 'c',
    focus: [8],
    goal: ['Output should show this line:', {code: 'no notes'},
      'xv6 has no file named `notes`. This program checks the result of `open` with the wrong number. Change the check so that the program says `no notes`.',
      {strong: 'The C here:', text: '`if (fd == 0) { ... }` runs the lines in its braces only when `fd` is 0.'}],
    program: c(`  int fd = open("notes", 0);
  if (fd == 0) {
    printf("no notes\\n");
    exit(0);
  }
  printf("notes are open\\n");
`),
    expect: {out: 'no notes'},
    // The same program with a file that xv6 has must take the other way: say so, and end well.
    also: [{change: ['"notes"', '"README"'], expect: {out: 'notes are open'},
      hints: [
        {out: '^no notes', text: 'Output is right here, but with a file that xv6 has, such as `README`, this program also says `no notes`. Check for the number that means the call failed.'},
        {ended: 'crash', text: 'Output is right here, but with a file that xv6 has, such as `README`, the program says `notes are open` and then runs past the end of `main`. Keep `exit(0)` as its last line.'},
      ],
      general: 'Output is right here, but with a file that xv6 has, such as `README`, this program should show only `notes are open` and then end with `exit(0)`, and it does not.'}],
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bopen\s*\(\s*"notes")`, text: 'Keep the call `open("notes", 0)`. The check is about what it gives back.'},
      {source: String.raw`^(?<![^])(?![^]*\bif\s*\()`, text: 'Keep the `if`. The program should say `no notes` only when `open` fails.'},
      {source: String.raw`^(?<![^])(?![^]*"notes are open\\n")`, text: 'Keep the line that says `notes are open`. It is for a file that does open.'},
      {source: String.raw`\bif\s*\(\s*fd\s*=[^=]`, text: 'With one `=`, the `if` puts the number into `fd` and does not compare. With -1 it then always runs its lines. Compare with two: `==`.'},
      {source: String.raw`\bfd\s*!=\s*0\b|\b0\s*!=\s*fd\b`, text: 'This check would also say `no notes` for a file that does open, because its number is 3 or more, and that is not 0. Check for the number that means the call failed.'},
      {source: String.raw`\bfd\s*!=\s*[1-9]|\b[1-9]\d*\s*!=\s*fd\b`, text: 'A file that opens gets a small number, but not always the same one. Check for the number that means the call failed.'},
      // A program that shows the right line here, but would be wrong for a file that does open.
      {source: String.raw`"no notes\\n"[^]*\bif\s*\(`, text: 'Put the `printf` of `no notes` inside the braces of the `if`, so that it runs only when `open` fails.'},
      {source: String.raw`exit\s*\(\s*0\s*\)\s*;\s*printf\s*\(\s*"notes are open`, text: 'The `printf` of `notes are open` stands right after an `exit(0)`, so it can never run. It belongs after the closing brace of the `if`, above the last `exit(0)`.'},
    ],
    hints: [
      {phase: 'output', out: '^notes are open$', source: String.raw`\bfd\s*==\s*0\b`, text: 'Output says `notes are open`, but xv6 has no file `notes`. `open` gave back -1 here. What does the `if` compare `fd` with?',
        more: 'Compare with -1: `if (fd == -1)`.'},
      {phase: 'output', out: '^notes are open$', text: 'Output says `notes are open`, but `open` failed. Which number does a failed call give back?',
        more: 'Compare with -1: `if (fd == -1)`.'},
      {phase: 'output', out: '^no notes\\nnotes are open', text: 'Both lines show: after `no notes` the program went on to the `printf` of `notes are open`. Inside the braces of the `if`, `exit(0)` ends the program after `no notes`.'},
      {phase: 'output', out: '[A-Za-z]', text: 'Look at the words in Output. It should show exactly `no notes`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['fd == 0', 'fd == -1']],
      why: 'A failed `open` gives back -1, so the check compares `fd` with -1.'},
    pass: 'A failed call gives back -1, and the program checks for it before it goes on.',
  },
};
