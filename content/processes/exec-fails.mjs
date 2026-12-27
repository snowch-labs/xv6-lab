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
  id: 'exec-fails',
  title: 'When exec fails',
  objective: 'Say what runs after an `exec` that fails.',
  intro: [
    'Line 8 asks the kernel to run a program named `nosuch`, but xv6 has no program with that name.',
    {strong: 'The C here:', text: '`char *argv[] = {"nosuch", 0};` is a list of texts named `argv`: the program\u2019s name, and 0, which ends the list. `exec("nosuch", argv)` gets the name of the program and that list.'},
  ],
  focus: [8],
  program: c(`  char *argv[] = {"nosuch", 0};
  exec("nosuch", argv);
  printf("exec failed\\n");
`),
  output: true,
  question: {
    line: 8,
    text: 'What will Output show?',
    choices: [
      {value: 'A', label: 'Nothing',
        mistake: 'After exec nothing of the old program runs, whether it worked or not',
        head: 'You chose A, but `exec failed` shows.',
        text: 'Only a working `exec` replaces the program. This one failed, so the program went on.'},
      {value: 'B', output: 'exec failed', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`exec` failed and came back, so line 9 ran.'},
      {value: 'C', label: 'Nothing, because the program crashes',
        mistake: 'A failed exec stops the program',
        head: 'You chose C, but the program goes on.',
        text: 'A failed `exec` gives back -1, as any failed system call does, and the program goes on.'},
    ],
    none: {head: 'Output shows `exec failed`.',
      text: '`exec` failed and came back, so line 9 ran.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'There is no program named `nosuch`, so the kernel could not load it. The old program stayed, and `exec` gave back -1 to it.',
    'So line 9 ran. A line right after `exec` runs only when `exec` failed: that is the place to say so.',
  ],
  tries: ['Change both `nosuch` to `echo`. Guess what Output shows now, and then run the program.'],
  takeaway: 'An `exec` that fails comes back with -1, and the old program goes on after it.',
  fix: {
    lang: 'c',
    focus: [8],
    goal: ['Output should show this line, and the program should end with exit status 1:', {code: 'cannot run ehco'},
      'The program misspells `echo`, so its `exec` fails, and then the program ends with exit status 0 as if all went well. Add a line that says `cannot run ehco`, and end the program with exit status 1 after it.',
      {strong: 'The C here:', text: 'An exit status that is not 0 says that something went wrong: `exit(1);`.'}],
    program: c(`  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
`),
    expect: {out: 'cannot run ehco', status: 1},
    // With the right name, exec works: echo shows hi, and the lines after exec do not run.
    also: [{change: ['"ehco"', '"echo"'], expect: {out: 'hi'},
      general: 'Output is right here, but with the name spelt `echo` the program should show only `hi` from `echo`. Keep the `exec`, and put the new lines after it.'}],
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bexec\s*\(\s*"ehco"\s*,\s*argv\s*\))`, text: 'Keep `exec("ehco", argv)` as it is: the lesson is about what comes after an `exec` that fails.'},
      {source: String.raw`"echo"`, text: 'Keep the misspelt name `ehco`: the program should say what it does when `exec` fails.'},
    ],
    hints: [
      {phase: 'status', out: '^cannot run ehco\\n?$', text: 'Output is right, but the program ends with the wrong exit status. After the line, end it with `exit(1);`.'},
      {phase: 'status', out: '^$', status: 0, text: 'Nothing showed, and the program ended with exit status 0. After the `exec`, add a `printf` of `cannot run ehco`, and then `exit(1);`.'},
      {phase: 'status', out: '^$', text: 'Nothing showed. After the `exec`, add a `printf` of `cannot run ehco`, and then end the program with `exit(1);`.'},
      {phase: 'status', text: 'The program should end with exit status 1, which says that something went wrong. Put `exit(1);` after the line that says so.'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*1\s*\)\s*;[^]*\bexec\s*\(`, text: 'The program ends with `exit(1)` before it comes to `exec`. Put the `exec` first, and the new lines after it.'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*1\s*\)\s*;\s*printf`, text: '`exit(1)` ends the program before the `printf` comes. Put the `printf` first.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. After `exec` fails, the program goes on: put a `printf` of `cannot run ehco` right after the `exec`.'},
      {phase: 'output', out: '[A-Za-z]', text: 'Look at the words in Output. It should show exactly `cannot run ehco`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  exec("ehco", argv);\n', '  exec("ehco", argv);\n  printf("cannot run ehco\\n");\n  exit(1);\n']],
      why: 'The lines after `exec` run only when it failed, so they say so and end the program with exit status 1.'},
    pass: 'The lines after `exec` run only when it fails, and the exit status says that something went wrong.',
  },
};
