// SPDX-License-Identifier: MIT
// Lesson 8.6: copyout() copies to a program's memory one page at a time, and stops at a page that the
// program does not have. Both parts are copyout()'s loop in kernel/vm.c.
import {c, COPYOUT} from './parts.mjs';

const e = c(`  char *b = sbrk(0) - 4;
  int fd = open("README", 0);
  int n = read(fd, b, 8);
  printf("n %d\\n", n);
  write(1, b, 4);
  printf("|\\n");
`);
const r = c(`  char *b = sbrk(8192) + 4092;
  int fd = open("README", 0);
  int n = read(fd, b, 8);
  b[8] = 0;
  printf("%d %s\\n", n, b);
  char *e = sbrk(0) - 4;
  printf("%d\\n", read(fd, e, 8));
`);

export default {
  id: 'copy',
  title: 'Copied page by page',
  objective: 'Say how the kernel copies bytes into a program\u2019s memory, and what happens at a page that the program does not have.',
  intro: [
    'A program\u2019s pages need not lie side by side in RAM. So when `read` gives bytes to a program, `copyout()` in `kernel/vm.c` copies them a page at a time: it finds each page\u2019s physical address with `walkaddr()`, and copies at most up to the end of that page. These lines are its loop. The `printf` on lines 6 and 7 is new: it prints the address of a page that is not there.',
    'The program `e` reads 8 bytes from the file `README`, which starts with `xv6 is a`, into `b`. `sbrk(0)` gives the end of its memory, so only the first 4 bytes of `b` are in its memory, and the other 4 are past its end.',
    {strong: 'The C here:', text: '`PGROUNDDOWN(dstva)` is the start of the page of `dstva`, so `dstva - va0` is the offset in the page. `memmove(to, from, n)` copies `n` bytes.'},
  ],
  focus: [6, 7],
  program: `  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0){
      printf("no page at %p\\n",
             va0);
      return -1;
    }
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
`,
  kernel: {file: 'kernel/vm.c', from: COPYOUT, programs: [{name: 'e', source: e}], commands: ['e'], limit: 100},
  output: true,
  question: {
    text: 'Then `e` prints what `read` gave back, and writes the 4 bytes of `b` that are in its memory. Below the kernel\u2019s own line, what will `e` show?',
    choices: [
      {value: 'A', output: 'n 4\nxv6 |',
        mistake: 'The kernel copies what fits, and says how much it copied',
        head: 'You chose A, but `read` gave back -1.',
        text: '`copyout()` copied `xv6 ` into the first page, and then found no page for the rest. It gave back -1, and so did `read`.'},
      {value: 'B', label: '`n -1`, and the 4 bytes as they were before',
        mistake: 'The kernel checks every page before it copies a byte',
        head: 'You chose B, but the first 4 bytes were copied.',
        text: '`copyout()` copies a page at a time. It had copied `xv6 ` into the first page before it found that the next page was not there.'},
      {value: 'C', output: 'n -1\nxv6 |', right: true,
        head: 'You chose C. Your guess is right.',
        text: '`copyout()` copied `xv6 ` into the first page, then found no page for the rest, and gave back -1. The bytes that it had copied stayed.'},
    ],
    none: {head: '`read` gave back -1, but `xv6 ` was copied.',
      text: '`copyout()` copied `xv6 ` into the first page, then found no page for the rest, and gave back -1. The bytes that it had copied stayed.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `e`. Then read Output.',
  why: [
    'In the first round, `walkaddr()` found the page of `b`, and `n` was 4: only 4 bytes to the end of that page. `copyout()` copied `xv6 ` there.',
    'In the second round, `dstva` was the start of the next page, the end of `e`\u2019s memory. `walkaddr()` found no page there, so the kernel printed `no page at` with its address, and `copyout()` gave back -1. Then `read` gave back -1 too, though 4 bytes had been copied.',
    'This is the check of lesson {kernel-checks}, made page by page: the kernel does not look at every page first, but finds each one when it gets there.',
    'It must stop at each page\u2019s end, because the next page of the program can be anywhere in RAM. Its physical address comes from a walk of its own. `copyin()`, which copies from a program for `write`, works the same way.',
  ],
  tries: ['Change `return -1;` on line 8 to `return 0;`, and guess what `read` gives back now.'],
  takeaway: '`copyout()` and `copyin()` copy a program\u2019s bytes one page at a time: they find each page with a walk, copy up to its end, and stop with -1 at a page that the program does not have, or may not use. What they copied before that stays.',
  fix: {
    lang: 'c',
    focus: [7],
    goal: ['This `copyout()` copies all the bytes in one go, from the physical address of the first page on. The program `r` asks `sbrk` for two pages, and reads 8 bytes of `README` into `b`: the last 4 bytes of the first page, and the first 4 of the second. Then it prints how many bytes it read, and them. Last, as `e` did, it reads 8 more bytes into the last 4 bytes of its memory, and prints what `read` gives back. The page runs `r` twice, and then `echo hi`. Mend the loop, so that Output shows:', {code: '8 xv6 is a\n-1\n8 xv6 is a\n-1\nhi'},
      {strong: 'The C here:', text: '`b[8] = 0;` ends the text after 8 bytes, so that `%s` prints only them.'}],
    program: `  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
`,
    lab: {file: 'kernel/vm.c', from: COPYOUT, programs: [{name: 'r', source: r}], commands: ['r', 'r', 'echo hi'], limit: 100, expect: ['8 xv6 is a\n-1', '8 xv6 is a\n-1', 'hi'],
      hints: [
        {stage: 'run', command: 'r', out: '^8 xv6 \\n', file: 'kernel/vm.c', source: String.raw`(?<![^])(?![^]*PGSIZE\s*-\s*\(\s*dstva\b)`, text: '`r` shows `xv6 ` and lost `is a`. The copy ran on past the end of the first page, into the RAM after it, which is not `r`\u2019s second page: that page is somewhere else. Copy at most up to the end of each page, and let the loop find the next page.',
          more: 'Set `n = PGSIZE - (dstva - va0);`, the bytes up to the page\u2019s end, and then `if(n > len)` `n = len;`.'},
        {stage: 'panic', where: '^kalloc', file: 'kernel/vm.c', source: String.raw`(?<![^])(?![^]*PGSIZE\s*-\s*\(\s*dstva\b)`, text: 'The kernel stopped in `kalloc()`: the first `r` wrote `is a` past its page, into a free page, where `kalloc()` keeps the address of the next free page. `stval` is that address now: 0x61207369 is the bytes of `is a`. Copy at most up to the end of each page.'},
        {stage: 'run', command: 'r', out: '^8 xv6 \\n', file: 'kernel/vm.c', source: String.raw`\bdstva\s*(?:=\s*dstva\s*\+|\+=)\s*PGSIZE\b`, text: '`r` shows `xv6 ` and lost `is a`. The next round must start at the start of the next page, `va0 + PGSIZE`. `dstva + PGSIZE` lands as far into that page as `dstva` was into its own, so the bytes went to the wrong place of the second page.'},
        {stage: 'run', command: 'r', out: '^-1 ', text: '`read` gave back -1: `copyout()` failed. Does each round still find its page with `walkaddr(pagetable, va0)`, and go on at the next page, `va0 + PGSIZE`?'},
        {stage: 'endless', text: 'A command did not end. Does each round copy to `pa0 + (dstva - va0)`, the place of `dstva` in its page, take `n` off `len`, and stop when `len` is 0?'},
        {stage: 'panic', message: '^init exiting$', text: 'It says `init exiting`: the first program, `init`, could not start the shell. `exec` copies the arguments of `/init` onto its stack with `copyout()`, and that copy failed or went wrong. Does each round copy at most up to the end of its page, `n = PGSIZE - (dstva - va0);` and then `if(n > len)` `n = len;`, and take `n` off `len`?'},
        {stage: 'panic', text: 'The kernel stopped while it copied. Does each round copy at most up to the end of its page, `PGSIZE - (dstva - va0)` bytes, to `pa0 + (dstva - va0)`, and only when `pa0` is not 0?'},
        {stage: 'run', text: 'Each round copies `n` bytes from `src` to `dstva`, at most up to the end of its page: `n = PGSIZE - (dstva - va0);`, then `if(n > len)` `n = len;`. Then it takes `n` off `len`, adds `n` to `src`, and goes on at the next page, `va0 + PGSIZE`.'},
      ]},
    solution: {change: [['    n = len;\n', '    n = PGSIZE - (dstva - va0);\n    if(n > len)\n      n = len;\n']],
      why: 'The next page of the program can be anywhere in RAM, so each round copies only up to the end of its own page, and the next round finds the next page.'},
    pass: 'Each round copies up to the end of its page, and the next page is found by a walk of its own.',
  },
};
