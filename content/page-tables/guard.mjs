// SPDX-License-Identifier: MIT
// Lesson 8.3: the bits of an entry say who may use the page, and the guard page below the stack has
// no U. The example is exec() without uvmclear(); the program to fix is walkaddr() without its check
// of U, so that a program could make the kernel read its guard page and its trapframe.
import {c} from './parts.mjs';

const g = c(`  char x;
  uint64 s = (uint64) &x;
  char *q = (char *)
    (s / 4096 * 4096 - 8);
  *q = 1;
  printf("stored\\n");
`);
const r = c(`  int fds[2];
  pipe(fds);
  char x;
  uint64 s = (uint64) &x;
  char *g = (char *)
    (s / 4096 * 4096 - 8);
  char *t =
    (char *) 0x3fffffe000;
  char *n =
    (char *) 0x40000000;
  printf("guard %d\\n",
         write(fds[1], g, 8));
  printf("trapframe %d\\n",
         write(fds[1], t, 8));
  printf("stack %d\\n",
         write(fds[1], &x, 1));
  printf("none %d\\n",
         write(fds[1], n, 8));
`);

// In exec() in kernel/exec.c: the two pages above the program, and the guard page.
const STACK = `  sz = sz1;
  uvmclear(pagetable, sz-2*PGSIZE);
  sp = sz;
`;
// In walkaddr() in kernel/vm.c, below its test of MAXVA.
const WALKADDR = `  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
`;

export default {
  id: 'guard',
  title: 'Who may use a page',
  objective: 'Say which bits of an entry let a program use its page, and why a program cannot use its guard page.',
  intro: [
    'Each entry of a page table has bits that say how its page may be used. V: the entry is in use. R, W and X: the page may be read, written, and run as code. U: a program in user mode may use it. Without U, only the kernel may.',
    'When `exec` starts a program, it gives it two pages above its code and data: the top one is the stack, and the one below is the guard page. Then `uvmclear()` takes U away from the guard page\u2019s entry. These lines are in `exec()` in `kernel/exec.c`, and the call to `uvmclear()` is gone from them.',
    {strong: 'The C here:', text: '`x` is on the stack, and `s` is its address as a number. `s / 4096 * 4096` rounds it down to the start of its page, as the division drops the rest, so `q` is 8 bytes below the stack\u2019s page: in the guard page.'},
  ],
  focus: [2],
  program: `  sz = sz1;
  // no uvmclear() here
  sp = sz;
`,
  kernel: {file: 'kernel/exec.c', from: STACK, programs: [{name: 'g', source: g}], commands: ['g'], limit: 100},
  output: true,
  question: {
    text: '`g` stores a byte in its guard page, and then prints `stored`. What happens now?',
    choices: [
      {value: 'A', label: 'xv6 stops `g`: the guard page is not part of its memory',
        mistake: 'The guard page has no entry in the page table',
        head: 'You chose A, but `g` printed `stored`.',
        text: 'The guard page is in the page table, with V, R, W and X. Without `uvmclear()`, its entry kept U as well, so the processor let `g` store there.'},
      {value: 'B', label: 'The store works, and `g` prints `stored`', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The guard page is in the page table. Without `uvmclear()`, its entry kept U, so the processor let `g` store there.'},
      {value: 'C', label: 'The kernel stops with a panic',
        mistake: 'A store to a page that the kernel guards stops the kernel',
        head: 'You chose C, but the kernel went on.',
        text: 'The processor let `g` store there: without `uvmclear()`, the entry kept U. And when xv6 does refuse a program\u2019s address, it ends that program, not itself.'},
    ],
    none: {head: '`g` printed `stored`.',
      text: 'The guard page is in the page table. Without `uvmclear()`, its entry kept U, so the processor let `g` store there.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `g`. Then read Output.',
  why: [
    'The guard page has an entry, with V, R, W, X and U, as every page that `uvmalloc()` gives a program. Without `uvmclear()`, nothing in it told the processor to refuse `g`.',
    'With `uvmclear()`, as xv6 has it, the entry keeps V, R, W and X, and loses U alone. Then the processor refuses the store, which comes from user mode, and xv6 ends `g`: it prints `usertrap(): unexpected scause 0x000000000000000f`, a store that the page table does not allow, with the address in `stval`.',
    'So a stack that grows too far runs into a page that stops the program, not into the program\u2019s data below it.',
    'The kernel reads and writes a program\u2019s pages at their physical addresses, which its own page table maps, so the processor does not check U for it. The kernel must check U itself, in `walkaddr()`: the program to fix is about that check.',
  ],
  tries: ['Put the line `uvmclear(pagetable, sz-2*PGSIZE);` back in place of line 2, and guess what `g` shows now.'],
  takeaway: 'Each entry of a page table has bits that say how its page may be used: V, R, W, X, and U, which lets a program in user mode use it. The guard page below the stack is in the page table without U, so a program that uses it is stopped.',
  fix: {
    lang: 'c',
    focus: [4, 5, 6],
    goal: ['These lines are in `walkaddr()` in `kernel/vm.c`. It gives the physical address of a program\u2019s page, for `write` and the other calls that use a program\u2019s bytes, or 0 when the program may not use that page. This one does not check U.',
      'The program `r` gives `write` its guard page, and its trapframe at `TRAPFRAME`, 0x3fffffe000, where the kernel keeps the program\u2019s registers and some of its own addresses. Each `write` goes into a pipe, and `r` prints how many bytes it took. It also gives `write` its own stack, which the kernel should take, and 0x40000000, where it has no page. Mend `walkaddr()`, so that the kernel refuses the guard page and the trapframe, and Output shows:', {code: 'guard 0\ntrapframe 0\nstack 1\nnone 0'},
      {strong: 'The C here:', text: '`*pte & PTE_V` keeps only the bit V of the entry: it is 0 when V is not set.'}],
    program: `  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
`,
    lab: {file: 'kernel/vm.c', from: WALKADDR, programs: [{name: 'r', source: r}], commands: ['r'], limit: 100, expect: ['guard 0\ntrapframe 0\nstack 1\nnone 0'],
      require: [
        {file: 'kernel/vm.c', source: String.raw`\breturn\s+(?:pa|PTE2PA\s*\(\s*\*\s*pte\s*\))\s*;`, text: 'Output is right, but `walkaddr()` should end with `return pa;`, so that it gives back the address that it found.'},
      ],
      hints: [
        {stage: 'run', out: '^guard [1-9]', text: 'The kernel took bytes from the guard page: `walkaddr()` gave its physical address, though its entry has no U. Check the bit U, as the lines above check V.',
          more: 'Add `if((*pte & PTE_U) == 0)` and `return 0;` above `pa = PTE2PA(*pte);`.'},
        {stage: 'run', out: '^guard 0\\ntrapframe [1-9]', text: 'The kernel refused the guard page, but took bytes from the trapframe, whose entry has no U either. Give back 0 for every entry without U.'},
        {stage: 'run', out: '\\nstack 0', text: 'Now the kernel refuses the program\u2019s own stack too, whose entry has U. Give back 0 only when U is not set: `(*pte & PTE_U) == 0`.'},
        {stage: 'panic', message: '^init exiting$', text: 'It says `init exiting`: the first program, `init`, could not start the shell, because `walkaddr()` refused pages that `init` may use. `exec` and `write` copy through it. Give back 0 only for an entry without U, `(*pte & PTE_U) == 0`, and the page\u2019s address for the others.'},
        {stage: 'panic', file: 'kernel/vm.c', source: String.raw`return\s*-\s*1\s*;\s*pa\s*=\s*PTE2PA`, text: 'To refuse a page, `walkaddr()` gives back 0: its callers test `pa0 == 0`. So -1 was taken for an address, and the kernel stopped when it used it. Give back 0 for an entry without U.'},
        {stage: 'panic', text: 'The kernel stopped. Do the tests of `pte == 0` and of V still stand, as they were? `walk()` gives 0 when a page of the table is missing, and an entry without V holds no address. And does `walkaddr()` give back 0, and only 0, for a page that it refuses?'},
        {stage: 'run', text: '`walkaddr()` should give back 0 for a page without U, and the page\u2019s physical address for one with it.'},
      ]},
    solution: {change: [['    return 0;\n  pa = PTE2PA(*pte);', '    return 0;\n  if((*pte & PTE_U) == 0)\n    return 0;\n  pa = PTE2PA(*pte);']],
      why: 'The kernel reads a program\u2019s pages at their physical addresses, so the processor does not check U for it: `walkaddr()` must refuse a page without U itself.'},
    pass: 'The kernel now uses only the pages that the program may use itself.',
  },
};
