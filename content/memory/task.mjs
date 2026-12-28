// SPDX-License-Identifier: MIT
// The task of Chapter 3: the kernel's own count of the memory that no process has. A simple form
// of the "freemem" part of the sysinfo lab: a system call that counts the free pages.

const memtest = `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = freemem();
  sbrk(10 * 4096);
  int b = freemem();
  sbrk(-10 * 4096);
  int c = freemem();
  printf("sbrk took %d pages\\n",
         (a - b) / 4096);
  printf("gave back %d pages\\n",
         (c - b) / 4096);
  exit(0);
}
`;

const memchild = `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = freemem();
  if (fork() == 0) {
    int s = freemem();
    sbrk(100 * 4096);
    int t = freemem();
    printf("child: %d pages\\n",
           (s - t) / 4096);
    exit(0);
  }
  wait(0);
  printf("missing: %d pages\\n",
         (a - freemem()) / 4096);
  exit(0);
}
`;

// In kernel/kalloc.c: from a function's own opening `{` (alone on its line, or at the end of a line
// that starts in the first column), a loop that follows `->next` before any acquire() and before the
// function's closing `}` at the start of a line: the list is read without its lock. The loop is
// `for (` or `while (`, so that a comment with the word "for" or "while" does not count.
const UNLOCKED = String.raw`^(?:[A-Za-z_][^\n;]*\)[ \t]*)?\{[ \t]*$(?:(?!\n\}|acquire\s*\()[^])*?\b(?:for|while)\s*\((?:(?!\n\})[^])*?->\s*next`;

export default {
  id: 'task',
  title: 'Count free memory',
  objective: 'Let the kernel say how much memory it has left, and watch `sbrk`, `fork` and `wait` change it.',
  intro: [
    'In this chapter a process asked the kernel for memory with `sbrk`, gave it back, and got none when the kernel had none left. The kernel keeps the memory that is not in use as a list of free pages, in `kernel/kalloc.c`: `kalloc()` takes a page off the list, and `kfree()` puts one back.',
    'Here you add a system call, `freemem()`, that gives back how many bytes are free: 4096 for each page in the list. Then two programs watch the free memory change.',
  ],
  lab: {
    goal: [
      'Add the system call `freemem()`. The page builds your kernel and runs two programs in it. First `memtest`:',
      {code: memtest},
      'Then `memchild`:',
      {code: memchild},
      'They should show this:',
      {code: '$ memtest\nsbrk took 10 pages\ngave back 10 pages\n$ memchild\nchild: 100 pages\nmissing: 0 pages'},
      '`memtest` asks for 10 pages and gives them back. In `memchild`, the child takes 100 pages and ends without giving them back. When the parent has waited for it, the kernel has them all again, so none are missing, as lesson {fork-copies} said.',
      {strong: 'What to change:', text: 'in `kernel/kalloc.c`, write a function `uint64 kfreemem(void)` that goes through `kmem.freelist` and gives back 4096 bytes for each page in it. Hold `kmem.lock` while you go through the list, as `kalloc()` does: the kernel can switch to another process in the middle of your loop, and that process may take a page off the list. Declare the function in `kernel/defs.h`, under `// kalloc.c`. Then add the call as in Chapter 1\u2019s task (`kernel/syscall.h`, `kernel/syscall.c`, `kernel/sysproc.c`, `user/user.h`, `user/usys.pl`): `sys_freemem` gives back what `kfreemem()` gives.'},
      {strong: 'The C here:', text: '`struct run *r;` is a pointer to a free page, and each free page holds `next`, the address of the next one. `for(r = kmem.freelist; r; r = r->next)` runs its line once for each page of the list: it ends when `r` is 0, after the last page. `kmem.freelist` is the field `freelist` of the struct `kmem`: `.` reads a field of a struct, as `->` does through a pointer. `PGSIZE` is 4096. `acquire(&kmem.lock)` takes the lock, and `release(&kmem.lock)` lets it go again.'},
    ],
    files: ['kernel/kalloc.c', 'kernel/defs.h', 'kernel/syscall.h', 'kernel/syscall.c', 'kernel/sysproc.c', 'user/user.h', 'user/usys.pl'],
    programs: [{name: 'memtest', source: memtest}, {name: 'memchild', source: memchild}],
    commands: ['memtest', 'memchild'],
    expect: ['sbrk took 10 pages\ngave back 10 pages', 'child: 100 pages\nmissing: 0 pages'],
    require: [
      {file: 'kernel/syscall.h', distinct: String.raw`^\s*#\s*define\s+SYS_\w+\s+(\d+)`, text: 'Two calls in `kernel/syscall.h` have the same number now, so the table in `kernel/syscall.c` has one function for both, and the other call is lost. Give `SYS_freemem` a number that no other call has, such as 22.'},
      {file: 'user/user.h', source: String.raw`\b(?:int|uint|uint64|long)\s+freemem\s*\(\s*(?:void)?\s*\)\s*;`, text: 'Output is right, but `user/user.h` does not declare `freemem`. Programs know the calls from `user/user.h`: add `int freemem(void);` with the others.'},
      {file: 'kernel/defs.h', source: String.raw`\bkfreemem\s*\([^)]*\)\s*;`, text: 'Output is right, but `kernel/defs.h` does not declare `kfreemem`. The kernel\u2019s files know its functions from `kernel/defs.h`, and a file that calls a function without a declaration guesses that it gives back an `int`, which has room for only 32 of the 64 bits of a `uint64`. Add `uint64 kfreemem(void);` under `// kalloc.c`.'},
      {file: 'kernel/defs.h', source: String.raw`\b(?:uint64|unsigned\s+long(?:\s+long)?(?:\s+int)?)\s+kfreemem\s*\(\s*(?:void)?\s*\)\s*;`, text: 'Output is right, but `kernel/defs.h` declares `kfreemem` with another type. It gives back a `uint64`: declare it as `uint64 kfreemem(void);`.'},
      {file: 'kernel/kalloc.c', source: String.raw`^(?<![^])(?![^]*${UNLOCKED})`, text: 'Output is right, but the loop goes through `kmem.freelist` without holding `kmem.lock`. The kernel can switch to another process in the middle of the loop, and that process can take a page off the list, so the loop may follow a page that is no longer free. Call `acquire(&kmem.lock);` before the loop and `release(&kmem.lock);` after it.'},
    ],
    hints: [
      {stage: 'kernel', message: String.raw`'kmem' undeclared`, text: '`kmem` is known only in `kernel/kalloc.c`. Count the pages in a function there, `kfreemem`, and let `sys_freemem` call it.'},
      {stage: 'kernel', message: 'undefined reference to `kfreemem', text: '`kfreemem` is called, but no file has that function. Write it in `kernel/kalloc.c`.'},
      {stage: 'kernel', message: String.raw`'sys_freemem' undeclared`, text: '`kernel/syscall.c` uses `sys_freemem` before it knows the name. Add `extern uint64 sys_freemem(void);` to the other `extern` lines above the table.'},
      {stage: 'kernel', message: 'undefined reference to `sys_freemem', text: 'The table in `kernel/syscall.c` names `sys_freemem`, but no file has that function. Write it in `kernel/sysproc.c`.'},
      {stage: 'kernel', message: String.raw`'SYS_freemem' undeclared`, text: '`SYS_freemem` is used, but `kernel/syscall.h` does not define it. Give it the next number that is free: `#define SYS_freemem 22`.'},
      {stage: 'program', message: 'needs SYS_freemem', text: '`user/usys.pl` has `entry("freemem")`, but `kernel/syscall.h` has no `SYS_freemem`, so the stub has no number to put into `a7`. Add `#define SYS_freemem 22`.'},
      {stage: 'program', message: "label 'freemem' already defined", text: '`user/usys.pl` has `entry("freemem")` twice, so it would write two stubs with the same name. Keep one.'},
      {stage: 'program', message: 'Undefined symbol: freemem', text: 'The program `memtest` calls `freemem()`, but there is no stub with that name. Add `entry("freemem");` to `user/usys.pl`.'},
      {stage: 'run', out: 'unknown sys call', text: 'xv6 says `unknown sys call`: the table `syscalls[]` in `kernel/syscall.c` has no function at the number that the stub put into `a7`. Add `[SYS_freemem] sys_freemem,` to the table.'},
      {stage: 'run', out: '^sbrk took 0 pages', file: 'kernel/kalloc.c', source: String.raw`\+\+|\+=\s*1\s*;`, text: '`memtest` shows 0 pages. `kfreemem` counts the pages, but `freemem()` should give bytes: 4096 for each page, as `memtest` divides by 4096. Add `PGSIZE` for each page, or give back the count times `PGSIZE`.'},
      {stage: 'run', out: '^sbrk took 0 pages', text: '`memtest` shows 0 pages: `freemem()` gave the same number before and after `sbrk` took 10 pages. Does `kfreemem` go through the list each time it is called, and give 4096 bytes for each page?'},
      {stage: 'run', out: '^sbrk took 10 pages\\ngave back 0 pages', text: '`sbrk` took 10 pages, but when it gave them back, `freemem()` did not grow. `kfree()` puts a page back on the list: `kfreemem` should see those pages too.'},
      {stage: 'run', out: '^sbrk took (?!10 )-?\\d+ pages', text: '`sbrk` took 10 pages, but `freemem()` changed by another number. It should give 4096 bytes for each page in the list, no more and no less.'},
      {stage: 'panic', message: '^acquire$', text: 'The kernel stopped in `acquire`: it tried to take a lock that it already held. Does `kfreemem` call `release(&kmem.lock);` after the loop, also before every `return`, and call `acquire` only once?'},
      {stage: 'panic', message: '^release$', text: 'The kernel stopped in `release`: it let go of a lock that it did not hold. Call `acquire(&kmem.lock);` before `release(&kmem.lock);`, once each.'},
      {stage: 'panic', where: '^kfreemem', text: 'The kernel stopped inside `kfreemem`: it used an address that it may not use. Does the loop stop when `r` is 0, before it reads `r->next`?'},
    ],
    solution: {
      why: '`kfreemem` counts the pages of the free list while it holds the list\u2019s lock, and `sys_freemem` gives its count to the program. `sbrk`, `fork` and `wait` take pages off the list and put them back, and `freemem()` sees each one.',
      changes: {
        'kernel/kalloc.c': [['\n// Allocate one 4096-byte page of physical memory.\n', '\n// Returns how many bytes of memory are free.\nuint64\nkfreemem(void)\n{\n  struct run *r;\n  uint64 n = 0;\n\n  acquire(&kmem.lock);\n  for(r = kmem.freelist; r; r = r->next)\n    n += PGSIZE;\n  release(&kmem.lock);\n  return n;\n}\n\n// Allocate one 4096-byte page of physical memory.\n']],
        'kernel/defs.h': [['void            kinit(void);\n', 'void            kinit(void);\nuint64          kfreemem(void);\n']],
        'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_freemem 22\n']],
        'kernel/syscall.c': [
          ['extern uint64 sys_uptime(void);\n', 'extern uint64 sys_uptime(void);\nextern uint64 sys_freemem(void);\n'],
          ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_freemem] sys_freemem,\n'],
        ],
        'kernel/sysproc.c': [['// return how many clock tick interrupts have occurred\n', 'uint64\nsys_freemem(void)\n{\n  return kfreemem();\n}\n\n// return how many clock tick interrupts have occurred\n']],
        'user/user.h': [['int uptime(void);\n', 'int uptime(void);\nint freemem(void);\n']],
        'user/usys.pl': [['entry("uptime");\n', 'entry("uptime");\nentry("freemem");\n']],
      },
    },
    pass: 'The kernel now says how much memory it has left. `sbrk` took pages off its free list and gave them back, and the child\u2019s 100 pages came back when its parent waited for it.',
  },
};
