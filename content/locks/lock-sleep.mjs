// SPDX-License-Identifier: MIT
// Lesson 12.4: a process may not give up the processor while it holds a spin lock (`panic: sched
// locks`), but it may hold a sleep lock while it waits. The fix turns a spin lock around a read, which
// may wait for the console or the disk, into a sleep lock.
import {c, NAP, READ} from './parts.mjs';

const nap = c(`  int t = uptime();
  sleep(1);
  printf("%d\\n", uptime() - t);
`);
// The fix: one read at a time, kept with a spin lock.
const oneRead = kind => kind === 'spin' ? `  static struct spinlock one;
  acquire(&one);
  int r = fileread(f, p, n);
  release(&one);
  return r;
` : '';
const BODY = String.raw`\bsys_read\s*\(\s*void\s*\)\s*\{(?:(?!\n\})[^])*`;
const SLEEPLOCK = String.raw`\bstatic\s+struct\s+sleeplock\s+one\s*;`;
const TAKES = String.raw`\bacquiresleep\s*\(\s*&\s*one\s*\)\s*;(?:(?!\n\})[^])*\bfileread\s*\((?:(?!\n\})[^])*\breleasesleep\s*\(\s*&\s*one\s*\)\s*;`;

export default {
  id: 'lock-sleep',
  title: 'A lock to hold while waiting',
  objective: 'Say why a process may not wait while it holds a spin lock, and what a sleep lock is for.',
  intro: [
    'Some work waits: for a tick, for a key, for the disk. A process that waits sleeps, and gives the processor to another process until it is woken. Here `sys_sleep()`, which waits until `n` ticks have passed, holds a spin lock of its own, `one`, from start to end, so that only one process sleeps at a time.',
    'These are the last lines of `sys_sleep()` in `kernel/sysproc.c`. Lines 1, 2 and 8 are new, and the test for a killed process is left out. `sleep(&ticks, &tickslock)` on line 6 sleeps, and lets go of `tickslock` while it sleeps; the timer wakes it at each tick. It does not let go of `one`.',
  ],
  focus: [2, 6, 9],
  program: `  static struct spinlock one;
  acquire(&one);
  acquire(&tickslock);
  ticks0 = ticks;
  while(ticks - ticks0 < n)
    sleep(&ticks, &tickslock);
  release(&tickslock);
  release(&one);
  return 0;
`,
  kernel: {file: 'kernel/sysproc.c', from: NAP, programs: [{name: 'nap', source: nap}], commands: ['nap'], limit: 100},
  output: true,
  question: {
    text: '`nap` sleeps for 1 tick, and prints how many ticks passed. No other process wants `one`. What happens?',
    choices: [
      {value: 'A', output: '1',
        mistake: 'A lock that nobody else wants does no harm, whatever its holder does',
        head: 'You chose A, but xv6 stopped with `panic: sched locks`.',
        text: 'A process may not give up the processor while it holds a spin lock, wanted or not. When line 6 went to sleep, the kernel found `one` still held, and stopped.'},
      {value: 'B', label: 'Nothing: `nap` waits for ever, because interrupts are off and the tick never comes',
        mistake: 'The kernel lets a process sleep with interrupts off',
        head: 'You chose B, but xv6 stopped with `panic: sched locks`.',
        text: 'xv6 did not get that far. When line 6 went to sleep, the kernel found a spin lock still held, `one`, and stopped at once.'},
      {value: 'C', label: 'xv6 stops with `panic: sched locks`', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'A process may not give up the processor while it holds a spin lock. When line 6 went to sleep, the kernel found `one` still held, and stopped.'},
    ],
    none: {head: 'xv6 stopped with `panic: sched locks`.',
      text: 'A process may not give up the processor while it holds a spin lock. When line 6 went to sleep, the kernel found `one` still held, and stopped.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `nap`. Then read Output.',
  why: [
    'When a process sleeps, the kernel hands the processor to another process. Before it does, it checks that the sleeping process holds exactly one spin lock: its own `p->lock`, which `sleep` takes to change its state. `sleep` had let go of `tickslock`, but `one` was still held, so the count was 2, and the kernel stopped: `panic: sched locks`.',
    'The rule is there for the other processes. Any process that wants `one` would spin for it, with interrupts off, so no timer could take the processor from it, and the holder, asleep, could never run again to let go: on one processor, for ever. xv6 stops at the first sleep with a spin lock held, where the fault is easy to find, not when some other process happens to want the lock.',
    'So xv6 has a second kind of lock for work that waits: the sleep lock, `struct sleeplock`. It is a flag, `locked`, with a spin lock of its own that guards the flag for a moment. `acquiresleep(&lk)` sets the flag, or sleeps until it is free; `releasesleep(&lk)` clears it, and wakes the processes that sleep on it. Between the two, interrupts are on, and the holder may sleep. The file system uses one for each block and each file it works on, and keeps it while the disk reads.',
  ],
  tries: ['Take out lines 1, 2 and 8. Does `nap` print 1 again?'],
  takeaway: 'A process must not sleep while it holds a spin lock: another process that wants it would spin, and on one processor the holder could never run to let go. Work that waits is guarded with a sleep lock, which its holder may keep while it sleeps.',
  fix: {
    lang: 'c',
    focus: [1, 2, 4],
    goal: ['These are the last lines of `sys_read()` in `kernel/sysfile.c`. They let only one process read at a time, with a spin lock. But a read can wait: the shell waits for a line from the console, and `wc` for the disk. Now xv6 stops with `panic: sched locks` when the shell reads its first command. Keep one read at a time, with a sleep lock, so that the page can type `wc README` and `echo hi`. Output shows:', {code: '45 295 2059 README\nhi'},
      {strong: 'The C here:', text: '`struct sleeplock` is the sleep lock. `acquiresleep(&lk)` takes it, and `releasesleep(&lk)` gives it back. A `static` lock starts free, all zeros.'}],
    program: oneRead('spin'),
    lab: {file: 'kernel/sysfile.c', from: READ, commands: ['wc README', 'echo hi'], limit: 100, expect: ['45 295 2059 README', 'hi'],
      require: [
        {file: 'kernel/sysfile.c', source: String.raw`${BODY}${SLEEPLOCK}(?:(?!\n\})[^])*${TAKES}`, text: 'Output is right, but the reads are not kept one at a time any more. Keep `one` as a sleep lock, `static struct sleeplock one;`, and take it around the read: `acquiresleep(&one);` before `fileread`, and `releasesleep(&one);` after it.'},
      ],
      hints: [
        {stage: 'kernel', message: 'acquiresleep|releasesleep|sleeplock|incompatible|pointer', text: 'The kernel did not build. A spin lock goes with `acquire` and `release`, and a sleep lock with `acquiresleep` and `releasesleep`. Change the type of `one` and both calls together.'},
        {stage: 'panic', message: '^sched locks$', file: 'kernel/sysfile.c', source: String.raw`${BODY}\bacquire\s*\(\s*&\s*one\s*\)`, text: 'It says `sched locks`: the shell\u2019s first read stopped the kernel. `acquire(&one)` takes a spin lock, and a process may not wait while it holds one, but this read waits for a key. Take a sleep lock instead: `static struct sleeplock one;`, with `acquiresleep(&one);` and `releasesleep(&one);`.',
          more: 'Change the three lines: `static struct sleeplock one;`, `acquiresleep(&one);` and `releasesleep(&one);`.'},
        {stage: 'panic', message: '^sched locks$', text: 'It says `sched locks`: a process went to sleep while it held a spin lock. Is `one` a sleep lock, taken with `acquiresleep(&one);` and given back with `releasesleep(&one);` after each read?'},
        {stage: 'endless', text: 'A command did not end: a read waited for the sleep lock, and no one gave it back. Does each read take it once, with `acquiresleep(&one);`, and give it back once, with `releasesleep(&one);`, before it returns?'},
        {stage: 'panic', message: '^release$', file: 'kernel/sysfile.c', source: String.raw`${BODY}\brelease\s*\(\s*&\s*one\s*\)`, text: 'It says `release`: a spin lock was given back that was not held. `release(&one)` is for a spin lock; give back a sleep lock with `releasesleep(&one);`.'},
        {stage: 'panic', text: 'The kernel stopped. Does each read take the sleep lock once, with `acquiresleep(&one);`, and give it back once, with `releasesleep(&one);`, before it returns?'},
      ]},
    solution: {change: [['  static struct spinlock one;\n  acquire(&one);\n', '  static struct sleeplock one;\n  acquiresleep(&one);\n'], ['  release(&one);\n', '  releasesleep(&one);\n']],
      why: 'A read may wait for the console or the disk, and a process may keep a sleep lock while it waits.'},
    pass: 'Reads still go one at a time, and a read may now wait with the lock held.',
  },
};
