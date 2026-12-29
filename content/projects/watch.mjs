// SPDX-License-Identifier: MIT
// The project of Part 3, a kernel project: make xv6 catch the first write to a page, as a debugger's
// watchpoint does. The kernel files go through all the steps: each step begins with the files that
// passed the step before. Our own task, not one of MIT's. README.md in content/ says what it holds.

// Every program of this project starts with these lines.
const c = body => `#include "kernel/types.h"
#include "user/user.h"

${body}`;

// Step 1: watch() refuses what the program may not write, and takes W away from its page.
const WATCH1 = c(`int
main(void)
{
  char *p = sbrk(4096);
  char x;
  uint64 s = (uint64) &x;
  printf("none %d\\n",
    watch((char *) 0x40000000));
  printf("guard %d\\n",
    watch((char *) (s / 4096
      * 4096 - 1)));
  printf("high %d\\n",
    watch((char *) (1L << 38)));
  printf("watch %d\\n",
    watch(p));
  printf("again %d\\n",
    watch(p));
  printf("read %d\\n", p[100]);
  p[100] = 'a';
  printf("after\\n");
  exit(0);
}
`);
// Step 2: the write to a watched page is caught, and runs. Other faults still end a process.
const WATCH2 = c(`void
try(char *a)
{
  int s;
  if(fork() == 0){
    *a = 1;
    exit(0);
  }
  wait(&s);
  printf("status %d\\n", s);
}

int
main(void)
{
  char *p = sbrk(4096);
  char x;
  uint64 s = (uint64) &x;
  watch(p);
  p[100] = 'a';
  p[200] = 'b';
  printf("bytes %d %d\\n",
    p[100], p[200]);
  try((char *) 0x40000000);
  try((char *) (s / 4096
    * 4096 - 1));
  try((char *) (1L << 38));
  exit(0);
}
`);
// Step 3: a child's copy of a watched page is not watched. The parent's watch stays.
const WATCH3 = c(`int
main(void)
{
  char *p = sbrk(4096);
  watch(p);
  if(fork() == 0){
    p[1] = 'c';
    printf("child %d\\n", p[1]);
    exit(0);
  }
  wait(0);
  p[2] = 'd';
  printf("parent %d\\n", p[2]);
  exit(0);
}
`);
// Step 4: the kernel's own writes into the page, with copyout(), are caught too.
const WATCH4 = c(`int
main(void)
{
  char *p = sbrk(8192);
  int fd = open("README", 0);
  watch(p);
  read(fd, p + 10, 3);
  p[0] = 'x';
  printf("read %c%c%c\\n",
    p[10], p[11], p[12]);
  watch(p);
  p[1] = 'y';
  read(fd, p + 20, 3);
  watch(p + 4096);
  read(fd, p + 4094, 4);
  watch(p);
  if(fork() == 0){
    read(fd, p + 30, 2);
    exit(0);
  }
  wait(0);
  p[5] = 'z';
  printf("end\\n");
  exit(0);
}
`);

// What each step's program shows, on the kernel of that step's answer.
const OUT1 = 'none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064';
const OUT2 = 'watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1';
const OUT3 = 'child 99\nwatch: pid 3 wrote at offset 2\nparent 100';
const OUT4 = 'watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend';

// Patterns for hints. A test that an entry is there: pte == 0, !pte, pte != 0, pte && ..., if(pte).
const NULL_TEST = String.raw`pte\s*==\s*0|0\s*==\s*pte\b|!\s*pte\b|\bpte\s*!=\s*0|\bpte\s*&&|if\s*\(\s*pte\s*\)|\?\s*walk`;
const UNEXPECTED = 'usertrap\\(\\): unexpected scause 0x0+f';

// The lines that the project gives ready-made (lab.start).
const SYS_GIVEN = `uint64
sys_watch(void)
{
  uint64 va;

  if(argaddr(0, &va) < 0)
    return -1;
  // Take W away from the page
  // of va here.
  return -1;
}

`;
const SYS_ANSWER = `uint64
sys_watch(void)
{
  uint64 va;

  if(argaddr(0, &va) < 0)
    return -1;
  if(va >= MAXVA)
    return -1;
  pagetable_t pt =
    myproc()->pagetable;
  pte_t *pte = walk(pt, va, 0);
  if(pte == 0 ||
     (*pte & PTE_V) == 0)
    return -1;
  if((*pte & PTE_U) == 0)
    return -1;
  if((*pte & PTE_W) == 0 &&
     (*pte & PTE_WATCH) == 0)
    return -1;
  *pte = (*pte & ~PTE_W) |
         PTE_WATCH;
  return 0;
}

`;
const WATCHED = `// A write to a watched page: say
// so, and give the page its W back.
int
watched(pagetable_t pt, uint64 va)
{
  if(va >= MAXVA)
    return 0;
  pte_t *pte = walk(pt, va, 0);
  if(pte == 0 || (*pte & PTE_WATCH) == 0)
    return 0;
  printf("watch: pid %d wrote at offset %d\\n",
         myproc()->pid, (int)(va % PGSIZE));
  *pte = (*pte & ~PTE_WATCH) | PTE_W;
  return 1;
}

`;
const USERTRAP = '//\n// handle an interrupt, exception, or system call from user space.\n';
const DEVINTR = '  } else if((which_dev = devintr()) != 0){\n    // ok\n';
const CAUGHT = '  } else if(r_scause() == 15 &&\n            watched(p->pagetable, r_stval())){\n    // no epc += 4: the write runs again.\n';
const FLAGS = '    flags = PTE_FLAGS(*pte);\n';
const COPY = '    if(pa0 == 0)\n      return -1;\n    n = PGSIZE - (dstva - va0);\n';
const TRAP_DEFS = 'void            usertrapret(void);\n';

export default {
  id: 'watch',
  part: 2,
  title: 'Watch a page for writes',
  objective: 'Make xv6 catch the first write to a page, as a debugger does.',
  intro: [
    'A debugger can watch memory: when a program writes there, it stops and says where. In this project you make xv6 do that for a page, with what Part 3 showed: a system call, an entry of a page table and its bits, a trap, and the way back to the program.',
    'You change xv6 in four steps. After each step the page builds your kernel, runs a program, and checks what it shows. The project is optional. You can stop at any time, because your files are kept in this browser.',
  ],
  finished: {
    text: 'Your finished kernel has a system call `watch(addr)`. It takes W away from the page that holds `addr`, and marks the page\u2019s entry. The next write to that page traps, and the kernel says so, gives W back, and lets the write happen:',
    table: {head: ['The program', 'What happens'], rows: [
      ['`watch(p)`, then `p[100] = \'a\'`', '`watch: pid 3 wrote at offset 100`, and `p[100]` is `a`'],
      ['A second write to the page', 'Nothing: a watch catches one write'],
      ['`fork()`, and the child writes', 'Nothing: the child\u2019s copy is its own'],
      ['`read()` into the page', 'Caught too: the kernel wrote there'],
      ['A write to the guard page', 'xv6 ends the process, as before'],
    ]},
  },
  lab: {
    files: ['kernel/sysproc.c', 'kernel/trap.c', 'kernel/vm.c', 'kernel/defs.h', 'kernel/riscv.h', 'kernel/syscall.h', 'kernel/syscall.c', 'user/user.h', 'user/usys.pl'],
    // The call's plumbing, the bit, a declaration of walk() and an empty sys_watch are given.
    start: {
      'kernel/sysproc.c': [['// return how many clock tick interrupts have occurred\n', SYS_GIVEN + '// return how many clock tick interrupts have occurred\n']],
      'kernel/defs.h': [['uint64          walkaddr(pagetable_t, uint64);\n', 'pte_t *         walk(pagetable_t, uint64, int);\nuint64          walkaddr(pagetable_t, uint64);\n']],
      'kernel/riscv.h': [['#define PTE_U (1L << 4) // 1 -> user can access\n', '#define PTE_U (1L << 4) // 1 -> user can access\n#define PTE_WATCH (1L << 8) // RSW: the page is watched\n']],
      'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_watch  22\n']],
      'kernel/syscall.c': [['extern uint64 sys_uptime(void);\n', 'extern uint64 sys_uptime(void);\nextern uint64 sys_watch(void);\n'], ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_watch]   sys_watch,\n']],
      'user/user.h': [['int uptime(void);\n', 'int uptime(void);\nint watch(void *);\n']],
      'user/usys.pl': [['entry("uptime");\n', 'entry("uptime");\nentry("watch");\n']],
    },
    // A write that traps for ever fills the console: the page stops it sooner.
    limit: 100,
  },
  steps: [{
    id: 'arm',
    title: 'Take W away from the page',
    goal: [
      'The call is added already: its number 22, its place in the table, its stub, and an empty `sys_watch` in `kernel/sysproc.c`. So is a bit for the entry of a watched page, `PTE_WATCH`, in `kernel/riscv.h`. It is bit 8, one of the two bits of an entry that the processor leaves to the kernel; xv6 uses neither. `kernel/defs.h` now declares `walk()`, which gives the address of the last entry for an address, or 0 where a level is missing, as in lesson {walk}.',
      'Write `sys_watch`. Find the entry of the page of `va` in the calling process\u2019s page table, with `walk(pt, va, 0)`. Give back -1 when the program may not write there: `va` at `MAXVA` or above, no entry, no V, no U, or no W and no `PTE_WATCH`. A page that is watched already has no W, but may be watched again. Otherwise take W away, set `PTE_WATCH`, and give back 0.',
      'The page builds your kernel, and runs this program, `watch1`:',
      {code: WATCH1},
      'It should show this:',
      {code: `$ watch1\n${OUT1}`},
      {list: [
        '`none`: there is no page at 0x40000000. `guard`: the guard page has no U (lesson {guard}). `high`: 2^38 is `MAXVA`.',
        '`again 0`: a second `watch(p)` finds the mark, so it gives back 0, though the page has no W now. `read 0`: the program can still read its page. But `p[100] = \'a\'` traps, with `scause` 15, a store that the page table does not allow (lesson {guard}). The kernel does not know this trap yet, so xv6 ends the program, and `after` does not show. The next step catches it.',
      ]},
    ],
    help: [
      '`walk()` panics for an address at `MAXVA` or above. Test `va >= MAXVA` before you call it.',
      'An entry is a number: `*pte & PTE_W` is not 0 when W is set. `*pte & ~PTE_W` is the entry without W, and `| PTE_WATCH` sets the bit.',
    ],
    outline: ['give back -1 for `va >= MAXVA`', 'find the entry: `walk(myproc()->pagetable, va, 0)`', 'give back -1 for no entry, or no V', 'give back -1 for no U, and for no W unless `PTE_WATCH` is set', 'take W away and set `PTE_WATCH`', 'give back 0'],
    programs: [{name: 'watch1', source: WATCH1}],
    commands: ['watch1'],
    expect: [OUT1],
    hints: [
      {stage: 'panic', message: '^walk$', text: 'The kernel stopped in `walk()`, which panics for an address at `MAXVA` or above. `high` asks about 2^38, which is `MAXVA`. Give back -1 for `va >= MAXVA` before you call `walk()`.'},
      {stage: 'panic', message: '^kerneltrap$', where: '^sys_watch', file: 'kernel/sysproc.c', source: `^(?<![^])(?![^]*(?:${NULL_TEST}))`, text: 'The kernel stopped in `sys_watch`, with a load from address 0. For 0x40000000, a level of the table is missing, so `walk()` gave back 0, and `*pte` read address 0. Give back -1 when `pte` is 0, before you read `*pte`.'},
      {stage: 'panic', message: '^uvmunmap', text: 'After `watch(p)`, the program could not even read its page: `usertrap()` shows `scause` 0xd, a load. Then xv6 panicked as it freed the page. The entry lost its V or its page\u2019s address. Take only W away: `*pte & ~PTE_W` keeps every other bit, and `| PTE_WATCH` adds the mark.'},
      {stage: 'run', out: '^none 0\\n', text: '`none 0`: there is no page at 0x40000000, so `watch` should give back -1. Give back -1 when `walk()` gives back 0, or when the entry has no V.'},
      {stage: 'run', out: '^none -1\\nguard 0\\n', text: '`guard 0`: the guard page has V and W, but no U, so the program may not use it (lesson {guard}). Give back -1 when the entry has no U.'},
      {stage: 'run', out: '^none -1\\nguard -1\\nhigh -1\\nwatch -1\\nagain -1\\nread 0\\nafter\\n', text: '`watch -1`: `sys_watch` gave back -1 for `p`, a new page that the program may write, and the write went through. Does it get to the end, where it takes W away and gives back 0? Look at each test that gives back -1.'},
      {stage: 'run', out: '^none -1\\nguard -1\\nhigh -1\\nwatch -1\\nagain -?\\d\\nread 0\\n' + UNEXPECTED, text: '`watch -1`, though the write to `p` was stopped: `sys_watch` took W away, but then gave back -1. Give back 0 when it has watched the page.'},
      {stage: 'run', out: '\\nwatch 0\\nagain -1\\n', text: '`again -1`: the second `watch(p)` did not find the mark. The page has no W now, so only `PTE_WATCH` says that it is watched. Set the bit with `|`, as you take W away: `*pte = (*pte & ~PTE_W) | PTE_WATCH;`. And give back -1 only when the page has neither W nor `PTE_WATCH`.'},
      {stage: 'run', out: '\\nagain -?\\d\\nread 0\\nafter\\n', text: '`after` shows: the write to `p[100]` went through, so the page still has W. Take W away in the entry itself, through the address that `walk()` gave: `*pte = (*pte & ~PTE_W) | PTE_WATCH;`.'},
    ],
    answer: {'kernel/sysproc.c': [[SYS_GIVEN, SYS_ANSWER]]},
    why: '`walk()` finds the entry. Each test gives back -1 for a page that the program may not write, and the last line changes the entry in the page table itself.',
    pass: 'The page of `p` has no W now, and its entry is marked. Its write traps, and the next step catches it.',
  }, {
    id: 'catch',
    title: 'Catch the write, and let it run',
    goal: [
      'Now catch the trap. In `usertrap()` in `kernel/trap.c`, a write that the page table does not allow has `scause` 15, and `r_stval()` gives the address that it wrote to. When that address is in a page with `PTE_WATCH`:',
      {list: [
        'print `watch: pid 3 wrote at offset 100`, with the process\u2019s ID and the offset of the address in its page;',
        'give the page its W back, and take `PTE_WATCH` away: a watch catches one write;',
        'and go back to the program, without `epc += 4`. The store runs again, and now it may write.',
      ]},
      'Any other trap with `scause` 15 is a fault, as before: xv6 ends the process.',
      'The page builds your kernel, and runs `watch2`:',
      {code: WATCH2},
      'It should show this:',
      {code: `$ watch2\n${OUT2}`},
      {list: [
        'Only the first write is caught, and both bytes are written: 97 is `a` and 98 is `b`.',
        'Each `try` makes a child that writes once: where there is no page, to the guard page, and at `MAXVA`. None of them is watched, so xv6 ends each child with -1.',
      ]},
    ],
    help: [
      'Lesson {return} adds 4 to `epc` for a system call, so that the program goes on after its `ecall`. Here the program should go on at the store itself.',
      'Write a function in `kernel/trap.c` that takes the page table and the address, and gives back 1 when it caught a watched write, 0 if not. Then `usertrap()` can call it in an `else if` before its last `else`. As in step 1, test `MAXVA` before `walk()`, and 0 after it.',
    ],
    outline: ['in `usertrap()`: a branch for `r_scause() == 15`', 'find the entry of `r_stval()`, after the test of `MAXVA`', 'no entry, or no `PTE_WATCH`: the old `else`, which ends the process', 'print the line, with `p->pid` and `va % PGSIZE`', 'give W back, and take `PTE_WATCH` away', 'no change to `epc`'],
    programs: [{name: 'watch2', source: WATCH2}],
    commands: ['watch2'],
    expect: [OUT2],
    require: [
      {file: 'kernel/trap.c', source: String.raw`\bPTE_WATCH\b`, text: 'Output is right, but `kernel/trap.c` never looks at `PTE_WATCH`. Catch a write only in a page whose entry has the mark: a page without W that is not watched may one day be a page that the program must not write.'},
    ],
    hints: [
      {stage: 'panic', message: '^walk$', text: 'The kernel stopped in `walk()`, which panics for an address at `MAXVA` or above. The last `try` writes at 2^38, `MAXVA`, and `r_stval()` gives that address. Test `va >= MAXVA` before `walk()`, and let xv6 end the process there, as before.'},
      {stage: 'panic', message: '^kerneltrap$', file: 'kernel/trap.c', source: `^(?<![^])(?![^]*(?:${NULL_TEST}))`, text: 'The kernel stopped with a load that it may not make. The child that writes to 0x40000000 traps too, and there is no page there, so `walk()` gives back 0. Test the entry for 0 before you read `*pte`.'},
      {stage: 'endless', out: '(?:watch: pid 5 wrote at offset 4095\\n){2}', text: 'The child\u2019s write to its guard page is caught, again and again. The guard page has no `PTE_WATCH`, but your code gave it W. It still has no U, so the write traps once more. Catch only a page whose entry has `PTE_WATCH`; any other write that traps ends the process, as before.'},
      {stage: 'endless', out: '^(?:watch: pid 3 wrote at offset 100\\n){2}', text: 'The same write is caught again and again. The store runs again, but its page still has no W, so it traps once more. When you catch the write, give the page its W back, and take `PTE_WATCH` away: `*pte = (*pte & ~PTE_WATCH) | PTE_W;`.'},
      {stage: 'run', out: '^' + UNEXPECTED + ' pid=3\\n', file: 'kernel/trap.c', source: String.raw`^(?<![^])(?![^]*r_scause\(\)\s*==\s*(?:15|0xf)\b)`, text: 'xv6 still ends `watch2` at its first write to `p`: the trap did not reach your code. In `usertrap()`, add an `else if` for `r_scause() == 15`, before the last `else`, and look up the address that the write went to, `r_stval()`. That is not `r_sepc()`, the address of the store instruction.'},
      {stage: 'run', out: '^' + UNEXPECTED + ' pid=3\\n', text: 'xv6 still ends `watch2` at its first write to `p`: your code did not take it for a watched write. Look at each part: the test of `scause` 15; the address, `r_stval()`, not `r_sepc()`, the address of the store instruction; the test of `PTE_WATCH` in the entry; and in `sys_watch`, from step 1, the line that sets `PTE_WATCH` with `|`.'},
      {stage: 'run', out: '^watch: pid 3 wrote at offset 100\\n' + UNEXPECTED + ' pid=3\\n', text: 'The write was caught, but when it ran again it trapped once more, and xv6 ended `watch2`: the page still has no W. When you catch the write, give the page its W back.'},
      {stage: 'run', out: '^watch: pid 3 wrote at offset 100\\n?$', text: 'Only the first line shows: the write was caught, and then xv6 ended `watch2`. A caught write is not a fault. Do not set `p->killed` for it, and let `usertrap()` go back to the program.'},
      {stage: 'run', out: '^watch: pid 3 wrote at offset 100\\nbytes 0 98\\n', text: '`bytes 0 98`: the write to `p[100]` was caught, but it never happened, so the byte is still 0. The program should go on at the store itself, which now may write: no `epc += 4`. That skips the instruction, as it should only for `ecall` (lesson {return}).'},
      {stage: 'run', out: '^watch: wrote', text: 'The line should name the process too: `watch: pid 3 wrote at offset 100`, with `p->pid`, or `myproc()->pid`.'},
      {stage: 'run', out: '^watch: pid 3 wrote at (?!offset 100\\n)', text: 'Look at the first line. It should be `watch: pid 3 wrote at offset 100`. The offset is the address\u2019s place in its page: `va % PGSIZE`, or `va & 0xfff`, as lesson {split} shows. Print it with `%d`.'},
    ],
    answer: {'kernel/trap.c': [[USERTRAP, WATCHED + USERTRAP], [DEVINTR, DEVINTR + CAUGHT]]},
    why: '`watched()` finds the entry of the address that trapped. Only for a watched page does it print, give W back and take the mark away; `usertrap()` then returns to the same store, which runs again.',
    pass: 'The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.',
  }, {
    id: 'fork',
    title: 'Let a child\u2019s copy be its own',
    goal: [
      '`fork()` copies the parent\u2019s pages into the child, as lesson {fork-copies} showed. `uvmcopy()` in `kernel/vm.c` does it: for each page it makes a new page, and maps it in the child with the same bits as the parent\u2019s entry. So a watched page stays watched in the child too.',
      'A watch is for one process: the child\u2019s page is a copy of its own. In `uvmcopy()`, map the child\u2019s copy of a watched page with W, and without `PTE_WATCH`. Leave the parent\u2019s entry as it is: its watch stays.',
      'The page builds your kernel, and runs `watch3`:',
      {code: WATCH3},
      'It should show this:',
      {code: `$ watch3\n${OUT3}`},
      'The child\u2019s write is not caught. The parent\u2019s is: its watch is still there after the child has ended.',
    ],
    help: [
      '`flags` holds the bits that `uvmcopy()` gives the child\u2019s entry. Change `flags`, not `*pte`, which is the parent\u2019s entry.',
    ],
    outline: ['in `uvmcopy()`, after `flags = PTE_FLAGS(*pte);`', 'if `flags` has `PTE_WATCH`: take it away, and set W'],
    programs: [{name: 'watch3', source: WATCH3}],
    commands: ['watch3'],
    expect: [OUT3],
    hints: [
      {stage: 'run', out: '^watch: pid 4 wrote at offset 1\\n', text: '`watch: pid 4 wrote at offset 1`: the child\u2019s write to its copy was caught. `uvmcopy()` gave the child\u2019s entry the parent\u2019s bits: `PTE_WATCH`, and no W. Before `mappages()` uses `flags`, give them W, and take `PTE_WATCH` away.'},
      {stage: 'run', out: '^' + UNEXPECTED + ' pid=4\\n', text: 'xv6 ended the child at its write: its copy has no W. When the parent\u2019s page is watched, give the child\u2019s copy W, as well as taking `PTE_WATCH` away.'},
      {stage: 'run', out: '^child 99\\nparent 100\\n?$', text: 'The parent\u2019s write was not caught: its watch is gone. Change only the child\u2019s entry, through `flags`, and leave `*pte`, the parent\u2019s entry, as it is.'},
    ],
    answer: {'kernel/vm.c': [[FLAGS, FLAGS + '    // the child\'s copy is not watched\n    if(flags & PTE_WATCH)\n      flags = (flags & ~PTE_WATCH) | PTE_W;\n']]},
    why: '`flags` is what the child\u2019s entry gets. Without `PTE_WATCH` and with W, the child writes its copy freely, and the parent\u2019s entry keeps its watch.',
    pass: 'The child writes its own copy freely, and the parent\u2019s watch is still there.',
  }, {
    id: 'copy',
    title: 'Catch the kernel\u2019s writes too',
    goal: [
      'A program can also have the kernel write into its memory: `read()` copies the bytes into the program\u2019s page with `copyout()`, as lesson {copy} showed. `copyout()` finds the page with `walkaddr()`, and writes through the kernel\u2019s own map of the RAM after its code (lesson {kernel-map}), where every page has W. So it does not trap, and the watch misses the write.',
      'In `copyout()` in `kernel/vm.c`, call the function of step 2 for each page that it writes into, before it writes there. Declare that function in `kernel/defs.h`, with the other lines of `trap.c`, so that `vm.c` can call it.',
      'The page builds your kernel, and runs `watch4`:',
      {code: WATCH4},
      'It should show this:',
      {code: `$ watch4\n${OUT4}`},
      {list: [
        'The `read()` into `p + 10` is caught. The store to `p[0]` is not: the watch caught one write.',
        'After a new watch, the store to `p[1]` is caught, and the `read()` into `p + 20` is not.',
        'The next `read()` writes 2 bytes at the end of `p`\u2019s page and 2 at the start of the next, which is watched: it is caught at offset 0.',
        'Last, the child\u2019s `read()` into its copy of a watched page is not caught, as step 3 asks, and the parent\u2019s store to `p[5]` is.',
      ]},
    ],
    help: [
      '`copyout()` writes one page in each turn of its loop. In each turn, `dstva` is where it writes in that page.',
      'Your function from step 2 already gives back 0 for a page that is not watched. Here, what it gives back does not matter.',
    ],
    outline: ['in `kernel/defs.h`, under `// trap.c`: the declaration of your function', 'in the loop of `copyout()`, before `memmove`: call it with `pagetable` and `dstva`'],
    programs: [{name: 'watch4', source: WATCH4}],
    commands: ['watch4'],
    expect: [OUT4],
    hints: [
      {stage: 'run', out: 'watch: pid 4 wrote at offset 30\\n', text: 'The child\u2019s `read()` into its copy of the page was caught: the child\u2019s entry kept `PTE_WATCH`. In `uvmcopy()`, from step 3, take `PTE_WATCH` away from `flags`, as well as giving W.'},
      {stage: 'run', out: '^watch: pid 3 wrote at offset 10\\nread xv6\\nwatch: pid 3 wrote at offset 1\\nwatch: pid 3 wrote at offset 20\\n', text: 'The `read()` into `p + 20` was caught, though the store to `p[1]` had used that watch. Your function from step 2 gives W back, but keeps `PTE_WATCH`. Take it away too, so that a watch catches one write.'},
      {stage: 'run', out: '^watch: pid 3 wrote at offset 0\\nread xv6\\nwatch: pid 3 wrote at offset 1\\nwatch: pid 3 wrote at offset 0\\n', text: 'The `read()` into `p + 10` was caught at offset 0. Give your function `dstva`, the address where `copyout()` writes in this page, not `va0`, the page\u2019s start.'},
      {stage: 'run', out: '^watch: pid 3 wrote at offset 0\\nread xv6\\n', text: 'The `read()` into `p + 10` was not caught, and then the store to `p[0]` was, at offset 0. `copyout()` writes through the kernel\u2019s own map of that page, which has W, so the missing W in the program\u2019s entry does not stop it. In the loop of `copyout()`, call your function from step 2 with `pagetable` and `dstva`.'},
      {stage: 'run', out: '^watch: pid 3 wrote at offset 10\\nread xv6\\nwatch: pid 3 wrote at offset 1\\n(?!watch: pid 3 wrote at offset 0\\n)', text: 'The `read()` into `p + 4094` was not caught. It writes into two pages, and only the second is watched. Call your function in each turn of the loop of `copyout()`, with `dstva`, which is in the page that this turn writes.'},
    ],
    answer: {'kernel/defs.h': [[TRAP_DEFS, TRAP_DEFS + 'int             watched(pagetable_t, uint64);\n']], 'kernel/vm.c': [[COPY, '    if(pa0 == 0)\n      return -1;\n    watched(pagetable, dstva);\n    n = PGSIZE - (dstva - va0);\n']]},
    why: '`copyout()` asks `watched()` about each page before it writes there, so a write by the kernel is caught as a store by the program is.',
    pass: 'Every write to a watched page is caught now, the program\u2019s and the kernel\u2019s, once.',
  }],
};
