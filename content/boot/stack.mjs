// SPDX-License-Identifier: MIT
// Lesson 9.2: C needs a stack first. kernel/entry.S, the first code that runs, points sp at the top
// of the stack of its processor in stack0, before it calls start(). main() runs on that stack.
import {BANNER, ENTRY} from './parts.mjs';

// The course's copy of entry.S's lines, with what adds 1 to the processor's number.
const entry = (add = '        addi a1, a1, 1\n') => `        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
${add}        mul a0, a0, a1
        add sp, sp, a0
`;
// The lines that give each processor the top of its own 4096 bytes: 4096 in a0, the number in a1 plus 1
// (once), then the product, then the sum. entry.S is read with its comments, which start with #.
const FOUR = String.raw`(?:1024\s*\*\s*4|4\s*\*\s*1024|4096|0x1000)[ \t]*(?:#[^\n]*)?\n`;
const SHAPE = String.raw`(?<![^])(?=[^]*\bla\s+sp\s*,\s*stack0\b[^]*\badd\s+sp\s*,\s*sp\s*,\s*a0\b)(?=[^]*\bli\s+a0\s*,\s*${FOUR}[^]*\bmul\s+a0\s*,\s*a0\s*,\s*a1\b)(?=[^]*\bcsrr\s+a1\s*,\s*mhartid\b[^]*\baddi\s+a1\s*,\s*a1\s*,\s*1\b[^]*\bmul\s+a0\s*,\s*a0\s*,\s*a1\b[^]*\badd\s+sp\s*,\s*sp\s*,\s*a0\b[^]*\bcall\s+start\b)(?![^]*\baddi\s+a1[^]*\baddi\s+a1)(?![^]*\bmul\s+a0[^]*\bmul\s+a0)(?![^]*\badd\s+sp[^]*\badd\s+sp)`;
// A kernel that did not reach the shell, whose lines leave sp at stack0 for processor 0.
const LOW = String.raw`(?<![^])(?![^]*\baddi\s+a1\s*,\s*a1\s*,\s*1\b)`;

export default {
  id: 'stack',
  title: 'A stack before C',
  objective: 'Say why the kernel sets up a stack before its first C function, and where that stack is.',
  intro: [
    'A C function keeps its local variables on a stack, at the address in the register `sp`, the stack pointer. So before any C can run, something must point `sp` at memory set aside for a stack. In xv6 that is `kernel/entry.S`, a few lines of assembly that the machine runs first, at 0x80000000. They point `sp` into `stack0`, an array of 4096 bytes for each processor, and call `start()`, which goes on to `main()` on the same stack.',
    'These lines are near the start of `main()`. Lines 2 to 6 are new: they print where `main()`\u2019s local variable `x` is, and where `stack0` starts.',
    {strong: 'The C here:', text: '`extern char stack0[];` says that `stack0` is an array that another file defines: `kernel/start.c`. `&x` is the address of `x`.'},
  ],
  focus: [2, 3, 4, 5, 6],
  program: `    printf("\\n");
    int x = 1;
    extern char stack0[];
    printf("x      %p\\n", &x);
    printf("stack0 %p\\n",
           stack0);
    kinit(); // the allocator
`,
  kernel: {file: 'kernel/main.c', from: BANNER, commands: [], limit: 100, boot: true},
  output: true,
  question: {
    text: 'xv6 starts with these lines. This machine has one processor, number 0, so `main()` runs on the first 4096 bytes of `stack0`. Where is `x`?',
    choices: [
      {value: 'A', label: 'At the start of `stack0`, in its first bytes',
        mistake: 'A stack fills from its lowest address up',
        head: 'You chose A, but `x` is near the other end.',
        text: '`x` is 4096 bytes up, less a few: near the top of the first 4096 bytes. The stack started there and grows down.'},
      {value: 'B', label: 'Near `stack0` + 4096, the top of its first 4096 bytes', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`sp` started at the top of those 4096 bytes, and the stack grows down from there. `x` is a few bytes below the top.'},
      {value: 'C', label: 'Far from `stack0`, in a page that `kalloc()` gave the kernel',
        mistake: 'The kernel takes its own memory from the allocator',
        head: 'You chose C, but `x` is in `stack0`.',
        text: '`main()` runs on the stack that `entry.S` set up in `stack0`, an array of the kernel\u2019s own. The allocator has not even started yet: `kinit()` comes on line 7.'},
    ],
    none: {head: 'Output showed `x` a few bytes below `stack0` + 4096.',
      text: '`sp` started at the top of those 4096 bytes, and the stack grows down from there.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output, and take the address of `stack0` from the address of `x`.',
  why: [
    '`x` is 0xfdc above `stack0`: 36 bytes below `stack0` + 4096. These are the lines of `entry.S` that set `sp`, for processor number `mhartid`:',
    {code: entry()},
    {list: [
      '`la sp, stack0` puts the address of `stack0` in `sp`.',
      '`li a0, 1024*4` puts 4096 in `a0`, and `csrr a1, mhartid` the processor\u2019s number in `a1`: 0 here.',
      '`addi a1, a1, 1` adds 1, `mul` multiplies, and `add` adds: `sp` = `stack0` + 4096 \u00d7 (number + 1).',
    ]},
    'So processor 0 starts with `sp` at the top of its 4096 bytes. Each call and each local variable takes room below `sp`: the stack grows down, towards `stack0`. The bytes above `x` hold what `start()` and `main()` keep on the stack, such as where to return to.',
    'Nothing could run in C before these lines, because no register pointed at memory set aside for a stack. That is why they are in assembly. Each processor has its own 4096 bytes, as two processors cannot share one stack; this machine has one.',
  ],
  tries: ['Add `int y = 2;` and `printf("y      %p\\n", &y);` below line 4, and run it. Guess first: is `y` above or below `x`?'],
  takeaway: 'C needs a stack before its first function runs. `entry.S` points `sp` at the top of its processor\u2019s 4096 bytes of `stack0`, and the stack grows down from there.',
  fix: {
    lang: 'c',
    focus: [3, 4, 5],
    goal: ['These are the lines of `kernel/entry.S` that set `sp`, with one line gone. xv6 starts, but never reaches the shell: Output stays empty. Mend them, so that the page can type `echo hi` at its shell, and Output shows:', {code: 'hi'},
      {strong: 'The assembly here:', text: '`la sp, stack0` puts the address of `stack0` in `sp`. `li a0, 1024*4` puts 4096 in `a0`, and `csrr a1, mhartid` the processor\u2019s number, 0 here, in `a1`. `mul a0, a0, a1` sets `a0` to `a0` \u00d7 `a1`, and `add sp, sp, a0` adds `a0` to `sp`. `addi a1, a1, 1` would add 1 to `a1`.'}],
    program: entry(''),
    lab: {file: 'kernel/entry.S', from: ENTRY, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/entry.S', source: SHAPE, text: 'Output is right, but these lines do not give each processor the top of its own 4096 bytes. That shows only on a machine with more than one: `sp` = `stack0` + 4096 \u00d7 (number + 1). Keep 4096 in `a0`, add 1 to the number in `a1` once, with `addi a1, a1, 1`, then `mul a0, a0, a1` and `add sp, sp, a0`.'},
      ],
      hints: [
        {stage: 'boot', file: 'kernel/entry.S', source: LOW, text: 'It did not reach the shell. For processor 0, these lines leave `sp` at `stack0`: the lowest address of its stack. A stack grows down, so `start()` stored its first values below `stack0`, over other variables of the kernel. Where must `sp` start?',
          more: 'Processor 0\u2019s stack is the 4096 bytes from `stack0` up, so `sp` must start at their top: `stack0` + 4096 \u00d7 (number + 1). Add `addi a1, a1, 1` after `csrr a1, mhartid`.'},
        {stage: 'boot', text: '`sp` must be `stack0` + 4096 \u00d7 (`mhartid` + 1) before `call start`: the top of this processor\u2019s 4096 bytes.'},
      ]},
    solution: {change: [['        csrr a1, mhartid\n', '        csrr a1, mhartid\n        addi a1, a1, 1\n']],
      why: 'A stack grows down, so `sp` starts at the top of the processor\u2019s 4096 bytes, `stack0` + 4096 \u00d7 (number + 1), not at their bottom.'},
    pass: '`sp` starts at the top of the stack of processor 0, so C can run.',
  },
};
