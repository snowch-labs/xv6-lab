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
  id: 'asleep',
  title: 'A waiting process sleeps',
  objective: 'Say what state a process is in while it waits, and what wakes it.',
  intro: [
    'Here the parent waits for its child on line 14. The child sleeps 2 ticks, and then calls `getpid()` on line 10.',
    {strong: 'What the page shows:', text: 'After the run, below Output, the page shows the kernel\u2019s table of processes as it was when the child called `getpid()`: each process\u2019s ID, its name, its state and its parent. The parent is process 3, the child process 4.'},
  ],
  focus: [14],
  program: c(`  int pid = fork();
  if (pid == 0) {
    sleep(2);
    int me = getpid();
    printf("child: %d\\n", me);
    exit(0);
  }
  wait(0);
  printf("parent: done\\n");
`),
  output: true,
  processes: true,
  question: {
    line: 14,
    text: 'While the child calls `getpid()`, the parent is in `wait`. What state is the parent in?',
    choices: [
      {value: 'A', label: 'Running: it tests again and again whether the child has ended',
        mistake: 'wait is a loop that keeps the processor busy',
        head: 'You chose A, but the table shows the parent, process 3, `sleeping`.',
        text: 'The parent did not run while it waited. The kernel put it to sleep, and only the child, process 4, was running.'},
      {value: 'B', label: 'Runnable: it waits for its turn on the processor',
        mistake: 'A waiting process waits only for the processor',
        head: 'You chose B, but the table shows the parent, process 3, `sleeping`.',
        text: 'A runnable process could run, and waits for its turn. The parent could not: no child had ended yet. So the kernel put it to sleep.'},
      {value: 'C', label: 'Sleeping, until its child ends', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'The table shows the parent, process 3, `sleeping`, and the child, process 4, `running`.'},
    ],
    none: {head: 'The table shows the parent, process 3, `sleeping`.',
      text: 'The child, process 4, was `running`.'},
  },
  run: 'Choose Run. Then read Output, and the table of processes below it.',
  why: [
    'On line 14, `wait` found no child that had ended. So the kernel put the parent to sleep: it does not run, and it takes no turns, until it is woken.',
    'When the child ended on line 12, the kernel woke the parent. The parent could run again. Its `wait` found the ended child, and gave back. Then line 15 ran.',
    'Processes 1 and 2 are xv6\u2019s own: `init`, and the shell `sh`, which started the program. Each of them was asleep in its own `wait`. The program\u2019s processes are named `workbench`, after the program\u2019s file.',
    {head: 'The states in the table'},
    {table: {head: ['State', 'The process'], rows: [
      ['`running`', 'has the processor now'],
      ['`runnable`', 'could run, and waits for its turn'],
      ['`sleeping`', 'waits for something, and is woken when it happens'],
      ['`zombie`', 'has ended, and waits for its parent\u2019s `wait`'],
    ]}},
  ],
  tries: ['Put `getpid();` above `wait(0);`, so that the parent calls `getpid()` first. Guess what the table shows for the parent and the child now, and then run the program.'],
  takeaway: 'A process that waits in the kernel, in `wait`, `sleep` or a pipe\u2019s `read`, sleeps, and takes no turns on the processor. The kernel wakes it when what it waits for happens.',
  fix: {
    lang: 'c',
    focus: [15],
    goal: ['Output should show this line:', {code: 'a: 1'},
      'The parent should show the exit status of the child `a`. But `wait` gives back when any child has ended, and here the other child ends first. Let the parent wait again until the child that ended is `a`.',
      {strong: 'The C here:', text: '`wait(&s)` gives back the process ID of the child that ended. `!=` tests whether two numbers differ. `while (...)` with only `;` below it tests again and again, until its test is false.'}],
    program: c(`  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  wait(&s);
  printf("a: %d\\n", s);
`),
    expect: {out: 'a: 1'},
    also: [
      // Another exit status for a: the parent must show what wait gave, not a typed number.
      {change: ['exit(1)', 'exit(7)'], expect: {out: 'a: 7'},
        general: 'Output is right here, but when `a` ends with `exit(7)` the parent should show 7, and it does not. Show the exit status that `wait` gave for `a`.'},
      // The other order: without its sleep, a ends first. A second wait would then get the other child.
      {change: ['    sleep(5);\n', ''], expect: {out: 'a: 1'},
        general: 'Output is right here, but without `sleep(5)` in `a`, `a` ends first, and the parent should still show 1. It does not. Do not count on the order: test the ID that `wait` gives back.'},
    ],
    without: [
      {source: String.raw`^(?<![^])(?![^]*\{\n    sleep\(5\);\n    exit\(1\);)`, text: 'Keep the child `a` as it is, `sleep(5);` and then `exit(1);`: the check also runs your program with other lines there.'},
      {source: String.raw`^(?<![^])(?![^]*\bexit\s*\(\s*2\s*\))`, text: 'Keep `exit(2)` in the other child.'},
      {source: String.raw`"a: 1`, text: 'Let the program show the exit status that `wait` gives, and not a number that you typed.'},
    ],
    hints: [
      {phase: 'endless', source: String.raw`\bwhile\b`, text: 'The program did not end. When a process has no child left, `wait` gives back -1 at once, so a loop that waits for `a` goes round for ever in any process that is not `a`\u2019s parent. Does only the parent run the loop, and does the loop stop when `wait` gives back `a`, as `while (wait(&s) != a)` does?'},
      {phase: 'output', out: '^a: 2$', source: String.raw`^(?<![^])(?![^]*[!=]=\s*a\b)(?![^]*\ba\s*[!=]=(?!\s*0\b))`, text: 'Output shows `a: 2`: `wait` gave back the other child, which ended first, while `a` was still asleep. Look at the ID that `wait` gives back, and wait again until it is `a`.',
        more: 'In place of `wait(&s);`, write `while (wait(&s) != a)` and, below it, `;`.'},
      {phase: 'output', out: '^a: 2$', text: 'Output shows the other child\u2019s exit status. Does the parent wait again until `wait` gives back `a`, and show `s` after that?'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*\bprintf\s*\(`, text: 'Output is empty: the `printf` stands after the parent\u2019s `exit(0);`. Nothing after `exit` runs. Put `exit(0);` back as the last line.'},
      {phase: 'output', out: '^a: -?\\d+$', text: 'That is not the exit status of `a`. Wait until `wait` gives back `a`, and then show `s`, where that `wait` put `a`\u2019s exit status.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  wait(&s);\n', '  while (wait(&s) != a)\n    ;\n']],
      why: '`wait` gives back the ID of the child that ended, so the loop waits again until that child is `a`, in whichever order the children end.'},
    pass: 'The parent waited until `wait` gave back `a`, so it shows `a`\u2019s exit status whichever child ends first.',
  },
};
