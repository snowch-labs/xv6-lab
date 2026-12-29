// SPDX-License-Identifier: MIT
// Lesson 9.4: the allocator hands out pages. kinit() gives kfree() every whole page from the end of
// the kernel to PHYSTOP, each page goes to the front of the free list, and kalloc() takes from the
// front: the highest page first.
import {KINIT, FREERANGE} from './parts.mjs';

// freerange() in kernel/kalloc.c, with its first address as given.
const range = start => `  p = ${start};
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
`;
// freerange() as the learner has it: from its own `{` to the `}` that starts a line.
const BODY = String.raw`\bfreerange\s*\([^)]*\)\s*\{(?:(?!\n\})[^])*`;

export default {
  id: 'allocator',
  title: 'Pages from a list',
  objective: 'Say where `kalloc()` finds a page, and which page it gives first.',
  intro: [
    'The kernel needs whole pages of 4096 bytes: for page tables, kernel stacks, pipes, and the memory of programs. `kalloc()` in `kernel/kalloc.c` gives one, and `kfree()` takes one back. As xv6 starts, `kinit()` gives the allocator all the RAM that the kernel itself does not take: every whole page from `end`, where the kernel ends, up to `PHYSTOP`, 0x81015000.',
    'These lines are just after `kinit()` in `main()`. Lines 2 to 7 are new: they take two pages, print their addresses, and give them back.',
  ],
  focus: [2, 3, 4, 5],
  program: `    kinit(); // the allocator
    char *a = kalloc();
    char *b = kalloc();
    printf("%p\\n", a);
    printf("%p\\n", b);
    kfree(b);
    kfree(a);
`,
  kernel: {file: 'kernel/main.c', from: KINIT, commands: [], limit: 100, boot: true},
  output: true,
  question: {
    text: 'xv6 starts with these lines. Which pages are `a` and `b`?',
    choices: [
      {value: 'A', label: 'The first two pages after `end`, low in the RAM',
        mistake: 'An allocator hands out memory from the bottom up',
        head: 'You chose A, but they are the two highest pages.',
        text: '`kalloc()` takes the page at the front of its list, and the last page that went in was the highest one.'},
      {value: 'B', output: '0x0000000081014000\n0x0000000081013000', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The last page that went into the list was the highest, just below `PHYSTOP`, and `kalloc()` takes from the front.'},
      {value: 'C', output: '0x0000000080000000\n0x0000000080001000',
        mistake: 'All of the RAM is free when the machine starts',
        head: 'You chose C, but those pages hold the kernel.',
        text: 'The kernel\u2019s code and data start at 0x80000000 and run to `end`. Only the pages above `end` are in the allocator\u2019s list.'},
    ],
    none: {head: '`a` was 0x81014000 and `b` 0x81013000: the two highest pages.',
      text: 'The last page that went into the list was the highest, just below `PHYSTOP`, and `kalloc()` takes from the front.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output.',
  why: [
    '`kinit()` calls `freerange(end, PHYSTOP)`. It rounds `end` up to the next multiple of 4096, and calls `kfree()` on each page from there up to `PHYSTOP`, in order.',
    '`kfree()` fills the page with the byte 1, and puts the page at the front of the list of free pages, `kmem.freelist`. The list needs no memory of its own: the first 8 bytes of each free page hold the address of the next one.',
    '`kalloc()` takes the page at the front of the list, fills it with the byte 5, and gives back its address. So the first page that it gave, `a`, was the last one freed: 0x81014000, the highest. `b` was the one below it. The bytes 1 and 5 are there so that code that uses a page it should not have finds nonsense, not old data.',
    '`kfree(b)` and `kfree(a)` put both back at the front, so the list was as before. The kernel\u2019s root page table in lesson {paging-on}, 0x81014000, was the next page that `kalloc()` gave.',
  ],
  tries: ['Add `printf("%p\\n", kalloc());` below line 7, and run it. Guess first: which page does it print?'],
  takeaway: '`kalloc()` gives whole pages of 4096 bytes from a list of free pages, and `kfree()` puts a page back at its front. `kinit()` fills the list with every page from the end of the kernel to `PHYSTOP`.',
  fix: {
    lang: 'c',
    focus: [1],
    goal: ['These lines of `freerange(pa_start, pa_end)` should give `kfree()` every whole page from `pa_start` to `pa_end`. `kinit()` calls it with `end` and `PHYSTOP`. Now xv6 stops with `panic: kfree` as it starts. Mend the lines, so that xv6 starts and the page can type `echo hi` at its shell. Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`PGROUNDUP(a)` gives the first multiple of 4096 at or above `a`, and `PGROUNDDOWN(a)` the last one at or below it. `(char*)` and `(uint64)` make the same address a pointer or a number.'}],
    program: range('(char*)pa_start'),
    lab: {file: 'kernel/kalloc.c', from: FREERANGE, commands: ['echo hi'], limit: 100, expect: ['hi'],
      hints: [
        {stage: 'panic', file: 'kernel/kalloc.c', source: String.raw`${BODY}\bPGROUNDDOWN\b`, text: '`kfree()` refused a page below `end`: rounded down, the first page starts in the kernel\u2019s own data. Round `pa_start` up instead.'},
        {stage: 'panic', file: 'kernel/kalloc.c', source: String.raw`${BODY}\bp\s*=\s*\(\s*char\s*\*\s*\)\s*pa_start\s*;`, text: '`kfree()` panicked: it takes only the address of a whole page, a multiple of 4096. `pa_start` is `end`, where the kernel ends, and that is not at the start of a page. Which address should the first page have?',
          more: 'Start at the first page that lies wholly above `end`: `p = (char*)PGROUNDUP((uint64)pa_start);`.'},
        {stage: 'panic', text: '`kfree()` panicked. Each page that it gets must start at a multiple of 4096, at or above `end`, and end at or below `PHYSTOP`. Start at `(char*)PGROUNDUP((uint64)pa_start)`, and step by `PGSIZE`.'},
        {stage: 'boot', text: 'It did not reach the shell. Give `kfree()` every page from `PGROUNDUP((uint64)pa_start)` to `pa_end`, one by one, with `p += PGSIZE`.'},
      ]},
    solution: {change: [['  p = (char*)pa_start;\n', '  p = (char*)PGROUNDUP(\n        (uint64)pa_start);\n']],
      why: 'The kernel ends in the middle of a page, so the first free page starts at the next multiple of 4096 above `end`.'},
    pass: 'The allocator gets every whole page between the kernel and `PHYSTOP`.',
  },
};
