// SPDX-License-Identifier: MIT
// Lesson 7.1, the first kernel lesson: a part of usertrap() in kernel/trap.c prints scause.
import {c, USERTRAP, usertrap} from './parts.mjs';

const loop = c(`  int x = 0;
  int i = 0;
  while (i < 300000) {
    x = x + i;
    i++;
  }
  getpid();
`);

// For the program to fix: the timer goes off while spin runs, and bad uses an address where it has
// no memory, so the kernel must end it.
const spin = c(`  int x = 0;
  int i = 0;
  while (i < 300000) {
    x = x + i;
    i++;
  }
  printf("spun\\n");
`);
const bad = c(`  char *q = (char *) 0x40000000;
  *q = 1;
  printf("not stopped\\n");
`);

export default {
  id: 'ecall',
  title: 'A call enters the kernel',
  objective: 'Say when a program enters the kernel, and how the kernel knows why.',
  intro: [
    'A program cannot jump into the kernel. For a system call it runs the instruction `ecall`, and the processor goes on in the kernel, always at the same place: a few lines of assembly, `uservec` in `kernel/trampoline.S`, which save the program\u2019s registers and call the function `usertrap()` in `kernel/trap.c`. The register `scause` says why the program came in, and `r_scause()` reads it.',
    'In this chapter you change xv6 itself. These lines are in `usertrap()`, and lines 2 to 4 are new: they print `scause` each time the program `loop` comes into the kernel.',
    {strong: 'The C here:', text: '`p` points to the process that came in. `p->name` is its name, and `p->name[0]` the first character of it: no other process here has a name that starts with `l`. The kernel\u2019s `printf` writes to the console, as a program\u2019s does, and `%p` shows a number in hex, with 16 digits.'},
  ],
  focus: [2, 3, 4],
  program: `  p->trapframe->epc = r_sepc();
  if(p->name[0] == 'l')
    printf("scause %p\\n",
           r_scause());
`,
  kernel: {file: 'kernel/trap.c', from: '  p->trapframe->epc = r_sepc();\n', programs: [{name: 'loop', source: loop}], commands: ['loop'], limit: 100},
  output: true,
  question: {
    text: '`loop` adds up numbers for a while, and then calls `getpid()` and `exit(0)`. How many times will the kernel print `scause`?',
    choices: [
      {value: 'A', label: 'Twice: once for `getpid` and once for `exit`',
        mistake: 'Only a system call takes a program into the kernel',
        head: 'You chose A, but the kernel printed more lines.',
        text: 'The two system calls are there, with `scause` 8. The lines before them have another number: the timer took `loop` into the kernel while it added up numbers.'},
      {value: 'B', label: 'More than twice', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The two system calls came in with `scause` 8. Before them, the timer took `loop` into the kernel too, with another number.'},
      {value: 'C', label: 'Never: `getpid` runs inside the program, as other functions do',
        mistake: 'A system call is an ordinary function call',
        head: 'You chose C, but the kernel printed lines.',
        text: '`getpid()` in the program only puts a number into a register and runs `ecall`. The kernel does the work, so the program had to come in.'},
    ],
    none: {head: 'The kernel printed more than two lines.',
      text: 'The two system calls came in with `scause` 8. Before them, the timer took `loop` into the kernel too, with another number.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `loop`. Then read Output.',
  why: [
    {list: [
      '`0x0000000000000008`, at the end, came twice: `getpid` and `exit`. Each runs `ecall`, and 8 means a system call from a program.',
      '`0x8000000000000001` came while `loop` added up numbers. Its top bit says that it is an interrupt, not something that the program did, and 1 says which: a software interrupt. The machine\u2019s timer goes off at each tick, and xv6\u2019s timer code, which runs in machine mode, sends the kernel this interrupt.',
    ]},
    'So a program comes into `usertrap()` for more than one reason, and `scause` tells them apart. The lines below these in `usertrap()` choose what to do by its value: 8 goes to `syscall()`, an interrupt goes to `devintr()`, and anything else ends the process. That is how xv6 ended the programs of Chapter 3 that used a bad address.',
    'The timer\u2019s count of lines can differ when you change `loop`: it depends on how long `loop` runs. This machine has one processor, and its time is counted in its own steps, not in real seconds.',
  ],
  tries: ['Change line 2 to `if(p->name[0] == \'l\' && r_scause() == 8)`, which is true only for the system calls of `loop`. Guess how many lines the kernel prints now.'],
  takeaway: 'A program enters the kernel always at the same place, which saves its registers and calls `usertrap()`: for each system call, which it makes with `ecall`, when an interrupt comes, and when it breaks a rule, such as using a bad address. `scause` says why it came.',
  fix: {
    lang: 'c',
    focus: [1],
    goal: ['This kernel does not reach the shell. Mend these lines of `usertrap()`, so that xv6 starts again. Each time xv6 starts, its first process, `init`, makes system calls.',
      {strong: 'The C here:', text: '`(which_dev = devintr()) != 0` calls `devintr()`, keeps what it gives back in `which_dev`, and tests that it is not 0.'},
      'The page then types three commands. `echo hi` shows `hi`. `spin` adds up numbers while the timer goes off, and shows `spun`. `bad` stores a byte at an address where it has no memory, so xv6 should end it. It should show this:',
      {code: '$ echo hi\nhi\n$ spin\nspun\n$ bad\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000'}],
    program: usertrap(9),
    lab: {file: 'kernel/trap.c', from: USERTRAP, programs: [{name: 'spin', source: spin}, {name: 'bad', source: bad}], commands: ['echo hi', 'spin', 'bad'], limit: 100, expect: ['hi', 'spun', 'usertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000'],
      hints: [
        {stage: 'panic', file: 'kernel/trap.c', source: String.raw`r_scause\(\)\s*==\s*(?!8\b)\d+\b`, text: 'xv6 printed `unexpected scause 0x0000000000000008 pid=1`: process 1, the first process, made its first system call, an `exec` of `/init`, and the kernel did not take it for one. Then it ended process 1, and the kernel stops when process 1 ends. Look at the number that line 1 tests. What is `scause` for a system call?'},
        {stage: 'panic', text: 'It happened as xv6 started, before the shell. Does line 1 test the number of a system call, and does the branch still call `syscall()`?'},
        {stage: 'run', command: 'spin', out: 'unexpected scause 0x8000000000000001', text: 'xv6 ended `spin` with `unexpected scause 0x8000000000000001`: that is the timer\u2019s interrupt, which comes while `spin` runs. An interrupt is not something that the program did wrong. Does the branch with `devintr()` still stand before the last `else`?'},
        {stage: 'endless', command: 'bad', text: 'xv6 printed `unexpected scause` for `bad` again and again: the kernel went back to the store that failed, and it failed again. In the last branch, `p->killed = 1;` makes the kernel end the process. Keep that line.'},
        {stage: 'endless', text: 'Do the three branches still do what they did: a system call goes to `syscall()`, an interrupt to `devintr()`, and anything else ends the process?'},
        {stage: 'boot', text: 'It did not reach the shell. Does the branch for a system call still call `syscall()`, and go on after the `ecall` with `epc += 4`? Without them, `init` cannot start the shell.'},
      ]},
    solution: {change: [['r_scause() == 9', 'r_scause() == 8']],
      why: '`scause` is 8 for a system call from a program, so the branch that calls `syscall()` must test 8.'},
    pass: 'xv6 starts again: `usertrap()` sends each `ecall`, with `scause` 8, to `syscall()`.',
  },
};
