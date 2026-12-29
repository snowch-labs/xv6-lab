// SPDX-License-Identifier: MIT
// The task of Chapter 8: follow a process's page table by hand, in a system call that gives the
// physical address of a program's address. The call's number and stubs are given, so the work is the
// walk itself. Our own task, not one of MIT's.

const ph = `#include "kernel/types.h"
#include "user/user.h"

// In RAM: from 0x80000000 up
// to PHYSTOP, 0x81015000
int
ram(uint64 a)
{
  return a >= 0x80000000 &&
         a < 0x81015000;
}

int
main(void)
{
  char *p = sbrk(8192);
  uint64 a = phys(p);
  p[100] = 'a';
  char x = 'b';
  uint64 s = (uint64) &x;
  printf("ram %d\\n", ram(a));
  printf("offset %d\\n",
    peek(phys(p + 100)) == 'a');
  printf("pages %d\\n",
    phys(p + 4096) / 4096 !=
    a / 4096);
  printf("stack %d\\n",
    peek(phys(&x)) == 'b');
  printf("none %d\\n",
    phys((char *) 0x40000000)
    == 0);
  printf("guard %d\\n",
    phys((char *) (s / 4096
      * 4096 - 1)) == 0);
  printf("top %d\\n",
    phys((char *) 0x3ffffff000)
    == 0);
  printf("high %d\\n",
    phys(p + (1L << 39)) == 0);
  if (fork() == 0) {
    printf("child %d\\n",
      phys(p) != a);
    exit(0);
  }
  wait(0);
  exit(0);
}
`;
const OUT = 'ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1';

// Where the given body of sys_phys goes, in kernel/sysproc.c.
const TICKS = '// return how many clock tick interrupts have occurred\n';
// A call given ready-made: the byte at a physical address of RAM, which the kernel maps at the same
// address (lesson 8.4), or -1 for an address outside RAM.
const PEEK = `// the byte at physical address
// pa, or -1 outside the RAM
uint64
sys_peek(void)
{
  uint64 pa;

  argaddr(0, &pa);
  if(pa < KERNBASE ||
     pa >= PHYSTOP)
    return -1;
  return *(uchar *)pa;
}

`;
const GIVEN = `uint64
sys_phys(void)
{
  uint64 va;

  argaddr(0, &va);
  // Follow the page table of
  // myproc() here.
  return 0;
}

`;
const ANSWER = `uint64
sys_phys(void)
{
  uint64 va;

  argaddr(0, &va);
  if(va >= MAXVA)
    return 0;
  pagetable_t pt =
    myproc()->pagetable;
  for(int level = 2; level > 0;
      level--){
    pte_t pte =
      pt[PX(level, va)];
    if((pte & PTE_V) == 0)
      return 0;
    pt = (pagetable_t)
      PTE2PA(pte);
  }
  pte_t pte = pt[PX(0, va)];
  if((pte & PTE_V) == 0 ||
     (pte & PTE_U) == 0)
    return 0;
  return PTE2PA(pte) +
    (va & 0xfff);
}

`;
// In kernel/sysproc.c: the body of sys_phys, from its own `{` to the `}` that starts a line.
const BODY = String.raw`^sys_phys\s*\(\s*void\s*\)\s*\{(?:(?!\n\})[^])*`;

export default {
  id: 'task',
  title: 'Find an address\u2019s page',
  objective: 'Follow a process\u2019s page table by hand, and give back the physical address of a program\u2019s address.',
  intro: [
    'In this chapter you cut an address into parts, followed a page table through its three levels, and saw which bits let a program use a page. Here you do all of it in one system call, `phys(addr)`: it gives back the physical address in RAM that the calling program\u2019s address `addr` stands for, or 0 when the program may not use that address.',
    {list: [
      'An address at `MAXVA` or above: 0.',
      'An address whose walk meets an entry without V: 0. The program has no page there.',
      'A last entry without U: 0. The program may not use that page.',
      'Otherwise: the address of the page, which the last entry holds, plus the offset of `addr` in its page.',
    ]},
  ],
  lab: {
    goal: [
      'Write the body of `sys_phys` in `kernel/sysproc.c`. Follow the page table yourself, with `PX`, `PTE_V`, `PTE_U` and `PTE2PA`, as in lesson {walk}: not with `walk()` or `walkaddr()`. The call is added already: its number in `kernel/syscall.h`, its place in the table in `kernel/syscall.c`, and its stub in `user/user.h` and `user/usys.pl`. So is a second call that `ph` uses to check your answer, `peek(pa)`: it gives back the byte at the physical address `pa`, which the kernel can read because it maps all the RAM at the same addresses (lesson {kernel-map}).',
      'The page builds your kernel and runs this program, `ph`:',
      {code: ph},
      'It should show this:',
      {code: `$ ph\n${OUT}`},
      {list: [
        '`ram`: the address of the new page `p` is in RAM.',
        '`offset`: the byte at the address that `phys` gives for `p + 100` is the program\u2019s byte there, `a`.',
        '`pages`: `p + 4096` is in another page of RAM.',
        '`stack`: the byte at the address that `phys` gives for `&x`, on the stack, is `x`, `b`.',
        '`none`, `guard` and `top`: the program has no page at 0x40000000, may not use its guard page, nor the trampoline at 0x3ffffff000. Each gives 0.',
        '`high`: `p + 2^39` is above `MAXVA`, so it gives 0, though its three indices are those of `p`.',
        '`child`: the child\u2019s copy of `p` is a page of its own.',
      ]},
      {strong: 'The C here:', text: '`argaddr(0, &va)` reads the first argument, an address, into `va`. In the loop, `pt[i]` is entry `i` of the page at `pt`. `1L << 39` is 2^39.'},
      'After a check that boots, the page can show each process and its page table. Compare what `phys` gives with what the table shows.',
    ],
    files: ['kernel/sysproc.c', 'kernel/syscall.h', 'kernel/syscall.c', 'user/user.h', 'user/usys.pl'],
    start: {
      'kernel/sysproc.c': [[TICKS, PEEK + GIVEN + TICKS]],
      'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_phys   22\n#define SYS_peek   23\n']],
      'kernel/syscall.c': [['extern uint64 sys_uptime(void);\n', 'extern uint64 sys_uptime(void);\nextern uint64 sys_phys(void);\nextern uint64 sys_peek(void);\n'], ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_phys]    sys_phys,\n[SYS_peek]    sys_peek,\n']],
      'user/user.h': [['int uptime(void);\n', 'int uptime(void);\nuint64 phys(void *);\nint peek(uint64);\n']],
      'user/usys.pl': [['entry("uptime");\n', 'entry("uptime");\nentry("phys");\nentry("peek");\n']],
    },
    programs: [{name: 'ph', source: ph}],
    commands: ['ph'],
    expect: [OUT],
    require: [
      {file: 'kernel/sysproc.c', source: String.raw`${BODY}\n\}`, text: '`kernel/sysproc.c` has no `sys_phys` now. Keep its first lines, `uint64`, `sys_phys(void)` and `{`, as they were.'},
      {file: 'kernel/sysproc.c', source: String.raw`(?<![^])(?![^]*\bwalk(?:addr)?\s*\()`, text: 'Output is right, but `kernel/sysproc.c` calls `walk()` or `walkaddr()`. Follow the three levels yourself, with `PX`, `PTE_V` and `PTE2PA`, as in lesson {walk}.'},
    ],
    hints: [
      {stage: 'run', out: '^ram 0\\noffset 0\\npages 0\\nstack 0\\nnone 1\\nguard 1\\ntop 1\\nhigh 1\\nchild 0', file: 'kernel/sysproc.c', source: String.raw`${BODY}\breturn\s+0\s*;\s*\n\}`, text: '`phys` gives back 0 for every address, as the start of the task does. Follow the page table from `myproc()->pagetable`, and give back the address of the page plus the offset.'},
      {stage: 'run', file: 'kernel/sysproc.c', source: String.raw`PTE2PA\s*\([^)]*\)\s*\+\s*va\s*&`, text: 'In `PTE2PA(pte) + va & 0xfff`, C adds first and then keeps 12 bits of the sum, so `phys` gives back only a small number. Put brackets round the offset: `PTE2PA(pte) + (va & 0xfff)`.'},
      {stage: 'run', out: '^ram 0\\noffset 0\\npages 0\\nstack 0\\nnone 1\\nguard 1\\ntop 1\\nhigh 1\\nchild 0', text: 'No address that `phys` gave was in RAM. Does the walk go down from levels 2 and 1, and then take the entry that `PX(0, va)` picks? Test U only in that last entry: the entries on the way have no U. And is the result `PTE2PA` of that entry plus `(va & 0xfff)`?'},
      {stage: 'run', out: '^ram 1\\noffset 0', text: '`offset 0`: the byte at the address that `phys` gave for `p + 100` is not the program\u2019s byte there. To the address of the page, add only the offset of `va` in its page: its lowest 12 bits, `va & 0xfff`.'},
      {stage: 'run', out: '^ram 0', text: 'The address that `phys` gave for `p` is not in RAM. Does the walk go down from levels 2 and 1, and give back `PTE2PA` of the last entry, the one that the index for level 0 picks, plus the offset? The entry itself is not an address.'},
      {stage: 'run', out: '^ram 1\\noffset 1\\npages 1\\nstack 0', text: '`stack 0`: the byte at the address that `phys` gave for `&x` is not `x`. `x` is far into its page, unlike `p + 100`. Is the offset all of the lowest 12 bits of `va`, `va & 0xfff`, and only them?'},
      {stage: 'run', out: '\\npages 0', text: '`p` and `p + 4096` gave the same page. The walk stopped a level early: go down from levels 2 and 1, and then take the entry that `PX(0, va)` picks.'},
      {stage: 'run', out: '\\nnone 0', text: '`phys` of 0x40000000 was not 0, but the program has no page there: the root\u2019s entry for it has no V. Give back 0, and nothing else, when an entry on the way has no V.'},
      {stage: 'run', out: '\\nguard 0', text: '`phys` of the guard page was not 0. Its last entry has V but no U, so the program may not use it: give back 0 when the last entry has no U.'},
      {stage: 'run', out: '\\ntop 0', text: '`phys` of the trampoline, at 0x3ffffff000, was not 0. Its last entry has no U, as in lesson {trampoline}: give back 0 when the last entry has no U.'},
      {stage: 'run', out: '\\nhigh 0', text: '`phys(p + 2^39)` was not 0: its three indices are those of `p`, as `PX` keeps only 9 bits of each. Give back 0 first for every address at `MAXVA` or above.'},
      {stage: 'run', out: '\\nchild 0', text: 'The child got the same page for `p` as its parent. Follow the page table of the process that called, `myproc()->pagetable`, each time.'},
      {stage: 'panic', where: '^sys_phys', text: 'The kernel stopped inside `sys_phys`: it read at an address that its own page table does not map. Does each level test V before it goes down? An entry without V holds no page, and `PTE2PA` of it is 0. And does it go down to `PTE2PA(pte)`, the address in the entry, not to the entry itself?'},
      {stage: 'panic', text: 'The kernel stopped. Does `sys_phys` read only entries of pages that a walk found, and test V before it goes down?'},
      {stage: 'run', text: 'Follow the three levels from `myproc()->pagetable`: give back 0 at `MAXVA` or above, at an entry without V, and at a last entry without U, and otherwise `PTE2PA` of the last entry plus `va & 0xfff`.'},
    ],
    solution: {
      why: 'The walk starts at the process\u2019s root, takes the entry that each level\u2019s index picks, and stops with 0 where V is missing. The last entry must also have U. Its page\u2019s address plus the offset is where the byte is in RAM.',
      changes: {
        'kernel/sysproc.c': [[GIVEN, ANSWER]],
      },
    },
    pass: '`phys` follows the page table as the processor does: three indices, V at each level, U at the last, and the offset added to the page\u2019s address.',
  },
};
