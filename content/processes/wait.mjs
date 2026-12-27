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
  id: 'wait',
  title: 'Wait for a child with wait',
  objective: 'Say what `wait` gives the parent.',
  intro: [
    'A parent can wait until its child has ended, with `wait`. Here the child ends at once with `exit(7)`: its exit status is 7.',
    {strong: 'The C here:', text: '`int status;` makes a variable named `status`. `wait(&status)` gets `&status`, the address of that variable, so that `wait` can put a number there. `printf("%d\\n", status)` writes the number in `status` where `%d` stands.'},
  ],
  focus: [12],
  program: c(`  int pid = fork();
  if (pid == 0) {
    exit(7);
  }
  int status;
  wait(&status);
  printf("%d\\n", status);
`),
  output: true,
  question: {
    line: 12,
    text: 'What does the parent show?',
    choices: [
      {value: 'A', output: '4',
        mistake: 'wait puts the child\u2019s process ID into status',
        head: 'You chose A, but Output shows 7.',
        text: '`wait` gives back the child\u2019s process ID, but into `status` it puts the child\u2019s exit status.'},
      {value: 'B', output: '7', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`wait` put the child\u2019s exit status, 7, into `status`.'},
      {value: 'C', output: '0',
        mistake: 'status is 0 until the program sets it',
        head: 'You chose C, but Output shows 7.',
        text: '`wait` put a number into `status`: the child\u2019s exit status.'},
    ],
    none: {head: 'Output shows 7.',
      text: '`wait` put the child\u2019s exit status, 7, into `status`.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 9 ended the child with exit status 7. Line 12 waited until the child had ended, and put its exit status into `status`. So line 13 showed 7.',
    '`wait` also gives back the process ID of the child that ended, 4 here. This program does not use that.',
    'The program\u2019s own exit status is its own `exit(0)` on line 14. The child\u2019s 7 is for the parent to read.',
  ],
  tries: ['Change `exit(7)` to `exit(42)`. Guess what the parent shows now, and then run the program.'],
  takeaway: '`wait` waits until a child has ended, and puts the child\u2019s exit status where you give its address.',
  fix: {
    lang: 'c',
    focus: [12],
    goal: ['Output should show this line:', {code: 'child ended with 3'}, 'The parent shows `status` before it has waited for the child. Change the program so that it shows the child\u2019s exit status.'],
    program: c(`  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  printf("child ended with %d\\n", status);
  wait(&status);
`),
    expect: {out: 'child ended with 3'},
    // The child's exit status changes: the parent must show what wait gave, not a typed number.
    also: [{change: ['exit(3)', 'exit(5)'], expect: {out: 'child ended with 5'},
      general: 'Output is right here, but with `exit(5)` in the child the parent should show 5, and it does not. Show what `wait` put into `status`.'}],
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bexit\s*\(\s*3\s*\))`, text: 'Keep `exit(3)` in the child: the check also runs your program with another number there.'},
      {source: String.raw`^(?<![^])(?![^]*\bwait\s*\(\s*&\s*status\s*\))`, text: 'Keep `wait(&status)`: the parent gets the child\u2019s exit status from it.'},
    ],
    hints: [
      {phase: 'status', source: String.raw`\bexit\s*\(\s*status\s*\)`, text: 'The parent ends with `exit(status)`, so it ends with the child\u2019s 3 too. End the parent with `exit(0)`.'},
      {phase: 'status', status: 3, text: 'The program ended with exit status 3, so the parent ran `exit(3)` too. Only the child should: keep `exit(3)` inside the braces of `if (pid == 0)`.'},
      {phase: 'status', text: 'The parent did not end with `exit(0)`. Only the child ends with `exit(3)`, and the last line of the parent is `exit(0)`.'},
      {phase: 'output', out: '^child ended with 0$', source: String.raw`printf[^;]*;[^]*\bwait\s*\(`, text: 'The `printf` comes before `wait`, so `status` still holds 0 there. Which line should run first?',
        more: 'Move `wait(&status);` above the `printf`.'},
      {phase: 'output', out: '^child ended with 0$', text: '`status` still holds 0. Does the child still end with `exit(3)`, and does `wait` come before the `printf`?'},
      {phase: 'output', out: '^child ended with -?\\d+$', text: 'That number is not the child\u2019s exit status. Show `status` after `wait(&status)` has filled it.'},
      {phase: 'output', out: '[A-Za-z]', text: 'Look at the words in Output. It should show exactly `child ended with 3`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  printf("child ended with %d\\n", status);\n  wait(&status);\n', '  wait(&status);\n  printf("child ended with %d\\n", status);\n']],
      why: 'Now the parent waits first, and `wait` puts 3 into `status` before the `printf` shows it.'},
    pass: 'The parent waited for the child, and then showed the exit status that `wait` gave it.',
  },
};
