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
  id: 'fork-result',
  title: 'Tell the child from the parent',
  objective: 'Say what `fork` gives back in each process.',
  intro: [
    '`fork()` makes a second process, the child, and both processes go on right after the call. But `fork` gives back a different number in each: 0 in the child, and the child\u2019s process ID in the parent.',
    {strong: 'The C here:', text: '`int pid = fork();` keeps what `fork` gives back in a variable named `pid`. `if (pid == 0) { ... }` runs the lines in its braces only when `pid` is 0.'},
  ],
  focus: [8],
  program: c(`  int pid = fork();
  if (pid == 0) {
    printf("I am the child\\n");
  }
`),
  output: true,
  question: {
    line: 9,
    text: 'Both processes come to line 8. What will Output show?',
    choices: [
      {value: 'A', output: 'I am the child\nI am the child',
        mistake: 'Both processes run the same lines, so both print',
        head: 'You chose A, but the line shows once.',
        text: 'Both processes come to line 8, but `pid` is not the same in both.'},
      {value: 'B', output: 'I am the child', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Only in the child is `pid` 0, so only the child runs line 9.'},
      {value: 'C', label: 'Nothing',
        mistake: 'fork gives back the same number in both processes, so the test is false in both',
        head: 'You chose C, but the line shows once.',
        text: 'In the child `fork` gives back 0, so the child runs line 9.'},
    ],
    none: {head: 'Output shows the line once.',
      text: 'Only in the child is `pid` 0, so only the child runs line 9.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Both processes came to line 8 with their own `pid`. In the child `fork` gave back 0, so the child ran line 9. In the parent `fork` gave back the child\u2019s process ID, 4 here, so the parent went past the braces.',
    'That is how a program gives its two processes different work: it looks at what `fork` gave back.',
  ],
  tries: ['Put `printf("pid is %d\\n", pid);` under line 7. Guess what the two processes show, and then run the program.'],
  takeaway: '`fork` gives back 0 in the child, and the child\u2019s process ID in the parent.',
  fix: {
    lang: 'c',
    focus: [8],
    goal: ['Output should show this line:', {code: 'I am 4'}, 'Here both processes show their process ID. Change the program so that only the child shows its line. The child is process 4.'],
    program: c(`  int pid = fork();
  printf("I am %d\\n", getpid());
`),
    expect: {out: 'I am 4'},
    without: [
      {source: String.raw`\bif\s*\([^)]*\bgetpid\s*\(`, text: 'This `if` chooses with `getpid()`. The lesson is about what `fork` gives back: choose with `pid`.'},
      {source: String.raw`^(?<![^])(?![^]*\bfork\s*\(\s*\))`, text: 'Keep `fork()`: the lesson is about telling its two processes apart.'},
      {source: String.raw`\bpid\s*=\s*0\s*\)`, out: '^$', text: '`pid = 0` puts 0 into `pid`, and then the `if` sees 0, which counts as false, so no process shows the line. To compare, write `==`.'},
      {source: String.raw`"I am \d|%d\\n"\s*,\s*\d+\s*\)`, text: 'The number is typed into the program. Let `getpid()` give it, and choose with `pid` which process shows the line.'},
    ],
    hints: [
      {phase: 'output', out: '^I am 3$', text: 'Only process 3 showed its line: that is the parent. In the parent `fork` gives back the child\u2019s ID. In which process does `fork` give back 0?',
        more: 'The child is the process in which `pid` is 0: `if (pid == 0)`.'},
      {phase: 'output', out: '^I am \\d+\\nI am \\d+$', text: 'Both processes still show their line. Put the `printf` inside an `if` that is true only in the child.',
        more: 'Put the `printf` in the braces of `if (pid == 0) { ... }`.'},
      {phase: 'output', out: '^I am 0$', text: 'Output shows `I am 0`: that is `pid`, what `fork` gave back in the child. The process ID comes from `getpid()`.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. The child, where `pid` is 0, should still show its line.'},
      {phase: 'output', out: '[A-Za-z]', text: 'Look at the words in Output. It should show exactly `I am 4`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  printf("I am %d\\n", getpid());\n', '  if (pid == 0) {\n    printf("I am %d\\n", getpid());\n  }\n']],
      why: 'In the child `fork` gave back 0, so only the child runs the `printf`.'},
    pass: 'Only the child got 0 from `fork`, so only the child showed its line.',
  },
};
