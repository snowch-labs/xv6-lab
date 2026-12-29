// SPDX-License-Identifier: MIT
// Lesson 15.2: a segment can take more bytes in memory (memsz) than in its file (filesz): the rest is
// the BSS, which must start as zeros. The example reads memsz bytes from the file, so the shell's malloc
// pointer holds bytes of the file; the fix is uvmalloc() without its memset, so new pages hold kalloc's 5s.
import {c, SEGMENT, NEW_PAGE} from './parts.mjs';

const START = String.raw`\buvmalloc\s*\([^)]*\)\s*\{`;
const BODY = String.raw`${START}(?:(?!\n\})[^])*`;
// A program that counts the zeros of a page that sbrk gives: every byte of a new page must be 0.
const pg = c(`  char *p = sbrk(4096);
  int n = 0;
  for (int i = 0; i < 4096; i++)
    if (p[i] == 0)
      n++;
  printf("zeros %d\\n", n);
`);

export default {
  id: 'bss',
  title: 'More memory than file',
  objective: 'Say why a segment can need more memory than its file holds, and where the rest of its bytes come from.',
  intro: [
    'A segment\u2019s program header gives two sizes: `filesz`, the bytes of the segment in the file, and `memsz`, the bytes it takes in memory. For `echo` they are 0x1070 and 0x1088. `uvmalloc()` gives the process new pages up to `vaddr + memsz`, and `loadseg()` reads bytes from the file into them.',
    'These lines end the loop of `exec()` in `kernel/exec.c`. On line 11, `loadseg()` now reads `memsz` bytes from the file, not `filesz`.',
  ],
  focus: [11],
  program: `    uint64 sz1;
    sz1 = uvmalloc(pagetable, sz,
            ph.vaddr + ph.memsz);
    if(sz1 == 0)
      goto bad;
    sz = sz1;
    if(ph.vaddr % PGSIZE != 0)
      goto bad;
    if(loadseg(pagetable,
         ph.vaddr, ip, ph.off,
         ph.memsz) < 0)
      goto bad;
`,
  kernel: {file: 'kernel/exec.c', from: SEGMENT, commands: ['echo hi'], limit: 100},
  output: true,
  question: {
    text: 'xv6 starts with these lines, so they load `init`, the shell and every program after them. The page types `echo hi`. What happens?',
    choices: [
      {value: 'A', output: 'hi',
        mistake: 'A file holds zeros after a segment, for the variables that start as 0',
        head: 'You chose A, but no `hi` showed: a process stopped with a fault.',
        text: 'The bytes after the segment in the file are not zeros. They went into memory where a variable that must start as 0 lives, and the program that used it stopped.'},
      {value: 'B', output: 'exec echo failed',
        mistake: 'The file ends where the segment ends',
        head: 'You chose B, but `exec` did not fail: a process stopped with a fault.',
        text: 'The file goes on after the segment, so `loadseg()` found enough bytes to read. They went into memory where a variable that must start as 0 lives, and the program that used it stopped.'},
      {value: 'C', label: 'A process stops with a fault: a variable that must start as 0 holds bytes of the file', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'The bytes after the segment in the file went into memory where a variable that must start as 0 lives, and the program that used it stopped.'},
    ],
    none: {head: 'A process stopped with a fault, and no `hi` showed.',
      text: 'The bytes after the segment in the file went into memory where a variable that must start as 0 lives, and the program that used it stopped.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and types `echo hi`. Then read Output.',
  why: [
    'The bytes from `filesz` to `memsz` are the BSS: the global and static variables that start as 0. A file does not store their zeros; the header says only how many bytes they take.',
    'Line 11 read `memsz` bytes, so the BSS got whatever came next in the file. The shell itself was loaded this way when xv6 started. Its `malloc()` keeps a pointer, `freep`, in its BSS, and 0 there means \u201cno free memory yet\u201d. It held the file\u2019s next bytes instead: 00 00 00 72 69 73 63 76, the start of a section that names the processor, `riscv`.',
    'For each line, the shell forks a child to run it, and the child, process 3, called `malloc()` and loaded from the address in `freep`. `stval` shows those bytes, with the first one lowest; `scause` 0xd is a load from an address that the page table does not map. `echo` never ran.',
    'xv6\u2019s own line reads only `filesz` bytes. `uvmalloc()` has made new pages up to `memsz`, and a new page holds zeros, so the rest of the segment stays 0.',
    'The programs that these pages build for you are made another way: your code goes into a ready-made program file with room for it, so your variables are bytes of that file. xv6\u2019s own programs, such as the shell and `echo`, have a BSS.',
  ],
  tries: ['Change `ph.memsz` on line 11 back to `ph.filesz`, and run it.'],
  takeaway: 'A segment can take more bytes in memory, `memsz`, than in its file, `filesz`: the rest is the BSS, variables that start as 0. `exec` reads only `filesz` bytes into new pages that hold zeros, so the rest is 0.',
  fix: {
    lang: 'c',
    focus: [6],
    goal: ['These lines are in `uvmalloc()` in `kernel/vm.c`: they take each new page that `exec` asks for, for a segment and for the stack, and that `sbrk` asks for. `kalloc()` gives a page full of the byte 5. Now the shell\u2019s child stops at the first command. Mend the lines, so that the page can type `echo hi` and `bssprobe`, an xv6 program whose array of 4096 bytes is all BSS, and which prints its first byte, and `pg`, which counts the zeros in a page that `sbrk` gives. Output shows:', {code: 'hi\nBSS byte=0\nzeros 4096'},
      {strong: 'The C here:', text: '`memset(d, b, n)` sets the `n` bytes at the address `d` to the value `b`. `PGSIZE` is 4096, the size of a page.'}],
    program: `    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      return 0;
    }
`,
    lab: {file: 'kernel/vm.c', from: NEW_PAGE, programs: [{name: 'pg', source: pg}], commands: ['echo hi', 'bssprobe', 'pg'], limit: 100, expect: ['hi', 'BSS byte=0', 'zeros 4096'],
      require: [
        {file: 'kernel/vm.c', source: String.raw`${BODY}\bif\s*\(\s*(?:mem\s*==\s*0|!\s*mem|0\s*==\s*mem)\s*\)\s*\{[^}]*\breturn\s+0\s*;`, text: 'Output is right, but keep the test as xv6 has it: when no memory is left, `kalloc()` gives back 0, and `uvmalloc()` gives back what it made and returns 0.'},
        {file: 'kernel/vm.c', source: String.raw`${START}(?!(?:(?!\bmem\s*==\s*0|\b0\s*==\s*mem\b|!\s*mem\b|\n\})[^])*\bmemset\s*\()`, text: 'Output is right, but `memset()` comes before the test of `mem == 0`. When no memory is left, `kalloc()` gives back 0, and `memset()` would write over address 0. Set the page to zeros after the test.'},
      ],
      hints: [
        {stage: 'run', out: '0x0505050505050505', file: 'kernel/vm.c', source: String.raw`^(?<![^])(?![^]*${BODY}\bmemset\s*\()`, text: 'Process 3, the shell\u2019s child, stopped at a load from 0x0505050505050505: the shell\u2019s `malloc()` pointer, in its BSS, held the byte 5 that `kalloc()` fills a page with, not 0. Nothing in `uvmalloc()` sets the page\u2019s bytes.',
          more: 'Set the whole page to zeros after `kalloc()`: `memset(mem, 0, PGSIZE);`.'},
        {stage: 'run', out: '0x0505050505050505', file: 'kernel/vm.c', source: String.raw`${BODY}\bif\s*\(\s*(?:mem\s*==\s*0|!\s*mem|0\s*==\s*mem)\s*\)\s*\{[^}]*\bmemset\s*\(`, text: 'The new pages still hold the byte 5: `memset()` is inside the test of `mem == 0`, so it runs only when there is no page. Put it after the test\u2019s `}`.'},
        {stage: 'run', command: 'pg', out: '^zeros', text: 'Some bytes of a page that `sbrk` gave are not 0: `uvmalloc()` must set all 4096 bytes of each new page to 0.'},
        {stage: 'run', out: '0x05|BSS byte=5', text: 'Some bytes of a new page still hold 5, the byte that `kalloc()` fills a page with. Set all 4096 bytes to 0: `memset(mem, 0, PGSIZE);`.'},
        {stage: 'run', out: 'usertrap', text: 'A process stopped with a fault. Does each new page get `memset(mem, 0, PGSIZE);` after `kalloc()`, and only when `mem` is not 0?'},
        {stage: 'panic', text: 'The kernel stopped. Keep the test of `mem == 0`, and set the page to zeros only after it: `memset(mem, 0, PGSIZE);`.'},
        {stage: 'boot', text: 'It did not reach the shell. Set each new page to zeros after the test of `mem == 0`: `memset(mem, 0, PGSIZE);`.'},
      ]},
    solution: {change: [['      return 0;\n    }\n', '      return 0;\n    }\n    memset(mem, 0, PGSIZE);\n']],
      why: 'A new page must hold zeros, so that the BSS of a segment, and the memory that `sbrk` gives, start as 0.'},
    pass: 'Each new page now holds zeros, and so does the BSS of every program.',
  },
};
