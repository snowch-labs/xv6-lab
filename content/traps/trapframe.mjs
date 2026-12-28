// SPDX-License-Identifier: MIT
// Lesson 7.2: the trapframe keeps the program's registers. A part of syscall() changes one of them.
import {c, SYSCALL, syscall} from './parts.mjs';

const g = c(`  int x = 7;
  getpid();
  printf("%d\\n", x);
`);
const sp = c(`  getpid();
`);

export default {
  id: 'trapframe',
  title: 'The trapframe keeps the registers',
  objective: 'Say where a program\u2019s registers are while the kernel runs, and what a change there does.',
  intro: [
    'A program keeps its values in the processor\u2019s registers, such as `sp`, the stack pointer. The kernel needs the same registers for its own work. So when a program comes in, the first lines of the kernel save all its registers in the process\u2019s trapframe, `p->trapframe`. On the way back, they load each register from there again.',
    'These lines are in `syscall()` in `kernel/syscall.c`, which `usertrap()` calls for each system call. Lines 7 and 8 are new: after a `getpid` call, they set the saved `sp` to 0.',
    {strong: 'The C here:', text: '`p->trapframe->sp` is the field `sp` of the trapframe that `p->trapframe` points to. `SYS_getpid` is the number of `getpid`. `&&` is "and", and `NELEM(syscalls)` is the number of places in the table `syscalls`. Lines 5 and 6 call the function for this call, and store what it gives back. The next lessons are about those lines.'},
  ],
  focus: [7, 8],
  program: syscall(`    if(num == SYS_getpid)
      p->trapframe->sp = 0;
`),
  kernel: {file: 'kernel/syscall.c', from: SYSCALL, programs: [{name: 'g', source: g}], commands: ['g'], limit: 100},
  output: true,
  question: {
    text: '`g` sets `x` to 7, calls `getpid()`, and then prints `x`. What happens after the call?',
    choices: [
      {value: 'A', label: 'Output shows `7`: the kernel only changed its own copy',
        mistake: 'The trapframe is the kernel\u2019s notes, and the program goes on with registers that the kernel does not touch',
        head: 'You chose A, but xv6 stopped `g`.',
        text: 'The kernel loads every register from the trapframe on the way back. So `g` went on with `sp` 0, and its next use of the stack failed.'},
      {value: 'B', label: 'xv6 stops `g`: its stack pointer is 0 now', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The kernel loads every register from the trapframe on the way back. So `g` went on with `sp` 0, and its next use of the stack failed.'},
      {value: 'C', label: 'The kernel panics: its own stack pointer is 0 now',
        mistake: 'The trapframe holds the registers that the kernel runs with',
        head: 'You chose C, but the kernel went on.',
        text: 'The kernel runs on a stack of its own. The trapframe holds the program\u2019s registers, so the program got `sp` 0, and xv6 stopped it.'},
    ],
    none: {head: 'xv6 stopped `g`.',
      text: 'The kernel loads every register from the trapframe on the way back. So `g` went on with `sp` 0, and its next use of the stack failed.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `g`. Then read Output.',
  why: [
    'xv6 printed `unexpected scause 0x000000000000000f`: 15 is a store to an address that the page table does not map, or does not let it write. `stval` is the address: `0xffffffffffffffb0`, a little below 0, where `g` tried to write on its stack. So `usertrap()` ended `g`, and `7` was never printed.',
    'On the way back to `g`, the kernel loaded `sp` from the trapframe, as it loads every register. The program had no way to know that the value had changed.',
    'The kernel itself was fine: it runs on a stack of its own, and only the program\u2019s registers are in the trapframe. That is how the kernel can read what a program asks for, and put a result where the program finds it.',
  ],
  tries: ['Change line 8 to `p->trapframe->sp += 0;`, which changes nothing, and guess what `g` prints now.'],
  takeaway: 'When a program enters the kernel, its registers are saved in its trapframe, and they are loaded from there on the way back. The kernel reads and changes the program\u2019s registers there.',
  fix: {
    lang: 'c',
    focus: [7, 8, 9],
    goal: ['Lines 7 to 9 should print the stack pointer of the program that called `getpid`. The page runs a program `s`, which only calls `getpid()`. Output should show its stack pointer, as `printf` with `%p` shows it:', {code: 'sp 0x0000000000005fd0'},
      'Output shows another number. `r_sp()` reads the register `sp` as it is now.'],
    program: syscall(`    if(num == SYS_getpid)
      printf("sp %p\\n",
             r_sp());
`),
    lab: {file: 'kernel/syscall.c', from: SYSCALL, programs: [{name: 's', source: sp}], commands: ['s'], limit: 100, expect: ['sp 0x0000000000005fd0'],
      hints: [
        {stage: 'run', file: 'kernel/syscall.c', source: String.raw`\br_sp\s*\(`, out: '^sp 0x0000003f', text: 'That is an address in the kernel\u2019s own stack: `r_sp()` reads `sp` now, while the kernel runs with its own registers. The program\u2019s `sp` was saved when it came in. Where?',
          more: 'Print `p->trapframe->sp`.'},
        {stage: 'run', out: '^sp 24528\\n?$', text: 'That is the right number, but in decimal: `%d` shows it so. The goal shows it as `%p` does, in hex with 16 digits. Keep `%p`.'},
        {stage: 'run', out: '^sp 5fd0\\n?$', text: 'That is the right number, but without its leading zeros: `%x` shows it so. The goal shows it as `%p` does, with 16 digits after `0x`. Use `%p`.'},
        {stage: 'run', out: '^sp 0x', text: 'The number is not the program\u2019s stack pointer. Print the `sp` that was saved when the program came in: `p->trapframe->sp`.'},
        {stage: 'run', out: '^sp ', text: 'The goal shows the number as `%p` shows it, with 16 digits after `0x`. Print `p->trapframe->sp`, the program\u2019s saved `sp`, with `%p`.'},
        {stage: 'run', out: '^$', text: 'Output is empty: the kernel printed nothing for `getpid`. Keep the test `num == SYS_getpid` and the `printf` after line 6.'},
      ]},
    solution: {change: [['r_sp()', 'p->trapframe->sp']],
      why: 'While the kernel runs, `sp` is its own. The program\u2019s `sp` is in the trapframe, where it was saved when the program came in.'},
    pass: 'Output shows the program\u2019s stack pointer, from its trapframe.',
  },
};
