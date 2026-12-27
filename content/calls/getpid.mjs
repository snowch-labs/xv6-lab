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
  id: 'getpid',
  title: 'Ask the kernel for a number: getpid',
  objective: 'Say what `getpid` gives back.',
  intro: [
    'A system call can give something back. `getpid()` asks the kernel for the number of the process that calls it, its process ID.',
    {strong: 'The C here:', text: 'In `printf("%d\\n", getpid())`, `%d` marks the place in the text where `printf` writes the number that comes after the text. Here that number is what `getpid()` gives back.'},
  ],
  focus: [7, 8],
  program: c(`  printf("%d\\n", getpid());
  printf("%d\\n", getpid());
`),
  output: true,
  question: {
    line: 8,
    text: 'Line 7 and line 8 both ask for the process ID. What will Output show?',
    choices: [
      {value: 'A', label: 'Two different numbers',
        mistake: 'Each call gets a new number',
        head: 'You chose A, but both numbers are the same.',
        text: 'The kernel keeps one number for each process. Both calls come from the same process.'},
      {value: 'B', label: 'The same number twice', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Both calls come from the same process, so both get its number.'},
      {value: 'C', output: '1\n2',
        mistake: 'getpid counts the calls',
        head: 'You chose C, but both numbers are the same.',
        text: '`getpid` does not count calls. It gives the number of the process that calls it.'},
    ],
    none: {head: 'Output shows the same number twice.',
      text: 'Both calls come from the same process, so both get its number.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Both lines show 3. The kernel keeps one number for each process, and the number does not change while the process runs. Both calls came from the same process, so both got the same number.',
    'xv6 numbers processes from 1, in the order that it makes them. Process 1 is `init`, the first program. Process 2 is the shell, which starts other programs. The shell made process 3 to run this program.',
  ],
  tries: ['Run the program again. Guess first whether the number changes.'],
  takeaway: 'A system call can give back a number. `getpid` gives the number of the process that calls it, and the number stays the same while the process runs.',
  fix: {
    lang: 'c',
    focus: [7],
    goal: ['Output should show this line:', {code: 'my number is 3'}, 'This program shows a number that someone typed in. Change it so that it shows the process ID that the kernel gives.'],
    program: c(`  printf("my number is %d\\n", 7);
`),
    expect: {out: 'my number is 3'},
    without: [
      {source: String.raw`\bgetpid\b(?!\s*\()`, text: '`getpid` without brackets only names the function, and does not call it. A call needs brackets: `getpid()`.'},
      {source: String.raw`^(?<![^])(?![^]*\bgetpid\s*\(\s*\))`, text: 'There is no `getpid()` in the program. Ask the kernel for the number with `getpid()`.'},
      {source: String.raw`"my number is \d|%d\\n"\s*,\s*-?\d+\s*\)`, text: 'The number is typed into the program, so it is the same for every process. Let `getpid()` give it.'},
    ],
    hints: [
      {phase: 'output', source: String.raw`getpid\s*\(\s*\)\s*[-+*/]`, text: 'Give `printf` the number just as `getpid()` gives it back, with nothing added or taken away.'},
      {phase: 'output', source: String.raw`%d\\n"\s*\)`, text: 'The text has `%d`, but `printf` gets no number after the text. Give it `getpid()` after the text, with a comma between them.'},
      {phase: 'output', out: '^my number is \\n?$', text: 'The number is missing. The text needs `%d` where `printf` should write it, and `getpid()` after the text.'},
      {phase: 'output', out: '[A-Za-z]', text: 'Look at the words in Output. The line should be exactly `my number is` and then the number.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['%d\\n", 7)', '%d\\n", getpid())']],
      why: '`getpid()` asks the kernel, and `printf` writes the answer where `%d` stands.'},
    pass: 'The number comes from the kernel, so it is right for any process.',
  },
};
