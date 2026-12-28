// SPDX-License-Identifier: MIT
// The task of Chapter 4: a system call that moves the position of an open file, the one that each
// read goes on from and that dup shares. A simple form of Unix's lseek, with two arguments.

const seektest = `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char a[5], b[5];
  int fd = open("README", 0);
  read(fd, a, 4);
  int r = lseek(fd, 0);
  read(fd, b, 4);
  a[4] = 0;
  b[4] = 0;
  printf("%d [%s] [%s]\\n",
         r, a, b);
  int s = lseek(fd, 9);
  read(fd, b, 4);
  printf("at %d: [%s]\\n",
         s, b);
  exit(0);
}
`;

const seekdup = `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char b[5];
  int fd = open("README", 0);
  int d = dup(fd);
  lseek(fd, 4);
  read(d, b, 4);
  b[4] = 0;
  printf("dup: [%s]\\n", b);
  printf("closed: %d\\n",
         lseek(9, 0));
  printf("negative: %d\\n",
         lseek(fd, -1));
  read(fd, b, 4);
  printf("then: [%s]\\n", b);
  printf("console: %d\\n",
         lseek(0, 0));
  printf("again: %d\\n",
         lseek(0, 0));
  exit(0);
}
`;

// In kernel/sysfile.c: from the opening `{` of sys_lseek, an assignment to `->off` before any
// ilock( and before the function's closing `}` at the start of a line: the position is changed
// without the inode's lock. The brace may stand on the line of the name or under it.
const UNLOCKED = String.raw`\bsys_lseek\s*\(\s*(?:void)?\s*\)\s*\{(?:(?!\n\}|\n[ \t]*ilock\s*\()[^])*?->\s*off\s*=(?!=)`;
// In sys_lseek's body: argfd( in the test of an if, or its result kept with `=`, to be tested.
const TESTED = String.raw`\bsys_lseek\s*\(\s*(?:void)?\s*\)\s*\{(?:(?!\n\})[^])*?(?:\bif\s*\([^;{]*\bargfd\s*\(|=\s*argfd\s*\()`;

export default {
  id: 'task',
  title: 'Move the position: lseek',
  objective: 'Add a system call that moves the position of an open file, and see `dup` share the move.',
  intro: [
    'In this chapter each open file had a position: where the next `read` starts. Each `read` moved it on, and two descriptors from `dup` shared it. The kernel keeps the position in the open file\u2019s `struct file`, in its field `off`, and `fileread` in `kernel/file.c` moves it on.',
    'Here you add a system call, `lseek(fd, off)`, that puts the position of an open file at byte `off`. Then two programs read with it.',
  ],
  lab: {
    goal: [
      'Add the system call `lseek()`. The page builds your kernel and runs two programs in it. First `seektest`:',
      {code: seektest},
      'Then `seekdup`:',
      {code: seekdup},
      'They should show this:',
      {code: '$ seektest\n0 [xv6 ] [xv6 ]\nat 9: [re-i]\n$ seekdup\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1'},
      '`seektest` reads 4 bytes, puts the position back at 0, and reads the same 4 bytes again. Then it puts the position at byte 9, and reads from there. In `seekdup`, `lseek` moves the position through `fd`, and the `read` through `d` starts there, because the two share it, as lesson {dup} showed. Descriptor 9 is not open, and descriptor 0 is the console, not a file on the disk: `lseek` gives back -1 for those, and for a position less than 0, and then the position stays where it was. The last line asks about the console again: a `sys_lseek` that gives back -1 while it holds the lock of an inode leaves it locked, and the second call would wait for that lock for ever.',
      {strong: 'What to change:', text: 'in `kernel/sysfile.c`, write `sys_lseek`. Get the open file with `argfd(0, 0, &f)`, as `sys_read` does, and the position with `argint(1, &off)`. Give back -1 when `argfd` gives back -1, when `off` is less than 0, and when `f->type` is not `FD_INODE`, which means a file on the disk. Otherwise put `off` into `f->off`, and give back `off`, the new position. `fileread` changes `f->off` only while it holds the lock of the file\u2019s inode: do the same, with `ilock(f->ip);` before and `iunlock(f->ip);` after, and let no `return` skip the `iunlock`. Then add the call as in Chapter 1\u2019s task (`kernel/syscall.h`, `kernel/syscall.c`, `user/user.h`, `user/usys.pl`), with `int lseek(int, int);` in `user/user.h`.'},
      {strong: 'The C here:', text: '`struct file *f;` is a pointer to an open file, and `f->off` is its field `off`. `argfd(0, 0, &f)` reads the first argument as a descriptor: it gives back -1 when the process has no open file there, and otherwise puts that open file into `f`. `argint(1, &off)` puts the second argument into `off`. In the programs, `printf` writes the text in `a` where `%s` stands, up to the byte 0 that `a[4] = 0;` put there.'},
    ],
    files: ['kernel/sysfile.c', 'kernel/syscall.h', 'kernel/syscall.c', 'user/user.h', 'user/usys.pl'],
    programs: [{name: 'seektest', source: seektest}, {name: 'seekdup', source: seekdup}],
    commands: ['seektest', 'seekdup'],
    expect: ['0 [xv6 ] [xv6 ]\nat 9: [re-i]', 'dup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1'],
    require: [
      {file: 'kernel/syscall.h', distinct: String.raw`^\s*#\s*define\s+SYS_\w+\s+(\d+)`, text: 'Two calls in `kernel/syscall.h` have the same number now, so the table in `kernel/syscall.c` has one function for both, and the other call is lost. Give `SYS_lseek` a number that no other call has, such as 22.'},
      {file: 'user/user.h', source: String.raw`\blseek\s*\([^)]*\)\s*;`, text: 'Output is right, but `user/user.h` does not declare `lseek`. Programs know the calls from `user/user.h`: add `int lseek(int, int);` with the others.'},
      {file: 'user/user.h', source: String.raw`\bint\s+lseek\s*\(\s*int\b[^,)]*,\s*int\b[^,)]*\)\s*;`, text: 'Output is right, but `user/user.h` declares `lseek` without its two `int`s, so the compiler cannot check that a program gives it a descriptor and a position. Declare it as `int lseek(int, int);`.'},
      {file: 'kernel/sysfile.c', source: TESTED, text: 'Output is right, but `sys_lseek` does not test what `argfd` gives back. When the descriptor is not open, `argfd` gives back -1 and does not set `f`, so `f` holds no open file. Give back -1 then, before you use `f`: `if(argfd(0, 0, &f) < 0)` and `return -1;`.'},
      {file: 'kernel/sysfile.c', source: String.raw`^(?<![^])(?![^]*${UNLOCKED})`, text: 'Output is right, but `sys_lseek` changes `f->off` without the lock of the file\u2019s inode. Another process with the same open file, after a `fork`, could be in `fileread` at that moment, and move the position too. Call `ilock(f->ip);` before the change and `iunlock(f->ip);` after it, as `fileread` does.'},
    ],
    hints: [
      {stage: 'kernel', message: String.raw`'sys_lseek' undeclared`, text: '`kernel/syscall.c` uses `sys_lseek` before it knows the name. Add `extern uint64 sys_lseek(void);` to the other `extern` lines above the table.'},
      {stage: 'kernel', message: 'undefined reference to `sys_lseek', text: 'The table in `kernel/syscall.c` names `sys_lseek`, but no file has that function. Write it in `kernel/sysfile.c`.'},
      {stage: 'kernel', message: String.raw`'SYS_lseek' undeclared`, text: '`SYS_lseek` is used, but `kernel/syscall.h` does not define it. Give it the next number that is free: `#define SYS_lseek 22`.'},
      {stage: 'program', message: 'needs SYS_lseek', text: '`user/usys.pl` has `entry("lseek")`, but `kernel/syscall.h` has no `SYS_lseek`, so the stub has no number to put into `a7`. Add `#define SYS_lseek 22`.'},
      {stage: 'program', message: "label 'lseek' already defined", text: '`user/usys.pl` has `entry("lseek")` twice, so it would write two stubs with the same name. Keep one.'},
      {stage: 'program', message: 'Undefined symbol: lseek', text: 'The program `seektest` calls `lseek()`, but there is no stub with that name. Add `entry("lseek");` to `user/usys.pl`.'},
      {stage: 'run', out: 'unknown sys call', text: 'xv6 says `unknown sys call`: the table `syscalls[]` in `kernel/syscall.c` has no function at the number that the stub put into `a7`. Add `[SYS_lseek]   sys_lseek,` to the table.'},
      {stage: 'run', out: String.raw`^-1 \[xv6 \] \[is a\]`, text: '`lseek(fd, 0)` gave back -1 for README, which is open, and the position did not move. Look at the tests in `sys_lseek`: -1 is only for a descriptor that is not open, a position less than 0, and a `f->type` that is not `FD_INODE`.'},
      {stage: 'run', out: String.raw`^-?\d+ \[xv6 \] \[is a\]`, file: 'kernel/sysfile.c', source: String.raw`->\s*off\s*\+=`, text: 'The second `read` went on at byte 4. `f->off += off` adds `off` to the position, and `lseek(fd, 0)` adds 0. Put the position at `off` with `=`.'},
      {stage: 'run', out: String.raw`^-?\d+ \[xv6 \] \[is a\]`, text: 'The second `read` went on at byte 4: `lseek` did not move the position. Put `off` into `f->off`.'},
      {stage: 'run', out: String.raw`^(?!0 )-?\d+ \[xv6 \] \[xv6 \]|\nat (?!9:)-?\d+: \[re-i\]`, text: 'The position moved, but `lseek` should give back the new position: 0 for `lseek(fd, 0)`, and 9 for `lseek(fd, 9)`. Give back `off`.'},
      {stage: 'run', out: String.raw`closed: (?!-1(?:\n|$))`, text: '`lseek(9, 0)` should give back -1: descriptor 9 is not open. Give back -1 when `argfd` gives back -1, before you use `f`.'},
      {stage: 'run', out: String.raw`negative: (?!-1(?:\n|$))`, text: '`lseek(fd, -1)` should give back -1: no byte comes before byte 0. Give back -1 when `off` is less than 0.'},
      {stage: 'run', out: String.raw`then: \[is a\]`, text: 'After `lseek(fd, -1)`, the `read` got nothing, so the position moved. A position less than 0 should leave it where it was: give back -1 before you change `f->off`.'},
      {stage: 'run', out: String.raw`console: (?!-1(?:\n|$))`, text: '`lseek(0, 0)` should give back -1: descriptor 0 is the console, a device, and it has no position. Give back -1 when `f->type` is not `FD_INODE`.'},
      {stage: 'panic', where: '^sys_lseek', text: 'The kernel stopped inside `sys_lseek`: it used an address that it may not use. Does `sys_lseek` give back -1 when `argfd` gives back -1, before it uses `f`?'},
    ],
    solution: {
      why: '`sys_lseek` checks the descriptor, the position and the kind of file, and then sets the position of the open file while it holds the inode\u2019s lock. The next `read`, through any descriptor that shares the open file, starts there.',
      changes: {
        'kernel/sysfile.c': [['uint64\nsys_read(void)\n', 'uint64\nsys_lseek(void)\n{\n  struct file *f;\n  int off;\n\n  if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)\n    return -1;\n  if(off < 0 || f->type != FD_INODE)\n    return -1;\n  ilock(f->ip);\n  f->off = off;\n  iunlock(f->ip);\n  return off;\n}\n\nuint64\nsys_read(void)\n']],
        'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_lseek  22\n']],
        'kernel/syscall.c': [
          ['extern uint64 sys_uptime(void);\n', 'extern uint64 sys_uptime(void);\nextern uint64 sys_lseek(void);\n'],
          ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_lseek]   sys_lseek,\n'],
        ],
        'user/user.h': [['int uptime(void);\n', 'int uptime(void);\nint lseek(int, int);\n']],
        'user/usys.pl': [['entry("uptime");\n', 'entry("uptime");\nentry("lseek");\n']],
      },
    },
    pass: 'The kernel can now move the position of an open file. The `read` after `lseek` started where it was put, also through the descriptor from `dup`.',
  },
};
