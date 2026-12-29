// SPDX-License-Identifier: MIT
// Lesson 8.1: an address is three indices and an offset. A part of sys_write() in kernel/sysfile.c
// prints the parts of the address that a program gave to write.
import {c, WRITE} from './parts.mjs';

const at = address => c(`  char *a = (char *) ${address};
  write(1, a, 1);
`);
const w = at('0x40201008'), wa = at('0x40201008'), wb = at('0xa092ca10');
// The program to fix: the four parts, with shifts. `shift` is the one of level 1.
const split = (shift = 21) => `  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\\n",
      (p >> 30) & 0x1ff,
      (p >> ${shift}) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
`;

export default {
  id: 'split',
  title: 'An address in four parts',
  objective: 'Cut a program\u2019s address into the three indices and the offset that its page table uses.',
  intro: [
    'A program\u2019s address, such as 0x40201008, is not where its bytes are in the machine\u2019s memory. The page table of its process turns it into a physical address: a place in RAM. To do that, the address is first cut into parts.',
    'These lines are in `sys_write()` in `kernel/sysfile.c`, where `p` is the address that a program gave to `write`. Lines 1 to 4 are new: for the program `w`, they print the parts that `PX(2, p)`, `PX(1, p)`, `PX(0, p)` and `p & 0xfff` give.',
    {strong: 'The C here:', text: '`kernel/riscv.h` defines `PX(level, va)` as `(va >> (12 + 9*level)) & 0x1ff`. `>>` shifts the bits right, so the lowest ones drop off, and `& 0x1ff` keeps the lowest 9 bits of what is left: 0x1ff is 511, nine bits of ones. `p & 0xfff` keeps the lowest 12 bits of `p`.'},
  ],
  focus: [1, 2, 3, 4],
  program: `  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\\n",
      PX(2, p), PX(1, p),
      PX(0, p), p & 0xfff);
  return filewrite(f, p, n);
`,
  kernel: {file: 'kernel/sysfile.c', from: WRITE, programs: [{name: 'w', source: w}], commands: ['w'], limit: 100},
  output: true,
  question: {
    text: '`w` gives `write` the address 0x40201008. In bits, 0x40201008 is 2^30 + 2^21 + 2^12 + 8. What will the kernel print?',
    choices: [
      {value: 'A', output: '64 32 16 8',
        mistake: 'Each part is a byte, two hex digits of the address',
        head: 'You chose A, but the parts are not bytes.',
        text: 'Each index has 9 bits, and the offset 12, so the parts do not follow the hex digits. 0x40201008 has one bit set in each index.'},
      {value: 'B', output: '1 1 1 8', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Bits 30, 21 and 12 are each the lowest bit of one index, so each index is 1, and the lowest 12 bits hold 8.'},
      {value: 'C', label: 'Nothing: the program has no page there, so the kernel refuses the address first',
        mistake: 'The kernel checks an address before it looks at its parts',
        head: 'You chose C, but the kernel printed the parts.',
        text: 'The kernel cuts the address into parts to find its page. The check that refuses it comes after, when the parts lead to no page.'},
    ],
    none: {head: 'The kernel printed `1 1 1 8`.',
      text: 'Bits 30, 21 and 12 are each the lowest bit of one index, so each index is 1, and the lowest 12 bits hold 8.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `w`. Then read Output.',
  why: [
    'The address has 39 bits that count, in four parts:',
    {table: {head: ['Bits', 'Part', 'Here'], rows: [
      ['30 to 38', 'the index for level 2', '1'],
      ['21 to 29', 'the index for level 1', '1'],
      ['12 to 20', 'the index for level 0', '1'],
      ['0 to 11', 'the offset in the page', '8'],
    ]}},
    'The offset has 12 bits because a page has 4096 bytes, 2^12. Each index has 9 bits because a page of the page table holds 512 entries, 2^9, of 8 bytes each: one page. The next lesson follows the three indices through the table.',
    'Every address of a program is below `MAXVA`, 2^38, so the bits above bit 38 are 0. The processor\u2019s scheme, Sv39, has 39 bits; xv6 uses one less.',
    '`w` has no page at 0x40201008, so `write` wrote nothing, as in lesson {kernel-checks}. The kernel found that out with these parts: they led to no page.',
  ],
  tries: ['Change `PX(0, p)` on line 4 to `PX(0, p + 4096)`: the same place, one page further on. Guess which number changes.'],
  takeaway: 'A program\u2019s address is cut into three indices of 9 bits, one for each level of the page table, and an offset of 12 bits into the page. `PX(level, va)` gives the index for a level.',
  fix: {
    lang: 'c',
    focus: [3, 4, 5, 6],
    goal: ['These lines print the four parts with shifts, not with `PX`. The page runs `wa`, which writes from 0x40201008, and `wb`, which writes from 0xa092ca10. One part comes out wrong. Mend it, so that Output shows:', {code: '1 1 1 8\n2 260 300 2576'},
      {strong: 'The C here:', text: '`p >> 12` shifts `p` right by 12 bits: its lowest 12 bits drop off. `& 0x1ff` then keeps the lowest 9 bits of what is left.'}],
    program: split(20),
    lab: {file: 'kernel/sysfile.c', from: WRITE, programs: [{name: 'wa', source: wa}, {name: 'wb', source: wb}], commands: ['wa', 'wb'], limit: 100, expect: ['1 1 1 8', '2 260 300 2576'],
      hints: [
        {stage: 'boot', file: 'kernel/sysfile.c', source: String.raw`(?<![^])(?![^]*\bname\s*\[\s*0\s*\]\s*==\s*'w')`, text: 'The kernel printed parts for every `write`, also those of `init` and the shell, and the shell did not come back in time. Keep line 1, `if(myproc()->name[0] == \'w\')`, so that only `wa` and `wb` print.'},
        {stage: 'run', out: '^\\n?$', text: 'The kernel printed nothing here. Keep line 1, `if(myproc()->name[0] == \'w\')`, and the `printf` below it.'},
        {stage: 'run', command: 'wa', out: '^1 2 1 8\\n?$', file: 'kernel/sysfile.c', source: String.raw`\(\s*p\s*>>\s*20\s*\)`, text: 'The index for level 1 came out 2, not 1. Below it are the 12 bits of the offset and the 9 bits of the index for level 0. How far must `p` shift for both to drop off?',
          more: 'Shift by 12 + 9 = 21: `(p >> 21) & 0x1ff`.'},
        {stage: 'run', out: '^\\d+ \\d+ \\d+ (?!(?:8|2576)\\n?$)', text: 'The last number, the offset, is not right. A page has 4096 bytes, so the offset is the lowest 12 bits: `p & 0xfff`.'},
        {stage: 'run', out: '^(?!1 |2 )', text: 'The first number, the index for level 2, is not right. It is the highest 9 bits: shift by 12 + 9 + 9 = 30, and keep 9 bits with `& 0x1ff`.'},
        {stage: 'run', out: '^\\d+ \\d+ (?!1 |300 )', text: 'The third number, the index for level 0, is not right. It is the 9 bits just above the 12 of the offset: `(p >> 12) & 0x1ff`.'},
        {stage: 'run', text: 'Each index has 9 bits, above the 12 bits of the offset: shift by 12, 21 and 30, and keep 9 bits of each with `& 0x1ff`. Keep `p & 0xfff` for the offset.'},
      ]},
    solution: {change: [['(p >> 20)', '(p >> 21)']],
      why: 'The index for level 1 starts at bit 21, above the 12 bits of the offset and the 9 of the index for level 0.'},
    pass: 'Each part is in its place: 9 bits for each index, above the 12 bits of the offset.',
  },
};
