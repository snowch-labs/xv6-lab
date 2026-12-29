// SPDX-License-Identifier: MIT
// Lesson 13.1: the superblock, block 1 of the disk, says where each region of the file system is.
// xv6 reads it as it starts, and stops if block 1 does not hold the magic number.
import {FSINIT, READSB} from './parts.mjs';

// The body of readsb() as the learner has it: from the function's own `{` to the `}` that starts a line.
const BODY = String.raw`\breadsb\s*\([^)]*\)\s*\{(?:(?!\n\})[^])*`;
const read = block => `  bp = bread(dev, ${block});
  memmove(sb, bp->data,
          sizeof(*sb));
  brelse(bp);
`;

export default {
  id: 'superblock',
  title: 'The disk describes itself',
  objective: 'Read the superblock, and say which blocks of the disk hold what.',
  intro: [
    'The machine\u2019s disk is a row of blocks of 1024 bytes, numbered from 0. xv6 keeps all of its file system there: the files\u2019 bytes, and its own records about them. The program that made this disk, `mkfs`, wrote one block that says where each kind of record is: the superblock, a `struct superblock`. xv6 reads it as it starts.',
    'These lines are the body of `fsinit()` in `kernel/fs.c`. `readsb()` copies the superblock into `sb`. Lines 4 to 12 are new: they print some of its fields.',
  ],
  focus: [4, 5, 6, 7, 8, 9, 10, 11, 12],
  program: `  readsb(dev, &sb);
  if(sb.magic != FSMAGIC)
    panic("invalid file system");
  printf("size %d\\n", sb.size);
  printf("nblocks %d\\n",
         sb.nblocks);
  printf("log %d\\n",
         sb.logstart);
  printf("inodes %d\\n",
         sb.inodestart);
  printf("bitmap %d\\n",
         sb.bmapstart);
  initlog(dev, &sb);
`,
  kernel: {file: 'kernel/fs.c', from: FSINIT, commands: [], limit: 100, boot: true},
  output: true,
  question: {
    text: '`sb.size` is the size of the disk: 1000 blocks. `sb.nblocks` is how many of them can hold the bytes of files. What does line 5 print?',
    choices: [
      {value: 'A', output: 'nblocks 1000',
        mistake: 'Every block of the disk holds file data',
        head: 'You chose A, but `nblocks` is 954.',
        text: 'The file system keeps its own records on the same disk: the superblock, a log, the inodes and a bitmap take the first 46 blocks.'},
      {value: 'B', output: 'nblocks 998',
        mistake: 'Only the superblock and block 0 are not for files',
        head: 'You chose B, but `nblocks` is 954.',
        text: 'Blocks 0 and 1 are not all: a log, the inodes and a bitmap take blocks 2 to 45 as well.'},
      {value: 'C', output: 'nblocks 954', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'The first 46 blocks hold the file system\u2019s own records, and blocks 46 to 999 hold the bytes of files.'},
    ],
    none: {head: '`nblocks` is 954.',
      text: 'The first 46 blocks hold the file system\u2019s own records, and blocks 46 to 999 hold the bytes of files.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output.',
  why: [
    'The superblock is block 1. It says where each region starts, and the regions follow one another:',
    {table: {head: ['Blocks', 'What they hold'], rows: [
      ['0', 'Nothing for xv6: on other machines, a program to start the machine'],
      ['1', 'The superblock'],
      ['2 to 31', 'The log, 30 blocks: Chapter 14 is about it'],
      ['32 to 44', 'The inodes: one record for each file, 16 to a block'],
      ['45', 'The bitmap: one bit for each block, used or free'],
      ['46 to 999', 'The bytes of files and directories: 954 blocks'],
    ]}},
    'The kernel has no sizes of its own for these regions. It finds them all in `sb`: a disk with more inodes, or a longer log, needs no other kernel. Lines 2 and 3 check `sb.magic`, a number that `mkfs` wrote in the superblock, 0x10203040. A block that does not start with it is not this file system\u2019s superblock, and xv6 stops at once.',
    'Here the disk is a virtio disk, the device of lesson {disk}. `bread()` asks its driver for a block, and gets the block\u2019s 1024 bytes in a buffer, `bp->data`. Lesson {block-cache} says more about buffers.',
  ],
  tries: ['Add `printf("inodes: %d\\n", sb.ninodes);` before line 13, and run it. With 16 inodes to a block, does the number fit in blocks 32 to 44?'],
  takeaway: 'The superblock, block 1 of the disk, says how big the disk is and where each region starts: the log, the inodes, the bitmap, and the blocks for files. xv6 reads it as it starts, and checks its magic number.',
  fix: {
    lang: 'c',
    focus: [1],
    goal: ['These lines are the body of `readsb(dev, sb)`, which `fsinit()` calls: it should copy the superblock into `*sb`. Now xv6 stops with `panic: invalid file system` as it starts. Mend `readsb()`, so that xv6 starts and the page can type `echo hi` at its shell. Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`bread(dev, n)` gives a buffer `bp` with the bytes of block `n` in `bp->data`, and `brelse(bp)` gives the buffer back. `memmove(to, from, n)` copies `n` bytes. `sb` is a pointer here, so `sizeof(*sb)` is the size of the record it points to.'}],
    program: read(0),
    lab: {file: 'kernel/fs.c', from: READSB, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/fs.c', source: String.raw`^(?<![^])(?![^]*\breadsb\s*\([^)]*\)\s*\{(?:(?!\n\})[^])*?\bbread\s*\((?:(?!\n\})[^])*?\bbread\s*\()`, text: 'Output is right, but read the disk once, with one `bread()`, of block 1. Each `bread()` gives a buffer that stays locked until `brelse()` gives it back: a buffer of block 0 that is never given back is lost for good.'},
        {file: 'kernel/fs.c', source: String.raw`${BODY}\bbrelse\s*\(\s*bp\s*\)`, text: 'Output is right, but give the buffer back with `brelse(bp);`. A buffer that is not given back stays locked, and is never used for another block.'},
        {file: 'kernel/fs.c', source: String.raw`${BODY}\bbp\s*->\s*data\b[^;]*;(?:(?!\n\})[^])*\bbrelse\s*\(\s*bp\s*\)`, text: 'Output is right, but copy first, and give the buffer back after: once it is given back, the kernel may use it for another block, and `bp->data` may hold other bytes.'},
      ],
      hints: [
        {stage: 'boot', file: 'kernel/fs.c', source: String.raw`${BODY}\bbread\s*\([^]*\bbread\s*\(`, text: 'It did not reach the shell. `readsb()` reads block 1 twice, and the second `bread()` waits for ever: the first buffer of that block is still locked, by this very process.'},
        {stage: 'panic', file: 'kernel/fs.c', source: String.raw`${BODY}\bsizeof\s*\(\s*sb\s*\)`, text: '`sizeof(sb)` is the size of the pointer `sb`, 8 bytes: only the magic number and the size were copied, and the other fields of the superblock stayed 0. Copy the whole record: `sizeof(*sb)`.'},
        {stage: 'panic', message: '^invalid file system$', file: 'kernel/fs.c', source: String.raw`${BODY}\bbread\s*\(\s*dev\s*,\s*0\s*\)`, text: 'It says `invalid file system`: the bytes that `readsb()` copied do not start with the magic number. Block 0 holds nothing for xv6. Which block is the superblock?',
          more: 'The superblock is block 1: `bread(dev, 1)`.'},
        {stage: 'panic', message: '^invalid file system$', text: 'It says `invalid file system`: the bytes that `readsb()` copied do not start with the magic number. Read block 1, the superblock, and copy `sizeof(*sb)` bytes of it into `sb`.'},
        {stage: 'panic', message: '^(?:brelse|bget: no buffers)$', text: 'It says `brelse` or `bget: no buffers`: a buffer was given back twice, or never. Call `bread()` once, and `brelse(bp)` once, after the copy.'},
        {stage: 'panic', text: 'The kernel stopped as it started. `readsb()` should read block 1 with `bread`, copy `sizeof(*sb)` bytes into `sb`, and give the buffer back with `brelse(bp)`.'},
        {stage: 'boot', text: 'It did not reach the shell. Does `readsb()` read block 1, copy all `sizeof(*sb)` bytes into `sb`, and give the buffer back with `brelse(bp)`?'},
      ]},
    solution: {change: [['  bp = bread(dev, 0);\n', '  bp = bread(dev, 1);\n']],
      why: 'The superblock is block 1; block 0 holds nothing for xv6.'},
    pass: 'xv6 reads its superblock from block 1, and finds every region of the disk from there.',
  },
};
