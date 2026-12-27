// SPDX-License-Identifier: MIT
// The task of Chapter 1: a system call of one's own, in xv6 itself.

const ppid = `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my parent is %d\\n", getppid());
  if (fork() == 0) {
    printf("the child's parent is %d\\n", getppid());
    exit(0);
  }
  wait(0);
  printf("I am %d\\n", getpid());
  exit(0);
}
`;

export default {
  id: 'task',
  title: 'Add a system call',
  objective: 'Change xv6 itself: give it the system call `getppid()`, and run a program that uses it.',
  intro: [
    'In this chapter your programs asked the kernel for things with system calls. Now you add a system call to the kernel yourself: `getppid()`, which gives back the process ID of the parent, the process that made this one with `fork`.',
    {head: 'The way of a system call'},
    {list: [
      'A program calls `getpid()` as it calls any C function. That function is a stub in `user/usys.S`, which `user/usys.pl` writes: it puts the number of the call into register `a7` and runs the instruction `ecall`.',
      '`ecall` enters the kernel. The kernel sees that it was a system call and calls `syscall()` in `kernel/syscall.c`.',
      '`syscall()` reads the number from `a7`, looks it up in its table `syscalls[]`, and calls the function there, such as `sys_getpid` in `kernel/sysproc.c`. What that function gives back goes to the program as the value of its call.',
      'The numbers have names in `kernel/syscall.h`, such as `SYS_getpid`, and C programs know the calls from `user/user.h`.',
    ]},
  ],
  lab: {
    goal: [
      'Add the system call `getppid()`. The page builds your kernel, starts it, and runs this program, `ppid`, in it:',
      {code: ppid},
      'It should show this:',
      {code: "my parent is 2\nthe child's parent is 3\nI am 3"},
      {strong: 'What to change:', text: 'one or two lines in each of the five files below. In `kernel/sysproc.c`, write `sys_getppid` like `sys_getpid`. In the process, `myproc()->parent` is the parent\u2019s `struct proc`.'},
    ],
    files: ['kernel/syscall.h', 'kernel/syscall.c', 'kernel/sysproc.c', 'user/user.h', 'user/usys.pl'],
    programs: [{name: 'ppid', source: ppid}],
    commands: ['ppid'],
    expect: "my parent is 2\nthe child's parent is 3\nI am 3",
    // What the learner's files must have, also when the program already works.
    require: [
      {file: 'kernel/syscall.h', distinct: String.raw`^\s*#\s*define\s+SYS_\w+\s+(\d+)`, text: 'Output is right, but two calls in `kernel/syscall.h` have the same number now, so the table in `kernel/syscall.c` has one function for both, and the other call is lost. Give `SYS_getppid` a number that no other call has, such as 22.'},
      {file: 'user/user.h', source: String.raw`\bint\s+getppid\s*\(\s*void\s*\)\s*;`, text: 'Output is right, but `user/user.h` does not declare `getppid`. Programs know the calls from `user/user.h`: add `int getppid(void);` with the others.'},
    ],
    hints: [
      {stage: 'kernel', message: String.raw`'sys_getppid' undeclared`, text: '`kernel/syscall.c` uses `sys_getppid` before it knows the name. Add `extern uint64 sys_getppid(void);` to the other `extern` lines above the table.'},
      {stage: 'kernel', message: 'undefined reference to `sys_getppid', text: 'The table in `kernel/syscall.c` names `sys_getppid`, but no file has that function. Write it in `kernel/sysproc.c`, as `sys_getpid` is written there.'},
      {stage: 'kernel', message: String.raw`'SYS_getppid' undeclared`, text: '`kernel/syscall.c` uses `SYS_getppid`, but `kernel/syscall.h` does not define it. Give it the next number that is free: `#define SYS_getppid 22`.'},
      {stage: 'program', message: 'needs SYS_getppid', text: '`user/usys.pl` has `entry("getppid")`, but `kernel/syscall.h` has no `SYS_getppid`, so the stub has no number to put into `a7`. Add `#define SYS_getppid 22`.'},
      {stage: 'program', message: "label 'getppid' already defined", text: '`user/usys.pl` has `entry("getppid")` twice, so it would write two stubs with the same name. Keep one.'},
      {stage: 'program', message: 'Undefined symbol: getppid', text: 'The program `ppid` calls `getppid()`, but there is no stub with that name. `user/usys.pl` writes one stub for each `entry`: add `entry("getppid");`.'},
      {stage: 'run', out: 'unknown sys call', text: 'xv6 says `unknown sys call`: the stub ran `ecall` with the number in `a7`, but the table `syscalls[]` in `kernel/syscall.c` has no function at that number. Add `[SYS_getppid] sys_getppid,` to the table.'},
      {stage: 'panic', where: '^sys_getppid', text: 'The kernel stopped inside `sys_getppid`: it read from an address that it may not use. Look at the pointer that it follows. The parent is `myproc()->parent`.'},
      {stage: 'run', file: 'user/user.h', source: String.raw`\bvoid\s+getppid\s*\(`, text: '`user/user.h` says that `getppid` gives back nothing (`void`), so `ppid` shows a number that the call did not give. Declare it as `int getppid(void);`.'},
      {stage: 'run', file: 'kernel/syscall.c', source: String.raw`\[SYS_getppid\]\s*sys_getpid\b`, text: 'The table in `kernel/syscall.c` sends `SYS_getppid` to `sys_getpid`, which gives back the process\u2019s own ID. Name `sys_getppid` there.'},
      {stage: 'run', out: '^my parent is -?\\d{6,}\\n', text: 'That number is far too big for a process ID: it looks like an address. `myproc()->parent` is where the parent\u2019s `struct proc` is in memory. Give back its `pid`.'},
      {stage: 'run', out: '^my parent is 3\\n', text: '`getppid` gave back the process\u2019s own ID: `myproc()->pid` is the process itself. Its parent is `myproc()->parent`, and that has a `pid` too.'},
      {stage: 'run', out: "^my parent is 2\\nthe child's parent is (?!3\\n)", text: 'The first line is right, but the child should see 3, the process that made it with `fork`. Does `sys_getppid` give back a number that it worked out, or one that is typed in?'},
    ],
    solution: {
      why: 'The number names the call on both sides: the stub puts `SYS_getppid` into `a7`, and the table finds `sys_getppid` at that number. `sys_getppid` gives back the `pid` of the process\u2019s parent.',
      changes: {
        'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_getppid 22\n']],
        'kernel/syscall.c': [
          ['extern uint64 sys_uptime(void);\n', 'extern uint64 sys_uptime(void);\nextern uint64 sys_getppid(void);\n'],
          ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_getppid] sys_getppid,\n'],
        ],
        'kernel/sysproc.c': [['\nuint64\nsys_getpid(void)\n{\n  return myproc()->pid;\n}\n', '\nuint64\nsys_getpid(void)\n{\n  return myproc()->pid;\n}\n\nuint64\nsys_getppid(void)\n{\n  return myproc()->parent->pid;\n}\n']],
        'user/user.h': [['int getpid(void);\n', 'int getpid(void);\nint getppid(void);\n']],
        'user/usys.pl': [['entry("getpid");\n', 'entry("getpid");\nentry("getppid");\n']],
      },
    },
    pass: 'Your kernel has a new system call. `ppid` asked for it with `ecall` and its number, and your function in the table answered with the parent\u2019s ID.',
  },
};
