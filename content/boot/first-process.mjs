// SPDX-License-Identifier: MIT
// Lesson 9.5: the first process is made by hand, in userinit() in kernel/proc.c: no process can fork
// it. A process runs only once its state is RUNNABLE, and starts at the epc in its trapframe.
import {USERINIT_END, REGISTERS} from './parts.mjs';

// The fix: the first registers of the first process, with its pc as given.
const registers = epc => `  // the registers it starts
  // with, in user mode
  p->trapframe->epc = ${epc};
  p->trapframe->sp = PGSIZE;
`;
// An epc that is not 0, where initcode starts.
const EPC = String.raw`\bp\s*->\s*trapframe\s*->\s*epc\s*=(?!\s*0\s*;)\s*`;

export default {
  id: 'first-process',
  title: 'The first process, by hand',
  objective: 'Say what `userinit()` gives the first process, and why a process runs only once it is RUNNABLE.',
  intro: [
    'Every process so far was made by `fork()`, from another process. The first one has no parent to copy, so `userinit()` in `kernel/proc.c` makes it by hand. `allocproc()` finds a free entry in the table of processes, gives it a number, a page for its trapframe, and a page table that maps only the trampoline and the trapframe. Then `userinit()` gives it one page of memory, holding `initcode`: a few instructions that call `exec("/init")`. It sets the registers that the process starts with, and the rest.',
    'These are the last lines of `userinit()`. One line is gone, line 5: the one that set the state.',
    {strong: 'The C here:', text: '`safestrcpy()` copies a string, and `namei("/")` gives the directory `/`. `release(&p->lock)` unlocks the entry, as in Chapter 6.'},
  ],
  focus: [5],
  program: `  safestrcpy(p->name, "initcode",
             sizeof(p->name));
  p->cwd = namei("/");

  // p->state = RUNNABLE: gone

  release(&p->lock);
`,
  kernel: {file: 'kernel/proc.c', from: USERINIT_END, commands: ['echo hi'], limit: 100, boot: true},
  output: true,
  question: {
    text: 'xv6 starts with these lines. `allocproc()` found the entry with the state UNUSED, and it is still UNUSED. What happens?',
    choices: [
      {value: 'A', label: 'As before: `init: starting sh`, and then `echo hi` shows `hi`',
        mistake: 'A process that the kernel has made runs',
        head: 'You chose A, but nothing ran.',
        text: '`scheduler()` runs only a process whose state is RUNNABLE. This one stayed UNUSED, so it never ran.'},
      {value: 'B', label: 'A panic: `scheduler()` finds no process that it can run',
        mistake: 'The kernel stops when it has nothing to run',
        head: 'You chose B, but there was no panic.',
        text: 'With nothing to run, `scheduler()` looks through the table again, and again. A machine with no work waits; that is no error.'},
      {value: 'C', label: 'Nothing more after xv6\u2019s first lines: the kernel waits for ever', right: true,
        head: 'You chose C. Your guess is right.',
        text: '`scheduler()` runs only a process whose state is RUNNABLE, and there was none, so it went on looking for ever.'},
    ],
    none: {head: 'Nothing more showed, and the page stopped the kernel.',
      text: '`scheduler()` runs only a process whose state is RUNNABLE, and there was none, so it went on looking for ever.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output.',
  why: [
    'The process had everything: an entry with the number 1, a trapframe, a page table, a page with `initcode`, its first registers, a name and a directory. But `scheduler()` looks only for an entry whose state is RUNNABLE. This one stayed UNUSED, so `scheduler()` went round the table for ever, and no program ran.',
    'An entry is just a record until its state says that it can run. `allocproc()` leaves the state as it found it; `fork()` too sets RUNNABLE last, once the child is complete.',
    'This is all that is made by hand. `initcode` calls `exec("/init")`, so process 1 becomes `/init`, as in lesson {exec}. `/init` then makes every other process with `fork()`: first the shell, which forks for each command.',
    'The first process starts in the kernel, at `forkret()`, as every new process does. `forkret()` also reads the file system, the first time it runs, as lesson {no-process} needed. Then it goes to user mode, with the registers in the trapframe.',
  ],
  tries: ['Put line 5 back as `p->state = RUNNABLE;`, and run it to see the shell come back.'],
  takeaway: 'xv6 makes the first process by hand in `userinit()`: its entry, its page with `initcode`, its first registers, and last the state RUNNABLE, so that `scheduler()` runs it. Every other process comes from `fork()`.',
  fix: {
    lang: 'c',
    focus: [3],
    goal: ['These lines of `userinit()` set the registers that the first process starts with, in its trapframe (lesson {trapframe}). `uvminit()` has put `initcode` at the start of the process\u2019s one page, at address 0, and its memory is that page: `p->sz` is `PGSIZE`, 4096. Now xv6 stops with `panic: init exiting` as it starts. Mend the lines, so that xv6 starts and the page can type `echo hi` at its shell. Output shows:', {code: 'hi'}],
    program: registers('PGSIZE'),
    lab: {file: 'kernel/proc.c', from: REGISTERS, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/proc.c', source: String.raw`\bp\s*->\s*trapframe\s*->\s*sp\s*=\s*(?:PGSIZE|4096|p\s*->\s*sz)\s*;`, text: 'Output is right, because `initcode` calls no function and needs no stack. Still, keep `p->trapframe->sp = PGSIZE;`: a process\u2019s `sp` must point into its memory, here at the top of its one page.'},
      ],
      hints: [
        {stage: 'panic', message: '^init exiting', file: 'kernel/proc.c', source: String.raw`(?<![^])(?![^]*\bp\s*->\s*trapframe\s*->\s*epc\s*=)`, text: 'Process 1 stopped at its first instruction: no line sets `epc`, so it held what its trapframe\u2019s page held before, the byte 5 that `kalloc()` fills a page with: `sepc` shows it. Set `p->trapframe->epc` to where `initcode` starts.',
          more: '`uvminit()` put `initcode` at address 0: `p->trapframe->epc = 0;`.'},
        {stage: 'panic', message: '^init exiting', file: 'kernel/proc.c', source: String.raw`${EPC}PGSIZE\s*;`, text: 'Process 1 stopped at its very first instruction: `sepc` is 0x1000, `PGSIZE`, and `scause` 0xc is an instruction that the page table does not let it fetch. Its one page runs from 0 to 0xfff. xv6 ended the process, and process 1 must never end: `panic: init exiting`. Where is `initcode`\u2019s first instruction?',
          more: '`uvminit()` put `initcode` at address 0, so `epc` is 0: `p->trapframe->epc = 0;`.'},
        {stage: 'panic', message: '^init exiting', file: 'kernel/proc.c', source: EPC, text: '`panic: init exiting`: process 1 ended. `epc` is not 0, so it did not start at `initcode`\u2019s first instruction. Set `p->trapframe->epc = 0;`.'},
        {stage: 'panic', text: 'The first process ended, or the kernel stopped. `epc` must be 0, where `initcode` starts, and `sp` `PGSIZE`, the top of its page.'},
        {stage: 'boot', text: 'It did not reach the shell. Set `p->trapframe->epc = 0;` and `p->trapframe->sp = PGSIZE;`.'},
      ]},
    solution: {change: [['  p->trapframe->epc = PGSIZE;\n', '  p->trapframe->epc = 0;\n']],
      why: '`initcode` is at the start of the process\u2019s page, address 0, so the first process starts there.'},
    pass: 'The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.',
  },
};
