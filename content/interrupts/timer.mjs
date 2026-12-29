// SPDX-License-Identifier: MIT
// Lesson 10.1: the timer makes ticks, when interrupts are on. The timer's interrupt runs clockintr(),
// which counts ticks. While interrupts are off, it waits, and only one can wait.
import {UPTIME, SLEEP, up} from './parts.mjs';
import {c} from '../traps/parts.mjs';

// The fix: sys_sleep() as a busy wait, with the timer kept out.
const given = `  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  while(ticks - ticks0 < n)
    ;
  intr_on();
`;
// A program that sleeps for 3 ticks, and says whether 3 ticks passed.
const s = c(`  int t = uptime();
  sleep(3);
  if(uptime() - t >= 3)
    printf("slept\\n");
  else
    printf("too short\\n");
`);
// Interrupts turned off, and not on again before the wait.
const OFF = String.raw`\bintr_off\s*\(\s*\)\s*;(?![^]*\bintr_on\s*\(\s*\)\s*;[^]*\bwhile\s*\()`;

export default {
  id: 'timer',
  title: 'The timer\u2019s ticks',
  objective: 'Say what the timer\u2019s interrupt does in the kernel, and what happens while interrupts are off.',
  intro: [
    'The machine has a timer, which goes off at a fixed rate: each time is a tick. As lesson {ecall} showed, the tick reaches the kernel as an interrupt, with `scause` 0x8000000000000001. The kernel then runs `clockintr()` in `kernel/trap.c`, which adds 1 to the counter `ticks`. `uptime()` gives `ticks` back.',
    'The kernel can turn interrupts off for a while, with `intr_off()`, and on again with `intr_on()`. These lines stand in for the body of `sys_uptime()` in `kernel/sysproc.c`. They spin for a while with interrupts off, and print how many ticks passed, before and after `intr_on()`.',
    {strong: 'The C here:', text: '`uint` is an unsigned `int`. `ticks - t0` is how many ticks were counted since line 2.'},
  ],
  focus: [1, 7],
  program: `  intr_off();
  uint t0 = ticks;
  int i = 0;
  while(i < 1000000)
    i++;
  printf("%d\\n", ticks - t0);
  intr_on();
  printf("%d\\n", ticks - t0);
  xticks = ticks;
`,
  kernel: {file: 'kernel/sysproc.c', from: UPTIME, programs: [{name: 'up', source: up}], commands: ['up'], limit: 100},
  output: true,
  question: {
    text: 'The page runs `up`, which calls `uptime()`. With interrupts on, the loop of lines 3 to 5 lasts 4 ticks. What will lines 6 and 8 print?',
    choices: [
      {value: 'A', label: '4, then 4: the timer goes on, so the kernel counts every tick',
        mistake: 'Ticks are counted whether interrupts are on or off',
        head: 'You chose A, but line 6 printed 0.',
        text: 'The timer went on, but its interrupt could not come in while interrupts were off, so `clockintr()` did not run, and `ticks` stayed as it was.'},
      {value: 'B', label: '0, then 4: the ticks that were missed come in as soon as interrupts are on',
        mistake: 'Missed interrupts queue up, and each is counted later',
        head: 'You chose B, but line 8 printed 1.',
        text: 'Only one interrupt of the timer can wait. It came in at `intr_on()`, and the other ticks were lost.'},
      {value: 'C', output: '0\n1', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'With interrupts off, no tick was counted. One interrupt of the timer waited, and it came in at `intr_on()`.'},
    ],
    none: {head: 'Line 6 printed 0, and line 8 printed 1.',
      text: 'With interrupts off, no tick was counted. One interrupt of the timer waited, and it came in at `intr_on()`.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `up`. Then read Output.',
  why: [
    'The timer went off about four times while the loop ran. Each time, xv6\u2019s timer code, which runs in machine mode, set a bit that asks the kernel for an interrupt: the bit SSIP in the register `sip`. The processor gives the kernel that interrupt only when interrupts are on, and `intr_off()` had turned them off: it clears the bit SIE in `sstatus`. So `clockintr()` did not run, and line 6 printed 0.',
    '`intr_on()` sets SIE again. The bit SSIP was still set, so the interrupt came at once: `devintr()` called `clockintr()`, which did `ticks++`, and line 8 printed 1.',
    'Only 1: SSIP is one bit, not a count. The other ticks were lost for good. So the kernel keeps interrupts off only for a few lines at a time.',
    '`clockintr()` also wakes every process that waits in `sleep(n)`. `sleep(n)` waits until `ticks` has grown by n (lesson {ticks}). Here a tick is a number of the machine\u2019s own cycles, not a real length of time.',
  ],
  tries: ['Take out line 1, and run it again. Guess first: what do lines 6 and 8 print now?'],
  takeaway: 'Each tick of the timer is an interrupt, and `clockintr()` counts it in `ticks`. While interrupts are off, no tick is counted: one interrupt waits, and it comes in when they are on again.',
  fix: {
    lang: 'c',
    focus: [3, 7],
    goal: ['These lines stand in for the body of `sys_sleep()`, after it has read `n`. They wait until `n` ticks have passed, by looking at `ticks` again and again. With them, `sleep(3)` never ends. Mend the lines, so that the page can run `s`, which sleeps for 3 ticks and checks that they passed. Output shows:', {code: 'slept'},
      {strong: 'The C here:', text: 'A `while` with only `;` as its body runs its test again and again, until it is false.'}],
    program: given,
    lab: {file: 'kernel/sysproc.c', from: SLEEP, programs: [{name: 's', source: s}], commands: ['s'], limit: 100, expect: ['slept'],
      hints: [
        {stage: 'endless', file: 'kernel/sysproc.c', source: OFF, text: 'The loop waits for `ticks` to grow, but interrupts are off from `intr_off()` until after the loop. The timer\u2019s interrupt cannot come in, so `clockintr()` never adds 1 to `ticks`.',
          more: 'Turn interrupts on before the loop: move `intr_on();` up, before `while`.'},
        {stage: 'endless', text: 'Interrupts must be on while the loop waits, and the loop must end once `ticks - ticks0` is `n`.'},
        {stage: 'run', out: 'too short', text: '`sleep(3)` came back before 3 ticks had passed. Keep `ticks0 = ticks;` before the loop, and the loop itself: it must wait while `ticks - ticks0 < n`.'},
        {stage: 'boot', text: 'It did not reach the shell. Keep the loop as it was, and only move `intr_on();`.'},
        {stage: 'panic', text: 'The kernel stopped. Keep the loop as it was, and only move `intr_on();` before it.'},
      ]},
    solution: {change: [['  ticks0 = ticks;\n', '  ticks0 = ticks;\n  intr_on();\n'], ['    ;\n  intr_on();\n', '    ;\n']],
      why: 'The loop waits for `ticks` to grow, and only the timer\u2019s interrupt makes it grow, so interrupts must be on while it waits.'},
    pass: 'Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6\u2019s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.',
  },
};
