// SPDX-License-Identifier: MIT
// Lesson 7.4: the table syscalls[] picks the function by the call's number.
import {c} from './parts.mjs';

const g = c(`  printf("%d\\n", getpid());
`);
const pt = c(`  int pid = getpid();
  int t = uptime();
  printf("pid %d\\n", pid);
  printf("ticks %d\\n", t > 5);
`);
const FROM = `[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_getpid]  sys_getpid,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_uptime,
`;

export default {
  id: 'table',
  title: 'A table picks the function',
  objective: 'Say how the kernel finds the function for a system call\u2019s number.',
  intro: [
    'A program asks for a call by its number: the stub of `getpid()` puts `SYS_getpid`, which is 11, into the register `a7`, and runs `ecall`. In the kernel, `syscall()` reads the number from the trapframe and calls `syscalls[num]()`: the function at that place of the table `syscalls[]`.',
    'These lines are part of that table, in `kernel/syscall.c`. Line 3 is changed: at the place of `getpid` it now has `sys_uptime`, the function of the call `uptime()`. That call gives back how many ticks of the timer have gone by since xv6 started.',
    {strong: 'The C here:', text: '`[SYS_dup] sys_dup,` puts the function `sys_dup` at place `SYS_dup` of the array. A function\u2019s name without brackets is where the function is, so the array holds where each function is, and `syscalls[num]()` calls the one at place `num`.'},
  ],
  focus: [3],
  program: `[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_getpid]  sys_uptime,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_uptime,
`,
  kernel: {file: 'kernel/syscall.c', from: FROM, programs: [{name: 'g', source: g}], commands: ['g'], limit: 100},
  output: true,
  question: {
    text: '`g` prints what `getpid()` gives back. It is process 3. What will Output show?',
    choices: [
      {value: 'A', output: '3',
        mistake: 'The kernel finds the function by its name, `getpid`',
        head: 'You chose A, but Output shows another number.',
        text: 'The stub asked for call 11, and at place 11 the table now has `sys_uptime`. So the call gave back the ticks since xv6 started.'},
      {value: 'B', label: 'The number of ticks since xv6 started', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The stub asked for call 11, and at place 11 the table now has `sys_uptime`. So `getpid()` gave back the ticks.'},
      {value: 'C', label: '`unknown sys call 11`',
        mistake: 'Each call has only its own function, and a wrong one is refused',
        head: 'You chose C, but the call was made.',
        text: 'The table had a function at place 11, `sys_uptime`, and the kernel called it. The kernel does not know which function should be there.'},
    ],
    none: {head: 'Output shows a number of ticks.',
      text: 'The stub asked for call 11, and at place 11 the table now has `sys_uptime`. So `getpid()` gave back the ticks since xv6 started.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `g`. Then read Output.',
  why: [
    'Output shows a small number, about 10: how many times the timer had gone off since xv6 started. That is what `sys_uptime` gives back. On this machine the count is the same at each run of the same kernel, because its time is counted in its own steps.',
    'The program knows only the number, and the kernel knows only the table. The name `getpid` is in neither: the stub has 11 in it, and `syscalls[11]` was `sys_uptime`. So the program got the ticks, and could not tell.',
    'When the table has nothing at a place, `syscall()` prints `unknown sys call` with the number, and gives back -1. Chapter 1\u2019s task added a place to this table.',
  ],
  tries: ['Delete line 3, and guess what `g` prints now.'],
  takeaway: 'A system call is known by its number. `syscall()` takes the number from the saved `a7`, and calls the function at that place of the table `syscalls[]`.',
  fix: {
    lang: 'c',
    focus: [3, 6],
    goal: ['The page runs a program `pt`, which calls `getpid()` and `uptime()`. It is process 3. xv6 takes about 10 ticks to start, and `pt` keeps what `uptime()` gave back in `t`, so `t > 5` should be true, which `printf` shows as 1. Output should show:', {code: 'pid 3\nticks 1'},
      'Now the number after `pid` is the ticks, not the process ID.'],
    program: `[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_getpid]  sys_uptime,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_getpid,
`,
    lab: {file: 'kernel/syscall.c', from: FROM, programs: [{name: 'pt', source: pt}], commands: ['pt'], limit: 100, expect: ['pid 3\nticks 1'],
      hints: [
        {stage: 'run', out: '^pid \\d+\\nticks 0', file: 'kernel/syscall.c', source: String.raw`\[SYS_getpid\]\s*sys_uptime\b[^]*\[SYS_uptime\]\s*sys_getpid\b`, text: 'The two calls are swapped: `getpid()` gave the ticks, and `uptime()` gave the process ID, 3, which is not more than 5. The table sends each number to a function. Look at lines 3 and 6.',
          more: 'Put `sys_getpid` at place `SYS_getpid`, and `sys_uptime` at place `SYS_uptime`.'},
        {stage: 'run', out: 'unknown sys call', text: 'xv6 printed `unknown sys call`: the table has no function at that number now. Each of the two calls needs its own function at its place.'},
        {stage: 'run', file: 'kernel/syscall.c', source: String.raw`\[SYS_getpid\]\s*(sys_\w+)\b[^]*\[SYS_uptime\]\s*\1\b`, text: 'Both places of the table have the same function, so both calls give back the same thing. Which function belongs at `SYS_uptime`?'},
        {stage: 'run', out: '^pid (?!3\\n)', text: '`getpid()` did not give back 3, the ID of `pt`. Which function is at place `SYS_getpid` of the table?'},
        {stage: 'run', text: 'Each call\u2019s place in the table needs its own function: `[SYS_getpid]  sys_getpid,` and `[SYS_uptime]  sys_uptime,`.'},
      ]},
    solution: {change: [['[SYS_getpid]  sys_uptime,', '[SYS_getpid]  sys_getpid,'], ['[SYS_uptime]  sys_getpid,', '[SYS_uptime]  sys_uptime,']],
      why: 'The kernel calls the function at the call\u2019s place in the table, so each place must hold the function of that call.'},
    pass: 'Each number leads to its own function again.',
  },
};
