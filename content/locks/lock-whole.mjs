// SPDX-License-Identifier: MIT
// Lesson 12.3: a lock orders what others see. Held across a whole change, it lets other processes see
// the change before or after, never half done. On one processor, the timer is what stops a process in
// the middle; the fence that orders stores between processors cannot be seen here.
import {c, GETPID_BODY} from './parts.mjs';

// Two processes call getpid() 50 times each: 100 calls in all.
const two = c(`  int c = fork();
  for(int i = 0; i < 50; i++)
    getpid();
  if(c == 0)
    exit(0);
  wait(0);
`);
// The fix: the change under a lock, with the lock let go in the middle.
const split = `  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  release(&lk);
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  acquire(&lk);
  b++;
  if(a == 100)
    printf("seen %d\\n", seen);
  release(&lk);
  return myproc()->pid;
`;
const START = String.raw`\bsys_getpid\s*\(\s*void\s*\)\s*\{`, IN = String.raw`(?:(?!\n\})[^])*`;
const BODY = START + IN;
// Text of the body in which the lock is not given back.
const HELD = String.raw`(?:(?!\n\}|\brelease\s*\(\s*&\s*lk\s*\))[^])*`;
const WORK = String.raw`\bfor\s*\(\s*volatile\s+int\s+i\s*=\s*0\s*;\s*i\s*<\s*5000\s*;`;
const ACQ = String.raw`\bacquire\s*\(\s*&\s*lk\s*\)\s*;`, REL = String.raw`\brelease\s*\(\s*&\s*lk\s*\)\s*;`;
// The lock let go and taken again between the test and b++.
const LETS_GO = String.raw`${BODY}${REL}(?:(?!\n\})[^])*${ACQ}(?:(?!\n\})[^])*\bb\s*\+\+`;

export default {
  id: 'lock-whole',
  title: 'A change seen whole',
  objective: 'Say why a lock must be held across the whole of a change that others may look at.',
  intro: [
    'Here two kernel variables, `a` and `b`, should always be equal. Each call of `getpid()` first looks whether they are, and counts in `seen` each time it finds them not equal. Then it changes both: `a` up by 1, some work, `b` up by 1. No lock is taken.',
    'These lines are the body of `sys_getpid()` in `kernel/sysproc.c`. The program `two` makes a child, and both processes call `getpid()` 50 times. The hundredth call prints `seen`.',
    {strong: 'The C here:', text: 'A `static` variable is made once, starts as 0, and keeps its value from one call to the next, so all calls of both processes share `a`, `b` and `seen`. `volatile` makes the compiler keep the empty loop, which only takes time.'},
  ],
  focus: [2, 3, 4, 10],
  program: `  static int a, b, seen;
  if(a != b)
    seen++;
  a++;
  // some work: a loop that
  // only takes time
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\\n", seen);
  return myproc()->pid;
`,
  kernel: {file: 'kernel/sysproc.c', from: GETPID_BODY, programs: [{name: 'two', source: two}], commands: ['two'], limit: 100},
  output: true,
  question: {
    text: 'This machine has one processor: the two processes take turns, and never run at the same moment. What does the hundredth call print?',
    choices: [
      {value: 'A', output: 'seen 0',
        mistake: 'With one processor, one call runs to its end before the next starts',
        head: 'You chose A, but it printed `seen 58`.',
        text: 'Taking turns is enough. The timer took the processor away from a call between its `a++` and its `b++`, and the other process ran: each of its calls found `a` and `b` not equal.'},
      {value: 'B', label: 'A number above 0, below 100', right: true,
        head: 'You chose B. Your guess is right: it printed `seen 58`.',
        text: 'The timer took the processor away from a call between its `a++` and its `b++`, and the other process ran: each of its calls found `a` and `b` not equal.'},
      {value: 'C', output: 'seen 100',
        mistake: 'Every call sees the other one half done',
        head: 'You chose C, but it printed `seen 58`.',
        text: 'Most calls ran from start to end without a break. Only while one call was stopped between `a++` and `b++` did the other process\u2019s calls find `a` and `b` not equal.'},
    ],
    none: {head: 'It printed `seen 58`.',
      text: 'The timer took the processor away from a call between its `a++` and its `b++`, and the other process ran: each of its calls found `a` and `b` not equal.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `two`. Then read Output.',
  why: [
    'A system call runs with interrupts on. About every million cycles the timer interrupts, and the kernel lets another process run: here, the other half of `two`. When that came between line 4 and line 10, the change was half done, and every call of the other process found `a` one ahead of `b`. 58 calls did.',
    'Take the work out, and the same run prints `seen 0`: a short gap is rarely hit, so a test passes, and the fault waits for another day. A lock makes the answer certain, not likely.',
    'Hold a lock from the test to `b++`, and interrupts stay off, as lesson {lock-nesting} showed: no timer, so no switch in the middle. Others then see the change before it or after it, never in the middle. That is what a lock orders: what others can see, and when.',
    'On a machine with many processors there is more to it. A processor may make its stores visible to the others in another order than the program wrote them. The fence in `acquire` and `release` keeps the stores of the work under the lock inside it. With one processor, that part does not show here.',
  ],
  tries: ['Change 5000 to 50 on line 8. What does `seen` show now? Is the code right?'],
  takeaway: 'A change that others may look at must be made under a lock, held from the first test to the last store. Others then see it before or after, never half done. On one processor the timer is what stops a process in the middle; on many, other processors also run at the same moment.',
  fix: {
    lang: 'c',
    focus: [7, 11],
    goal: ['Here a lock `lk` guards `a`, `b` and `seen`, but it is let go in the middle, on line 7, and taken again on line 11. The page runs `two` again. Mend the lines, so that no call can find `a` and `b` not equal. Keep the work, the loop on lines 8 to 10. Output shows:', {code: 'seen 0'},
      'Output shows `seen 58`, as before.'],
    program: split,
    lab: {file: 'kernel/sysproc.c', from: GETPID_BODY, programs: [{name: 'two', source: two}], commands: ['two'], limit: 100, expect: ['seen 0'],
      require: [
        {file: 'kernel/sysproc.c', source: String.raw`${BODY}${WORK}`, text: 'Output is right, but keep the work, the loop `for(volatile int i = 0; i < 5000; i++)`. It stands for the real work of a change. Without it, the gap is short, and a test rarely hits it.'},
        {file: 'kernel/sysproc.c', source: String.raw`${BODY}${ACQ}${HELD}\ba\s*!=\s*b${HELD}\bb\s*\+\+(?:(?!\n\})[^])*${REL}`, text: 'Output is right, but the test `a != b` and the whole change, up to `b++`, should be under the lock, held without a break: `acquire(&lk);` before the test, no `release(&lk);` until after `b++`.'},
      ],
      hints: [
        {stage: 'run', out: '^seen [1-9]', file: 'kernel/sysproc.c', source: String.raw`${START}(?!${IN}\bif\s*\(\s*a\s*!=\s*b\s*\))`, text: '`seen` counts more than the calls that found `a` and `b` not equal. Keep the test `if(a != b)` before `seen++;`.'},
        {stage: 'run', out: '^seen [1-9]', file: 'kernel/sysproc.c', source: String.raw`${START}(?!${IN}\bb\s*\+\+)`, text: '`b` never changes, so every call finds `a` and `b` not equal. Keep `b++;`, after the work.'},
        {stage: 'run', out: '^seen [1-9]', file: 'kernel/sysproc.c', source: LETS_GO, text: 'Calls still found `a` and `b` not equal. The code lets go of the lock between `a++` and `b++`, so a call stopped in the work leaves the change half done for the other process to see.',
          more: 'Hold the lock across the whole change: take out the `release(&lk);` after `a++` and the `acquire(&lk);` before `b++`.'},
        {stage: 'run', out: '^seen [1-9]', text: 'Calls still found `a` and `b` not equal. Is the lock held from the test `a != b` to `b++`, without a `release` between? And does each call add 1 to `a` and to `b`, once each?'},
        {stage: 'run', out: '^$', text: 'Nothing was printed. The `printf` runs when `a` is 100, after the hundredth call. Keep `a++` once in each call, and the `printf`.'},
        {stage: 'panic', message: '^acquire$', text: 'It says `acquire`: the lock was taken while it was already held. Each `acquire(&lk);` needs a `release(&lk);` before the next one.'},
        {stage: 'panic', message: '^release$', text: 'It says `release`: the lock was given back while it was not held. Each `release(&lk);` must come after an `acquire(&lk);`.'},
        {stage: 'panic', message: '^sched locks$', text: 'It says `sched locks`: the call gave back to the program while it still held `lk`. Give it back before `return`.'},
      ]},
    solution: {change: [['  a++;\n  release(&lk);\n', '  a++;\n'], ['    ;\n  acquire(&lk);\n', '    ;\n']],
      why: 'With the lock held from the test to `b++`, no other call can run in the middle of the change.'},
    pass: 'The lock is held across the whole change, so no call finds it half done.',
  },
};
