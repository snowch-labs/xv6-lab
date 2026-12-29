// SPDX-License-Identifier: MIT
// Lesson 11.3: the timer takes the processor away. usertrap() without its yield() for the timer:
// `order`'s busy parent keeps the processor until it waits, so `parent` prints before `child`.
import {USER_YIELD, KERNEL_YIELD, ORDER} from './parts.mjs';

// kerneltrap()'s body, from its `{` to the `}` that starts a line.
const IN = String.raw`(?:(?!\n\})[^])*`;
const KT = String.raw`\bkerneltrap\s*\(\s*\)\s*\{${IN}`;

export default {
  id: 'preempt',
  title: 'The timer takes the processor away',
  objective: 'Say what makes a busy process give up the processor, and what happens without it.',
  intro: [
    'The machine\u2019s timer goes off at each tick, and takes the running program into the kernel, to `usertrap()` in `kernel/trap.c`. There `devintr()` gives back 2 when it was the timer. The last lines of `usertrap()` then call `yield()`, before the way back to the program.',
    'Here those lines are gone. The page runs `order`: its parent adds up numbers for a few ticks, then prints `parent` and waits for its child. The child only prints `child` and exits.',
  ],
  focus: [1],
  program: `  // the timer's yield(): gone

  usertrapret();
`,
  kernel: {file: 'kernel/trap.c', from: USER_YIELD, programs: [{name: 'order', source: ORDER}], commands: ['order'], limit: 100},
  output: true,
  question: {
    text: 'With xv6 as it is, `order` shows `child`, then `parent`. What does it show with these lines?',
    choices: [
      {value: 'A', label: '`child`, then `parent`, as before',
        mistake: 'The kernel switches processes at each tick by itself',
        head: 'You chose A, but `parent` came first.',
        text: 'The timer still took the parent into the kernel at each tick, but nothing called `yield()`, so the parent went back to its numbers. The child waited until the parent slept in `wait()`.'},
      {value: 'B', label: '`parent`, then `child`', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Nothing made the busy parent give up the processor, so it ran until it slept in `wait()`. Only then did the child get its turn.'},
      {value: 'C', label: 'Nothing: the parent keeps the processor, and `order` never ends',
        mistake: 'Without the timer\u2019s `yield()`, no process ever gives up the processor',
        head: 'You chose C, but both lines came.',
        text: 'The parent kept the processor only until it called `wait()`. A process that sleeps gives it up, so the child ran then.'},
    ],
    none: {head: 'Output shows `parent`, then `child`.',
      text: 'Nothing made the busy parent give up the processor, so it ran until it slept in `wait()`. Only then did the child get its turn.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `order`. Then read Output.',
  why: [
    'The timer still went off at each tick while the parent added up numbers, and took it into `usertrap()`. But with no `yield()` there, the kernel went straight back to the parent. The child was RUNNABLE all that time; nothing gave it the processor.',
    'A process gives up the processor only through `sched()`: when it yields, when it sleeps, and when it exits. The parent printed `parent` and slept in `wait()`, and only then did `scheduler()` run the child. A process that never waits, such as one that loops for ever, would keep the processor for good, and its parent could not even kill it.',
    'With xv6\u2019s lines, the first tick in the parent\u2019s numbers makes it yield, and the child prints first. That is how the processes of Chapter 6 took turns. The machine has one processor, and its time is counted in its own ticks, not in real seconds.',
  ],
  tries: ['Put the lines back as `if(which_dev == 2)` and `yield();`, and run `order` again: the child prints first.'],
  takeaway: 'The timer takes the processor away: at each tick, the kernel calls `yield()` for the process that was running, in `usertrap()`, or in `kerneltrap()` when it was in the kernel. Without it, a process keeps the processor until it sleeps or exits.',
  fix: {
    lang: 'c',
    focus: [3, 4],
    goal: ['The timer also goes off while the kernel runs, and `kerneltrap()` in `kernel/trap.c` takes that interrupt. These are its last lines: they yield too, when a process was running. Now xv6 stops as it starts. Mend the lines, so that xv6 starts. The page then types `echo hi`, and runs `order` with xv6\u2019s `usertrap()`. Output shows:', {code: '$ echo hi\nhi\n$ order\nchild\nparent'}],
    program: `  // give up the CPU if this is a
  // timer interrupt.
  if(which_dev == 2 &&
     myproc()->state == RUNNING)
    yield();
`,
    lab: {file: 'kernel/trap.c', from: KERNEL_YIELD, programs: [{name: 'order', source: ORDER}], commands: ['echo hi', 'order'], limit: 100, expect: ['hi', 'child\nparent'],
      require: [
        {file: 'kernel/trap.c', source: String.raw`${KT}\byield\s*\(\s*\)`, text: 'Output is right, because `order`\u2019s parent spends its ticks in user mode. Still, keep the `yield()` in `kerneltrap()`: a process that runs a long time in the kernel must give up the processor at a tick too.'},
      ],
      hints: [
        {stage: 'panic', where: '^kerneltrap', text: 'The kernel stopped in `kerneltrap()` itself, on a load from address 0x18 (`stval`). `myproc()` gave 0: the timer went off while `scheduler()` ran, between two processes, and no process was running. `->state` then read the field at 0x18 of no process at all. Test that there is a process first.',
          more: 'Add `myproc() != 0 &&` before `myproc()->state == RUNNING`. `&&` stops at the first test that is false, so `->state` is read only when there is a process.'},
        {stage: 'panic', message: '^sched running', text: '`panic: sched running`: a process called `yield()` that was not RUNNING. Keep the test `myproc()->state == RUNNING`.'},
        {stage: 'panic', text: 'The kernel stopped as it started. The timer can go off when no process is running: `myproc()` then gives 0. Test for that before `myproc()->state`.'},
        {stage: 'run', command: 'order', out: '^(?!child\\nparent|parent\\nchild)', file: 'kernel/trap.c', source: String.raw`${KT.slice(0, -IN.length)}(?!${IN}\bwhich_dev\s*==\s*2\b)`, text: '`order`\u2019s two lines came mixed, letter by letter. Each letter that a program prints is a `write` of its own, and while the kernel wrote one, a device\u2019s interrupt came, the console\u2019s, and made the writer yield. `devintr()` gives 2 only for the timer: yield only then, with `which_dev == 2`.'},
        {stage: 'run', command: 'order', out: '^parent\\nchild', text: '`order` showed `parent` first: the timer did not take the processor from the busy parent. `kerneltrap()` is not on that path; did `usertrap()` or `yield()` change?'},
        {stage: 'boot', text: 'It did not reach the shell. Does the test still call `yield()` only for the timer (`which_dev == 2`), when there is a process, and when it is RUNNING?'},
      ]},
    solution: {change: [['  if(which_dev == 2 &&\n', '  if(which_dev == 2 &&\n     myproc() != 0 &&\n']],
      why: 'The timer can go off while `scheduler()` runs, with no process; `myproc() != 0` comes first, so that `->state` is read only when there is one.'},
    pass: 'The timer takes the processor from a process in the kernel too, and does nothing while `scheduler()` runs between processes.',
  },
};
