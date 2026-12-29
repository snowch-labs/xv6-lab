// SPDX-License-Identifier: MIT
// The task of Chapter 9: make the first process by hand. The bodies of uvminit() in kernel/vm.c and of
// userinit() in kernel/proc.c, after allocproc(), are taken out for the learner to write. Our own
// task, not one of MIT's.

// uvminit() in kernel/vm.c: the first process's one page, with initcode in it.
const UVMINIT = `  char *mem;

  if(sz >= PGSIZE)
    panic("inituvm: more than a page");
  mem = kalloc();
  memset(mem, 0, PGSIZE);
  mappages(pagetable, 0, PGSIZE, (uint64)mem, PTE_W|PTE_R|PTE_X|PTE_U);
  memmove(mem, src, sz);
}
`;
const UVMINIT_GIVEN = `  if(sz >= PGSIZE)
    panic("inituvm: more than a page");

  // Give the program its one page here.
}
`;
// userinit() in kernel/proc.c, after allocproc(): all but the name and the lock.
const USERINIT = `  initproc = p;
  
  // allocate one user page and copy init's instructions
  // and data into it.
  uvminit(p->pagetable, initcode, sizeof(initcode));
  p->sz = PGSIZE;

  // prepare for the very first "return" from kernel to user.
  p->trapframe->epc = 0;      // user program counter
  p->trapframe->sp = PGSIZE;  // user stack pointer

  safestrcpy(p->name, "initcode", sizeof(p->name));
  p->cwd = namei("/");

  p->state = RUNNABLE;
`;
const USERINIT_GIVEN = `  initproc = p;
  safestrcpy(p->name, "initcode", sizeof(p->name));

  // Make the rest of the first process here.
`;
const USERINIT_ANSWER = `  initproc = p;
  safestrcpy(p->name, "initcode", sizeof(p->name));

  uvminit(p->pagetable, initcode, sizeof(initcode));
  p->sz = PGSIZE;
  p->trapframe->epc = 0;
  p->trapframe->sp = PGSIZE;
  p->cwd = namei("/");
  p->state = RUNNABLE;
`;
const UVMINIT_ANSWER = `  if(sz >= PGSIZE)
    panic("inituvm: more than a page");

  char *mem = kalloc();
  memset(mem, 0, PGSIZE);
  mappages(pagetable, 0, PGSIZE, (uint64)mem,
           PTE_R | PTE_W | PTE_X | PTE_U);
  memmove(mem, src, sz);
}
`;
// The two bodies as the learner has them: from the function's own `{` to the `}` that starts a line.
const IN = String.raw`(?:(?!\n\})[^])*`;
const USER_START = String.raw`\buserinit\s*\(\s*void\s*\)\s*\{`, UVM_START = String.raw`\buvminit\s*\([^)]*\)\s*\{`;
const USER = USER_START + IN, UVM = UVM_START + IN;
// A body without `code`, a pattern: it is nowhere between the function's `{` and its `}`.
const lacks = (start, code) => String.raw`${start}(?!${IN}${code})`;
// A mappages() call in uvminit(), without the bit `bit`.
const without = bit => String.raw`${UVM}\bmappages\s*\((?![^;]*\b${bit}\b)`;

export default {
  id: 'task',
  title: 'Make the first process',
  objective: 'Make the first process by hand: its page, with `initcode` in it, its registers, its directory and its state.',
  intro: [
    'In this chapter you followed xv6 from its first instruction to its first process: a stack for C, paging turned on, pages from the allocator, and the first process, which `userinit()` makes by hand. Here you make that process yourself.',
    'Two functions have lost their lines. `uvminit()` in `kernel/vm.c` gives the first program its memory: one page. `userinit()` in `kernel/proc.c` makes the rest of the process, after `allocproc()` has found it an entry, with a number, a trapframe and a page table.',
  ],
  lab: {
    goal: [
      'Write the body of `uvminit(pagetable, src, sz)` in `kernel/vm.c`:',
      {list: [
        'take a page from the allocator, with `kalloc()` (lesson {allocator}), and fill it with zeros, with `memset(mem, 0, PGSIZE)`;',
        'map it at address 0 of `pagetable` with `mappages(pagetable, 0, PGSIZE, (uint64)mem, perm)`, where `perm` lets the program use the page in user mode, and read, write and run code there (lesson {guard});',
        'copy the `sz` bytes at `src` into it, with `memmove(mem, src, sz)`.',
      ]},
      'Then write the rest of `userinit()` in `kernel/proc.c`, below the name:',
      {list: [
        'its memory: `uvminit(p->pagetable, initcode, sizeof(initcode))`, and `p->sz`, the size of that memory;',
        'its first registers, in its trapframe: `epc`, where `initcode` starts, and `sp`, the top of its page (lesson {first-process});',
        'its directory, `p->cwd = namei("/")`, which every process after it inherits;',
        'and last its state, so that `scheduler()` runs it.',
      ]},
      'The page builds your kernel, starts it, and types `echo hi` at its shell. It should show this:',
      {code: '$ echo hi\nhi'},
      {strong: 'The C here:', text: '`initcode` is an array of bytes in `kernel/proc.c`: the instructions of a tiny program that calls `exec("/init")`. `sizeof(initcode)` is its size in bytes. `memmove(d, s, n)` copies `n` bytes from `s` to `d`, and `memset(d, 0, n)` sets `n` bytes at `d` to 0.'},
      'After a check that boots, the page can show each process and its page table. Process 1 is the one you made: it ran `initcode`, which became `/init`.',
    ],
    files: ['kernel/proc.c', 'kernel/vm.c'],
    start: {
      'kernel/proc.c': [[USERINIT, USERINIT_GIVEN]],
      'kernel/vm.c': [[UVMINIT, UVMINIT_GIVEN]],
    },
    commands: ['echo hi'],
    expect: ['hi'],
    require: [
      {file: 'kernel/vm.c', source: String.raw`${UVM}\bmemset\s*\([^;]*,\s*0\s*,\s*(?:PGSIZE|4096)\s*\)`, text: 'Output is right, but `uvminit()` does not fill the page with zeros. `kalloc()` gives a page full of the byte 5, and what `initcode` does not fill would reach the program: `memset(mem, 0, PGSIZE)`.'},
      {file: 'kernel/vm.c', source: String.raw`${UVM}\bmappages\s*\((?=[^;]*\bPTE_R\b)(?=[^;]*\bPTE_W\b)(?=[^;]*\bPTE_X\b)(?=[^;]*\bPTE_U\b)`, text: 'Output is right, because `initcode` only runs its code, and the kernel reads its list of arguments for it. The program\u2019s page still needs all four bits, `PTE_R | PTE_W | PTE_X | PTE_U`: its stack is in the same page, and a program reads its own data.'},
      {file: 'kernel/proc.c', source: String.raw`${USER}\bp\s*->\s*sz\s*=\s*(?:PGSIZE|4096)\s*;`, text: 'Output is right, but `p->sz` is the size of the process\u2019s memory, and that is the whole page that `uvminit()` mapped: `p->sz = PGSIZE;`.'},
      {file: 'kernel/proc.c', source: String.raw`${USER}\bp\s*->\s*trapframe\s*->\s*sp\s*=\s*(?:PGSIZE|4096|p\s*->\s*sz)\s*;`, text: 'Output is right, because `initcode` calls no function and needs no stack. Still, set `p->trapframe->sp = PGSIZE;`: a process\u2019s `sp` must point into its memory, here at the top of its one page.'},
    ],
    hints: [
      {stage: 'boot', file: 'kernel/proc.c', source: lacks(USER_START, String.raw`\bp\s*->\s*state\s*=\s*RUNNABLE\b`), text: 'It did not reach the shell: no program ran. `scheduler()` runs only a process whose state is RUNNABLE, as in lesson {first-process}. Set it last in `userinit()`.'},
      {stage: 'panic', message: '^acquire', text: 'The kernel stopped in `acquire()`: a lock was taken that was already held. Keep `release(&p->lock);` at the end of `userinit()`, as it was: `allocproc()` gives back the entry locked.'},
      {stage: 'panic', where: '^idup', file: 'kernel/proc.c', source: lacks(USER_START, String.raw`\bp\s*->\s*cwd\s*=`), text: 'The kernel stopped in `idup()`, when `/init` opened `console`. A name that does not start with `/` is looked up from the process\u2019s directory, `p->cwd`, and the first process had none. Set `p->cwd = namei("/");` in `userinit()`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/proc.c', source: lacks(USER_START, String.raw`\buvminit\s*\(`), text: '`panic: init exiting`: process 1 ended. It started at address 0, but `userinit()` never called `uvminit()`, so it had no page there, and xv6 ended it. Call `uvminit(p->pagetable, initcode, sizeof(initcode));`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/vm.c', source: lacks(UVM_START, String.raw`\bmappages\s*\(`), text: '`panic: init exiting`: process 1 ended. Its page is not in its page table, so it could not fetch its first instruction at address 0. Map it with `mappages(pagetable, 0, PGSIZE, (uint64)mem, perm)`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/vm.c', source: without('PTE_U'), text: '`panic: init exiting`: process 1 could not fetch its first instruction (`scause` 0xc at `sepc` 0). The page is mapped without U, so only the kernel may use it (lesson {guard}). Add `PTE_U`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/vm.c', source: without('PTE_X'), text: '`panic: init exiting`: process 1 could not fetch its first instruction (`scause` 0xc at `sepc` 0). The processor runs code only from a page with X. Add `PTE_X`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/vm.c', source: lacks(UVM_START, String.raw`\bmemmove\s*\(`), text: '`panic: init exiting`: process 1 met an instruction that it does not have (`scause` 0x2) at address 0. Its page holds no code: copy `initcode` into it with `memmove(mem, src, sz)`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/vm.c', source: String.raw`${UVM}\bmappages\s*\(\s*\w+\s*,(?!\s*0\s*,)`, text: '`panic: init exiting`: process 1 starts at address 0, but its page is mapped at another address. The second argument of `mappages()` is the address in the program: 0.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/proc.c', source: String.raw`${USER}\bp\s*->\s*trapframe\s*->\s*epc\s*=(?!\s*0\s*;)`, text: '`panic: init exiting`: process 1 ended. `epc` is where it starts, and `initcode` is at address 0: `p->trapframe->epc = 0;`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/proc.c', source: lacks(USER_START, String.raw`\bp\s*->\s*trapframe\s*->\s*epc\s*=`), text: '`panic: init exiting`: process 1 stopped at its first instruction. No line sets `epc`, so it held what its trapframe\u2019s page held before, the byte 5 that `kalloc()` fills a page with: `sepc` shows it. Set `p->trapframe->epc` to where `initcode` starts, 0.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/vm.c', source: String.raw`${UVM}\bmemmove\s*\(${IN}\bmemset\s*\(`, text: '`panic: init exiting`: process 1 met an instruction that it does not have (`scause` 0x2) at address 0. `memset()` comes after `memmove()`, so it wiped out `initcode`. Fill the page with zeros first, then copy.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/vm.c', source: without('PTE_R'), text: '`panic: init exiting`: process 1 could not fetch its first instruction (`scause` 0xc at `sepc` 0). The page has W but not R, and the processor does not allow that pair: it faults at any use of such a page. Add `PTE_R`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/vm.c', source: lacks(UVM_START, String.raw`\bmemset\s*\([^;]*,\s*0\s*,\s*(?:PGSIZE|4096)\s*\)`), text: '`panic: init exiting`: process 1 ended, because `exec("/init")` failed. `initcode`\u2019s list of arguments ends with 0 just past its own bytes, in the rest of the page, and `kalloc()` gives a page full of the byte 5. Fill the whole page with zeros before you copy: `memset(mem, 0, PGSIZE)`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/proc.c', source: String.raw`${USER}\bp\s*->\s*sz\s*=(?!\s*(?:PGSIZE|4096)\s*;)`, text: '`panic: init exiting`: process 1 ended, because `exec("/init")` failed. `initcode`\u2019s list of arguments ends just past its own bytes, and `exec` reads it only inside the process\u2019s memory, the `p->sz` bytes from 0. Its memory is the whole page that `uvminit()` mapped: `p->sz = PGSIZE;`.'},
      {stage: 'panic', message: '^uvmunmap', file: 'kernel/proc.c', source: String.raw`${USER}\bp\s*->\s*sz\s*=(?!\s*(?:PGSIZE|4096)\s*;)`, text: 'The kernel stopped in `uvmunmap()`: when `exec` gave `/init` new memory, it freed the old, `p->sz` bytes from address 0, and met a page that was never mapped. `p->sz` is the size of the memory that `uvminit()` mapped: one page, `PGSIZE`.'},
      {stage: 'panic', file: 'kernel/proc.c', source: String.raw`${USER}\bp\s*->\s*cwd\s*=\s*namei\s*\(\s*"(?!/")`, text: 'The kernel stopped as `/init` ran. `p->cwd` is the directory that a name such as `console` is looked up from, and `namei()` here gives something else than the directory `/`. Set `p->cwd = namei("/");`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/proc.c', source: lacks(USER_START, String.raw`\bp\s*->\s*sz\s*=`), text: '`panic: init exiting`: process 1 ended. `initcode` called `exec("/init")`, and `exec` read its arguments from the process\u2019s memory. With no `p->sz`, the kernel takes the process to have no memory, so it refused them, and `initcode` then called `exit`. Set `p->sz = PGSIZE;`.'},
      {stage: 'panic', message: '^init exiting', text: '`panic: init exiting`: process 1 ended, and never became `/init`. Read `scause` and `sepc` in Output, if they are there. Does the page hold `initcode` at address 0, and zeros after it, with R, W, X and U? Is `epc` 0, and `p->sz` `PGSIZE`?'},
      {stage: 'panic', text: 'The kernel stopped as it started. Read the function and the line in Output, and check that line\u2019s values: did `kalloc()` give the page, and does each field of `p` get its value?'},
      {stage: 'boot', text: 'It did not reach the shell. Does `userinit()` set the state to RUNNABLE, last?'},
    ],
    solution: {
      why: '`uvminit()` gives the program one zeroed page with `initcode` at address 0, which it may read, write and run. `userinit()` then sets the size of that memory, the first registers, the directory and, last, the state RUNNABLE.',
      changes: {
        'kernel/vm.c': [[UVMINIT_GIVEN, UVMINIT_ANSWER]],
        'kernel/proc.c': [[USERINIT_GIVEN, USERINIT_ANSWER]],
      },
    },
    pass: 'The first process is yours: one page with `initcode` at address 0, its registers, its directory, and the state that lets `scheduler()` run it.',
  },
};
