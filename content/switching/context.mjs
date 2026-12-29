// SPDX-License-Identifier: MIT
// Lesson 11.1: a context is smaller than a trapframe, and has its own stack. scheduler() prints,
// before each switch to `loop` or its child, where the context goes on and how far down its own
// kernel stack its sp is. A new process goes on in forkret(), every later switch in sched().
import {c, SWITCH, NEW_CONTEXT} from './parts.mjs';

const loop = c(`  int pid = fork();
  int x = 0;
  int i = 0;
  while (i < 300000) {
    x = x + i;
    i++;
  }
  if (pid == 0)
    exit(0);
  wait(0);
`);

// A line of the part that sets ra, with any value.
const RA = String.raw`\bp\s*->\s*context\s*\.\s*ra\s*=`;
// ra set to forkret, as it should be.
const FORK = String.raw`${RA}\s*\(\s*uint64\s*\)\s*&?\s*forkret\s*;`;
// ra set before the memset, which then clears it.
const CLEARED = String.raw`${RA}[^;]*;[^]*\bmemset\s*\(\s*&\s*p\s*->\s*context\b`;

export default {
  id: 'context',
  title: 'A context, and a stack of its own',
  objective: 'Say what `swtch()` saves of a process, where it goes on, and why each process needs a kernel stack of its own.',
  intro: [
    'The machine has one processor, and `scheduler()` in `kernel/proc.c` hands it from process to process. It calls `swtch(&c->context, &p->context)`: a few lines of assembly in `kernel/swtch.S` that save some registers in the first context and load them from the second. The loaded `ra` says where the processor goes on, and the loaded `sp` which stack it uses. A context holds 14 registers: `ra`, `sp` and `s0` to `s11`. A trapframe, from Chapter 7, holds every register of the program.',
    'These are the lines of `scheduler()` that switch to the process `p` that it chose. Lines 2 to 9 are new: before a switch to the program `loop`, or to its child, they print the process\u2019s number, whether its context\u2019s `ra` is the address of the function `forkret()`, and how far up its own kernel stack, `p->kstack`, the saved `sp` is.',
    {strong: 'The C here:', text: '`a == b ? x : y` is `x` when `a == b` is true, and `y` otherwise. `(uint64)forkret` is the address of the function `forkret()`. Each process has a kernel stack of one page, 4096 bytes, from `p->kstack` up.'},
  ],
  focus: [2, 3, 4, 5, 6, 7, 8, 9],
  program: `        c->proc = p;
        if(p->name[0] == 'l')
          printf("%d %s %d\\n",
            p->pid,
            p->context.ra ==
             (uint64)forkret ?
             "forkret" : "sched",
            (int)(p->context.sp -
                  p->kstack));
        swtch(&c->context,
              &p->context);
`,
  kernel: {file: 'kernel/proc.c', from: SWITCH, programs: [{name: 'loop', source: loop}], commands: ['loop'], limit: 100},
  output: true,
  question: {
    text: '`loop` is process 3. It forks process 4, and then both add up numbers for a while, so the timer makes them take turns. The first time `scheduler()` switches to the child, process 4, where does the child go on?',
    choices: [
      {value: 'A', label: 'At the line after `fork()` in `loop`, where its trapframe says',
        mistake: 'A switch loads the program\u2019s registers, as the way back from a trap does',
        head: 'You chose A, but the child went on in the kernel.',
        text: 'The first line says `4 forkret`: the switch went on at the context\u2019s `ra`, the address of `forkret()`. The line after `fork()` comes later, when `forkret()` goes back to user mode with the trapframe.'},
      {value: 'B', label: 'In `sched()`, as its parent does: `fork()` copied the parent\u2019s context',
        mistake: '`fork()` copies the context, as it copies the trapframe',
        head: 'You chose B, but the child went on in `forkret()`.',
        text: 'The first line says `4 forkret 4096`. `fork()` copies the parent\u2019s trapframe, so that the child goes on at the same line of the program. Its context is new: `allocproc()` made it.'},
      {value: 'C', label: 'In `forkret()`, where every new process starts', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'The first line says `4 forkret 4096`: `allocproc()` gave the new process a context whose `ra` is `forkret()`, and whose `sp` is the top of its own kernel stack.'},
    ],
    none: {head: 'The first line is `4 forkret 4096`.',
      text: 'The child went on in `forkret()`: `allocproc()` gave the new process a context whose `ra` is `forkret()`, and whose `sp` is the top of its own kernel stack.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `loop`. Then read Output.',
  why: [
    {list: [
      '`4 forkret 4096` is the child\u2019s first switch. `allocproc()` gave it a new context, with `ra` set to `forkret()` and `sp` to `p->kstack + 4096`, the top of its own stack, which is still empty. `forkret()` then goes to user mode with the trapframe, which `fork()` copied from the parent.',
      'Every later line says `sched`. A process leaves the processor only through `sched()`, which calls `swtch()` and saves its context there. So `ra` is the line after that call, and the process goes on in `sched()`, as if `swtch()` had just returned.',
      'Its `sp` is lower, 3968: 128 bytes of its stack hold the frames of `usertrap()`, `yield()` and `sched()`, the calls that it made on its way out. Other ways out go deeper. Process 4\u2019s 3520: the timer went off while it was already in the kernel, in a system call, so the frames of that call lie below too. Process 3\u2019s last line, 3840: it left from `wait()`, asleep until its child ended.',
    ]},
    'Why only 14 registers? `swtch()` is called like any C function, and RISC-V\u2019s rules for a call let the called function change the other registers. So `sched()`, and the functions that called it, already keep what they need of those on the stack. `swtch()` saves only what a call must keep: where to go back to, the stack, and `s0` to `s11`.',
    'The rest of a process\u2019s state is on its kernel stack. That is why each process has a stack of its own: process 3 and process 4 both stand 128 bytes down, each in its own page. A process that left the processor in the middle of the kernel goes on there later, with its frames as it left them.',
  ],
  tries: ['Change line 2 to `if(p->name[0] == \'s\')`: the shell `sh`, and the child that it forks to run `loop`, which keeps the name `sh` until its `exec`. Guess which lines say `forkret`, and run it.'],
  takeaway: 'A context saves only what a function call must keep: `ra`, `sp` and `s0` to `s11`. What else the kernel\u2019s code needs lies on the process\u2019s own kernel stack. `swtch()` goes on at the context\u2019s `ra`: in `sched()` for a process that left the processor, and in `forkret()` for a new one.',
  fix: {
    lang: 'c',
    focus: [3, 4],
    goal: ['These lines of `allocproc()` make the context of a new process. Now xv6 stops as it starts, because `allocproc()` also makes the first process. Mend the lines, so that xv6 starts and the page can type `echo hi` at its shell. Output shows:', {code: 'hi'}],
    program: `  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.sp =
    p->kstack + PGSIZE;
`,
    lab: {file: 'kernel/proc.c', from: NEW_CONTEXT, commands: ['echo hi'], limit: 100, expect: ['hi'],
      hints: [
        {stage: 'panic', message: '^kerneltrap', file: 'kernel/proc.c', source: String.raw`(?<![^])(?![^]*${RA})`, text: 'Output shows `sepc` 0 and `scause` 0xc: the processor tried to run code at address 0, in the kernel. That was the first switch to the first process: `swtch()` went on at the context\u2019s `ra`, and `memset()` left it 0. Where must a new process go on?',
          more: 'Every new process goes on in `forkret()`: `p->context.ra = (uint64)forkret;`.'},
        {stage: 'panic', file: 'kernel/proc.c', source: CLEARED, text: 'The kernel stopped at the first switch to the first process. Its `ra` is set, but before `memset()`, which then sets the whole context to 0 again, `ra` too. Set `ra` after the `memset()`.'},
        {stage: 'panic', message: '^kerneltrap', file: 'kernel/proc.c', source: FORK, text: 'The first switch went on in `forkret()`, as it should, and then the kernel stopped on a store or a load that its page table does not allow. The first thing that `forkret()` stores goes on its stack. Where does the context\u2019s `sp` point? It must be the top of the process\u2019s own stack, `p->kstack + PGSIZE`: a stack grows down from there.'},
        {stage: 'panic', file: 'kernel/proc.c', source: String.raw`(?<![^])(?![^]*${FORK})`, text: 'The kernel stopped at the first switch to the first process, which went on where its context\u2019s `ra` says. A new process must go on in `forkret()`: `p->context.ra = (uint64)forkret;`.'},
        {stage: 'boot', text: 'It did not reach the shell. Does the context\u2019s `ra` send a new process to `forkret()`, and does its `sp` stand at the top of its own stack, `p->kstack + PGSIZE`?'},
      ]},
    solution: {change: [['  p->context.sp =\n', '  p->context.ra =\n    (uint64)forkret;\n  p->context.sp =\n']],
      why: 'The first switch to a new process goes on at its context\u2019s `ra`, and that must be `forkret()`, which takes it to user mode.'},
    pass: 'A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.',
  },
};
