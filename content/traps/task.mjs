// SPDX-License-Identifier: MIT
// The task of Chapter 7: count how often a process came into the kernel, by the cause, and read
// the counts with a new system call.
import {c} from './parts.mjs';

const tc = c(`  int a = trapcount(0);
  getpid();
  getpid();
  int b = trapcount(0);
  printf("calls %d\\n", b - a);
  if (fork() == 0) {
    int n = trapcount(0);
    int m = trapcount(1);
    int i = 0;
    while (i < 300000)
      i++;
    int u = trapcount(1);
    int v = trapcount(0);
    printf("child %d %d\\n",
           n, m);
    printf("loop %d %d\\n",
           v - n, u > m);
    exit(0);
  }
  wait(0);
  printf("other %d\\n",
         trapcount(2));
`);
const OUT = 'calls 3\nchild 1 0\nloop 3 1\nother -1';

export default {
  id: 'task',
  title: 'Count a process\u2019s traps',
  objective: 'Count in the kernel how often each process comes in, by the cause, and give the counts back with a new system call.',
  intro: [
    'In this chapter you followed a program into the kernel and back. It comes into `usertrap()` for each system call, with `scause` 8, and also for interrupts, such as the timer\u2019s. Here you make the kernel count both, for each process, and add a system call that gives the counts back: `trapcount(which)`.',
    {list: [
      '`trapcount(0)` gives back how many system calls this process has made, this call too.',
      '`trapcount(1)` gives back how many interrupts came while this process ran in user mode.',
      'For any other `which`, it gives back -1.',
      'A new process starts with both counts at 0.',
    ]},
  ],
  lab: {
    goal: [
      'Add the system call `trapcount(which)`. The page builds your kernel, and runs this program, `tc`, twice:',
      {code: tc},
      'Each run should show this:',
      {code: `$ tc\n${OUT}\n$ tc\n${OUT}`},
      {list: [
        'Between `a` and `b` came three calls: two `getpid` calls, and the `trapcount` call of line 10 itself.',
        'The child is a new process. Its first call is its `trapcount(0)`, so `n` is 1, and no interrupt has come yet, so `m` is 0.',
        'The loop takes long enough for the timer to go off, so `u > m` is true, which `printf` shows as 1. While the loop ran, the child made no call: from `n` to `v` there are three calls, those of `m`, `u` and `v`.',
      ]},
      {strong: 'What to change:', text: 'add the call as in Chapter 1\u2019s task (`kernel/syscall.h`, `kernel/syscall.c`, `kernel/sysproc.c`, `user/user.h`, `user/usys.pl`). Add two counts to `struct proc` in `kernel/proc.h`. Count them in `usertrap()` in `kernel/trap.c`: in the branch of a system call, and in the branch of `devintr()`. Set them to 0 for each new process, in `allocproc()` in `kernel/proc.c`: xv6 gives a new process the `struct proc` of one that has ended, without clearing it.'},
      {strong: 'The C here:', text: '`x++` adds 1 to `x`. `u > m` is 1 when it is true and 0 when not. In `sys_trapcount`, `argint(0, &which)` reads the first argument into `int which`, and `myproc()` gives the process that made the call.'},
    ],
    files: ['kernel/proc.h', 'kernel/trap.c', 'kernel/proc.c', 'kernel/syscall.h', 'kernel/syscall.c', 'kernel/sysproc.c', 'user/user.h', 'user/usys.pl'],
    programs: [{name: 'tc', source: tc}],
    commands: ['tc', 'tc'],
    expect: [OUT, OUT],
    require: [
      {file: 'kernel/syscall.h', distinct: String.raw`^\s*#\s*define\s+SYS_\w+\s+(\d+)`, text: 'Two calls in `kernel/syscall.h` have the same number now, so the table in `kernel/syscall.c` has one function for both, and the other call is lost. Give `SYS_trapcount` a number that no other call has, such as 22.'},
      {file: 'user/user.h', source: String.raw`\bint\s+trapcount\s*\([^)]*\)\s*;`, text: 'Output is right, but `user/user.h` does not declare `trapcount`. Programs know the calls from `user/user.h`: add `int trapcount(int);` with the others.'},
    ],
    hints: [
      {stage: 'kernel', message: 'field not found', text: '`struct proc` has no field with that name. Add the two counts to `struct proc` in `kernel/proc.h`, such as `int calls;` and `int intrs;`, and use the same names everywhere.'},
      {stage: 'kernel', message: String.raw`'sys_trapcount' undeclared`, text: '`kernel/syscall.c` uses `sys_trapcount` before it knows the name. Add `extern uint64 sys_trapcount(void);` to the other `extern` lines above the table.'},
      {stage: 'kernel', message: 'undefined reference to `sys_trapcount', text: 'The table in `kernel/syscall.c` names `sys_trapcount`, but no file has that function. Write it in `kernel/sysproc.c`.'},
      {stage: 'kernel', message: String.raw`'SYS_trapcount' undeclared`, text: '`SYS_trapcount` is used, but `kernel/syscall.h` does not define it. Give it the next number that is free: `#define SYS_trapcount 22`.'},
      {stage: 'program', message: 'needs SYS_trapcount', text: '`user/usys.pl` has `entry("trapcount")`, but `kernel/syscall.h` has no `SYS_trapcount`, so the stub has no number to put into `a7`. Add `#define SYS_trapcount 22`.'},
      {stage: 'program', message: "label 'trapcount' already defined", text: '`user/usys.pl` has `entry("trapcount")` twice, so it would write two stubs with the same name. Keep one.'},
      {stage: 'program', message: 'Undefined symbol: trapcount', text: 'The program `tc` calls `trapcount()`, but there is no stub with that name. Add `entry("trapcount");` to `user/usys.pl`.'},
      {stage: 'run', out: 'unknown sys call', text: 'xv6 says `unknown sys call`: the table `syscalls[]` in `kernel/syscall.c` has no function at the number that the stub put into `a7`. Add `[SYS_trapcount] sys_trapcount,` to the table.'},
      {stage: 'run', out: '^calls 0\\nchild 0 [1-9]', text: 'The two counts look swapped. `trapcount(0)` saw no calls, but the child\u2019s `trapcount(1)` was not 0 at its very start, which only its count of calls can be. Look at which count `sys_trapcount` gives back for each `which`.'},
      {stage: 'run', out: '^calls 0\\n', text: '`calls 0`: no call was counted between `a` and `b`. Count each system call in `usertrap()`, in the branch where `scause` is 8, in the `struct proc` of the process that came in.'},
      {stage: 'run', out: '^calls (?!3\\n)', text: 'Three calls came between `a` and `b`, the `trapcount` call of line 10 too. Does the kernel add 1 for each system call, once, in the branch where `scause` is 8?'},
      {stage: 'run', out: '^calls 3\\nchild 0 0\\n', text: 'The child\u2019s first `trapcount(0)` gave back 0: it did not count itself. A call should count when it comes in: add 1 in `usertrap()`, in the branch where `scause` is 8, before `syscall()` runs the call.'},
      {stage: 'run', out: '^calls 3\\nchild (?!1 )', text: 'The child\u2019s count did not start at 0. Is the count in a variable that all processes share? It must be in `struct proc`. Or the child kept a count from before: xv6 gives a new process the `struct proc` of one that has ended, and `fork()` copies some fields. Set both counts to 0 in `allocproc()` in `kernel/proc.c`, and do not copy them in `fork()`.'},
      {stage: 'run', out: '^calls 3\\nchild 1 (?!0\\n)', text: 'The child\u2019s count of interrupts did not start at 0. A process of this run got the `struct proc` of one that has ended, with its counts. Set both counts to 0 in `allocproc()` in `kernel/proc.c`, and do not copy them in `fork()`.'},
      {stage: 'run', out: '^calls 3\\nchild 1 0\\nloop \\d+ 0\\n', text: 'The last number of `loop` is 0: no interrupt was counted while the loop ran. Count it in `usertrap()`, in the branch where `devintr()` gave back a number that is not 0.'},
      {stage: 'run', out: '^calls 3\\nchild 1 0\\nloop (?!3 )', text: 'While the loop ran, only the three `trapcount` calls should count as calls, but more were counted. Is an interrupt counted as a call? Count a call only in the branch where `scause` is 8.'},
      {stage: 'run', out: '\\nother (?!-1\\n?$)', text: '`trapcount(2)` should give back -1: there is no count 2. Give back -1 for any `which` other than 0 and 1.'},
      {stage: 'panic', where: '^argint', text: 'The kernel stopped inside `argint`, which `sys_trapcount` called: `argint` writes the argument to the address that it gets. Give it the address of an `int` of your own: `argint(0, &which)`.'},
      {stage: 'panic', where: '^sys_trapcount', text: 'The kernel stopped inside `sys_trapcount`: it used an address that it may not use. Read the argument with `argint(0, &which)` into an `int which` of its own, and the counts from `myproc()`.'},
      {stage: 'panic', where: '^usertrap', text: 'The kernel stopped inside `usertrap()`. Do the counts use `p`, the process that came in, which `usertrap()` already has?'},
    ],
    solution: {
      why: 'The counts are in each process\u2019s own `struct proc`, set to 0 when `allocproc()` gives a process its `struct proc`. `usertrap()` adds to one of them by the cause of each trap, and `sys_trapcount` reads its argument from the saved registers and gives the count back in `a0`.',
      changes: {
        'kernel/proc.h': [['  char name[16];               // Process name (debugging)\n', '  char name[16];               // Process name (debugging)\n  int calls;                   // System calls made\n  int intrs;                   // Interrupts from user mode\n']],
        'kernel/trap.c': [
          ['    p->trapframe->epc += 4;\n', '    p->trapframe->epc += 4;\n    p->calls++;\n'],
          ['  } else if((which_dev = devintr()) != 0){\n    // ok\n', '  } else if((which_dev = devintr()) != 0){\n    // ok\n    p->intrs++;\n'],
        ],
        'kernel/proc.c': [['  p->pid = allocpid();\n', '  p->pid = allocpid();\n  p->calls = 0;\n  p->intrs = 0;\n']],
        'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_trapcount 22\n']],
        'kernel/syscall.c': [
          ['extern uint64 sys_uptime(void);\n', 'extern uint64 sys_uptime(void);\nextern uint64 sys_trapcount(void);\n'],
          ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_trapcount] sys_trapcount,\n'],
        ],
        'kernel/sysproc.c': [['// return how many clock tick interrupts have occurred\n', 'uint64\nsys_trapcount(void)\n{\n  int which;\n\n  if(argint(0, &which) < 0)\n    return -1;\n  if(which == 0)\n    return myproc()->calls;\n  if(which == 1)\n    return myproc()->intrs;\n  return -1;\n}\n\n// return how many clock tick interrupts have occurred\n']],
        'user/user.h': [['int uptime(void);\n', 'int uptime(void);\nint trapcount(int);\n']],
        'user/usys.pl': [['entry("uptime");\n', 'entry("uptime");\nentry("trapcount");\n']],
      },
    },
    pass: 'Each process counts its own way into the kernel, by the cause: `usertrap()` adds to the count that `scause` names, and `trapcount` reads its argument from the saved `a0` and gives the count back there.',
  },
};
