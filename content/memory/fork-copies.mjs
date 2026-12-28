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

const WAIT = String.raw`\bwait\s*\(\s*0\s*\)\s*;`;

export default {
  id: 'fork-copies',
  title: 'Each process needs memory of its own',
  objective: 'Say why `fork` can fail when a process is large.',
  intro: [
    'Line 7 makes the process about 10 MB larger. The simulated computer has 16 MB of memory in all. Then line 8 calls `fork`.',
  ],
  focus: [8],
  program: c(`  sbrk(10000000);
  int pid = fork();
  printf("fork gave %d\\n", pid);
`),
  output: true,
  question: {
    line: 8,
    text: 'What will Output show?',
    choices: [
      {value: 'A', label: 'Two lines: `fork gave 0` from the child, and the child\u2019s ID from the parent',
        mistake: 'The child shares the parent\u2019s memory, so fork needs no more memory',
        head: 'You chose A, but only one line shows.',
        text: '`fork` must copy all of the parent\u2019s memory for the child, and 10 MB more did not fit.'},
      {value: 'B', output: 'fork gave -1', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'A copy of 10 MB did not fit, so `fork` made no child and gave back -1.'},
      {value: 'C', label: 'Nothing: xv6 stops the program',
        mistake: 'A process that is too large to copy is stopped',
        head: 'You chose C, but the program goes on.',
        text: '`fork` failed and gave back -1, as a failed system call does, and the program went on.'},
    ],
    none: {head: 'Output shows `fork gave -1`.',
      text: 'A copy of 10 MB did not fit, so `fork` made no child and gave back -1.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    '`fork` gives the child a copy of all of the parent\u2019s memory, as in lesson {own-memory}. Here that is 10 MB more, and only about 6 MB were free. So `fork` made no child, and gave back -1.',
    'Each process has memory of its own, so two processes of 10 MB need 20 MB.',
    'When a process has ended and its parent has waited for it, the kernel takes all of its memory back, also the memory that it never gave back with `sbrk`.',
  ],
  tries: ['Change 10000000 to 1000000, about 1 MB, on line 7. Guess what Output shows now, and then run the program.'],
  takeaway: '`fork` copies all of the parent\u2019s memory. Two processes need memory for two.',
  fix: {
    lang: 'c',
    focus: [17, 18],
    goal: ['Output should show these two lines:', {code: 'got it\ngot it'},
      'Two children each ask for 10 MB, and each says whether it got it. Change the program so that both get it. Keep the 10 MB.',
      {strong: 'The C here:', text: '`for (int i = 0; i < 2; i++) { ... }` runs the lines in its braces twice.'}],
    program: c(`  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\\n");
      else
        printf("got it\\n");
      exit(0);
    }
  }
  wait(0);
  wait(0);
`),
    expect: {out: 'got it\ngot it'},
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bsbrk\s*\(\s*10000000\s*\))`, text: 'Keep `sbrk(10000000)`: each child should get its 10 MB.'},
      {source: String.raw`^(?<![^])(?![^]*\bfork\s*\(\s*\))`, text: 'Keep `fork()`: two children should each ask for the memory.'},
      {source: String.raw`\bfork\s*\(\s*\)\s*==\s*0\s*\)\s*\{(?:(?!\n    \})[^])*\bexit\s*\(\s*(?!0\s*\))[^)]*\)`, text: 'Keep `exit(0);` as the last line of each child: a child that got its memory ends well, and says so with exit status 0.'},
      {source: String.raw`\bsbrk\s*\(\s*-`, text: 'Keep the children as they are: each takes its 10 MB and ends. Change when the parent makes the second child.'},
      {source: String.raw`^( *)if\s*\(\s*fork\s*\(\s*\)\s*==\s*0\s*\)\s*\{(?:(?!\n\1\}|\bexit\s*\()[^])*\n\1\}`, text: 'Keep `exit(0);` as the last line of the child: without it, the child goes on with the loop after its `printf`, and calls `fork` and `wait` itself, as the parent does.'},
    ],
    hints: [
      {phase: 'output', out: 'no memory', source: String.raw`\}\s*\}\s*${WAIT}`, text: '`no memory` showed. The parent makes both children before it waits, so both are alive at the same time, and two of 10 MB do not fit in 16 MB. Let the parent wait for the first child before it makes the second.',
        more: 'Move one `wait(0);` into the loop, right under the `}` of the `if`, and delete the other.'},
      {phase: 'output', out: 'no memory', text: '`no memory` showed: the first child\u2019s 10 MB were not back yet when the second child asked. The memory of a child comes back once it has ended and the parent has waited for it. Wait for the first child before the second is made.'},
      {phase: 'output', out: '^got it\\n?$', text: 'Only one child said `got it`. Two should: does the loop still run twice, and does each child still reach its `printf`?'},
      {phase: 'output', out: '^$', text: 'Nothing showed. Do the children still reach their `printf` before `exit(0)`?'},
      {phase: 'output', text: 'Output should show `got it` twice, once from each child. Put back the lines of the children as they were.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['    }\n  }\n  wait(0);\n  wait(0);\n', '    }\n    wait(0);\n  }\n']],
      why: 'The parent waits for each child before it makes the next one, so the first child\u2019s 10 MB are free again when the second asks.'},
    pass: 'The first child\u2019s memory came back when the parent waited for it, so the second child could have it.',
  },
};
