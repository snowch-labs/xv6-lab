// SPDX-License-Identifier: MIT
// The task of Chapter 2: a process's own state in the kernel, copied by fork. A simple form of
// the "trace" lab: the kernel prints the system calls of a process that asked for it.

const tracetest = `#include "kernel/types.h"
#include "kernel/syscall.h"
#include "user/user.h"

int
main(void)
{
  trace((1 << SYS_getpid) | (1 << SYS_close));
  getpid();
  close(99);
  if (fork() == 0) {
    getpid();
    exit(0);
  }
  wait(0);
  exit(0);
}
`;

const traceclose = `#include "kernel/types.h"
#include "kernel/syscall.h"
#include "user/user.h"

int
main(void)
{
  trace(1 << SYS_close);
  getpid();
  close(99);
  exit(0);
}
`;

const plain = `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("pid %d\\n", getpid());
  exit(0);
}
`;

export default {
  id: 'task',
  title: 'Trace system calls',
  objective: 'Give each process a setting of its own in the kernel, and let fork copy it to the child.',
  intro: [
    'In this chapter each process had its own memory, and `fork` gave the child a copy of the parent\u2019s. The kernel keeps the rest of what belongs to a process in its `struct proc` (in `kernel/proc.h`): its ID, its parent, its open files. `fork()` in `kernel/proc.c` copies what the child should have.',
    'Here you add something of your own to every process: a trace mask. A process asks for it with a new system call, `trace(mask)`. Each bit of the mask stands for one system call, and for each call whose bit is set, the kernel prints a line when the call ends:',
    {code: '3: syscall 11 -> 3'},
    'That is: process 3 made system call 11 (`getpid`), and the call gave back 3. A child gets the mask of its parent, as it gets a copy of the parent\u2019s memory.',
  ],
  lab: {
    goal: [
      'Add the system call `trace(mask)`. The page builds your kernel and runs two programs in it. First `tracetest`:',
      {code: tracetest},
      'Then `plain`, which never calls `trace`:',
      {code: plain},
      'And last `traceclose`, which traces only `close`:',
      {code: traceclose},
      'It should show this:',
      {code: '$ tracetest\n3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4\n$ plain\npid 5\n$ traceclose\n6: syscall 21 -> -1'},
      '`tracetest` traces `getpid` (11) and `close` (21). `close(99)` asks to close file descriptor 99, which is not open, so it gives back -1. The child traces too, with the mask that it got from its parent. `traceclose` calls `getpid` too, but only the bit of `close` is set, so only `close` is traced.',
      {strong: 'What to change:', text: 'add the call as in Chapter 1\u2019s task (`kernel/syscall.h`, `kernel/syscall.c`, `kernel/sysproc.c`, `user/user.h`, `user/usys.pl`). Then add a field `int tracemask;` to `struct proc`, let `sys_trace` store its argument there, let `fork()` copy it to the child, and let `syscall()` print the line.'},
      {strong: 'The C here:', text: '`1 << n` is a number in which only bit `n` is set, `a | b` has the bits of both, and `mask & (1 << n)` is not 0 when bit `n` of `mask` is set. In `sys_trace`, `argint(0, &mask)` reads the first argument of the call into `int mask`. In `syscall()`, `num` is the call\u2019s number and `p` its process, and `p->trapframe->a0` holds what the call gave back, once the call has been made.'},
    ],
    files: ['kernel/proc.h', 'kernel/proc.c', 'kernel/syscall.h', 'kernel/syscall.c', 'kernel/sysproc.c', 'user/user.h', 'user/usys.pl'],
    programs: [{name: 'tracetest', source: tracetest}, {name: 'plain', source: plain}, {name: 'traceclose', source: traceclose}],
    commands: ['tracetest', 'plain', 'traceclose'],
    expect: ['3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4', 'pid 5', '6: syscall 21 -> -1'],
    require: [
      {file: 'kernel/syscall.h', distinct: String.raw`^\s*#\s*define\s+SYS_\w+\s+(\d+)`, text: 'Two calls in `kernel/syscall.h` have the same number now, so the table in `kernel/syscall.c` has one function for both, and the other call is lost. Give `SYS_trace` a number that no other call has, such as 22.'},
      {file: 'user/user.h', source: String.raw`\bint\s+trace\s*\([^)]*\)\s*;`, text: 'Output is right, but `user/user.h` does not declare `trace`. Programs know the calls from `user/user.h`: add `int trace(int);` with the others.'},
    ],
    hints: [
      {stage: 'kernel', message: 'field not found: tracemask', text: '`struct proc` has no field `tracemask`. Add `int tracemask;` to `struct proc` in `kernel/proc.h`.'},
      {stage: 'kernel', message: String.raw`'sys_trace' undeclared`, text: '`kernel/syscall.c` uses `sys_trace` before it knows the name. Add `extern uint64 sys_trace(void);` to the other `extern` lines above the table.'},
      {stage: 'kernel', message: 'undefined reference to `sys_trace', text: 'The table in `kernel/syscall.c` names `sys_trace`, but no file has that function. Write it in `kernel/sysproc.c`.'},
      {stage: 'kernel', message: String.raw`'SYS_trace' undeclared`, text: '`SYS_trace` is used, but `kernel/syscall.h` does not define it. Give it the next number that is free: `#define SYS_trace 22`.'},
      {stage: 'program', message: 'needs SYS_trace', text: '`user/usys.pl` has `entry("trace")`, but `kernel/syscall.h` has no `SYS_trace`, so the stub has no number to put into `a7`. Add `#define SYS_trace 22`.'},
      {stage: 'program', message: "label 'trace' already defined", text: '`user/usys.pl` has `entry("trace")` twice, so it would write two stubs with the same name. Keep one.'},
      {stage: 'program', message: 'Undefined symbol: trace', text: 'The program `tracetest` calls `trace()`, but there is no stub with that name. Add `entry("trace");` to `user/usys.pl`.'},
      {stage: 'run', out: 'unknown sys call 22', text: 'xv6 says `unknown sys call 22`: the table `syscalls[]` in `kernel/syscall.c` has no function at that number. Add `[SYS_trace] sys_trace,` to the table.'},
      {stage: 'run', out: 'unknown sys call', text: 'xv6 says `unknown sys call`: the table in `kernel/syscall.c` has no function at the number that the stub put into `a7`. Is `[SYS_trace] sys_trace,` in the table?'},
      {stage: 'run', file: 'kernel/syscall.c', source: String.raw`1\s*<<\s*\(\s*num\s*-\s*1\s*\)`, text: 'The bit of call `num` is `1 << num`, and `1 << (num - 1)` is the bit of the call before it. `tracetest` set bits 11 and 21, for `getpid` and `close`.'},
      {stage: 'run', out: 'syscall 11 -> 5\\n', text: '`plain` never called `trace`, and still it was traced. Either the mask is in a variable that all processes share, and it must be in `struct proc`, as `myproc()->tracemask`; or `plain` kept an old mask: xv6 gives a new process the `struct proc` of one that has ended, without clearing it, so `fork()` must set the child\u2019s mask: `np->tracemask = p->tracemask;`.'},
      {stage: 'run', out: 'syscall (?!11 |21 )\\d+', text: 'Calls other than `getpid` (11) and `close` (21) were traced too. Print a line only when the call\u2019s bit is set in the mask: `p->tracemask & (1 << num)`.'},
      {stage: 'run', out: '^3: syscall 11 -> (?!3\\n)', text: 'The number after `->` should be what the call gave back, the process ID 3. Print the line after `p->trapframe->a0 = syscalls[num]();`, and print `p->trapframe->a0`.'},
      {stage: 'run', out: '3: syscall 21 -> 3\\n', text: 'The number after `->` should be what the call gave back. `close(99)` gave back -1, but the line shows 3, the process ID. Print `p->trapframe->a0`, after the call.'},
      {stage: 'run', out: '^3: syscall 11 -> 3\\n4: syscall 11 -> 4\\n$', text: '`close` (21) was not traced, though `tracetest` set its bit. Test the bit of the call that was made: `p->tracemask & (1 << num)`, not one call by its number.'},
      {stage: 'run', out: '^3: syscall 11 -> 3\\n3: syscall 21 -> -1\\n$', text: 'Process 3 was traced, but its child, process 4, was not. A child gets a copy of what its parent has only where `fork()` in `kernel/proc.c` copies it: copy `tracemask` there, as `np->tracemask = p->tracemask;`.'},
      {stage: 'run', out: '^6: syscall 11 -> 6\\n6: syscall 21 -> -1\\n$', text: '`traceclose` set only the bit of `close` (21), and still `getpid` (11) was traced. Print a line when the bit of the call is set in the mask, `p->tracemask & (1 << num)`, not for calls named by their numbers.'},
      {stage: 'run', out: '^$', text: 'Nothing was traced. Does `sys_trace` store its argument in `myproc()->tracemask`, and does `syscall()` print the line when the call\u2019s bit is set?'},
      {stage: 'panic', where: '^argint', text: 'The kernel stopped inside `argint`, which `sys_trace` called: `argint` writes the argument to the address that it gets. Give it the address of an `int` of your own: `argint(0, &mask)`.'},
      {stage: 'panic', where: '^sys_trace', text: 'The kernel stopped inside `sys_trace`: it used an address that it may not use. `argint(0, &mask)` needs the address of an `int mask` of its own.'},
    ],
    solution: {
      why: '`sys_trace` keeps the mask in the process\u2019s own `struct proc`, `fork()` copies it to the child, and `syscall()` looks at the mask of the process that made the call, after the call has given back its value.',
      changes: {
        'kernel/proc.h': [['  char name[16];               // Process name (debugging)\n', '  char name[16];               // Process name (debugging)\n  int tracemask;               // System calls to trace\n']],
        'kernel/proc.c': [['  safestrcpy(np->name, p->name, sizeof(p->name));\n', '  safestrcpy(np->name, p->name, sizeof(p->name));\n  np->tracemask = p->tracemask;\n']],
        'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_trace  22\n']],
        'kernel/syscall.c': [
          ['extern uint64 sys_uptime(void);\n', 'extern uint64 sys_uptime(void);\nextern uint64 sys_trace(void);\n'],
          ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_trace]   sys_trace,\n'],
          ['    p->trapframe->a0 = syscalls[num]();\n', '    p->trapframe->a0 = syscalls[num]();\n    if(p->tracemask & (1 << num))\n      printf("%d: syscall %d -> %d\\n", p->pid, num, p->trapframe->a0);\n'],
        ],
        'kernel/sysproc.c': [['// return how many clock tick interrupts have occurred\n', 'uint64\nsys_trace(void)\n{\n  int mask;\n\n  if(argint(0, &mask) < 0)\n    return -1;\n  myproc()->tracemask = mask;\n  return 0;\n}\n\n// return how many clock tick interrupts have occurred\n']],
        'user/user.h': [['int uptime(void);\n', 'int uptime(void);\nint trace(int);\n']],
        'user/usys.pl': [['entry("uptime");\n', 'entry("uptime");\nentry("trace");\n']],
      },
    },
    pass: 'Each process now has its own trace mask in the kernel, and `fork` copied it to the child, as it copies the parent\u2019s memory. `plain`, which never asked, was not traced, and `traceclose` saw only the call that it asked for.',
  },
};
