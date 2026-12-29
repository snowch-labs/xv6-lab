// SPDX-License-Identifier: MIT
// Lesson 11.2: yield() gives up the processor, and sched() checks the rules. yield() without
// `p->state = RUNNABLE` meets sched()'s check `sched running` as xv6 starts.
import {YIELD, ORDER} from './parts.mjs';

// yield()'s body, from its `{` to the `}` that starts a line, with release() before sched().
const IN = String.raw`(?:(?!\n\})[^])*`;
const BODY = String.raw`\byield\s*\(\s*void\s*\)\s*\{${IN}`;
const EARLY = String.raw`\byield\s*\(\s*void\s*\)\s*\{${IN}\brelease\s*\(\s*&\s*p\s*->\s*lock\s*\)${IN}\bsched\s*\(`;

export default {
  id: 'yield',
  title: 'yield, and the rules of sched',
  objective: 'Say what `yield()` must do before it switches away, and which rules `sched()` checks.',
  intro: [
    'A process that has used up its turn calls `yield()` in `kernel/proc.c`. `yield()` locks the process\u2019s entry, marks it RUNNABLE, so that `scheduler()` may choose it again later, and calls `sched()`. `sched()` checks four rules, and stops the kernel with a panic if one is broken. Then it calls `swtch()` to save the process\u2019s context and go on in `scheduler()`. When `scheduler()` chooses the process again, `sched()` returns, and `yield()` unlocks the entry.',
    'These are the lines of `yield()`, and one is gone, line 2: the one that marks the process RUNNABLE.',
    {strong: 'The C here:', text: '`acquire(&p->lock)` locks the entry, so that no other code changes it meanwhile, and `release(&p->lock)` unlocks it. `panic()` stops the kernel with a message.'},
  ],
  focus: [2],
  program: `  acquire(&p->lock);
  // p->state = RUNNABLE: gone
  sched();
  release(&p->lock);
`,
  kernel: {file: 'kernel/proc.c', from: YIELD, commands: ['echo hi'], limit: 100},
  output: true,
  question: {
    text: 'xv6 starts with these lines. The first process runs, and the timer goes off: its turn is over, and it calls `yield()`. Its state is still RUNNING. What happens?',
    choices: [
      {value: 'A', label: 'It goes on running: nothing marked it RUNNABLE, so it keeps the processor',
        mistake: 'A process that is still RUNNING simply goes on',
        head: 'You chose A, but the kernel stopped.',
        text: '`sched()` checks the state before it switches, and a process that is still RUNNING breaks a rule: `panic: sched running`.'},
      {value: 'B', label: 'It switches away and never runs again: `scheduler()` runs only a RUNNABLE process',
        mistake: '`sched()` switches whatever the state is',
        head: 'You chose B, but it never switched away.',
        text: '`sched()` checks the state before it calls `swtch()`, and stopped the kernel: `panic: sched running`.'},
      {value: 'C', label: 'The kernel stops with a panic', right: true,
        head: 'You chose C. Your guess is right.',
        text: '`sched()` found the process still RUNNING, and stopped the kernel: `panic: sched running`.'},
    ],
    none: {head: 'The kernel stopped: `panic: sched running`.',
      text: '`sched()` found the process still RUNNING, and stopped the kernel before it switched.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output.',
  why: [
    '`panic: sched running` came before the shell. The first process used up its first turn, and `yield()` called `sched()` with the state still RUNNING. `sched()` checked it and stopped the kernel.',
    'Without the check, B would have happened: the process would have left the processor marked RUNNING, and `scheduler()`, which runs only a RUNNABLE process, would never have chosen it again. A process that leaves the processor must first say what it is now: RUNNABLE in `yield()`, SLEEPING in `sleep()`, ZOMBIE in `exit()`. The check catches a path that forgot.',
    {table: {head: ['`sched()` checks', 'Or else'], rows: [
      ['`p->lock` is held', '`panic: sched p->lock`'],
      ['No other lock is held', '`panic: sched locks`'],
      ['The state is not RUNNING', '`panic: sched running`'],
      ['Interrupts are off', '`panic: sched interruptible`'],
    ]}},
    'The other rules are about the switch itself. `p->lock` stays locked across `swtch()`, until `scheduler()` unlocks it on the other side. No other lock may be held, and interrupts must be off, because locking turns them off. This machine has one processor; on a machine with more, the lock keeps another processor from choosing this process while it is still on its way out.',
  ],
  tries: ['Put line 2 back as `p->state = SLEEPING;`. `sched()` accepts it. Guess what happens to the first process then, and run it.'],
  takeaway: '`yield()` marks the process RUNNABLE, with its entry locked, and calls `sched()`. `sched()` switches only when the rules hold: `p->lock` held and no other lock, the state no longer RUNNING, and interrupts off.',
  fix: {
    lang: 'c',
    focus: [3],
    goal: ['These lines of `yield()` mark the process RUNNABLE, but xv6 stops as it starts. Mend them, so that xv6 starts. The page then types `echo hi`, and runs `order`: a parent that adds up numbers for a few ticks while its child prints `child`. The timer makes the parent yield, so the child prints first. Output shows:', {code: '$ echo hi\nhi\n$ order\nchild\nparent'}],
    program: `  acquire(&p->lock);
  p->state = RUNNABLE;
  release(&p->lock);
  sched();
`,
    lab: {file: 'kernel/proc.c', from: YIELD, programs: [{name: 'order', source: ORDER}], commands: ['echo hi', 'order'], limit: 100, expect: ['hi', 'child\nparent'],
      require: [
        {file: 'kernel/proc.c', source: String.raw`${BODY}\bsched\s*\(\s*\)`, text: 'Output is right, but `yield()` does not call `sched()`, so nothing checks the rules before the switch. Call `sched()`, not `swtch()`.'},
        {file: 'kernel/proc.c', source: String.raw`\byield\s*\(\s*void\s*\)\s*\{(?:(?!\bp\s*->\s*state\b|\n\})[^])*\bacquire\s*\(\s*&\s*(?:\(\s*p\s*->\s*lock\s*\)|p\s*->\s*lock)\s*\)`, text: 'Output is right, but the state is set before the entry is locked. Lock it first: a process\u2019s state changes only with its lock held, so that `scheduler()` never sees it half-way.'},
      ],
      hints: [
        {stage: 'panic', message: '^sched p->lock', file: 'kernel/proc.c', source: EARLY, text: '`panic: sched p->lock`: `sched()` found the entry unlocked. `release()` comes before `sched()`, so the process would leave the processor with its entry open. The lock must stay held across the switch: `scheduler()` unlocks it on the other side.',
          more: 'Call `sched();` first, and `release(&p->lock);` after it: that line runs when the process gets the processor back.'},
        {stage: 'panic', message: '^sched p->lock', text: '`panic: sched p->lock`: `sched()` found the process\u2019s entry unlocked. `acquire(&p->lock)` must come before `sched()`, and `release(&p->lock)` after it.'},
        {stage: 'panic', message: '^sched running', file: 'kernel/proc.c', source: String.raw`\byield\s*\(\s*void\s*\)\s*\{(?!${IN}\bp\s*->\s*state\s*=\s*RUNNABLE\b)`, text: '`panic: sched running`: the process was still RUNNING when it called `sched()`. Mark it RUNNABLE first, with `p->state = RUNNABLE;`.'},
        {stage: 'panic', message: '^sched running', text: '`panic: sched running`: a call of `sched()` found the process RUNNING. Set `p->state = RUNNABLE;` before `sched()`, and call `sched()` once: when it returns, the process has the processor again, and is RUNNING.'},
        {stage: 'panic', message: '^acquire', text: '`panic: acquire`: the entry was locked twice. `yield()` locks it once, and unlocks it once, after `sched()` returns.'},
        {stage: 'panic', message: '^release', text: '`panic: release`: the entry was unlocked when it was not locked. `yield()` unlocks it once, after `sched()` returns; `scheduler()` has locked it again by then.'},
        {stage: 'panic', message: '^sched locks', text: '`panic: sched locks`: another lock was held at the switch. `yield()` holds only `p->lock`.'},
        {stage: 'run', command: 'order', out: '^parent\\nchild', text: '`order` showed `parent` first: the timer did not take the processor from the busy parent. Does `yield()` still call `sched()`, after it marks the process RUNNABLE?'},
        {stage: 'panic', text: 'The kernel stopped. Read the message after `panic:`: it is the rule that `sched()` found broken.'},
        {stage: 'boot', text: 'It did not reach the shell. Does `yield()` lock the entry, mark it RUNNABLE, call `sched()`, and unlock it after?'},
      ]},
    solution: {change: [['  release(&p->lock);\n  sched();\n', '  sched();\n  release(&p->lock);\n']],
      why: '`sched()` switches only with `p->lock` held, and `scheduler()` unlocks it on the other side; `yield()` unlocks it again when the process comes back.'},
    pass: '`p->lock` stays held across the switch, and `yield()` unlocks it when the process gets the processor back.',
  },
};
