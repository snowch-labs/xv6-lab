// SPDX-License-Identifier: MIT
// Lesson 15.3: exec copies the argument strings, and then the array of their addresses, onto the new
// program's stack, and tells main where: argc in a0, as exec's result, and argv in a1. The example keeps
// the kernel's own addresses of the strings; the fix is exec() without `p->trapframe->a1 = sp;`.
import {STRINGS, A1} from './parts.mjs';

const BODY = String.raw`\bexec\s*\(\s*char\s*\*\s*path\s*,\s*char\s*\*\s*\*\s*argv\s*\)\s*\{(?:(?!\n\})[^])*`;
const SP = String.raw`(?:\(\s*uint64\s*\)\s*)?sp\s*;`;
const SETS_A1 = String.raw`\bp\s*->\s*trapframe\s*->\s*a1\s*=\s*${SP}`;

export default {
  id: 'exec-stack',
  title: 'Arguments on the new stack',
  objective: 'Say where `main` finds its arguments after `exec`, and why `exec` copies them.',
  intro: [
    'The shell passes `exec` the list of the command\u2019s words, in its own memory. `sys_exec()` first copies each word into a page of the kernel\u2019s, and gives `exec()` an array, `argv`, of their addresses there. `exec()` then copies each word onto the top of the new stack, and keeps its new address in `ustack`, an array of its own.',
    'These lines are in `exec()` in `kernel/exec.c`. They now skip the copy: line 6 puts into `ustack` the address of each word as the kernel has it. Below them, `exec` copies `ustack` onto the stack as before, and its address becomes `main`\u2019s `argv`.',
  ],
  focus: [6, 7],
  program: `  // Each word: its address
  for(argc = 0; argv[argc];
      argc++){
    if(argc >= MAXARG)
      goto bad;
    ustack[argc] =
      (uint64)argv[argc];
  }
`,
  kernel: {file: 'kernel/exec.c', from: STRINGS, commands: ['echo a bb'], limit: 100},
  output: true,
  question: {
    text: '`echo` prints each of its arguments, `argv[1]` on. The page types `echo a bb`. What happens?',
    choices: [
      {value: 'A', output: 'a bb',
        mistake: 'A program can read any address that holds its data',
        head: 'You chose A, but `echo` stopped with a fault.',
        text: 'The addresses lead to pages of the kernel, and the program\u2019s page table does not map them for it. `echo` faulted at its first read of `argv[1]`.'},
      {value: 'B', label: '`echo` stops with a fault: those addresses are not in its memory', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The addresses lead to pages of the kernel, and the program\u2019s page table does not map them for it. `echo` faulted at its first read of `argv[1]`.'},
      {value: 'C', output: '',
        mistake: 'A program that cannot read its arguments gets none',
        head: 'You chose C, but `echo` stopped with a fault.',
        text: '`argc` was still 3, so `echo` read `argv[1]`, and that address leads to a page of the kernel, which the program\u2019s page table does not map for it.'},
    ],
    none: {head: '`echo` stopped with a fault.',
      text: 'The addresses lead to pages of the kernel, and the program\u2019s page table does not map them for it. `echo` faulted at its first read of `argv[1]`.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and types `echo a bb`. Then read Output.',
  why: [
    '`stval` is the address that `echo` tried to read: a page in the machine\u2019s RAM, which starts at 0x80000000, where `sys_exec()` had put the word `a`. A program uses only the addresses that its own page table maps, and that page is not one of them. `scause` 0xd is such a load, and the kernel ended `echo`.',
    'The old memory cannot hold the words either: it is the shell\u2019s, and `echo`\u2019s process gets new memory. So `exec` copies each word onto the top of the new stack with `copyout()`, the first word highest, and each at an address that is a multiple of 16, as RISC-V asks of `sp`. Then it copies `ustack` below them, with 0 after the last address.',
    {table: {head: ['Address', 'For `echo a bb`'], rows: [['0x3ff0', '`echo`'], ['0x3fe0', '`a`'], ['0x3fd0', '`bb`'], ['0x3fb0', '`argv`: 0x3ff0, 0x3fe0, 0x3fd0, 0']]}},
    '`main(argc, argv)` takes its two arguments in the registers a0 and a1, as any C function does. `exec` puts the address of the array into a1 in the trapframe, and returns `argc`: a system call\u2019s result goes back in a0. So `main` starts with both, and with `sp` at the array.',
  ],
  tries: ['Put the copy back: `sp -= strlen(argv[argc]) + 1;`, `sp -= sp % 16;`, then `copyout(pagetable, sp, argv[argc], strlen(argv[argc]) + 1)` and `ustack[argc] = sp;`. Does `echo a bb` work again?'],
  takeaway: '`exec` copies the argument words, and then the array of their addresses, onto the top of the new program\u2019s stack, because a program can read only its own memory. `main` gets `argc` in a0, as `exec`\u2019s result, and the array\u2019s address, `argv`, in a1.',
  fix: {
    lang: 'c',
    focus: [1, 2],
    goal: ['These lines are in `exec()`, after it has copied the words and `ustack` onto the new stack. `sp` is now the address of that array. When the shell called `exec`, it put its own list\u2019s address into a1, as `exec`\u2019s second argument. Now `echo a bb` stops with a fault. Mend the lines, so that `main` finds its arguments. Output shows:', {code: 'a bb'},
      {strong: 'The C here:', text: '`p->trapframe` holds the registers that the process has when it goes back to user mode. `p->trapframe->a0` is a0, and `p->trapframe->a1` is a1.'}],
    program: `  // main(argc, argv): argc goes
  // back in a0, as exec's result
`,
    lab: {file: 'kernel/exec.c', from: A1, commands: ['echo a bb'], limit: 100, expect: ['a bb'],
      require: [
        {file: 'kernel/exec.c', source: String.raw`${BODY}${SETS_A1}`, text: 'Output is right, but `main`\u2019s `argv` is the address of the array on the new stack, `sp`: `p->trapframe->a1 = sp;`.'},
      ],
      hints: [
        {stage: 'run', out: 'usertrap', file: 'kernel/exec.c', source: String.raw`^(?<![^])(?![^]*\btrapframe\s*->\s*a1\b)`, text: '`echo` stopped with a fault: `stval` is not on its stack. Nothing sets a1, so `main`\u2019s `argv` still held what the shell put there for the system call: the address of the shell\u2019s own list, in memory that `echo` does not have.',
          more: 'Give `main` the array on the new stack: `p->trapframe->a1 = sp;`.'},
        {stage: 'run', out: 'usertrap', file: 'kernel/exec.c', source: String.raw`\btrapframe\s*->\s*a1\s*=(?!\s*${SP})`, text: '`echo` stopped with a fault: a1 holds an address, but not that of the array. After the copies, `sp` points at `ustack` on the new stack: `p->trapframe->a1 = sp;`.'},
        {stage: 'run', text: '`main` gets `argv` in a1, and `sp` is the address of the array: `p->trapframe->a1 = sp;`.'},
        {stage: 'panic', text: 'The kernel stopped. Set only a1, the address of the array: `p->trapframe->a1 = sp;`.'},
        {stage: 'boot', text: 'It did not reach the shell. Set only a1, the address of the array: `p->trapframe->a1 = sp;`.'},
      ]},
    solution: {change: [['  // back in a0, as exec\'s result\n', '  // back in a0, as exec\'s result\n  p->trapframe->a1 = sp;\n']],
      why: '`main`\u2019s second argument comes in a1, and `sp` is the address of the array of words on the new stack.'},
    pass: '`main` now finds `argv` in a1: the array that `exec` copied onto the new stack.',
  },
};
