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
  id: 'ticks',
  title: 'sleep waits at least n ticks',
  objective: 'Say how long `sleep(n)` waits when other processes are busy.',
  intro: [
    'Here three children keep busy for 12 ticks, counted from `t0`. Meanwhile the parent asks to sleep 10 ticks on line 15, and then shows how many ticks have passed since `t0`.',
    {strong: 'The C here:', text: '`uptime()` gives back how many ticks the machine\u2019s clock has made since xv6 started. Time here is counted in the machine\u2019s own ticks, not in real seconds. `sleep(10)` asks to wait 10 ticks. `while (uptime() - t0 < 12)` with only `;` below it does nothing but test again and again: it keeps the child busy until 12 ticks have passed since `t0`. The `for` loop runs `fork()` 3 times, and each child ends inside the braces with `exit(0)`, so only the parent goes round the loop.'},
  ],
  focus: [15],
  program: c(`  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 12)
        ;
      exit(0);
    }
  }
  sleep(10);
  int t1 = uptime();
  printf("%d ticks\\n", t1 - t0);
`),
  output: true,
  question: {
    line: 15,
    text: 'The parent sleeps 10 ticks while three children are busy. What does it show?',
    choices: [
      {value: 'A', output: '10 ticks',
        mistake: 'sleep(n) wakes the process after exactly n ticks',
        head: 'You chose A, but Output shows `12 ticks`.',
        text: 'After 10 ticks the parent could run again, but the three busy children had the processor. The parent ran only when its turn came, 2 ticks later.'},
      {value: 'B', label: 'More than 10 ticks', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Output shows `12 ticks`. After 10 ticks the parent could run again, but it had to wait for its turn on the processor.'},
      {value: 'C', label: 'About 40 ticks',
        mistake: 'sleep counts only the ticks in which the process itself runs, so four processes make it four times as long',
        head: 'You chose C, but Output shows `12 ticks`.',
        text: '`sleep` counts the ticks of the machine\u2019s clock, whichever process runs. After 10 of them the parent could run again, and its turn came 2 ticks later.'},
    ],
    none: {head: 'Output shows `12 ticks`.',
      text: 'After 10 ticks the parent could run again, but it had to wait for its turn on the processor.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 15 put the parent to sleep, and it left the processor to the others. The three children wanted it: each was busy on line 10.',
    'When 10 ticks had passed, the parent could run again, but it had to wait for its turn, because the busy children wanted the processor too. Its turn came 12 ticks after `t0`.',
    '`sleep(10)` promises at least 10 ticks, never fewer. How many more depends on the other processes that want the processor.',
  ],
  tries: ['Change `k < 3` to `k < 0`, so that no child is made. Guess what Output shows now, and then run the program.'],
  takeaway: '`sleep(n)` waits at least n ticks. It can wait longer when other processes want the processor too.',
  fix: {
    lang: 'c',
    focus: [17],
    goal: ['Output should show this line:', {code: 'waited enough'},
      'The parent sleeps 5 ticks while three children are busy, and then checks that at least 5 ticks have passed. But line 17 tests for exactly 5. Make the test true whenever at least 5 ticks have passed.',
      {strong: 'The C here:', text: '`if (...)` runs the next line when its test is true, and `else` runs the line after it when the test is false. `==` tests whether two numbers are equal, and `>=` whether the first is at least the second.'}],
    program: c(`  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 == 5)
    printf("waited enough\\n");
  else
    printf("too soon\\n");
`),
    expect: {out: 'waited enough'},
    also: [
      // No busy children: the sleep takes exactly 5 ticks. A test for more than 5 does not fit.
      {change: ['k < 3', 'k < 0'], expect: {out: 'waited enough'},
        // With the for loop inside the child's braces, a child that never goes round it runs on into the parent's lines.
        hints: [{out: '^waited enough\\ntoo soon$', text: 'Output is right here, but the check also runs your program with no busy children, `k < 0`, and then Output shows both `waited enough` and `too soon`. Only one of them should show: keep `else` above the second `printf`, so that it runs only when the test is false.'},
          {out: '^waited enough(\\nwaited enough)+$', text: 'Output is right here, but the check also runs your program with no busy children, `k < 0`, and then Output shows `waited enough` more than once: a child ran the parent\u2019s lines too. Keep `fork()` inside the `for` loop, and `exit(0);` inside the child\u2019s braces, so that each child ends there.'}],
        general: 'Output is right here, but the check also runs your program with no busy children, `k < 0`, and then it should still show `waited enough`. It does not. With no busy children, `sleep(5)` after the loop waits exactly 5 ticks. Is the test true for 5 ticks too, and does `sleep(5);` stand after the loop, where it runs once?'},
      // A shorter sleep: about 3 ticks pass. A test that is always true does not fit.
      {change: ['sleep(5)', 'sleep(2)'], expect: {out: 'too soon'},
        general: 'Output is right here, but the check also runs your program with `sleep(2)` in place of `sleep(5)`, and then the parent waits less than 5 ticks, so it should show `too soon`. It does not. Let the test compare `t1 - t0` with 5, the ticks that the parent must wait at least.'},
    ],
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bsleep\(5\))`, text: 'Keep `sleep(5);` as it is: the check also runs your program with another number there.'},
      {source: String.raw`\bsleep\s*\([^]*\bsleep\s*\(`, text: 'Keep one `sleep(5);`, after the `for` loop: the check also runs your program with another number there.'},
      {source: String.raw`^(?<![^])(?![^]*\bk < 3;)`, text: 'Keep `k < 3` in the `for` loop: the check also runs your program with no busy children.'},
    ],
    hints: [
      {phase: 'output', out: '^too soon$', source: String.raw`\bt1\s*-\s*t0\s*==\s*5\b`, text: 'Output shows `too soon`: line 17 tests for exactly 5 ticks. The busy children made the sleep a little longer, so more than 5 ticks passed. `sleep(5)` promises at least 5. Test for that.',
        more: 'Make `==` on line 17 `>=`: `t1 - t0 >= 5` is true for 5 ticks and for more.'},
      {phase: 'output', out: '^too soon$', source: String.raw`\bt1\s*=\s*uptime\s*\(\s*\)\s*;[^]*\bsleep\s*\(`, text: 'Output shows `too soon`: `int t1 = uptime();` stands above `sleep(5);`, so it reads the clock before the sleep. Read `t1` after `sleep(5);`, when the parent has slept.'},
      {phase: 'output', out: '^too soon$', text: 'Output shows `too soon`. Is `t1` read after `sleep(5);`, does the test ask for at least 5 ticks, as `t1 - t0 >= 5` does, and does `waited enough` stand on the line after the `if`?'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;\s*\}\s*\}[^]*\bexit\s*\(\s*0\s*\)\s*;[^]*\bprintf\s*\(`, text: 'Output is empty: the `printf` lines stand after the parent\u2019s `exit(0);`. Nothing after `exit` runs. Put `exit(0);` back as the last line.'},
      {phase: 'output', out: '^waited enough\\n(waited enough|too soon)$', text: 'Output shows two lines. Only one of the two `printf` lines should run: keep `else` above the second.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['t1 - t0 == 5', 't1 - t0 >= 5']],
      why: '`sleep(5)` waits at least 5 ticks, and longer when other processes are busy, so the test asks for 5 or more.'},
    pass: 'The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.',
  },
};
