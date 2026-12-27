// SPDX-License-Identifier: MIT
// The breaks of the Chapter 2 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const PRINT = '    if(p->tracemask & (1 << num))\n      printf("%d: syscall %d -> %d\\n", p->pid, num, p->trapframe->a0);\n';
const CALL = '    p->trapframe->a0 = syscalls[num]();\n';

export default (answer, given) => [
  ['only the system call, no field', {...answer, 'kernel/proc.h': given['kernel/proc.h'], 'kernel/proc.c': given['kernel/proc.c']}],
  ['no field in struct proc', {...answer, 'kernel/proc.h': given['kernel/proc.h']}],
  ['fork does not copy the mask', {...answer, 'kernel/proc.c': given['kernel/proc.c']}],
  ['no #define SYS_trace', {...answer, 'kernel/syscall.h': given['kernel/syscall.h']}],
  ['no extern line', edit(answer, 'kernel/syscall.c', 'extern uint64 sys_trace(void);\n', '')],
  ['no line in the table', edit(answer, 'kernel/syscall.c', '[SYS_trace]   sys_trace,\n', '')],
  ['no sys_trace', {...answer, 'kernel/sysproc.c': given['kernel/sysproc.c']}],
  ['no entry in usys.pl', {...answer, 'user/usys.pl': given['user/usys.pl']}],
  ['no line in user.h', {...answer, 'user/user.h': given['user/user.h']}],
  ['no print in syscall()', edit(answer, 'kernel/syscall.c', PRINT, '')],
  ['print before the call', edit(answer, 'kernel/syscall.c', CALL + PRINT, PRINT + CALL)],
  ['every call printed', edit(answer, 'kernel/syscall.c', '    if(p->tracemask & (1 << num))\n', '    if(p->tracemask)\n')],
  ['the mask in a global variable', edit(edit(edit(answer, 'kernel/sysproc.c', '  myproc()->tracemask = mask;\n', '  globalmask = mask;\n'), 'kernel/sysproc.c', 'uint64\nsys_trace(void)', 'int globalmask;\n\nuint64\nsys_trace(void)'), 'kernel/syscall.c', '    if(p->tracemask & (1 << num))\n', '    extern int globalmask;\n    if(globalmask & (1 << num))\n')],
  ['the mask not stored', edit(answer, 'kernel/sysproc.c', '  myproc()->tracemask = mask;\n', '')],
  ['argint into a null pointer', edit(answer, 'kernel/sysproc.c', '  if(argint(0, &mask) < 0)', '  if(argint(0, (int *)0) < 0)')],
  ['bit num - 1', edit(answer, 'kernel/syscall.c', '(1 << num)', '(1 << (num - 1))')],
  ['the field without int, a missing semicolon', edit(answer, 'kernel/proc.h', '  int tracemask;               // System calls to trace\n', '  int tracemask               // System calls to trace\n')],
  ['number 21, the number of close', edit(answer, 'kernel/syscall.h', '#define SYS_trace  22', '#define SYS_trace  21')],
  ['p->pid printed, not the result', edit(answer, 'kernel/syscall.c', 'num, p->trapframe->a0);', 'num, p->pid);')],
  ['both calls named by number, not the bit', edit(answer, 'kernel/syscall.c', '    if(p->tracemask & (1 << num))\n', '    if(p->tracemask && (num == SYS_getpid || num == SYS_close))\n')],
  ['getpid tested by number, not the bit', edit(answer, 'kernel/syscall.c', '    if(p->tracemask & (1 << num))\n', '    if(p->tracemask && num == SYS_getpid)\n')],
  ['fork adds the mask with |=', edit(answer, 'kernel/proc.c', 'np->tracemask = p->tracemask;', 'np->tracemask |= p->tracemask;')],
  ['int trace(); in user.h', edit(answer, 'user/user.h', 'int trace(int);', 'int trace();')],
  ['int trace(uint); in user.h', edit(answer, 'user/user.h', 'int trace(int);', 'int trace(uint);')],
  ['int trace(int mask); in user.h', edit(answer, 'user/user.h', 'int trace(int);', 'int trace(int mask);')],
  ['the field first in struct proc', edit(edit(answer, 'kernel/proc.h', '  int tracemask;               // System calls to trace\n', ''), 'kernel/proc.h', 'struct proc {\n', 'struct proc {\n  int tracemask;\n')],
];
