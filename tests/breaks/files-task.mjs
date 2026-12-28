// SPDX-License-Identifier: MIT
// The breaks of the Chapter 4 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const F = 'kernel/sysfile.c';
const CHECKS = '  if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)\n    return -1;\n  if(off < 0 || f->type != FD_INODE)\n    return -1;\n';
const LOCKED = '  ilock(f->ip);\n  f->off = off;\n  iunlock(f->ip);\n';

export default (answer, given) => [
  ['no lock', edit(answer, F, LOCKED, '  f->off = off;\n')],
  ['no lock, the brace on the line of sys_lseek', edit(edit(answer, F, LOCKED, '  f->off = off;\n'), F, 'sys_lseek(void)\n{', 'sys_lseek(void) {')],
  ['locked, the brace on the line of sys_lseek', edit(answer, F, 'sys_lseek(void)\n{', 'sys_lseek(void) {')],
  ['the lock taken after the change', edit(answer, F, LOCKED, '  f->off = off;\n  ilock(f->ip);\n  iunlock(f->ip);\n')],
  ['a comment with ilock( above the change, no lock', edit(answer, F, LOCKED, '  // no ilock(f->ip) here\n  f->off = off;\n')],
  ['locked, f->off=off with no spaces', edit(answer, F, '  f->off = off;\n', '  f->off=off;\n')],
  ['no iunlock', edit(answer, F, '  iunlock(f->ip);\n', '')],
  ['ilock twice', edit(answer, F, '  ilock(f->ip);\n', '  ilock(f->ip);\n  ilock(f->ip);\n')],
  ['no position set', edit(answer, F, '  f->off = off;\n', '')],
  ['gives back 0', edit(answer, F, '  return off;\n}', '  return 0;\n}')],
  ['no test of argfd', edit(answer, F, CHECKS, '  argfd(0, 0, &f);\n  argint(1, &off);\n  if(off < 0 || f->type != FD_INODE)\n    return -1;\n')],
  ['no test of off < 0', edit(answer, F, 'if(off < 0 || f->type != FD_INODE)', 'if(f->type != FD_INODE)')],
  ['no test of the type', edit(answer, F, 'if(off < 0 || f->type != FD_INODE)', 'if(off < 0)')],
  ['the type test the wrong way', edit(answer, F, 'f->type != FD_INODE', 'f->type == FD_INODE')],
  ['off <= 0', edit(answer, F, 'off < 0 ||', 'off <= 0 ||')],
  ['uint off', edit(answer, F, '  int off;\n', '  uint off;\n')],
  ['the position added, not set', edit(answer, F, '  f->off = off;\n', '  f->off += off;\n')],
  ['the type test with FD_DEVICE', edit(answer, F, 'f->type != FD_INODE', 'f->type == FD_DEVICE')],
  ['the lock before the type test', edit(answer, F, CHECKS + LOCKED, '  if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)\n    return -1;\n  ilock(f->ip);\n  if(off < 0 || f->type != FD_INODE){\n    iunlock(f->ip);\n    return -1;\n  }\n  f->off = off;\n  iunlock(f->ip);\n')],
  ['argfd tested alone, argint not tested', edit(answer, F, '  if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)\n    return -1;\n', '  if(argfd(0, 0, &f) < 0)\n    return -1;\n  argint(1, &off);\n')],
  ['argfd kept in r, then tested', edit(answer, F, '  if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)\n    return -1;\n', '  int r = argfd(0, 0, &f);\n  argint(1, &off);\n  if(r < 0)\n    return -1;\n')],
  ['a comment that names argfd, no test', edit(edit(answer, F, CHECKS, '  // if argfd() fails, f is not set\n  argfd(0, 0, &f);\n  argint(1, &off);\n  if(off < 0 || f->type != FD_INODE)\n    return -1;\n'), F, 'sys_lseek(void)\n{', 'sys_lseek(void)\n{')],
  ['the tests in one if', edit(answer, F, CHECKS, '  if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0 || off < 0 || f->type != FD_INODE)\n    return -1;\n')],
  ['the lock before the type test, no iunlock on its return', edit(answer, F, CHECKS + LOCKED, '  if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)\n    return -1;\n  if(off < 0)\n    return -1;\n  ilock(f->ip);\n  if(f->type != FD_INODE)\n    return -1;\n  f->off = off;\n  iunlock(f->ip);\n')],
  ['no #define SYS_lseek', {...answer, 'kernel/syscall.h': given['kernel/syscall.h']}],
  ['no extern line', edit(answer, 'kernel/syscall.c', 'extern uint64 sys_lseek(void);\n', '')],
  ['no line in the table', edit(answer, 'kernel/syscall.c', '[SYS_lseek]   sys_lseek,\n', '')],
  ['no sys_lseek', {...answer, [F]: given[F]}],
  ['no entry in usys.pl', {...answer, 'user/usys.pl': given['user/usys.pl']}],
  ['no line in user.h', {...answer, 'user/user.h': given['user/user.h']}],
  ['number 21, the number of close', edit(answer, 'kernel/syscall.h', '#define SYS_lseek  22', '#define SYS_lseek  21')],
  ['entry in usys.pl twice', edit(answer, 'user/usys.pl', 'entry("lseek");\n', 'entry("lseek");\nentry("lseek");\n')],
  ['int lseek(int fd, int off); in user.h', edit(answer, 'user/user.h', 'int lseek(int, int);', 'int lseek(int fd, int off);')],
  ['int lseek(); in user.h', edit(answer, 'user/user.h', 'int lseek(int, int);', 'int lseek();')],
];
