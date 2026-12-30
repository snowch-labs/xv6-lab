// SPDX-License-Identifier: MIT
// The task of Chapter 14: a system call write2(fd1, fd2, buf, n) that writes the same bytes to two
// open files in one transaction, so that after the power goes off both files have them or neither
// has. The call's number, its stubs and the reading of its arguments are given; the work is the
// transaction. The check turns the power off in the middle of a write2, before and after its
// header, and boots again each time. Our own task, not one of MIT's.

const pair = `#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(int argc, char *argv[])
{
  int a = open("a",
    O_CREATE|O_WRONLY);
  int b = open("b",
    O_CREATE|O_WRONLY);
  int n = strlen(argv[1]);
  if(write2(a, b, argv[1], n)
     != n)
    printf("write2 failed\\n");
  exit(0);
}
`;
const more = `#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

char buf[1025];

int
main(void)
{
  int c = open("c",
    O_CREATE|O_WRONLY);
  int d = open("d",
    O_CREATE|O_WRONLY);
  printf("%d\\n",
    write2(c, d, "ab", 2));
  printf("%d\\n",
    write2(c, d, "cd", 2));
  int e = open("e",
    O_CREATE|O_WRONLY);
  int f = open("f",
    O_CREATE|O_WRONLY);
  printf("%d\\n",
    write2(e, f, buf, 1024));
  printf("%d\\n",
    write2(e, f, buf, 1025));
  exit(0);
}
`;

// Where the given sys_write2 goes, in kernel/sysfile.c: before sys_close().
const CLOSE = 'uint64\nsys_close(void)\n';
const GIVEN = `uint64
sys_write2(void)
{
  struct file *f1, *f2;
  int n;
  uint64 p;

  if(argfd(0, 0, &f1) < 0 ||
     argfd(1, 0, &f2) < 0)
    return -1;
  argaddr(2, &p);
  argint(3, &n);
  if(f1->type != FD_INODE ||
     f2->type != FD_INODE ||
     !f1->writable ||
     !f2->writable)
    return -1;
  // Write n bytes from p to both
  // files, in one transaction.
  return -1;
}

`;
const ANSWER = `uint64
sys_write2(void)
{
  struct file *f1, *f2;
  int n;
  uint64 p;

  if(argfd(0, 0, &f1) < 0 ||
     argfd(1, 0, &f2) < 0)
    return -1;
  argaddr(2, &p);
  argint(3, &n);
  if(f1->type != FD_INODE ||
     f2->type != FD_INODE ||
     !f1->writable ||
     !f2->writable)
    return -1;
  if(n < 0 || n > BSIZE)
    return -1;
  begin_op();
  ilock(f1->ip);
  int r1 = writei(f1->ip, 1, p,
    f1->off, n);
  if(r1 > 0)
    f1->off += r1;
  iunlock(f1->ip);
  ilock(f2->ip);
  int r2 = writei(f2->ip, 1, p,
    f2->off, n);
  if(r2 > 0)
    f2->off += r2;
  iunlock(f2->ip);
  end_op();
  if(r1 != n || r2 != n)
    return -1;
  return n;
}

`;
// In kernel/sysfile.c: the body of sys_write2, from its own `{` to the `}` that starts a line.
const BODY = String.raw`^sys_write2\s*\(\s*void\s*\)\s*\{(?:(?!\n\})[^])*`;
// One operation around all the writes: one begin_op() before the first writei(), and no end_op()
// before the last writei() except one that a return follows at once (a way out on an error). The
// writes may be two calls or one in a loop.
const IN = String.raw`(?:(?!\n\})[^])*`, NO_BEGIN = String.raw`(?:(?!\n\}|\bbegin_op\s*\()[^])*`;
const OPEN = String.raw`(?:(?!\n\}|\bbegin_op\s*\(|\bend_op\s*\(\s*\)\s*;(?!\s*return\b))[^])*`;
const ONE = String.raw`^sys_write2\s*\(\s*void\s*\)\s*\{${NO_BEGIN}\bbegin_op\s*\(\s*\)\s*;${OPEN}\bwritei\s*\((?!${IN}\bwritei\s*\()${NO_BEGIN}\bend_op\s*\(\s*\)\s*;${NO_BEGIN}\n\}`;
// Each writei(X, ...) under a lock of the same inode X (f1->ip, fs[i]->ip, or a local such as ip1):
// an ilock(X) before it with no iunlock(X) between. A writei that lacks one is BAD; the body must
// have none. X is caught in parts, a name (with any [...] after it, or a * before it) and then
// perhaps `->` or `.` and a field, so that the same inode matches however it is spaced around them:
// `f1->ip` and `f1 -> ip` are one inode (inside [...] the text must match). A writei whose first
// argument is not of that form cannot be checked, so it is BAD too: nothing unchecked passes.
const X = String.raw`(\*?\w+(?:\[[^\]\n]*\])*)(?:\s*(->|\.)\s*(\w+(?:\[[^\]\n]*\])*))?`, SAME = String.raw`\1\s*\2\s*\3`;
const UNLOCKED = String.raw`\bwritei\s*\(\s*${X}\s*,(?<!\bilock\s*\(\s*${SAME}\s*\)(?:(?!\biunlock\s*\(\s*${SAME}\s*\))[^])*\bwritei\s*\(\s*${SAME}\s*,)`;
const UNREAD = String.raw`\bwritei\s*\((?!\s*\*?\w+(?:\[[^\]\n]*\])*(?:\s*(?:->|\.)\s*\w+(?:\[[^\]\n]*\])*)?\s*,)`;
const BAD = String.raw`(?:${UNLOCKED}|${UNREAD})`;
const LOCKED = String.raw`^sys_write2\s*\(\s*void\s*\)\s*\{(?!${IN}${BAD})(?=${IN}\bwritei\s*\()`;
const OUT = ['', 'oldold', '', '', 'oldold', '', '', 'twotwo', '2\n2\n1024\n-1', 'abcdabcd', '', '', 'endend'];

export default {
  id: 'task',
  title: 'Two files, one change',
  objective: 'Write a system call that changes two files in one transaction, so that the power going off leaves both changed or neither.',
  intro: [
    'In this chapter you saw how the log makes the blocks of one change reach the disk together: each operation reserves room, the last one commits, the header is the commit point, and xv6 replays a committed log as it starts. Here you use it, as the file system does, for a change of your own.',
    'Two files must always hold the same bytes, as two copies of one record. `write(a, ...)` and then `write(b, ...)` are two system calls, and two transactions: if the power goes off between them, `a` has the new bytes and `b` the old. You write a system call `write2(fd1, fd2, buf, n)` that writes the same `n` bytes to both files, at the position of each, in one transaction.',
  ],
  lab: {
    goal: [
      'Write the rest of `sys_write2` in `kernel/sysfile.c`. The call is added already: its number in `kernel/syscall.h`, its place in the table in `kernel/syscall.c`, and its stub in `user/user.h` and `user/usys.pl`. Its first lines read the arguments, and give back -1 unless both descriptors are open files that may be written. Then:',
      {list: [
        'Give back -1 when `n` is below 0 or above 1024 (`BSIZE`). One operation reserves room for 10 blocks, and two writes of 1024 bytes need at most 9: two blocks of bytes in each file, where a write does not start at a block\u2019s edge, an indirect block for each, the one or two blocks that hold their inodes, and the bitmap.',
        'Start one operation, `begin_op()`. For each file: lock its inode, `ilock(f->ip)`; write, `writei(f->ip, 1, p, f->off, n)`, which gives back the number of bytes written; move the file\u2019s position on by that much, `f->off += r`; and let go, `iunlock(f->ip)`. Then end the one operation, `end_op()`.',
        'Give back `n` when both writes wrote all `n` bytes, and -1 otherwise.',
      ]},
      'The page builds your kernel and runs `pair old`, which writes `old` to the files `a` and `b` with `write2`:',
      {code: pair},
      'Then it runs `pair new`, and turns the power off when the kernel starts its fourth write to the disk; it starts xv6 again, and shows both files with `cat a b`. Then `pair two`, with the power off at its fifth write. Then `more` writes twice to the same two files, and tries 1024 and 1025 bytes, and `cat c d` shows the first two files. Last, `pair end`, a reboot, and `cat a b`:',
      {code: more},
      'Commands that the power cut short show nothing. It should show this:',
      {code: '$ pair old\n$ cat a b\noldold$ pair new\n[the power goes off]\n[the power comes back, and xv6 starts again]\n$ cat a b\noldold$ pair two\n[the power goes off]\n[the power comes back, and xv6 starts again]\n$ cat a b\ntwotwo$ more\n2\n2\n1024\n-1\n$ cat c d\nabcdabcd$ pair end\n[the power goes off]\n[the power comes back, and xv6 starts again]\n$ cat a b\nendend'},
      {list: [
        '`cat a b` shows `a` and then `b`, with no new line between: `pair` writes none.',
        'After `pair new`, both still hold `old`: the power went off before the header of its transaction.',
        'After `pair two`, both hold `two`: the header was on the disk, and the replay copied the blocks home.',
        'Never `newold` or `twoold`: one file changed and the other not.',
        '`abcdabcd`: the second write to each file starts where the first ended.',
        'The last `endend`: `pair end` committed before the power went off at the shell.',
      ]},
      {strong: 'The C here:', text: '`f1->ip` is the inode of the open file `f1`, and `f1->off` its position. The `1` in `writei(ip, 1, p, off, n)` says that `p` is an address of the program\u2019s memory. `argv[1]` is the word after the program\u2019s name.'},
    ],
    files: ['kernel/sysfile.c', 'kernel/syscall.h', 'kernel/syscall.c', 'user/user.h', 'user/usys.pl'],
    start: {
      'kernel/sysfile.c': [[CLOSE, GIVEN + CLOSE]],
      'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_write2 22\n']],
      'kernel/syscall.c': [['extern uint64 sys_uptime(void);\n', 'extern uint64 sys_uptime(void);\nextern uint64 sys_write2(void);\n'], ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_write2]  sys_write2,\n']],
      'user/user.h': [['int uptime(void);\n', 'int uptime(void);\nint write2(int, int, const void *, int);\n']],
      'user/usys.pl': [['entry("uptime");\n', 'entry("uptime");\nentry("write2");\n']],
    },
    programs: [{name: 'pair', source: pair}, {name: 'more', source: more}],
    commands: ['pair old', 'cat a b', {line: 'pair new', writes: 3}, {reboot: {}}, 'cat a b', {line: 'pair two', writes: 4}, {reboot: {}}, 'cat a b', 'more', 'cat c d', 'pair end', {reboot: {}}, 'cat a b'],
    limit: 100,
    expect: OUT,
    require: [
      {file: 'kernel/sysfile.c', source: String.raw`${BODY}\n\}`, text: '`kernel/sysfile.c` has no `sys_write2` now. Keep its first lines, `uint64`, `sys_write2(void)` and `{`, as they were.'},
      {file: 'kernel/sysfile.c', source: ONE, text: 'Output is right, but `sys_write2` does not have exactly one `begin_op()` and one `end_op()`, with the writes between them. Call `begin_op()` once, then `writei` for each file, then `end_op()` once.'},
      {file: 'kernel/sysfile.c', source: LOCKED, text: 'Output is right, but a `writei` runs without the lock of its own inode. Another process may use the same file at the same time: before each write, lock that file\u2019s inode, `ilock(f->ip)` for `writei(f->ip, ...)`, and let go after the write, `iunlock(f->ip)`.'},
    ],
    hints: [
      {stage: 'run', command: 'cat a b', out: '^(?:new|two)old', file: 'kernel/sysfile.c', source: String.raw`${BODY}\bfilewrite\s*\(`, text: 'One file changed and the other did not: the power went off between two transactions. `filewrite` is a whole operation of its own, with its own `begin_op()` and `end_op()`. Use one `begin_op()`, `writei` for each file, and one `end_op()`.'},
      {stage: 'run', command: 'cat a b', out: '^(?:new|two)old', text: 'One file changed and the other did not: the power went off between two transactions. Is there exactly one `begin_op()` before both writes, and one `end_op()` after both?',
        more: 'Take out every `begin_op()` and `end_op()` but one `begin_op();` before the first `ilock`, and one `end_op();` after the last `iunlock`.'},
      {stage: 'run', command: 'cat a b', out: '^$', text: '`cat a b` shows nothing: `write2` wrote no bytes. After the given lines, write both files with `writei`, between `begin_op()` and `end_op()`, and give back `n`.'},
      {stage: 'run', command: 'pair old', out: 'write2 failed', text: '`pair` says `write2 failed`: it did not give back `n`. Give back `n` when both `writei` calls wrote `n` bytes.'},
      {stage: 'run', command: 'cat a b', out: '^twotwo$', text: '`pair end` was lost when the power went off at the shell: its transaction never committed. Does every way out of `sys_write2` after `begin_op()` pass through `end_op()`? Give back -1 for a bad `n` before `begin_op()`.'},
      {stage: 'run', command: 'cat c d', out: '^cdcd$', text: '`cat c d` shows only the second write: it wrote over the first. Move each file\u2019s position on by the bytes written, `f->off += r`, so that the next write starts where this one ended.'},
      {stage: 'run', command: 'cat a b', out: '^oldold', text: 'The files still hold `old` after the power went off behind the header of `pair two`. Does `end_op()` come once both writes are done, so that the transaction commits?'},
      {stage: 'run', command: 'cat a b', out: '^(?:old|new|two|end)$', text: '`cat a b` shows one word: one of the files stayed empty. Does `sys_write2` write both files, `f1` and then `f2`, each with its own `writei`?'},
      {stage: 'run', command: 'cat a b', text: 'The files do not hold what `pair` wrote. Does each write start at the file\u2019s own position, `f->off`, and move it on by the bytes written?'},
      {stage: 'run', command: 'more', out: '1024\\n1025', text: '`more` got 1025 back. Give back -1 for more than 1024 bytes, before `begin_op()`: one operation has room for 10 blocks.'},
      {stage: 'run', command: 'more', out: '\\n-1\\n-1', text: '`more` got -1 for 1024 bytes. 1024, `BSIZE`, is allowed; only more than that, or less than 0, gives -1.'},
      {stage: 'run', command: 'more', text: 'Give back `n` when both writes wrote all of it, -1 when `n` is below 0 or above 1024, and -1 when a write wrote less.'},
      {stage: 'panic', message: '^log_write outside of trans$', text: 'It says `log_write outside of trans`: `writei` changed a block outside an operation. Call `begin_op()` before the first `writei`, and `end_op()` after the last.'},
      {stage: 'panic', message: '^kerneltrap', file: 'kernel/sysfile.c', source: String.raw`${BODY}\bwritei\s*\([^,]*,\s*0\s*,`, text: 'The kernel read an address that it does not map: `writei` with 0 takes `p` as an address of the kernel\u2019s memory. Pass 1: `p` is an address of the program\u2019s memory.'},
      {stage: 'panic', message: '^ilock', text: 'The kernel stopped in `ilock`. Lock each inode once, `ilock(f->ip)`, and let go of it, `iunlock(f->ip)`, before you lock the other.'},
      {stage: 'panic', message: '^(?:iunlock|sched locks|release|acquiresleep)', text: 'The kernel stopped: a lock was let go that was not held, or kept too long. Does each `ilock(f->ip)` have one `iunlock(f->ip)` for the same file, after its `writei`?'},
      {stage: 'panic', text: 'The kernel stopped. Does `sys_write2` lock each inode before `writei`, and do both writes stand between one `begin_op()` and one `end_op()`?'},
      {stage: 'endless', text: 'A command did not end. Does every `begin_op()` have its `end_op()`, and every `ilock` its `iunlock`, on every way out of `sys_write2`? A `return` between them leaves the operation or the lock held.'},
      {stage: 'boot', command: 'reboot', text: 'xv6 did not start again. Does `sys_write2` change only the two files, through `writei`?'},
    ],
    solution: {
      why: 'Both writes stand between one `begin_op()` and one `end_op()`, so their blocks go into one transaction and reach the disk with one header: both, or neither.',
      changes: {
        'kernel/sysfile.c': [[GIVEN, ANSWER]],
      },
    },
    pass: 'Both files now change in one transaction: the power going off leaves both new, or both old, never one of each.',
  },
};
