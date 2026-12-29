// SPDX-License-Identifier: MIT
// Lesson 13.5: the bitmap has one bit for each block of the disk, 1 when it is used. balloc() tests the
// bits from block 0 up and takes the first block whose bit is 0; bfree() clears the block's bit, and
// only that bit.
import {BALLOC_LOOP, BFREE} from './parts.mjs';

// The body of bfree() as the learner has it: from the function's own `{` to the `}` that starts a line.
const BODY = String.raw`\bbfree\s*\([^)]*\)\s*\{(?:(?!\n\})[^])*`;
const BYTE = String.raw`\bbp\s*->\s*data\s*\[\s*bi\s*/\s*8\s*\]`;
// The block's bit cleared, and no other: `&= ~m`, or `^= m` after the test that the bit is 1.
const CLEARS = String.raw`${BYTE}\s*(?:&=\s*~\s*(?:m\b|\(\s*m\s*\)|\(\s*1\s*<<\s*\(\s*bi\s*%\s*8\s*\)\s*\))|\^=\s*m\b|-=\s*m\b|=\s*${BYTE}\s*&\s*~\s*(?:m\b|\(\s*m\s*\)))`;
const free = clear => `  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
${clear}  log_write(bp);
  brelse(bp);
`;

export default {
  id: 'bitmap',
  title: 'One bit for each block',
  objective: 'Find a block\u2019s bit in the bitmap, and say how the kernel finds a free block.',
  intro: [
    'Block 45 of the disk is the bitmap: one bit for each of the disk\u2019s 1000 blocks, 1 when the block is used, 0 when it is free. Byte 0 holds the bits of blocks 0 to 7, byte 1 those of blocks 8 to 15, and so on. When a file needs a new block, `balloc()` in `kernel/fs.c` finds a free one.',
    'These lines are the loop of `balloc()` over the bits of the bitmap block, `bp`. Lines 5 and 6 are new: when it finds a free block, they print how many bits the loop has tested.',
    {strong: 'The C here:', text: '`1 << (bi % 8)` is a number with one bit set: bit 0 to 7 of a byte. `x & m` keeps only that bit of `x`, and `x |= m` sets it.'},
  ],
  focus: [5, 6],
  program: `  for(bi = 0; bi < BPB &&
      b + bi < sb.size; bi++){
    m = 1 << (bi % 8);
    if((bp->data[bi/8] & m)==0){
      printf("tested %d bits\\n",
             bi + 1);
      bp->data[bi/8] |= m;
      log_write(bp);
      brelse(bp);
      bzero(dev, b + bi);
      return b + bi;
    }
  }
`,
  kernel: {file: 'kernel/fs.c', from: BALLOC_LOOP, commands: ['echo hi > f', 'echo hi > g'], limit: 100},
  output: true,
  question: {
    text: '`echo hi > f` makes a file of 3 bytes, which needs one block. How many bits does `balloc()` test to find it?',
    choices: [
      {value: 'A', output: 'tested 1 bits',
        mistake: 'The kernel keeps the next free block ready, as with a list',
        head: 'You chose A, but it tested 257 bits.',
        text: 'The bitmap keeps no list and no place to start. `balloc()` tests the bits from block 0 up, and blocks 0 to 255 were in use.'},
      {value: 'B', output: 'tested 1000 bits',
        mistake: 'The kernel looks at the whole disk before it chooses',
        head: 'You chose B, but it tested 257 bits.',
        text: '`balloc()` stops at the first bit that is 0, and takes that block. Blocks 0 to 255 were in use, so block 256 was the first free one.'},
      {value: 'C', label: 'Each bit from block 0 up, to the first one that is 0', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'Blocks 0 to 255 were in use, so it tested 257 bits and took block 256.'},
    ],
    none: {head: 'It tested 257 bits.',
      text: '`balloc()` tests the bits from block 0 up, and takes the first block whose bit is 0. Blocks 0 to 255 were in use, so it took block 256.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and types `echo hi > f` and `echo hi > g`. Then read Output.',
  why: [
    'The bits of blocks 0 to 45 are 1: those blocks hold the file system\u2019s own records. The files and directories that are on the disk took blocks 46 to 255. So `balloc()` tested the bits of blocks 0 to 256, and took 256, the first one that was free. For `g` it tested one bit more, and took 257.',
    'The bit of block `n` is in byte `n / 8`, at place `n % 8`: block 256 is bit 0 of byte 32. Line 7 sets it, and `log_write()` puts the changed bitmap block in the log, which Chapter 14 is about. Then `bzero()` fills the new block with zeros, so that the file gets none of the bytes that the block held before.',
    'With one bit for each block, one block of 1024 bytes has 8192 bits, enough for a disk of 8192 blocks. The loop stops at `sb.size`, 1000: the last block of this disk is 999, and the bits after it stand for no block.',
    '`bfree()` gives a block back: it clears the block\u2019s bit, and no other. From then on, the next `balloc()` can take it again.',
  ],
  tries: ['Start the loop at `bi = 300`, and run it. Guess first: what do the two lines say now, and which blocks do `f` and `g` get?'],
  takeaway: 'The bitmap has one bit for each block of the disk: 1 when it is used, 0 when it is free. Block `n`\u2019s bit is bit `n % 8` of byte `n / 8`. `balloc()` takes the first free block from block 0 up, and `bfree()` clears that block\u2019s bit alone.',
  fix: {
    lang: 'c',
    focus: [6],
    goal: ['These lines are the body of `bfree(dev, b)`: it should mark block `b` as free in the bitmap. The page makes two files, `a` and `b`, of one block each, removes `a`, makes `c`, and shows `b`. Now `b` shows `x`, which was written to `c`. Mend `bfree()`, so that it clears only the bit of block `b`. Output shows:', {code: '$ echo hello > a\n$ echo hi > b\n$ rm a\n$ echo x > c\n$ cat b\nhi'},
      {strong: 'The C here:', text: '`~m` turns every bit of `m` over: 1 becomes 0, and 0 becomes 1. `x &= y` keeps only the bits of `x` that are 1 in `y` too.'}],
    program: free('  bp->data[bi/8] &= m; // clear\n'),
    lab: {file: 'kernel/fs.c', from: BFREE, commands: ['echo hello > a', 'echo hi > b', 'rm a', 'echo x > c', 'cat b'], limit: 100, expect: ['', '', '', '', 'hi'],
      require: [
        {file: 'kernel/fs.c', source: String.raw`${BODY}${CLEARS}`, text: 'Output is right, but `bfree()` should clear exactly the bit of block `b`, in its byte: `bp->data[bi/8] &= ~m;`. Another bit cleared marks a used block free; a bit left at 1 keeps a free block from ever being used again.'},
        {file: 'kernel/fs.c', source: String.raw`${BODY}\bbi\s*=\s*b\s*%\s*BPB\s*;`, text: 'Output is right, but keep `bi = b % BPB;`: it is the place of block `b`\u2019s bit in its bitmap block. Without it, `bi` holds whatever was there before.'},
        {file: 'kernel/fs.c', source: String.raw`${BODY}\blog_write\s*\(\s*bp\s*\)\s*;(?:(?!\n\})[^])*\bbrelse\s*\(\s*bp\s*\)`, text: 'Output is right, but keep the end of `bfree()` as it was: `log_write(bp);`, which puts the changed bitmap block in the log, and then `brelse(bp);`. A block that is not logged never reaches the disk, and one that is given back first may already hold another block.'},
      ],
      hints: [
        {stage: 'run', command: 'cat b', out: '^x', file: 'kernel/fs.c', source: String.raw`${BODY}${BYTE}\s*&=\s*m\b`, text: '`b` shows `x`: `c` was given `b`\u2019s block. `bfree()` cleared every bit of the byte but block `b`\u2019s own, so `b`\u2019s block, 257, was marked free, while `a`\u2019s, 256, stayed used.',
          more: 'Keep every bit but this block\u2019s: `bp->data[bi/8] &= ~m;`.'},
        {stage: 'run', command: 'cat b', out: '^x', text: '`b` shows `x`: `c` was given `b`\u2019s block, so `bfree()` marked it free when `rm a` ran. Clear only the bit of block `b`, `m`, in its byte: `&= ~m`.'},
        {stage: 'run', command: 'cat b', text: '`b` does not show `hi`. `rm a` should free only `a`\u2019s block: clear its bit, `m`, in byte `bi/8`, with `&= ~m`.'},
        {stage: 'panic', message: '^freeing free block$', text: 'It says `freeing free block`: a block\u2019s bit was 0 when it was given back. `bfree()` cleared other blocks\u2019 bits too. Clear only `m`: `bp->data[bi/8] &= ~m;`.'},
        {stage: 'endless', text: 'A process waits for the bitmap block\u2019s buffer: it is still locked. Does `bfree()` read the block once, with `bread()`, and give it back once, with `brelse(bp)`?'},
        {stage: 'panic', text: 'The kernel stopped. Keep the lines of `bfree()` as they were, and change only line 6, so that it clears the bit `m` of byte `bi/8`, and no other.'},
        {stage: 'boot', text: 'It did not reach the shell. Change only line 6 of `bfree()`, so that it clears the bit `m` of byte `bi/8`.'},
      ]},
    solution: {change: [['  bp->data[bi/8] &= m; // clear\n', '  bp->data[bi/8] &= ~m; // clear\n']],
      why: '`&= ~m` clears the block\u2019s own bit and keeps the bits of the other 7 blocks in that byte.'},
    pass: '`bfree()` clears one bit, so only the removed file\u2019s block is free again.',
  },
};
