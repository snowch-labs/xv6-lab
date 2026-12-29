// SPDX-License-Identifier: MIT
// Lesson 12.6: two processes that take two locks in opposite orders can each hold one and wait for the
// other, for ever. Taking locks in one order prevents it. On one processor, spin locks cannot make such a
// circle (their holder keeps the processor), so the lesson uses sleep locks, and yield() stands for the
// timer at the worst moment.
import {c, LINK} from './parts.mjs';

const two = c(`  int c = fork();
  link("x", "y");
  if(c == 0)
    exit(0);
  wait(0);
  printf("done\\n");
`);
// The fix: each process moves from one slot to the other, and takes the two slots' locks.
const move = `  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    acquiresleep(&lk[from]);
    yield();
    acquiresleep(&lk[to]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
`;
const BODY = String.raw`\bsys_link\s*\(\s*void\s*\)\s*\{(?:(?!\n\})[^])*`;
const IN = String.raw`(?:(?!\n\})[^])*`;
const NO_RELEASE = String.raw`(?:(?!\n\}|releasesleep)[^])*`;
// Two acquiresleep() calls with yield() between them, and no releasesleep() before the second.
const BOTH = String.raw`${BODY}\bacquiresleep\s*\(${NO_RELEASE}\byield\s*\(\s*\)\s*;${NO_RELEASE}\bacquiresleep\s*\(`;
// The two calls as given: from first, then to.
const AS_GIVEN = String.raw`${BODY}\bacquiresleep\s*\(\s*&\s*lk\s*\[\s*from\s*\]\s*\)\s*;${IN}\bacquiresleep\s*\(\s*&\s*lk\s*\[\s*to\s*\]\s*\)`;
const SWAPPED = String.raw`${BODY}\bacquiresleep\s*\(\s*&\s*lk\s*\[\s*to\s*\]\s*\)\s*;${IN}\bacquiresleep\s*\(\s*&\s*lk\s*\[\s*from\s*\]\s*\)`;

export default {
  id: 'lock-order',
  title: 'Locks in one order',
  objective: 'Say how two processes can wait for each other for ever, and how one order of locks prevents it.',
  intro: [
    'Sometimes a piece of work needs two locks at once, such as two files, or two entries of a table. Here two sleep locks, `x` and `y`, stand for them. The parent takes `x`, then `y`; its child takes `y`, then `x`. Between the two, `yield()` gives the processor to another process that can run, as the timer may do at any moment; here it does so at the worst one, every time.',
    'These lines are now the whole body of `sys_link()` in `kernel/sysfile.c`, so they run when `two` calls `link()`; it links no file here. `two` is process 3, and its child process 4.',
    {strong: 'The C here:', text: '`struct sleeplock *a` is a pointer to a sleep lock. Lines 5 to 8 point `a` and `b` the other way round for the child.'},
  ],
  focus: [10, 11, 12],
  program: `  static struct sleeplock x, y;
  struct proc *p = myproc();
  struct sleeplock *a = &x;
  struct sleeplock *b = &y;
  if(p->pid == 4){
    a = &y;
    b = &x;
  }
  if(p->name[0] == 't'){
    acquiresleep(a);
    yield();
    acquiresleep(b);
    releasesleep(b);
    releasesleep(a);
  }
  return 0;
`,
  kernel: {file: 'kernel/sysfile.c', from: LINK, programs: [{name: 'two', source: two}], commands: ['two'], limit: 100},
  output: true,
  question: {
    text: 'Process 3 takes `x` and yields. Process 4 takes `y` and yields. Then each wants its second lock. What happens?',
    choices: [
      {value: 'A', output: 'done',
        mistake: 'Each waits a moment for the other, and then both go on',
        head: 'You chose A, but nothing was printed.',
        text: 'Process 3 holds `x` and sleeps until `y` is free. Process 4 holds `y` and sleeps until `x` is free. Each waits for the other to let go first, so both slept for ever, and the page stopped them.'},
      {value: 'B', label: 'Nothing: both wait for ever', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Process 3 holds `x` and sleeps until `y` is free. Process 4 holds `y` and sleeps until `x` is free. Each waits for the other to let go first, so both slept for ever, and the page stopped them.'},
      {value: 'C', label: 'xv6 stops with a panic: it sees the two waiting for each other',
        mistake: 'The kernel finds processes that wait for each other',
        head: 'You chose C, but there was no panic.',
        text: 'xv6 does not look for processes that wait for each other. Both slept for ever, each on the lock that the other held, and the page stopped them.'},
    ],
    none: {head: 'Nothing was printed, and the page stopped `two`.',
      text: 'Process 3 holds `x` and sleeps until `y` is free. Process 4 holds `y` and sleeps until `x` is free. Each waits for the other, so both slept for ever.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `two`. Then read Output.',
  why: [
    'Each process held one lock and slept on the other. A sleeper is woken only when the lock it waits for is let go, and each holder was itself asleep. The circle never opens. This is called a deadlock.',
    'Without line 11, this run would print `done`: the parent would take both locks before the child ran. But the timer can stop a process between any two lines, so the circle can close on any day. Every order of turns has to be safe.',
    'The cure is one order. If every process that needs both takes `x` first, then whoever holds `x` can always get `y` in the end: no one holds `y` while it waits for `x`. xv6 keeps such orders: `exit()` takes its parent\u2019s lock before its own, and `wait()` takes a parent\u2019s lock before a child\u2019s.',
    'On this one-processor machine, two spin locks can never close such a circle: a process that holds one has interrupts off, so no timer takes the processor from it, and xv6 does not let it sleep while it holds one. With many processors they can, and xv6 keeps one order for them too. Here sleep locks show it.',
  ],
  tries: ['Take out lines 5 to 8, so that both processes take `x` first. Does `two` print `done`?'],
  takeaway: 'Two processes that take the same two locks in opposite orders can each hold one and wait for the other, for ever. Take locks in one order everywhere, and that circle cannot form.',
  fix: {
    lang: 'c',
    focus: [7, 9],
    goal: ['Here each process of `two` moves something from one slot to the other, and needs the locks of both slots: `lk[0]` and `lk[1]`. It takes the lock of the slot it moves from, then the one it moves to. Process 3 moves from 0 to 1, and process 4 from 1 to 0, so they deadlock as before. Mend the lines, so that both processes take the two locks in one order, whatever `from` and `to` are, and `two` ends. Keep `yield()` between the two. Output shows:', {code: 'done'},
      {strong: 'The C here:', text: '`lk[2]` is an array of two sleep locks, and `&lk[from]` the address of one of them.'}],
    program: move,
    lab: {file: 'kernel/sysfile.c', from: LINK, programs: [{name: 'two', source: two}], commands: ['two'], limit: 100, expect: ['done'],
      require: [
        {file: 'kernel/sysfile.c', source: BOTH, text: 'Output is right, but the move needs both slots at once. Take both locks, with `yield();` between the two `acquiresleep` calls, and give them back only after the move.'},
        {file: 'kernel/sysfile.c', source: String.raw`^(?<![^])(?:(?![^]*${AS_GIVEN})|(?=[^]*${SWAPPED}))`, text: 'Output is right for these two processes, but `acquiresleep(&lk[from])` then `acquiresleep(&lk[to])` is still the order of each move, and two moves the other way round deadlock. Take the lower-numbered slot first, whatever the move.'},
      ],
      hints: [
        {stage: 'endless', file: 'kernel/sysfile.c', source: AS_GIVEN, text: 'Both processes waited for ever. Each takes the lock of its own `from` first, and process 3\u2019s `from` is process 4\u2019s `to`. Take the two locks in an order that does not depend on the move.',
          more: 'Take the lower-numbered slot first: `lk[0]`, then `lk[1]`. For example, with `int lo = from, hi = to;`, and when `lo > hi`, the two swapped.'},
        {stage: 'endless', file: 'kernel/sysfile.c', source: SWAPPED, text: 'Both processes waited for ever. `to` first, then `from`, is still a different order for the two moves. Take the lower-numbered slot first, for every move.'},
        {stage: 'endless', text: 'Both processes waited for ever. Does every move take `lk[0]` before `lk[1]`, whatever its `from` and `to`?'},
        {stage: 'panic', text: 'The kernel stopped. Does each process give back each sleep lock that it took, once, with `releasesleep`?'},
      ]},
    solution: {change: [['    acquiresleep(&lk[from]);\n    yield();\n    acquiresleep(&lk[to]);\n', '    int lo = from, hi = to;\n    if(lo > hi){\n      lo = to;\n      hi = from;\n    }\n    acquiresleep(&lk[lo]);\n    yield();\n    acquiresleep(&lk[hi]);\n']],
      why: 'Both moves take `lk[0]` before `lk[1]`, so neither can hold one while it waits for the other.'},
    pass: 'Every move now takes the lower-numbered slot first, so no two moves can wait for each other.',
  },
};
