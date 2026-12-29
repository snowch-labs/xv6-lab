// SPDX-License-Identifier: MIT
// Lesson 8.2: a walk follows three levels. A part of sys_write() follows the page table by hand for
// the address that a program gave to write; the program to fix is xv6's own walk() in kernel/vm.c.
import {c, WRITE, WALK, walk} from './parts.mjs';

const w = c(`  write(1, "hi\\n", 3);
`);

export default {
  id: 'walk',
  title: 'Three levels to the page',
  objective: 'Follow a page table from its root to the page of an address.',
  intro: [
    'A page table is made of pages. Each holds 512 entries of 8 bytes, and the indices of lesson {split} pick one entry at each level. These lines follow the table by hand, for the address `p` that the program `w` gave to `write`, as xv6\u2019s own `walk()` does. They are in `sys_write()` again.',
    '`t` starts at the root, `myproc()->pagetable`. For each level, from 2 down to 0, line 5 reads the entry that the level\u2019s index picks, lines 6 and 7 print the address that the entry holds, and lines 8 and 9 go on at that address.',
    {strong: 'The C here:', text: '`pte_t` is one entry, a 64-bit number, and `pagetable_t` is the address of a page of 512 of them, so `t[i]` is entry `i`. `PTE2PA(pte)` takes the address out of an entry.'},
  ],
  focus: [5, 6, 7, 8, 9],
  program: `  if(myproc()->name[0] == 'w'){
    pagetable_t t =
      myproc()->pagetable;
    for(int l = 2; l >= 0; l--){
      pte_t pte = t[PX(l, p)];
      printf("%d: %p\\n", l,
             PTE2PA(pte));
      t = (pagetable_t)
        PTE2PA(pte);
    }
  }
  return filewrite(f, p, n);
`,
  kernel: {file: 'kernel/sysfile.c', from: WRITE, programs: [{name: 'w', source: w}], commands: ['w'], limit: 100},
  output: true,
  question: {
    text: '`w` writes `"hi\\n"`, whose bytes are at a small address of its own memory. What will the kernel print before `hi`?',
    choices: [
      {value: 'A', label: 'Three addresses, each of another page', right: true,
        head: 'You chose A. Your guess is right.',
        text: 'Each entry led to the next page: the root to a page of level 1, that to a page of level 0, and that to the page that holds `"hi\\n"`.'},
      {value: 'B', label: 'The same address three times',
        mistake: 'A page table is one table, so every level reads the same page',
        head: 'You chose B, but the three addresses differ.',
        text: 'The table is a tree of pages. Each entry led to another page, one level further down.'},
      {value: 'C', label: 'Three small addresses, near `"hi\\n"`',
        mistake: 'A page table holds the program\u2019s own addresses',
        head: 'You chose C, but the addresses are large.',
        text: 'The entries hold physical addresses, places in RAM, which starts at 0x80000000. A program\u2019s address is what the walk turns into one of those.'},
    ],
    none: {head: 'The kernel printed three large addresses, each of another page.',
      text: 'Each entry led to the next page: the root to a page of level 1, that to a page of level 0, and that to the page that holds `"hi\\n"`.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `w`. Then read Output.',
  why: [
    {list: [
      '`2:` is the address in the root\u2019s entry: a page of level 1.',
      '`1:` is the address in that page\u2019s entry: a page of level 0.',
      '`0:` is the address in the last entry: the page that holds `"hi\\n"`. The byte `h` is at that address plus the offset of `p`.',
    ]},
    'Each address is physical: a place in RAM, which starts at 0x80000000. The walk cannot use a program\u2019s address to find the next page, because that is what it is working out. Each entry holds the page\u2019s number in its bits 10 to 53, and `PTE2PA` shifts them into an address.',
    'The processor does this walk by itself for each load and store of a program, from the root that the register `satp` names. The kernel does it in `walk()` in `kernel/vm.c`, when it must find a program\u2019s page, as `write` did here. An entry without the bit V leads nowhere: then the address has no page, and the walk stops. These lines do not test V, so keep them to addresses that have a page.',
  ],
  tries: ['Add a line `p = 0x40201008;` above line 1: an address where `w` has no page, as in lesson {split}. The root\u2019s entry for it has no V. Guess what happens.'],
  takeaway: 'A walk starts at the root page of the page table, and at each of the three levels takes the entry that the level\u2019s index picks. Each entry holds the physical address of the next page down, and the last one that of the page itself.',
  fix: {
    lang: 'c',
    focus: [4],
    goal: ['These lines are xv6\u2019s `walk()` in `kernel/vm.c`. It gives the address of the last entry for `va`, and makes the pages of the levels on the way when `alloc` is not 0. xv6 uses it for every page table, the kernel\u2019s too. As it is, xv6 stops as it starts, with `panic: remap`. Mend it, so that the page can type `echo hi` at the shell, and Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`kalloc()` gives a free page, and `memset` fills it with zeros, so that none of its entries has V. `PA2PTE` puts an address into an entry, and `PTE_V` is the bit V.'}],
    program: walk('level > 1'),
    lab: {file: 'kernel/vm.c', from: WALK, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/vm.c', source: String.raw`if\s*\(\s*va\s*>=\s*MAXVA\s*\)\s*panic\s*\(\s*"walk"\s*\)\s*;`, text: 'Output is right, but keep lines 1 and 2: an address at `MAXVA` or above has bits that no index holds, so `walk()` must refuse it.'},
      ],
      hints: [
        {stage: 'panic', message: '^walk$', text: 'It says `walk`: `panic("walk")` ran for an address below `MAXVA`. Keep it right under `if(va >= MAXVA)`, so that only an address at `MAXVA` or above stops the kernel.'},
        {stage: 'panic', file: 'kernel/vm.c', source: String.raw`level\s*>\s*1\b`, text: 'It says `remap`: `mappages()` asked `walk()` for the entry of a new page, and found that entry in use already. This loop goes down only from level 2, so the last index, for level 0, is taken in a page of level 1. Two pages then share one entry. Which levels must the loop go down from?',
          more: 'The loop goes down from level 2 and from level 1, and the last line takes the index for level 0: `level > 0`.'},
        {stage: 'panic', text: 'It happened as xv6 started, while it made its own page table. Does the loop go down from levels 2 and 1, does each level use its own index, `PX(level, va)`, and does the last line use `PX(0, va)`?'},
        {stage: 'boot', text: 'It did not reach the shell. Does each level go on to the page that its entry names, `PTE2PA(*pte)`, only when the entry has V? And is each new page filled with zeros, with its address and `PTE_V` in the entry above it?'},
      ]},
    solution: {change: [['level > 1;', 'level > 0;']],
      why: 'The loop goes down from level 2 and from level 1, and the last line takes the index for level 0 in the page that the loop reached.'},
    pass: 'The walk goes down two levels, and the last index picks the entry of the page itself: three levels in all.',
  },
};
