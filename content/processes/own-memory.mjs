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
  id: 'own-memory',
  title: 'Each process has its own memory',
  objective: 'Say whether a change in the child shows in the parent.',
  intro: [
    'The child gets a copy of the parent\u2019s memory, with every variable in it. Here the child changes its `x` to 2. Then the parent shows its `x`.',
    {strong: 'The C here:', text: '`if (fork() == 0) { ... }` runs the lines in its braces only in the child, where `fork` gives back 0. `wait(0)` waits until the child has ended; the 0 says that the parent does not need the child\u2019s exit status.'},
  ],
  focus: [9],
  program: c(`  int x = 1;
  if (fork() == 0) {
    x = 2;
    exit(0);
  }
  wait(0);
  printf("%d\\n", x);
`),
  output: true,
  question: {
    line: 13,
    text: 'The child set `x` to 2 before the parent shows it. What does the parent show?',
    choices: [
      {value: 'A', output: '2',
        mistake: 'Parent and child share one memory, so a change in one shows in the other',
        head: 'You chose A, but the parent shows 1.',
        text: 'The child changed its own copy of `x`. The parent\u2019s `x` stayed as it was.'},
      {value: 'B', output: '1', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The child changed its own copy of `x`, and the parent\u2019s stayed 1.'},
    ],
    none: {head: 'The parent shows 1.',
      text: 'The child changed its own copy of `x`, and the parent\u2019s stayed 1.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    '`fork` gave the child a copy of the parent\u2019s memory. From then on each process has its own `x`.',
    'Line 9 changed the child\u2019s `x` to 2. The parent\u2019s `x` is in other memory, so it stayed 1, and line 13 showed 1.',
    'So a child cannot hand a result to its parent through a variable. One way that works is the exit status, which the parent gets from `wait`.',
  ],
  tries: ['Put `printf("child: %d\\n", x);` under line 9. Guess what both processes show, and then run the program.'],
  takeaway: 'After `fork`, each process has its own memory. A change in one does not show in the other.',
  fix: {
    lang: 'c',
    focus: [11, 14],
    goal: ['Output should show this line:', {code: 'sum is 5'},
      'The child works out the sum, but the parent shows its own `sum`, which is still 0. Let the child send the sum as its exit status, and let the parent show that.',
      {strong: 'The C here:', text: '`exit(sum)` ends the process with the number in `sum` as its exit status. `wait(&status)` puts the child\u2019s exit status into `status`.'}],
    program: c(`  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(0);
  }
  wait(&status);
  printf("sum is %d\\n", sum);
`),
    expect: {out: 'sum is 5'},
    // Other numbers in the child: the parent must show what the child worked out.
    also: [{change: ['2 + 3', '4 + 4'], expect: {out: 'sum is 8'},
      general: 'Output is right here, but when the child works out `4 + 4` the parent should show 8, and it does not. Let the child send `sum`, and show what `wait` gives.'}],
    without: [
      {source: String.raw`^(?<![^])(?![^]*2 \+ 3)`, text: 'Keep `2 + 3` in the child: the check also runs your program with other numbers there.'},
      {source: String.raw`\bfork\s*\(\s*\)\s*==\s*0\s*\)\s*\{[^}]*\bexit\s*\(\s*0\s*\)`, out: '^sum is 5\\n?$', text: 'Output is right, but the child did not send the sum: the parent worked it out itself. End the child with `exit(sum)`, and let the parent show what `wait` puts into `status`.'},
      {source: String.raw`^(?<![^])(?![^]*\bfork\s*\(\s*\))`, text: 'Keep `fork()`: the child should work out the sum.'},
      {source: String.raw`^(?<![^])(?![^]*\bwait\s*\(\s*&\s*status\s*\))`, text: 'Keep `wait(&status)`: the parent gets the child\u2019s exit status from it.'},
      {source: String.raw`printf\s*\(\s*"sum is \d|%d\\n"\s*,\s*\d`, text: 'The number is typed into the program. Let the child send the sum with `exit(sum)`, and show what `wait` puts into `status`.'},
    ],
    hints: [
      {phase: 'status', text: 'The parent did not end with `exit(0)`. The child ends with `exit(sum)`, and the last line of the parent is `exit(0)`.'},
      {phase: 'output', out: '^$', text: 'Nothing showed: no process came to the `printf`. Is it still there, and does an `exit` end the parent before it?'},
      {phase: 'output', out: '^sum is 0$', source: String.raw`exit\s*\(\s*0\s*\)\s*;\s*\}[^]*wait`, text: 'The child still ends with `exit(0)`, so it sends 0, and the parent\u2019s `sum` is still 0 too. Which number should the child send?',
        more: 'End the child with `exit(sum)`, and let the parent show `status`.'},
      {phase: 'output', out: '^sum is 0$', text: 'The parent shows its own `sum`, which is still 0: the child changed only its own copy. Show `status`, where `wait` puts what the child sent.',
        more: 'Show `status` in the parent\u2019s `printf`, in place of `sum`.'},
      {phase: 'output', out: '[A-Za-z]', text: 'Look at the words in Output. It should show exactly `sum is 5`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['    sum = 2 + 3;\n    exit(0);', '    sum = 2 + 3;\n    exit(sum);'], ['printf("sum is %d\\n", sum)', 'printf("sum is %d\\n", status)']],
      why: 'The child sends its `sum` as its exit status, and `wait` puts it into the parent\u2019s `status`.'},
    pass: 'The child sent its result through its exit status, because the two processes do not share memory.',
  },
};
