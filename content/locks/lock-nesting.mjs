// SPDX-License-Identifier: MIT
// Lesson 12.2: acquire() turns interrupts off, and release() turns them back on only when the last
// lock held is given back: push_off() and pop_off() count. The fix is pop_off() without that count.
import {c, GETPID_BODY, POP_OFF} from './parts.mjs';

const pid = c(`  printf("%d\\n", getpid());
`);
const popOff = test => `  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(${test})
    intr_on();
`;
const BODY = String.raw`\bpop_off\s*\(\s*void\s*\)\s*\{(?:(?!\n\})[^])*`;
// The test before intr_on(): it names noff, and 0.
const COUNTS = String.raw`(?:\bif\s*\((?=[^\n]*\bnoff\b)(?=[^\n]*\bintena\b)[^\n]*\)|\bif\s*\([^\n]*\b(?:noff|intena)\b[^\n]*\)\s*(?:\{\s*)?if\s*\([^\n]*\b(?:noff|intena)\b[^\n]*\))\s*(?:\{\s*)?intr_on\s*\(`;

export default {
  id: 'lock-nesting',
  title: 'Interrupts off, and counted',
  objective: 'Say why a spin lock turns interrupts off, and when they come back on.',
  intro: [
    'A timer interrupt can stop the kernel between any two instructions, and run a handler; the timer\u2019s handler takes `tickslock`, to count the tick. If the code it stopped held `tickslock`, the handler would take that lock twice, and xv6 would stop with `panic: acquire`. So `acquire` turns interrupts off first, with `push_off()`, and `release` turns them back on, with `pop_off()`.',
    'These lines are the body of `sys_getpid()` in `kernel/sysproc.c`. They take two locks, one inside the other, and print whether interrupts are on, four times.',
    {strong: 'The C here:', text: '`intr_get()` gives 1 when interrupts are on, and 0 when they are off.'},
  ],
  focus: [6, 7],
  program: `  struct proc *p = myproc();
  printf("%d ", intr_get());
  acquire(&tickslock);
  acquire(&p->lock);
  printf("%d ", intr_get());
  release(&p->lock);
  printf("%d ", intr_get());
  release(&tickslock);
  printf("%d\\n", intr_get());
  return p->pid;
`,
  kernel: {file: 'kernel/sysproc.c', from: GETPID_BODY, programs: [{name: 'pid', source: pid}], commands: ['pid'], limit: 100},
  output: true,
  question: {
    text: 'A system call runs with interrupts on, so line 2 prints 1. Line 6 gives back the inner lock, while `tickslock` is still held. What do the four lines print?',
    line: 7,
    choices: [
      {value: 'A', output: '1 0 1 1',
        mistake: 'Each release turns interrupts back on',
        head: 'You chose A, but line 7 printed 0.',
        text: 'Interrupts stayed off until line 8 gave back `tickslock`, the last lock that was held. Each `acquire` adds 1 to a count, and each `release` takes 1 away; only at 0 do interrupts come back.'},
      {value: 'B', output: '1 0 0 1', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Interrupts stayed off until line 8 gave back `tickslock`, the last lock that was held. Each `acquire` adds 1 to a count, and each `release` takes 1 away; only at 0 do interrupts come back.'},
      {value: 'C', output: '1 0 0 0',
        mistake: 'Once off, interrupts stay off for the rest of the call',
        head: 'You chose C, but line 9 printed 1.',
        text: 'When line 8 gave back `tickslock`, no lock was held any more, so `release` turned interrupts back on, as they were before line 3.'},
    ],
    none: {head: 'The lines printed `1 0 0 1`.',
      text: 'Interrupts stayed off until line 8 gave back `tickslock`, the last lock that was held. Each `acquire` adds 1 to a count, and each `release` takes 1 away; only at 0 do interrupts come back.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `pid`. Then read Output.',
  why: [
    'Line 3 turned interrupts off. Line 6 gave back `p->lock`, but `tickslock` was still held, so they stayed off: line 7 printed 0. Line 8 gave back the last lock, and they came back on.',
    'The processor\u2019s record, `struct cpu`, keeps the count of locks held, `noff`, and whether interrupts were on before the first one, `intena`. `push_off()` turns interrupts off, notes `intena` when `noff` is 0, and adds 1. `pop_off()` takes 1 away, and turns interrupts on only when `noff` is back at 0, and only if they were on at the start.',
    'If line 6 had turned them on, the timer could stop this code while it still holds `tickslock`, and its handler would wait for that lock on this same processor. With interrupts off, no timer can stop the code under a lock in the middle and let another process run.',
  ],
  tries: ['Take out lines 3 and 8. Which numbers change?'],
  takeaway: 'A spin lock turns interrupts off while it is held, so that no handler on the same processor can wait for it. The processor counts the locks it holds, and interrupts come back on only when the last one is given back.',
  fix: {
    lang: 'c',
    focus: [7],
    goal: ['This is the body of `pop_off()` in `kernel/spinlock.c`, which `release` calls last. Its test before `intr_on()` has lost a part. Now xv6 stops with `panic: pop_off - interruptible` as it starts. Mend the test, so that xv6 starts and the page can type `echo hi` at its shell. Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`c->noff` is the count of locks that this processor holds, and `c->intena` is 1 when interrupts were on before the first of them.'}],
    program: popOff('c->intena'),
    lab: {file: 'kernel/spinlock.c', from: POP_OFF, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/spinlock.c', source: String.raw`${BODY}\bif\s*\(\s*intr_get\s*\(\s*\)\s*\)\s*(?:\{\s*)?panic\s*\(\s*"pop_off - interruptible"`, text: 'Output is right, but keep the test `if(intr_get()) panic("pop_off - interruptible");`. It is how xv6 notices interrupts turned on while a lock is still held.'},
        {file: 'kernel/spinlock.c', source: String.raw`${BODY}${COUNTS}`, text: 'Output is right, but `pop_off()` should turn interrupts on only when the count is back at 0, and only if they were on before: `if(c->noff == 0 && c->intena)`.'},
      ],
      hints: [
        {stage: 'panic', message: '^pop_off - interruptible$', file: 'kernel/spinlock.c', source: String.raw`${BODY}\bif\s*\((?![^\n]*\bnoff\b)[^\n]*\)\s*(?:\{\s*)?intr_on\s*\(`, text: 'It says `pop_off - interruptible`: a `release` found interrupts on, though a lock was still held. Your test before `intr_on()` does not look at `c->noff`, so the first `release` of two nested locks turned them on.',
          more: 'Turn interrupts on only when no lock is held any more: `if(c->noff == 0 && c->intena)`.'},
        {stage: 'panic', message: '^pop_off - interruptible$', text: 'It says `pop_off - interruptible`: a `release` found interrupts on, though a lock was still held. Turn them on only when `c->noff` is 0, and `c->intena` is 1.'},
        {stage: 'panic', text: 'The kernel stopped as it started. Keep the two tests that call `panic` as they are, and mend only the test before `intr_on()`.'},
        {stage: 'boot', file: 'kernel/spinlock.c', source: String.raw`${BODY}\bif\s*\((?![^\n]*\bintena\b)[^\n]*\)\s*(?:\{\s*)?intr_on\s*\(`, text: 'It did not reach the shell. Your test before `intr_on()` does not look at `c->intena`, so it turns interrupts on also where they were off before the first lock. The kernel keeps them off on purpose in some places, and must find them off still.',
          more: 'Turn interrupts on only when no lock is held any more, and only if they were on before: `if(c->noff == 0 && c->intena)`.'},
        {stage: 'boot', text: 'It did not reach the shell. Keep the two tests that call `panic` as they were, and `c->noff -= 1;`. Then turn interrupts on only when `c->noff` is 0 and `c->intena` is 1.'},
      ]},
    solution: {change: [['  if(c->intena)\n', '  if(c->noff == 0 && c->intena)\n']],
      why: 'Interrupts may come back on only when the last lock is given back, and only if they were on before the first.'},
    pass: '`pop_off()` now turns interrupts on only when this processor holds no lock any more.',
  },
};
