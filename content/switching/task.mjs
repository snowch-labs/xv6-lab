// SPDX-License-Identifier: MIT
// The task of Chapter 11: run the next process. The body of scheduler()'s loop over the process
// table and the body of yield(), both in kernel/proc.c, are taken out for the learner to write.
// Our own task, not one of MIT's.
import {c, ORDER, YIELD} from './parts.mjs';

// A child that loops for ever, and a parent that kills it: it can only run if the timer takes the
// processor from the child.
const SPIN = c(`  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  sleep(2);
  kill(pid);
  wait(0);
  printf("ended\\n");
`);

// scheduler()'s loop in xv6, and as the task gives it.
const LOOP = `    for(p = proc; p < &proc[NPROC]; p++) {
      acquire(&p->lock);
      if(p->state == RUNNABLE) {
        // Switch to chosen process.  It is the process's job
        // to release its lock and then reacquire it
        // before jumping back to us.
        p->state = RUNNING;
        c->proc = p;
        swtch(&c->context, &p->context);

        // Process is done running for now.
        // It should have changed its p->state before coming back.
        c->proc = 0;
      }
      release(&p->lock);
    }
`;
const LOOP_GIVEN = `    for(p = proc; p < &proc[NPROC]; p++) {
      // Run p here, if it can run.
    }
`;
const LOOP_ANSWER = `    for(p = proc; p < &proc[NPROC]; p++) {
      acquire(&p->lock);
      if(p->state == RUNNABLE) {
        p->state = RUNNING;
        c->proc = p;
        swtch(&c->context, &p->context);
        c->proc = 0;
      }
      release(&p->lock);
    }
`;
const YIELD_GIVEN = '  // Give up the processor here.\n';
const YIELD_ANSWER = '  acquire(&p->lock);\n  p->state = RUNNABLE;\n  sched();\n  release(&p->lock);\n';

// The two bodies as the learner has them: from the function's own `{` to the `}` that starts a line.
const IN = String.raw`(?:(?!\n\})[^])*`;
const SCHED_START = String.raw`\bscheduler\s*\(\s*void\s*\)\s*\{`, YIELD_START = String.raw`\byield\s*\(\s*void\s*\)\s*\{`;
const SCHED = SCHED_START + IN, YIELDS = YIELD_START + IN;
// A body without `code`, a pattern: it is nowhere between the function's `{` and its `}`.
const lacks = (start, code) => String.raw`${start}(?!${IN}${code})`;
// `(&p->lock)`, also written `(&(p->lock))`.
const LOCK = String.raw`\(\s*&\s*(?:\(\s*p\s*->\s*lock\s*\)|p\s*->\s*lock)\s*\)`;
// What the loop does before it calls swtch().
const BEFORE_SWITCH = String.raw`(?:(?!\bswtch\s*\()[^])*`;

export default {
  id: 'task',
  title: 'Run the next process',
  objective: 'Write the loop of `scheduler()` that switches to each process that can run, and `yield()`, which gives the processor back.',
  intro: [
    'In this chapter you followed a process out of the processor and back: the context that `swtch()` saves, the rules that `sched()` checks, the timer that makes a busy process yield, and the lock that `sleep()` hands over. Here you write the two ends of a switch yourself.',
    'Two functions in `kernel/proc.c` have lost their lines. `scheduler()` goes round the table of processes for ever, and its loop is empty, so nothing runs. `yield()` is empty too, so a process never gives up its turn.',
  ],
  lab: {
    goal: [
      'Write the body of the loop in `scheduler()`, for each entry `p` of the table:',
      {list: [
        'lock the entry with `acquire(&p->lock)`;',
        'if its state is RUNNABLE: mark it RUNNING, set `c->proc = p` so that `myproc()` gives it, and switch to it with `swtch(&c->context, &p->context)` (lesson {context}). When `swtch()` comes back, the process has left the processor: set `c->proc` to 0;',
        'unlock the entry with `release(&p->lock)`. The lock that the process took in `yield()` or `sleep()` before it left is the one that you unlock here (lessons {yield} and {hand-over}).',
      ]},
      'Then write `yield()`, below `struct proc *p = myproc();`: lock the entry, mark it RUNNABLE, call `sched()`, and unlock it after (lesson {yield}).',
      'The page builds your kernel, starts it, and types three commands. `order` is the program of lesson {preempt}: its child must print first, while its parent is busy. `spin` makes a child that loops for ever, and its parent must still get the processor to kill it, after `sleep(2)`. It should show this:',
      {code: '$ echo hi\nhi\n$ order\nchild\nparent\n$ spin\nended'},
      {strong: 'The C here:', text: '`c` is the processor that runs `scheduler()`, from `mycpu()`. `c->proc` is the process it runs now, and `myproc()` gives it.'},
      'After a check that boots, the page can show each process and its state.',
    ],
    files: ['kernel/proc.c'],
    start: {
      'kernel/proc.c': [[LOOP, LOOP_GIVEN], [YIELD, YIELD_GIVEN]],
    },
    limit: 100,
    programs: [{name: 'order', source: ORDER}, {name: 'spin', source: SPIN}],
    commands: ['echo hi', 'order', 'spin'],
    expect: ['hi', 'child\nparent', 'ended'],
    require: [
      {file: 'kernel/proc.c', source: String.raw`${SCHED}\bp\s*->\s*state\s*=\s*RUNNING\s*;`, text: 'Output is right, but a process that runs is still marked RUNNABLE. Mark it RUNNING before the switch: `sched()` checks that a process that leaves is no longer RUNNING, and `kerneltrap()` makes only a RUNNING process yield.'},
      {file: 'kernel/proc.c', source: String.raw`${SCHED}\bswtch\s*\(${IN}\bc\s*->\s*proc\s*=\s*(?:\(\s*struct\s+proc\s*\*\s*\)\s*)?0\s*;`, text: 'Output is right, but after `swtch()` comes back, `c->proc` still names the process that left. `myproc()` would give it to the code that runs in `scheduler()` between processes, such as `kerneltrap()` when the timer goes off. Set `c->proc = 0;` after the switch.'},
      {file: 'kernel/proc.c', source: String.raw`${SCHED_START}(?:(?!\bp\s*->\s*state\b|\n\})[^])*\bacquire\s*${LOCK}`, text: 'Output is right, but the loop reads `p->state` before it locks the entry. Lock it first: the state may change only with the lock held, and the test must see the state as it is.'},
      {file: 'kernel/proc.c', source: String.raw`${YIELD_START}(?:(?!\bp\s*->\s*state\b|\n\})[^])*\bacquire\s*${LOCK}`, text: 'Output is right, but `yield()` sets the state before it locks the entry. Lock it first: a process\u2019s state changes only with its lock held, so that `scheduler()` never sees it half-way (lesson {yield}).'},
      {file: 'kernel/proc.c', source: String.raw`${YIELDS}\bsched\s*\(\s*\)`, text: 'Output is right, but `yield()` does not call `sched()`, so nothing checks the rules of a switch (lesson {yield}). Call `sched()` in place of `swtch()`.'},
    ],
    hints: [
      {stage: 'boot', file: 'kernel/proc.c', source: lacks(SCHED_START, String.raw`\bswtch\s*\(`), text: 'It did not reach the shell: no process ran. `scheduler()` must switch to a process with `swtch(&c->context, &p->context)`.'},
      {stage: 'boot', file: 'kernel/proc.c', source: String.raw`${SCHED}\bswtch\s*\(\s*&\s*p\s*->\s*context\s*,`, text: 'It did not reach the shell. `swtch(old, new)` saves the registers in `old` and loads them from `new`, and here they are the other way round: `scheduler()` saved its registers in the process\u2019s context, and loaded `c->context`, where nothing was saved yet. Write `swtch(&c->context, &p->context)`.'},
      {stage: 'boot', file: 'kernel/proc.c', source: lacks(SCHED_START, String.raw`\bRUNNABLE\b`), text: 'It did not reach the shell. The loop must switch only to a process that can run: test `p->state == RUNNABLE`. An unused entry, or a process that sleeps, must be left alone.'},
      {stage: 'boot', file: 'kernel/proc.c', source: String.raw`${SCHED}\bswtch\s*\(${IN}\bp\s*->\s*state\s*=\s*RUNNING\s*;`, text: 'It did not reach the shell. `p->state = RUNNING;` comes after `swtch()`, so it runs when the process has already left, and writes over the state that it left with: SLEEPING, for one. A process marked RUNNING is never woken, and never chosen. Mark it RUNNING before the switch.'},
      {stage: 'boot', file: 'kernel/proc.c', source: lacks(YIELD_START, String.raw`\bp\s*->\s*state\s*=\s*RUNNABLE\b`), text: 'It did not reach the shell. `yield()` must mark the process RUNNABLE, so that `scheduler()` chooses it again later. Any other state leaves it without a turn for ever.'},
      {stage: 'panic', message: '^release', file: 'kernel/proc.c', source: lacks(SCHED_START, String.raw`\bacquire\s*${LOCK}`), text: '`panic: release`: `scheduler()` let go of an entry\u2019s lock that it never took. Lock each entry with `acquire(&p->lock)` before you look at its state.'},
      {stage: 'panic', message: '^release', file: 'kernel/proc.c', source: String.raw`${SCHED}\brelease\s*${LOCK}${IN}\bswtch\s*\(`, text: '`panic: release`: `scheduler()` let go of the entry before `swtch()`, so the process found its lock open when it went on. The lock stays held across the switch, and you let go of it after `swtch()` comes back.'},
      {stage: 'panic', message: '^acquire', file: 'kernel/proc.c', source: lacks(YIELD_START, String.raw`\brelease\s*${LOCK}`), text: '`panic: acquire`: an entry was locked twice. `yield()` locks it, and must let go of it after `sched()` comes back.'},
      {stage: 'panic', message: '^acquire', text: '`panic: acquire`: an entry was locked twice. In `scheduler()`, does every path through the loop end with `release(&p->lock)`, also when the state is not RUNNABLE?'},
      {stage: 'panic', where: '^holding', file: 'kernel/proc.c', source: String.raw`${SCHED_START}(?!${BEFORE_SWITCH}\bc\s*->\s*proc\s*=\s*p\s*;)`, text: 'The kernel stopped in `holding()`, on a load from address 0, as the first process went on. `forkret()` lets go of `myproc()->lock`, but `myproc()` gave 0: nothing set `c->proc` before the switch. Set `c->proc = p;` before `swtch()`.'},
      {stage: 'panic', message: '^sched p->lock', text: '`panic: sched p->lock`: `sched()` found the entry unlocked. `yield()` must call `acquire(&p->lock)` before `sched()`, and `release(&p->lock)` after it.'},
      {stage: 'panic', message: '^sched running', text: '`panic: sched running`: a process called `sched()` while still RUNNING. `yield()` marks it RUNNABLE first.'},
      {stage: 'panic', message: '^sched locks', text: '`panic: sched locks`: a lock besides `p->lock` was held at a switch. `yield()` takes only `p->lock`.'},
      {stage: 'run', command: 'order', out: '^parent\\nchild', file: 'kernel/proc.c', source: String.raw`${SCHED}\bbreak\s*;`, text: '`order` showed `parent` first. Your loop stops at `break` after each run, and starts again from the first entry. The parent is earlier in the table than its child, so the loop chose the parent again, each time, before it reached the child. Let the loop go on to the next entry.'},
      {stage: 'run', command: 'order', out: '^parent\\nchild', file: 'kernel/proc.c', source: String.raw`${YIELD_START}(?!${IN}\bsched\s*\()`, text: '`order` showed `parent` first: the busy parent kept the processor until it slept. The timer calls `yield()`, so `yield()` must give up the processor: mark the process RUNNABLE and call `sched()`.'},
      {stage: 'endless', command: 'spin', file: 'kernel/proc.c', source: String.raw`${YIELD_START}(?!${IN}\bsched\s*\()`, text: '`spin` did not end: its child loops for ever, and its parent never got the processor back to kill it. `yield()` must give up the processor at the timer\u2019s tick.'},
      {stage: 'run', command: 'order', out: '^parent\\nchild', text: '`order` showed `parent` first: the busy parent kept the processor, or got it again before its child. At each tick `yield()` must give it up, and the loop must go on through the table to the next process that can run.'},
      {stage: 'endless', command: 'spin', text: '`spin` did not end: its child loops for ever, and its parent never got the processor back to kill it. At each tick `yield()` must give up the processor, and the loop must go on through the table to the parent.'},
      {stage: 'panic', text: 'The kernel stopped. Read the message after `panic:`, and check each step of the loop: lock, test RUNNABLE, mark RUNNING, set `c->proc`, switch, clear `c->proc`, unlock.'},
      {stage: 'boot', text: 'It did not reach the shell. Does the loop lock each entry, switch to it when it is RUNNABLE, and unlock it after?'},
    ],
    solution: {
      why: '`scheduler()` locks each entry, and switches to it when it is RUNNABLE, with `c->proc` set for `myproc()`; the process lets go of the lock on its side, and takes it again before it switches back. `yield()` marks the process RUNNABLE and calls `sched()` with the lock held.',
      changes: {
        'kernel/proc.c': [[LOOP_GIVEN, LOOP_ANSWER], [YIELD_GIVEN, YIELD_ANSWER]],
      },
    },
    pass: 'Your `scheduler()` hands the processor to each process that can run, and your `yield()` gives it back at each tick.',
  },
};
