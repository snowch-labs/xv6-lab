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
  id: 'turns',
  title: 'Processes take turns',
  objective: 'Say how the output of two busy processes mixes, and why a program must not count on it.',
  intro: [
    'Here two children print a letter 200 times each: the first `A`, the second `B`. The parent waits for both.',
    {strong: 'The C here:', text: '`for (int i = 0; i < 200; i++)` runs the line below it 200 times. `printf("A")` writes one `A`, with no line end. `wait(0)` waits until a child has ended, and does not keep its exit status. Two of them wait for two children.'},
  ],
  focus: [9, 14],
  program: c(`  if (fork() == 0) {
    for (int i = 0; i < 200; i++)
      printf("A");
    exit(0);
  }
  if (fork() == 0) {
    for (int i = 0; i < 200; i++)
      printf("B");
    exit(0);
  }
  wait(0);
  wait(0);
  printf("\\n");
`),
  output: true,
  question: {
    line: 9,
    text: 'Both children are busy printing. What does Output show?',
    choices: [
      {value: 'A', label: 'All 200 `A`, then all 200 `B`',
        mistake: 'A process keeps the processor until it ends',
        head: 'You chose A, but the letters are mixed.',
        text: 'The first child did not keep the processor until it ended. The kernel took it away after a while, and the second child had a turn.'},
      {value: 'B', label: '`A` and `B` mixed, in long runs', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Each child printed for a while, and then the other had a turn.'},
      {value: 'C', label: '`ABAB\u2026`, one letter each in turn',
        mistake: 'Processes take turns after each call or each line',
        head: 'You chose C, but the letters come in long runs.',
        text: 'A turn is not one `printf`. Each child printed many letters before the kernel let the other one run.'},
    ],
    none: {head: 'Output shows `A` and `B` mixed, in long runs.',
      text: 'Each child printed for a while, and then the other had a turn.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'This machine has one processor, so two processes take turns but never run at the same moment.',
    'Both children could run. At each tick of its clock the kernel takes the processor from the process that runs, and gives it to the next one that can run. So each child printed a run of letters, and then the other one had a turn.',
    'The program does not choose where a turn ends: the clock does. Another machine, or more processes, would mix the letters in other places. Here the parent did not need the processor: it was waiting on line 17.',
  ],
  tries: ['Change both `200` to `20`. Guess whether the letters still mix, and then run the program.'],
  takeaway: 'Processes that can run take turns on the processor, and the kernel decides when a turn ends. A program must not count on their order.',
  fix: {
    lang: 'c',
    focus: [14],
    goal: ['Output should show this line:', {code: 'got 3'},
      'Each child ends with a number as its exit status, 1 and 2. The parent should add both numbers and show the sum. But it waits once, so it gets only the child that ends first, whichever that is. Wait for both children, and add their two exit statuses.',
      {strong: 'The C here:', text: '`int s, t;` makes two variables, `s` and `t`. `wait(&s)` puts the exit status of a child that has ended into `s`. `s + t` adds the two.'}],
    program: c(`  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  wait(&s);
  printf("got %d\\n", s);
`),
    expect: {out: 'got 3'},
    also: [
      // Another exit status: the parent must add what wait gave, not a typed number.
      {change: ['exit(1)', 'exit(5)'], expect: {out: 'got 7'},
        general: 'Output is right here, but when the first child ends with `exit(5)` the parent should show 7, and it does not. Add the two exit statuses that `wait` gives.'},
      // The other order: without its sleep, the first child ends first.
      {change: ['    sleep(2);\n', ''], expect: {out: 'got 3'},
        general: 'Output is right here, but without the first child\u2019s `sleep(2)` the children end in the other order, and the parent should still show 3. It does not. Do not count on which child ends first: wait for both, and add both exit statuses.'},
    ],
    without: [
      {source: String.raw`^(?<![^])(?![^]*\{\n    sleep\(2\);\n    exit\(1\);)`, text: 'Keep the first child as it is, `sleep(2);` and then `exit(1);`: the check also runs your program with other lines there.'},
      {source: String.raw`^(?<![^])(?![^]*\bexit\s*\(\s*2\s*\))`, text: 'Keep `exit(2)` in the second child.'},
      {source: String.raw`\bgot 3\b`, text: 'Let the program add the exit statuses that `wait` gives, and not show a number that you typed.'},
    ],
    hints: [
      {phase: 'output', out: '^got 2$', source: String.raw`^(?<![^])(?![^]*\bwait\s*\([^]*\bwait\s*\()`, text: 'Output shows `got 2`: the parent waited once, and got the child that ended first, the one with `exit(2)`. The other child was still asleep. Wait for each child, and add the two exit statuses.',
        more: 'Wait twice, `wait(&s);` and then `wait(&t);`, with `int s, t;` above them, and then show `s + t`.'},
      {phase: 'output', out: '^got [124]$', source: String.raw`\bwait\s*\([^]*\bwait\s*\(`, text: 'The parent waits more than once, but Output does not show the two exit statuses added. Does each `wait` put its status into its own variable, and does the `printf` come after both waits, and show the two added?'},
      {phase: 'output', out: '^got -?\\d+$', text: 'The sum is not 3. Does the parent wait twice, keep each exit status in its own variable, and show the two added?'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*\bprintf\s*\(`, text: 'Output is empty: the `printf` stands after the parent\u2019s `exit(0);`. Nothing after `exit` runs. Put `exit(0);` back as the last line.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  int s;\n  wait(&s);\n  printf("got %d\\n", s);\n', '  int s, t;\n  wait(&s);\n  wait(&t);\n  printf("got %d\\n", s + t);\n']],
      why: 'The parent waits for both children, in whichever order they end, and adds both exit statuses.'},
    pass: 'The parent now waits for both children, so the sum is right whichever child ends first.',
  },
};
