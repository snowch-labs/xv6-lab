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
  id: 'kill',
  title: '`kill` marks a process',
  objective: 'Say when a process that `kill` names ends, and with what exit status.',
  intro: [
    'Here the child sleeps 20 ticks, and then prints. The parent does not wait that long: after 2 ticks it kills the child on line 14, and shows the child\u2019s exit status.',
    {strong: 'The C here:', text: '`kill(pid)` asks the kernel to end the process with the ID `pid`. It gives back 0, or -1 when there is no such process.'},
  ],
  focus: [14],
  program: c(`  int pid = fork();
  if (pid == 0) {
    sleep(20);
    printf("child: woke\\n");
    exit(0);
  }
  sleep(2);
  kill(pid);
  int status;
  wait(&status);
  printf("status %d\\n", status);
`),
  output: true,
  question: {
    line: 14,
    text: 'The parent kills the child while the child sleeps. What does Output show?',
    choices: [
      {value: 'A', output: 'child: woke\nstatus 0',
        mistake: 'kill waits until the sleep is over, and the child ends by itself',
        head: 'You chose A, but Output shows only `status -1`.',
        text: 'The child did not finish its sleep, and line 10 never ran. It ended with exit status -1.'},
      {value: 'B', output: 'status -1', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The child ended before it got back to its own lines, with exit status -1.'},
      {value: 'C', label: 'Nothing: the parent waits for ever',
        mistake: 'A process that sleeps cannot be killed',
        head: 'You chose C, but Output shows `status -1`.',
        text: 'A sleeping process can be killed. The child ended with exit status -1, and the parent\u2019s `wait` gave that back.'},
    ],
    none: {head: 'Output shows `status -1`.',
      text: 'The child ended before it got back to its own lines, with exit status -1.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    '`kill` on line 14 did not end the child itself. It marked the child as killed, and, because the child was asleep, it woke it up. Then it gave back to the parent.',
    'This machine has one processor, so the child could run only when its turn came: here, while the parent waited on line 16.',
    'When the child ran again, it was still in the kernel. The kernel saw the mark before it let the child go back to its own lines, and ended it as if it had called `exit(-1)`. So line 10 never ran, and `wait` gave the parent -1.',
    'A process ends at its next chance, the next time it is in the kernel. A busy process that never calls the kernel is there at least at each tick of the clock.',
  ],
  tries: ['Change `kill(pid);` to `kill(pid + 1);`, an ID that no process has here. Guess what Output shows now, and then run the program.'],
  takeaway: '`kill` marks a process and wakes it if it sleeps. The process ends at its next chance, as if it had called `exit(-1)`.',
  fix: {
    lang: 'c',
    focus: [13, 14],
    goal: ['Output should show this line:', {code: 'ended with -1'},
      'This child never ends by itself. The parent should end it, and then show its exit status. But the program does not end. Change the order of two lines.',
      {strong: 'The C here:', text: '`for (;;)` with only `;` below it goes round for ever, doing nothing.'}],
    program: c(`  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  wait(&s);
  kill(pid);
  printf("ended with %d\\n", s);
`),
    expect: {out: 'ended with -1'},
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bfor\s*\(\s*;\s*;\s*\)\s*;)`, text: 'Keep the child\u2019s `for (;;)` loop, with `;` below it: the parent should end the child with `kill`.'},
      {source: String.raw`\bpid\s*==\s*0\s*\)\s*\{(?:(?!\n  \})[^])*\bexit\s*\(`, text: 'Let the child go round its loop, with no `exit` in it: the parent should end it with `kill`.'},
      {source: String.raw`\bended with -1`, text: 'Let the program show the exit status that `wait` gives, and not a number that you typed.'},
    ],
    hints: [
      {phase: 'endless', source: String.raw`^(?<![^])(?![^]*\bkill\s*\()`, text: 'The program did not end: nothing ends the child, and the parent waits for it. Call `kill(pid);` before the parent waits.'},
      {phase: 'endless', source: String.raw`\bwait\s*\([^]*\bkill\s*\(`, text: 'The program did not end. The parent waits, with `wait(&s);`, for a child that never ends by itself, so it never comes to `kill(pid);` below it. Kill the child first, and then wait for it.',
        more: 'Move `kill(pid);` above `wait(&s);`.'},
      {phase: 'endless', text: 'The program did not end. Does the parent call `kill(pid)` before `wait(&s)`, and does it kill the child, `pid`?'},
      {phase: 'output', out: '^ended with ', source: String.raw`\bprintf\s*\([^]*\bwait\s*\(`, text: 'The `printf` comes before `wait`, so `s` does not hold the child\u2019s exit status yet. Show it after `wait(&s);`.'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*\bprintf\s*\(`, text: 'Output is empty: the `printf` stands after the parent\u2019s `exit(0);`. Nothing after `exit` runs. Put `exit(0);` back as the last line.'},
      {phase: 'output', out: '^ended with -?\\d+$', text: 'That is not the child\u2019s exit status after `kill`. Kill the child, wait for it with `wait(&s);`, and then show `s`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  wait(&s);\n  kill(pid);\n', '  kill(pid);\n  wait(&s);\n']],
      why: '`kill` marks the busy child, which ends at its next chance, and then `wait` gives its exit status, -1.'},
    pass: 'The parent killed the child first, and then `wait` gave the killed child\u2019s exit status, -1.',
  },
};
