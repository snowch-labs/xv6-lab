// SPDX-License-Identifier: MIT
// The breaks of the Chapter 1 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const getppid = body => `uint64\nsys_getppid(void)\n{\n${body}}\n`;

export default (answer, given) => {
  const body = edit.bind(null, answer, 'kernel/sysproc.c', getppid('  return myproc()->parent->pid;\n'));
  return [
    ['only kernel/syscall.h changed', {...given, 'kernel/syscall.h': answer['kernel/syscall.h']}],
    ['no #define SYS_getppid', {...answer, 'kernel/syscall.h': given['kernel/syscall.h']}],
    ['no extern line', edit(answer, 'kernel/syscall.c', 'extern uint64 sys_getppid(void);\n', '')],
    ['no line in the table', edit(answer, 'kernel/syscall.c', '[SYS_getppid] sys_getppid,\n', '')],
    ['table and extern, no function', {...answer, 'kernel/sysproc.c': given['kernel/sysproc.c']}],
    ['no entry in usys.pl', {...answer, 'user/usys.pl': given['user/usys.pl']}],
    ['no line in user.h', {...answer, 'user/user.h': given['user/user.h']}],
    ['the process\u2019s own pid', body(getppid('  return myproc()->pid;\n'))],
    ['2 typed in', body(getppid('  return 2;\n'))],
    ['3 typed in', body(getppid('  return 3;\n'))],
    ['a null pointer', body(getppid('  return ((struct proc *)0)->pid;\n'))],
    ['the parent pointer, not its pid', body(getppid('  return (uint64)myproc()->parent;\n'))],
    ['a missing semicolon', body(getppid('  return myproc()->parent->pid\n'))],
    ['getppid spelt getpid in the table', edit(answer, 'kernel/syscall.c', '[SYS_getppid] sys_getppid,', '[SYS_getppid] sys_getpid,')],
    ['number 21, the number of close', edit(answer, 'kernel/syscall.h', '#define SYS_getppid 22', '#define SYS_getppid 21')],
    ['number 30', edit(answer, 'kernel/syscall.h', '#define SYS_getppid 22', '#define SYS_getppid 30')],
    ['an endless loop', body(getppid('  for(;;);\n  return 0;\n'))],
    ['one less than its own pid', body(getppid('  return myproc()->pid - 1;\n'))],
    ['int getppid(); in user.h, without void', edit(answer, 'user/user.h', 'int getppid(void);', 'int getppid();')],
    ['entry ("getppid"); with a space', edit(answer, 'user/usys.pl', 'entry("getppid");', 'entry ("getppid");')],
    ["entry('getppid'); with single quotes", edit(answer, 'user/usys.pl', 'entry("getppid");', "entry('getppid');")],
    ['number 0', edit(answer, 'kernel/syscall.h', '#define SYS_getppid 22', '#define SYS_getppid 0')],
    ['a function that is in no file', body(getppid('  return parentpid();\n').replace('uint64\nsys_getppid', 'uint64 parentpid(void);\n\nuint64\nsys_getppid'))],
    ['an endless loop, and void in user.h', edit(body(getppid('  for(;;);\n  return 0;\n')), 'user/user.h', 'int getppid(void);', 'void getppid(void);')],
    ['number 21, with the table line before close', edit(edit(answer, 'kernel/syscall.h', '#define SYS_getppid 22', '#define SYS_getppid 21'), 'kernel/syscall.c', '[SYS_close]   sys_close,\n[SYS_getppid] sys_getppid,\n', '[SYS_getppid] sys_getppid,\n[SYS_close]   sys_close,\n')],
    ['entry("getppid") twice in usys.pl', edit(answer, 'user/usys.pl', 'entry("getppid");\n', 'entry("getppid");\nentry("getppid");\n')],
    ['getppid in user.h as void', edit(answer, 'user/user.h', 'int getppid(void);', 'void getppid(void);')],
  ];
};
