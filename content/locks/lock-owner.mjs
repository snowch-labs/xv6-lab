// SPDX-License-Identifier: MIT
// Lesson 12.1: acquire() claims a spin lock with an atomic swap, and writes down which processor holds
// it. That note turns a lock taken twice into `panic: acquire`, where the swap alone would wait for ever.
import {c, GETPID_BODY, ACQUIRE} from './parts.mjs';

const pid = c(`  printf("%d\\n", getpid());
`);
// The body of acquire() as the course shows it, with or without the line that records the owner.
const acquire = owner => `  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
${owner}`;
const OWNER = '  lk->cpu = mycpu();\n';
// A line that records the owner, and where it stands: after the loop, or before the test.
const RECORDS = String.raw`\blk\s*->\s*cpu\s*=\s*mycpu\s*\(\s*\)\s*;`;
const BODY = String.raw`\bacquire\s*\(\s*struct\s+spinlock\s*\*\s*lk\s*\)\s*\{(?:(?!\n\})[^])*`;
const LOOP = String.raw`__sync_lock_test_and_set\s*\(`;

export default {
  id: 'lock-owner',
  title: 'A swap claims a lock',
  objective: 'Say how `acquire()` claims a spin lock, and why the lock keeps a note of who holds it.',
  intro: [
    'Many processes call into the same kernel, and change the same records: the table of processes, a pipe, the list of free pages. A lock lets one of them at a time work on such a record. xv6\u2019s simplest lock is a spin lock, `struct spinlock`, with a field `locked`: 1 when someone holds it, 0 when it is free. `acquire(&lk)` takes it, and `release(&lk)` gives it back. Each process has one, `p->lock`, which guards its `state` and other fields.',
    'These lines are the body of `sys_getpid()` in `kernel/sysproc.c`. For the program `pid`, lines 3 and 4 take the process\u2019s own lock twice, without a `release` between.',
    {strong: 'The C here:', text: '`p->name[0] == \'p\'` tests the first letter of the process\u2019s name, so that only `pid` runs lines 3 and 4. `&p->lock` is the address of the lock in the process\u2019s record.'},
  ],
  focus: [3, 4],
  program: `  struct proc *p = myproc();
  if(p->name[0] == 'p'){
    acquire(&p->lock);
    acquire(&p->lock);
  }
  return p->pid;
`,
  kernel: {file: 'kernel/sysproc.c', from: GETPID_BODY, programs: [{name: 'pid', source: pid}], commands: ['pid'], limit: 100},
  output: true,
  question: {
    text: '`pid` calls `getpid()`. The first `acquire` takes the lock. The second finds it held, by the same process. What happens?',
    choices: [
      {value: 'A', label: 'It waits for ever: the second `acquire` waits until the lock is free, and nobody frees it',
        mistake: 'A lock taken twice only waits, and nothing notices',
        head: 'You chose A, but xv6 stopped with `panic: acquire`.',
        text: 'The lock notes which processor holds it. `acquire` looks at that note first, sees that the lock is already held here, and stops the kernel at once.'},
      {value: 'B', label: 'xv6 stops with `panic: acquire`', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The lock notes which processor holds it. `acquire` looks at that note first, sees that the lock is already held here, and stops the kernel at once.'},
      {value: 'C', label: '`pid` prints `3`: a process may take its own lock again',
        mistake: 'A lock lets its holder take it again',
        head: 'You chose C, but xv6 stopped with `panic: acquire`.',
        text: 'A spin lock does not count how often it was taken. The second `acquire` would wait for the lock to be free, so xv6 checks for that first, and stops.'},
    ],
    none: {head: 'xv6 stopped with `panic: acquire`.',
      text: 'The lock notes which processor holds it. `acquire` looks at that note first, sees that the lock is already held here, and stops the kernel at once.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `pid`. Then read Output.',
  why: [
    'This is how `acquire` claims a lock. It swaps 1 into `locked`, and gets back the value that was there before. Old value 0: the lock was free, and now it is ours. Old value 1: someone holds it, and writing 1 again changed nothing, so `acquire` swaps again, and again. That loop is why it is called a spin lock.',
    'The swap is one instruction, `amoswap`, that reads and writes in one step. On a machine with many processors, two of them can try at the same moment, and only one gets back 0. This machine has one processor, so two processes take turns but never run at the same moment: here the swap cannot be seen at work.',
    'After the loop, `acquire` writes down which processor holds the lock: `lk->cpu = mycpu();`. Before the loop, `holding(lk)` reads that note. Line 4 found the lock held by this very processor. Its loop would have swapped for ever, since the holder was waiting on itself. So `acquire` stops the kernel with a message that says what went wrong.',
    '`release` reads the same note: it gives back only a lock that this processor holds, and stops with `panic: release` otherwise. Then it sets `lk->cpu` to 0 and `locked` to 0.',
  ],
  tries: ['Put a `release(&p->lock);` after each `acquire`, so that each one gives the lock back before the next takes it. Does `pid` print its number now?'],
  takeaway: '`acquire` claims a spin lock with an atomic swap: the old value 0 means that it is now yours. The lock also notes which processor holds it, so that taking it twice, or giving back a lock that you do not hold, stops the kernel with a clear panic.',
  fix: {
    lang: 'c',
    focus: [10],
    goal: ['This is the body of `acquire()` in `kernel/spinlock.c`, with one line gone. `push_off()` turns interrupts off; lesson {lock-nesting} says why. `__sync_synchronize()` is a fence: on a machine with many processors, it keeps the work under the lock after the swap. Now xv6 stops with `panic: release` as it starts. Mend `acquire`, so that xv6 starts and the page can type `echo hi` at its shell. Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`__sync_lock_test_and_set(&lk->locked, 1)` is the swap: it writes 1 and gives back the old value. `mycpu()` gives the record of the processor that runs this code, a `struct cpu *`.'}],
    program: acquire(''),
    lab: {file: 'kernel/spinlock.c', from: ACQUIRE, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/spinlock.c', source: String.raw`${BODY}\bwhile\s*\(\s*${LOOP}\s*&\s*lk\s*->\s*locked\s*,\s*1\s*\)\s*!=\s*0\s*\)`, text: 'Output is right, but keep the loop as it was: `while(__sync_lock_test_and_set(&lk->locked, 1) != 0)`. With one processor a plain test and store would do; with many, only the swap lets exactly one of them take the lock.'},
        {file: 'kernel/spinlock.c', source: String.raw`${BODY}\b__sync_synchronize\s*\(\s*\)\s*;`, text: 'Output is right, but keep the fence, `__sync_synchronize();`. With one processor it changes nothing; with many, it keeps the work under the lock after the swap.'},
        {file: 'kernel/spinlock.c', source: String.raw`${BODY}${LOOP}(?:(?!\n\})[^])*${RECORDS}`, text: 'Output is right, but `acquire` should write down the owner after its loop, once the lock is its own: `lk->cpu = mycpu();` as the last line. Before the loop, another processor may still hold the lock, and the note would name the wrong one.'},
      ],
      hints: [
        {stage: 'panic', message: '^release$', file: 'kernel/spinlock.c', source: String.raw`^(?<![^])(?![^]*${RECORDS})`, text: 'It says `release`: the first `release()` found that this processor does not hold the lock. `holding(lk)` compares `lk->cpu` with `mycpu()`, and `acquire` does not write this processor there.',
          more: 'Write down the owner as the last line of `acquire`: `lk->cpu = mycpu();`.'},
        {stage: 'panic', message: '^release$', text: 'It says `release`: the first `release()` found that this processor does not hold the lock. `holding(lk)` tests `lk->locked` and `lk->cpu == mycpu()`. Does `acquire` set both?'},
        {stage: 'panic', text: 'The kernel stopped as it started. Keep the lines of `acquire` as they were, `push_off()`, the test, the loop and the fence, and add only the line that writes down which processor holds the lock.'},
        {stage: 'boot', text: 'It did not reach the shell. Does the loop end when the swap gives back 0, with `!= 0` as it was?'},
      ]},
    solution: {change: [['  __sync_synchronize();\n', '  __sync_synchronize();\n  lk->cpu = mycpu();\n']],
      why: '`release` and `holding` read `lk->cpu`, so `acquire` must write it, once the lock is its own.'},
    pass: 'The lock now notes its owner, so `release` knows that this processor holds it.',
  },
};
