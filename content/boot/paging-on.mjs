// SPDX-License-Identifier: MIT
// Lesson 9.3: paging is turned on during boot. satp is 0 until kvminithart() writes the root of the
// kernel's page table into it. From the next instruction on, every address, also of the code that
// runs, goes through that table.
import {PAGING, CODE} from './parts.mjs';

// The fix: the mapping of the kernel's code, with its bits as given.
const code = bits => `  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         ${bits});
`;
// The mapping of the kernel's code, in kernel/vm.c: its bits are from its last comma to `)`.
const BITS = String.raw`\bKERNBASE\s*,\s*\(\s*uint64\s*\)\s*etext\s*-\s*KERNBASE\s*,([^;]*)\)\s*;`;

export default {
  id: 'paging-on',
  title: 'Paging, turned on',
  objective: 'Say when xv6 turns its page table on, and what must be ready by then.',
  intro: [
    'The register `satp` tells the processor which page table to use: the mode in its top 4 bits, and the page number of the root table, the address over 4096, in its lowest 44. In `main()`, `kvminit()` makes the kernel\u2019s page table, as in lesson {kernel-map}, and `kvminithart()` puts it into `satp`.',
    'These are those two lines. Lines 2 and 4 are new: they print `satp` before and after `kvminithart()`.',
    {strong: 'The C here:', text: '`r_satp()` reads the register `satp`.'},
  ],
  focus: [2, 4],
  program: `    kvminit(); // make its table
    printf("%p\\n", r_satp());
    kvminithart(); // paging on
    printf("%p\\n", r_satp());
`,
  kernel: {file: 'kernel/main.c', from: PAGING, commands: [], limit: 100, boot: true},
  output: true,
  question: {
    text: 'xv6 starts with these lines. What will lines 2 and 4 print?',
    choices: [
      {value: 'A', label: 'The same number twice: the processor uses a page table from the start',
        mistake: 'Paging is always on',
        head: 'You chose A, but the first number is 0.',
        text: 'Until `kvminithart()`, `satp` is 0: no page table, and every address goes to memory as it is.'},
      {value: 'B', output: '0x0000000000000000\n0x8000000000081014', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Paging was off until `kvminithart()`. Then `satp` held the mode, 8, and the page number of the kernel\u2019s root table.'},
      {value: 'C', label: 'Only the first: when paging turns on, the kernel\u2019s addresses change, and it stops',
        mistake: 'Turning paging on moves the code that runs',
        head: 'You chose C, but the kernel went on.',
        text: 'The kernel\u2019s page table maps its code and its RAM at the same addresses, so the next instruction was where it had been.'},
    ],
    none: {head: 'Line 2 printed 0, and line 4 `0x8000000000081014`.',
      text: 'Paging was off until `kvminithart()`. Then `satp` held the mode, 8, and the page number of the kernel\u2019s root table.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output.',
  why: [
    '`start()`, which runs before `main()`, writes 0 into `satp`: no paging. So far, every address that the kernel used went to memory as it is: `kinit()` and `kvminit()` ran that way.',
    '`kvminithart()` writes `MAKE_SATP(kernel_pagetable)` into `satp`. Its top 4 bits, 8, are the mode Sv39, the one with three levels (lesson {walk}). Its lowest 44 bits, 0x81014, are the page number of the root table, which is at 0x81014000. That is a page that `kalloc()` gave, as lesson {allocator} shows.',
    'The very next instruction already went through the table. It was found where it had been, because the kernel\u2019s page table maps its code and its RAM at the same addresses. So the kernel went on without a jump, and printed line 4.',
    'Each processor turns paging on for itself, with `kvminithart()`; this machine has one. Each program later gets its own table in `satp` on the way out of the kernel, and the trampoline puts the kernel\u2019s back on the way in (lesson {trampoline}).',
  ],
  tries: ['Swap lines 1 and 2, and run it. Guess first: does `satp` change in `kvminit()`?'],
  takeaway: 'xv6 starts with paging off, `satp` 0. `kvminithart()` turns it on by writing the root of the kernel\u2019s page table into `satp`, and from the next instruction on every address goes through a page table, so the kernel maps its own code first.',
  fix: {
    lang: 'c',
    focus: [5],
    goal: ['These lines of `kvmmake()` in `kernel/vm.c` map the kernel\u2019s code, from `KERNBASE` to `etext`, where the code ends. With them, xv6 starts, but never reaches the shell: Output stays empty. Mend them, so that xv6 starts and the page can type `echo hi` at its shell. Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`PTE_R`, `PTE_W` and `PTE_X` are the bits R, W and X of lesson {guard}. `PTE_R | PTE_X` has both R and X.'}],
    program: code('PTE_R'),
    lab: {file: 'kernel/vm.c', from: CODE, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/vm.c', source: String.raw`${BITS.replace('([^;]*)', '(?![^;]*\\bPTE_W\\b)([^;]*)')}`, text: 'Output is right, but the kernel\u2019s code is now writable: `PTE_W`. A slip that writes over it would go unnoticed. Give the code R and X only.'},
      ],
      hints: [
        {stage: 'boot', file: 'kernel/vm.c', source: BITS.replace('([^;]*)', '(?![^;]*\\bPTE_X\\b)([^;]*)'), text: 'It did not reach the shell: it stopped as soon as `kvminithart()` turned paging on: from then on, each instruction is fetched through the page table, and the table must let the processor run it. Which bit of lesson {guard} is that?',
          more: 'The processor runs code only from a page with X. Give the kernel\u2019s code `PTE_R | PTE_X`.'},
        {stage: 'boot', text: 'It did not reach the shell. The kernel\u2019s code must be mapped from `KERNBASE` to `etext`, at the same addresses, with `PTE_R | PTE_X`.'},
        {stage: 'panic', text: 'Map the code from `KERNBASE` to `KERNBASE`, `(uint64)etext-KERNBASE` bytes, with `PTE_R | PTE_X`.'},
      ]},
    solution: {change: [['         PTE_R);\n', '         PTE_R | PTE_X);\n']],
      why: 'Once paging is on, the processor fetches each instruction through the page table, so the kernel\u2019s code needs X.'},
    pass: 'The kernel\u2019s code is mapped so that it can run, before paging turns on.',
  },
};
