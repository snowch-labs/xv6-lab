// SPDX-License-Identifier: MIT
// Lesson 8.5: the trampoline is one page, at the same address in every page table; each process's
// trapframe is a page of its own. The example is sys_getpid() in kernel/sysproc.c; the program to fix
// is the jump at the end of usertrapret() in kernel/trap.c.
import {c} from './parts.mjs';
import {GETPID} from '../traps/parts.mjs';

const t = c(`  fork();
  getpid();
  wait(0);
`);
const RET = `  uint64 fn = TRAMPOLINE + (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(TRAPFRAME, satp);
`;

export default {
  id: 'trampoline',
  title: 'One trampoline for all',
  objective: 'Say why the trampoline is at the same address in every page table, and the trapframe is not one page for all.',
  intro: [
    'A trap goes to `uservec`, and the way back leaves through `userret`: a few lines of assembly in `kernel/trampoline.S` (lessons {ecall} and {return}). They change `satp` from one page table to the other. xv6 maps this code, the trampoline, at `TRAMPOLINE`, the highest page below `MAXVA`, in the kernel\u2019s page table and in each process\u2019s. Just below, at `TRAPFRAME`, is the trapframe of lesson {trapframe}.',
    'These lines stand for `sys_getpid()` in `kernel/sysproc.c`. For the program `t`, they print where `TRAMPOLINE` and `TRAPFRAME` lead in the page table of the process that calls.',
    {strong: 'The C here:', text: 'Line 1 declares `walk()` of lesson {walk}, which is in `kernel/vm.c`. `walk(pt, va, 0)` gives the address of the last entry for `va`, and `PTE2PA(*a)` the page that the entry names.'},
  ],
  focus: [9, 10, 11, 12, 13, 14],
  program: `pte_t *walk(pagetable_t, uint64,
            int);

uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  pte_t *a = walk(p->pagetable,
                  TRAMPOLINE, 0);
  pte_t *b = walk(p->pagetable,
                  TRAPFRAME, 0);
  if(p->name[0] == 't')
    printf("%d: %p %p\\n", p->pid,
      PTE2PA(*a), PTE2PA(*b));
  return p->pid;
}
`,
  kernel: {file: 'kernel/sysproc.c', from: GETPID, programs: [{name: 't', source: t}], commands: ['t'], limit: 100},
  output: true,
  question: {
    text: '`t` is process 3. It makes a child, process 4, and both call `getpid()`. What will the kernel print about the two pages?',
    choices: [
      {value: 'A', label: 'Both pages differ between the two processes',
        mistake: 'Everything in a process\u2019s page table is its own',
        head: 'You chose A, but the trampoline is the same page in both.',
        text: 'The first address is the same in both lines: there is one trampoline, and every page table maps it. The second differs: each process has a trapframe of its own.'},
      {value: 'B', label: 'Both pages are the same in the two processes',
        mistake: 'A page that the program cannot use belongs to the kernel, so there is one of it',
        head: 'You chose B, but the trapframes differ.',
        text: 'The trampoline is the same page in both. But each process has a trapframe of its own, for its own registers.'},
      {value: 'C', label: 'The trampoline is the same page in both, and each has a trapframe of its own', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'There is one trampoline, and every page table maps it at `TRAMPOLINE`. Each process has a trapframe of its own, which its page table maps at `TRAPFRAME`.'},
    ],
    none: {head: 'The trampoline is the same page in both, and the trapframes differ.',
      text: 'There is one trampoline, and every page table maps it at `TRAMPOLINE`. Each process has a trapframe of its own, which its page table maps at `TRAPFRAME`.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `t`. Then read Output.',
  why: [
    'The first address is the same in both lines: the page of the kernel\u2019s code where `trampoline.S` is. The kernel\u2019s page table maps the same page at `TRAMPOLINE`. So there is one trampoline, at one address in every page table.',
    'The second address differs: each process has a trapframe of its own, and its own page table maps it at `TRAPFRAME`. So `uservec` stores the registers at the same address for every process, and they go to that process\u2019s own page.',
    'It must be the same address because the trampoline changes `satp` while it runs. The next instruction is fetched through the new page table, at the next address, so that address must lead to the same code in both tables. Neither page has U, so a program cannot use them.',
  ],
  tries: ['Change `TRAMPOLINE` on line 9 to `0`, the address where `t`\u2019s own code starts, and guess whether the first address is the same in both lines now.'],
  takeaway: 'The trampoline is one page of the kernel\u2019s code, mapped at `TRAMPOLINE` in the kernel\u2019s page table and in every process\u2019s, so the code that changes `satp` goes on at the same address. Each process\u2019s trapframe is a page of its own, at `TRAPFRAME`.',
  fix: {
    lang: 'c',
    focus: [3],
    goal: ['These are the last lines of `usertrapret()` in `kernel/trap.c`. They jump to `userret`, which changes `satp` to the program\u2019s page table and returns to the program. This kernel stops as it starts, with `panic: usertrap: not from user mode`. Mend line 3, so that the page can type `echo hi` at the shell, and Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`userret` and `trampoline` are addresses in the kernel\u2019s code: of `userret`, and of the start of `trampoline.S`. A few lines above, xv6 sets where traps go with `w_stvec(TRAMPOLINE + (uservec - trampoline));`.'}],
    program: `  // jump to userret in the
  // trampoline page
  uint64 fn = (uint64)userret;
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
`,
    lab: {file: 'kernel/trap.c', from: RET, commands: ['echo hi'], limit: 100, expect: ['hi'],
      hints: [
        {stage: 'panic', file: 'kernel/trap.c', source: String.raw`\bfn\s*=\s*\(\s*uint64\s*\)\s*userret\s*;`, text: 'The jump went to `userret` at its address in the kernel\u2019s code. That works until `userret` changes `satp`: the program\u2019s page table has no page at that address, so the next instruction could not be fetched. That trap came from the kernel\u2019s own mode, so `usertrap()` stopped. Jump to the same code in the trampoline page, which every page table has at `TRAMPOLINE`.',
          more: 'Add how far `userret` is from the start of `trampoline` to `TRAMPOLINE`: `TRAMPOLINE + (userret - trampoline)`.'},
        {stage: 'panic', text: 'It happened as the first process went to user mode. Does `fn` point into the trampoline page: `TRAMPOLINE`, plus how far `userret` is from `trampoline`?'},
        {stage: 'boot', text: 'It did not reach the shell. Does `fn` point to `userret` in the trampoline page, `TRAMPOLINE + (userret - trampoline)`, and does the call below it still pass `TRAPFRAME` and `satp`?'},
      ]},
    solution: {change: [['uint64 fn = (uint64)userret;', 'uint64 fn = TRAMPOLINE +\n    (userret - trampoline);']],
      why: '`userret` changes `satp`, and goes on at the next address in the program\u2019s page table, so it must run at its address in the trampoline page, which every page table maps.'},
    pass: 'The way back runs at `TRAMPOLINE`, where both page tables have the same code.',
  },
};
