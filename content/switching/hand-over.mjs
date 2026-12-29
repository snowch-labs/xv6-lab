// SPDX-License-Identifier: MIT
// Lesson 11.4: sleep() hands over its lock. sleep() that lets go of the caller's lock before it
// takes p->lock: the disk's interrupt comes between the two lines, wakeup() finds nobody asleep, and
// the first process sleeps for ever as xv6 starts.
import {HAND_OVER} from './parts.mjs';

// sleep()'s body, from its `{` to the `}` that starts a line.
const IN = String.raw`(?:(?!\n\})[^])*`, SLEEP = String.raw`\bsleep\s*\(\s*void\s*\*\s*chan\s*,\s*struct\s+spinlock\s*\*\s*lk\s*\)\s*\{`;
// release(lk) before acquire(&p->lock).
const EARLY = String.raw`${SLEEP}${IN}\brelease\s*\(\s*lk\s*\)${IN}\bacquire\s*\(\s*&\s*p\s*->\s*lock\s*\)`;
// No release(lk) before sched().
// What sleep() does before it calls sched().
const BEFORE = String.raw`(?:(?!\bsched\s*\()[^])*`;
// release(lk) after the braces: it runs for wait() too, whose lk is p->lock.
const OUTSIDE = String.raw`${SLEEP}${BEFORE}\bif\s*\(\s*lk\s*!=\s*&\s*p\s*->\s*lock\s*\)\s*\{[^}]*\}\s*release\s*\(\s*lk\s*\)`;
// acquire(&p->lock) before the braces: it runs for wait() too, which holds p->lock already.
const TAKEN = String.raw`${SLEEP}${BEFORE}\bacquire\s*\(\s*&\s*p\s*->\s*lock\s*\)\s*;\s*if\s*\(\s*lk\s*!=`;
// No acquire(&p->lock) before sched().
const UNLOCKED = String.raw`${SLEEP}(?!${BEFORE}\bacquire\s*\(\s*&\s*p\s*->\s*lock\s*\))`;
const KEEPS = String.raw`${SLEEP}(?!(?:(?!\bsched\s*\()[^])*\brelease\s*\(\s*lk\s*\))`;

export default {
  id: 'hand-over',
  title: 'sleep hands over its lock',
  objective: 'Say in which order `sleep()` takes and lets go of its two locks, and what goes wrong in the other order.',
  intro: [
    'Code that must wait calls `sleep(chan, lk)` in `kernel/proc.c`, as Chapters 5 and 6 showed from the outside. It holds a lock `lk` that guards what it waits for. The disk driver, for one, holds the disk\u2019s lock, starts a read, sees that the read is not done yet, and sleeps. When the read is done, the disk\u2019s interrupt takes the same lock, marks it done, and calls `wakeup()`, which locks each process\u2019s entry and wakes the ones that sleep on `chan`.',
    '`sleep()` must let go of `lk`, or nobody else could take it. These are its first lines, with two lines in the other order: here it lets go of `lk` first, and then locks its own entry, to mark itself SLEEPING and call `sched()`.',
    {strong: 'The C here:', text: '`lk != &p->lock` is true unless the caller\u2019s lock is the process\u2019s own: `wait()` sleeps with `p->lock` itself, and skips these lines.'},
  ],
  focus: [2, 3],
  program: `  if(lk != &p->lock){
    release(lk);
    acquire(&p->lock);
  }
`,
  kernel: {file: 'kernel/proc.c', from: HAND_OVER, commands: ['echo hi'], limit: 100},
  output: true,
  question: {
    text: 'As xv6 starts, the first process reads the disk: it starts a read, and sleeps in `sleep()` until the disk\u2019s interrupt wakes it. On this machine the disk answers at once. What happens with these lines?',
    choices: [
      {value: 'A', label: 'As before: the machine has one processor, so nothing can come between two lines',
        mistake: 'With one processor, nothing can happen between two lines of the kernel',
        head: 'You chose A, but xv6 never reached the shell.',
        text: '`release(lk)` turned interrupts back on, and the disk\u2019s interrupt came right there, between lines 2 and 3. Its `wakeup()` came before the process was asleep.'},
      {value: 'B', label: 'A panic: `sched()` catches the wrong order',
        mistake: '`sched()`\u2019s rules catch every mistake in a switch',
        head: 'You chose B, but there was no panic.',
        text: 'By the time it called `sched()`, the process held `p->lock` and no other lock, so every rule held. The wakeup had already come and gone, and nothing could see it.'},
      {value: 'C', label: 'The first process sleeps for ever, and xv6 never reaches the shell', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'The disk\u2019s interrupt came between lines 2 and 3, and its `wakeup()` found nobody asleep. Then the process slept, and waits for a wakeup that has already come.'},
    ],
    none: {head: 'xv6 never reached the shell, and the page stopped it.',
      text: 'The disk\u2019s interrupt came between lines 2 and 3, and its `wakeup()` found nobody asleep. Then the process slept, and waits for a wakeup that has already come.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output.',
  why: [
    'Taking a lock turns interrupts off, and letting go of the last one turns them on again, if they were on before, as they were here. So `release(lk)` on line 2 let the disk\u2019s interrupt in, and it came at once, before line 3. It took the disk\u2019s lock, which was free now, marked the read done, and called `wakeup()`. Process 1 was still RUNNING, not SLEEPING, so `wakeup()` passed it by. Then process 1 marked itself SLEEPING and switched away, to wait for a wakeup that had already come. A count of wakeups, added to the kernel, shows it: process 1 missed one while it slept in the disk driver, which holds the lock `virtio_disk`.',
    'xv6\u2019s order is the other one: `acquire(&p->lock)` first, then `release(lk)`. `wakeup()` locks each entry before it looks at its state, so it cannot look at this process until `sched()` has switched away and `scheduler()` has let go of `p->lock`. By then the state is SLEEPING. One lock or the other is held the whole time: the lock is handed over, never dropped.',
    'The machine has one processor, and still the wrong order went wrong: an interrupt can come between any two lines that run with interrupts on. Here the disk answers at once, so it goes wrong every time; on a real machine it would go wrong only now and then, which makes such a mistake hard to find.',
  ],
  tries: ['Swap lines 2 and 3, as xv6 has them, and run it: the shell comes back.'],
  takeaway: '`sleep()` locks its own entry before it lets go of the caller\u2019s lock, so that no wakeup can come between the test and the sleep. `scheduler()` lets go of `p->lock` after the switch, and `sleep()` takes the caller\u2019s lock back before it returns.',
  fix: {
    lang: 'c',
    focus: [2],
    goal: ['In these lines, `sleep()` locks its own entry, but never lets go of `lk`. Now xv6 stops as it starts. Mend them, so that xv6 starts and the page can type `echo hi` at its shell. Output shows:', {code: 'hi'}],
    program: `  if(lk != &p->lock){
    acquire(&p->lock);
  }
`,
    lab: {file: 'kernel/proc.c', from: HAND_OVER, commands: ['echo hi'], limit: 100, expect: ['hi'],
      hints: [
        {stage: 'boot', file: 'kernel/proc.c', source: EARLY, text: 'It did not reach the shell: the first process slept for ever. `release(lk)` comes before `acquire(&p->lock)`, so the disk\u2019s interrupt came between them, and its wakeup found nobody asleep, as in the example.',
          more: 'Lock the entry first, then let go of `lk`: `acquire(&p->lock);`, then `release(lk);`.'},
        {stage: 'panic', message: '^sched locks', file: 'kernel/proc.c', source: KEEPS, text: '`panic: sched locks`: `sched()` found a lock held besides `p->lock`: the caller\u2019s `lk`. A process may not sleep holding it, or the code that would wake it could never take it. Let go of it after `acquire(&p->lock)`.',
          more: 'Add `release(lk);` after `acquire(&p->lock);`, inside the braces.'},
        {stage: 'panic', message: '^sched locks', text: '`panic: sched locks`: `sched()` found a lock held besides `p->lock`. `sleep()` must let go of `lk` before it switches.'},
        {stage: 'panic', message: '^sched p->lock', file: 'kernel/proc.c', source: OUTSIDE, text: '`panic: sched p->lock` came after `init: starting sh`, from `wait()`, which calls `sleep()` with `lk` the same as `&p->lock`. `release(lk)` stands after the braces, so for `wait()` it let go of `p->lock` itself. Put it inside the braces.'},
        {stage: 'panic', message: '^sched p->lock', file: 'kernel/proc.c', source: UNLOCKED, text: '`panic: sched p->lock`: `sched()` found the process\u2019s entry unlocked. Keep `acquire(&p->lock);`.'},
        {stage: 'panic', message: '^sched p->lock', text: '`panic: sched p->lock`: `sched()` found the process\u2019s entry unlocked: these lines let go of `p->lock`. Let go of the caller\u2019s lock instead: `release(lk);`.'},
        {stage: 'panic', message: '^release', text: '`panic: release`: a lock was let go that was not held. Let go of `lk` once, after `acquire(&p->lock)`; the lines below `sched()` take it back.'},
        {stage: 'panic', message: '^acquire', file: 'kernel/proc.c', source: TAKEN, text: '`panic: acquire` came after `init: starting sh`, from `wait()`, which calls `sleep()` with `lk` the same as `&p->lock`: it holds `p->lock` already. Lock the entry only inside the braces, where `lk` is another lock.'},
        {stage: 'panic', message: '^acquire', text: '`panic: acquire`: a lock was taken that was already held. Inside the braces, take `p->lock` once, and let go of `lk`.'},
        {stage: 'panic', text: 'The kernel stopped. Lock the entry with `acquire(&p->lock)`, then let go of the caller\u2019s lock with `release(lk)`.'},
        {stage: 'boot', text: 'It did not reach the shell: a process slept and was never woken. Lock the entry first, then let go of `lk`.'},
      ]},
    solution: {change: [['    acquire(&p->lock);\n', '    acquire(&p->lock);\n    release(lk);\n']],
      why: 'With `p->lock` held first, no wakeup can come between letting go of `lk` and the sleep.'},
    pass: '`sleep()` hands over its lock: `p->lock` is held before `lk` is let go.',
  },
};
