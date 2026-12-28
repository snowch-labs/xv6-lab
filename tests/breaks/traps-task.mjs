// SPDX-License-Identifier: MIT
// The breaks of the Chapter 7 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const RESET = '  p->calls = 0;\n  p->intrs = 0;\n';
const COUNT = '    p->calls++;\n', TICK = '    p->intrs++;\n';
const READ = '  if(which == 0)\n    return myproc()->calls;\n  if(which == 1)\n    return myproc()->intrs;\n  return -1;\n';

export default (answer, given) => [
  ['no counts in struct proc', {...answer, 'kernel/proc.h': given['kernel/proc.h']}],
  ['no reset in allocproc', {...answer, 'kernel/proc.c': given['kernel/proc.c']}],
  ['fork copies the counts, no reset', edit({...answer, 'kernel/proc.c': given['kernel/proc.c']}, 'kernel/proc.c', '  np->sz = p->sz;\n', '  np->sz = p->sz;\n  np->calls = p->calls;\n  np->intrs = p->intrs;\n')],
  ['fork copies the counts, after the reset', edit(answer, 'kernel/proc.c', '  np->sz = p->sz;\n', '  np->sz = p->sz;\n  np->calls = p->calls;\n')],
  ['the reset in freeproc', edit(edit(answer, 'kernel/proc.c', RESET, ''), 'kernel/proc.c', '  p->pid = 0;\n', '  p->pid = 0;\n  p->calls = 0;\n  p->intrs = 0;\n')],
  ['calls not counted', edit(answer, 'kernel/trap.c', COUNT, '')],
  ['interrupts not counted', edit(answer, 'kernel/trap.c', TICK, '')],
  ['calls counted twice', edit(answer, 'kernel/trap.c', COUNT, COUNT + COUNT)],
  ['calls counted in syscall()', edit(edit(answer, 'kernel/trap.c', COUNT, ''), 'kernel/syscall.c', '  num = p->trapframe->a7;\n', '  num = p->trapframe->a7;\n  p->calls++;\n')],
  ['every trap counted as a call', edit(edit(answer, 'kernel/trap.c', COUNT, ''), 'kernel/trap.c', '  p->trapframe->epc = r_sepc();\n', '  p->trapframe->epc = r_sepc();\n  p->calls++;\n')],
  ['interrupts counted for the timer only', edit(answer, 'kernel/trap.c', TICK, '    if(which_dev == 2)\n      p->intrs++;\n')],
  ['the counts swapped', edit(answer, 'kernel/sysproc.c', READ, '  if(which == 0)\n    return myproc()->intrs;\n  if(which == 1)\n    return myproc()->calls;\n  return -1;\n')],
  ['no -1 for another which', edit(answer, 'kernel/sysproc.c', READ, '  if(which == 0)\n    return myproc()->calls;\n  return myproc()->intrs;\n')],
  ['the counts in global variables', edit(edit(edit(edit(answer, 'kernel/trap.c', COUNT, '    { extern int allcalls; allcalls++; }\n'), 'kernel/sysproc.c', '    return myproc()->calls;\n', '    return allcalls;\n'), 'kernel/sysproc.c', 'uint64\nsys_trapcount(void)', 'int allcalls;\n\nuint64\nsys_trapcount(void)'), 'kernel/proc.c', RESET, '  p->intrs = 0;\n')],
  ['argint into a null pointer', edit(answer, 'kernel/sysproc.c', 'argint(0, &which)', 'argint(0, (int *)0)')],
  ['no #define SYS_trapcount', {...answer, 'kernel/syscall.h': given['kernel/syscall.h']}],
  ['no extern line', edit(answer, 'kernel/syscall.c', 'extern uint64 sys_trapcount(void);\n', '')],
  ['no line in the table', edit(answer, 'kernel/syscall.c', '[SYS_trapcount] sys_trapcount,\n', '')],
  ['no sys_trapcount', {...answer, 'kernel/sysproc.c': given['kernel/sysproc.c']}],
  ['no entry in usys.pl', {...answer, 'user/usys.pl': given['user/usys.pl']}],
  ['no line in user.h', {...answer, 'user/user.h': given['user/user.h']}],
  ['number 21, the number of close', edit(answer, 'kernel/syscall.h', '#define SYS_trapcount 22', '#define SYS_trapcount 21')],
  ['int trapcount(int which); in user.h', edit(answer, 'user/user.h', 'int trapcount(int);', 'int trapcount(int which);')],
  ['the reset of calls only', edit(answer, 'kernel/proc.c', RESET, '  p->calls = 0;\n')],
  ['p->calls += 1', edit(answer, 'kernel/trap.c', COUNT, '    p->calls += 1;\n')],
  ['the reset of interrupts only', edit(answer, 'kernel/proc.c', RESET, '  p->intrs = 0;\n')],
  ['calls counted after syscall()', edit(edit(answer, 'kernel/trap.c', COUNT, ''), 'kernel/trap.c', '    syscall();\n', '    syscall();\n    p->calls++;\n')],
];
