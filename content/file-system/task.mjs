// SPDX-License-Identifier: MIT
// The task of Chapter 13: count the free blocks of the disk, in a new system call freeblocks(). The call
// itself comes ready-made; the learner writes freeblocks(dev) in kernel/fs.c: find the bitmap from the
// superblock, read it through the buffer cache, count the bits that are 0 for blocks 0 to sb.size - 1,
// and give the buffer back. The program `blocks` also shows the indirect block and truncation at work.
// Our own task, not one of MIT's.
const GIVEN = `// Counts the free blocks of the
// disk: the bits that are 0 in
// the bitmap, for blocks 0 to
// sb.size - 1.
int
freeblocks(int dev)
{
  // Count them here.
  return 0;
}

// The system call freeblocks().
uint64
sys_freeblocks(void)
{
  return freeblocks(ROOTDEV);
}

`;
const STUB = '  // Count them here.\n  return 0;\n';
const ANSWER = `  struct buf *bp;
  int b, bi, n = 0;

  for(b = 0; b < sb.size;
      b += BPB){
    bp = bread(dev,
          BBLOCK(b, sb));
    for(bi = 0; bi < BPB &&
        b + bi < sb.size; bi++)
      if((bp->data[bi/8] &
          (1 << (bi % 8))) == 0)
        n++;
    brelse(bp);
  }
  return n;
`;
// The free blocks before and after a file grows to 12 and 13 blocks, and after it is removed.
const blocks = `#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

char b[1024];

// Writes n more blocks to fd.
void
grow(int fd, int n)
{
  for(int i = 0; i < n; i++)
    write(fd, b, 1024);
}

int
main(void)
{
  int a = freeblocks();
  printf("free: %d\\n", a);
  int fd = open("f",
    O_CREATE|O_WRONLY);
  grow(fd, 12);
  int f12 = freeblocks();
  printf("12 blocks: %d used\\n",
         a - f12);
  grow(fd, 1);
  int f13 = freeblocks();
  printf("13 blocks: %d used\\n",
         a - f13);
  close(fd);
  unlink("f");
  printf("rm: %d back\\n",
         freeblocks() - f13);
  exit(0);
}
`;
const OUT = 'free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back';

// In kernel/fs.c: the body of freeblocks(), from its own `{` to the `}` that starts a line.
const BODY = String.raw`\bfreeblocks\s*\(\s*int\s+dev\s*\)\s*\{(?:(?!\n\})[^])*`;
const has = code => String.raw`${BODY}${code}`;
const lacks = code => String.raw`^(?<![^])(?![^]*${BODY}${code})`;
const BREAD = String.raw`\bbread\s*\(`, BRELSE = String.raw`\bbrelse\s*\(`;
const WHERE = String.raw`\bbread\s*\(\s*dev\s*,\s*(?:BBLOCK\s*\(|sb\s*\.\s*bmapstart\b)`;
const SIZE = String.raw`\bsb\s*\.\s*size\b`;

export default {
  id: 'task',
  title: 'Count the free blocks',
  objective: 'Write `freeblocks()`: find the bitmap, read it through the buffer cache, and count the free blocks.',
  intro: [
    'In this chapter you saw how the superblock says where everything is, how blocks are read through the buffer cache and given back, how an inode is read under its lock, how a path is followed, how the bitmap records used blocks, how a large file needs a list block, and how truncation gives blocks back. Here you put three of them together, and see two more at work.',
    'A new system call, `freeblocks()`, should give back how many blocks of the disk are free. Its number, its stub and `sys_freeblocks()` are ready-made. In `kernel/fs.c`, the function that it calls, `freeblocks(dev)`, has an empty body: it gives back 0.',
  ],
  lab: {
    goal: [
      'Write the body of `freeblocks(dev)` in `kernel/fs.c`, just after `bfree()`:',
      {list: [
        'find the bitmap block from the superblock, `sb`: `sb.bmapstart`, or `BBLOCK(b, sb)`, the bitmap block that holds the bit of block `b`;',
        'read it with `bread(dev, ...)`;',
        'count the bits that are 0, one for each block from 0 to `sb.size - 1`: the bit of block `bi` is bit `bi % 8` of byte `bi / 8`;',
        'give the buffer back with `brelse()`, and give back the count.',
      ]},
      'This disk has 1000 blocks, so its bitmap fits in one block. Write the loop so that it would count a larger disk too, as `balloc()` does: `BPB`, 8192, is the number of bits in one bitmap block.',
      'The page builds your kernel, starts it, and types three commands. `blocks` prints the free blocks, then makes a file `f` of 12 blocks, then of 13, removes it, and prints the differences. It runs twice. It should show this:',
      {code: `$ blocks\n${OUT}\n$ blocks\n${OUT}\n$ echo hi\nhi`},
      {strong: 'The C here:', text: '`bp->data` is the block\u2019s 1024 bytes. `1 << (bi % 8)` has only bit `bi % 8` set, and `x & m` keeps only that bit of `x`: it is 0 when the block is free.'},
    ],
    files: ['kernel/fs.c', 'kernel/syscall.h', 'kernel/syscall.c', 'user/user.h', 'user/usys.pl'],
    start: {
      'kernel/fs.c': [['// Inodes.\n', GIVEN + '// Inodes.\n']],
      'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_freeblocks 22\n']],
      'kernel/syscall.c': [['extern uint64 sys_uptime(void);\n', 'extern uint64 sys_uptime(void);\nextern uint64 sys_freeblocks(void);\n'], ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_freeblocks] sys_freeblocks,\n']],
      'user/user.h': [['int uptime(void);\n', 'int uptime(void);\nint freeblocks(void);\n']],
      'user/usys.pl': [['entry("uptime");\n', 'entry("uptime");\nentry("freeblocks");\n']],
    },
    programs: [{name: 'blocks', source: blocks}],
    commands: ['blocks', 'blocks', 'echo hi'],
    expect: [OUT, OUT, 'hi'],
    limit: 100,
    require: [
      {file: 'kernel/fs.c', source: has(WHERE), text: 'Output is right, but find the bitmap from the superblock: `bread(dev, BBLOCK(b, sb))`, or `bread(dev, sb.bmapstart)`. A number such as 45 is right only for this disk.'},
      {file: 'kernel/fs.c', source: has(SIZE), text: 'Output is right, but stop at the size that the superblock gives, `sb.size`, and not at a number such as 1000: that is right only for this disk.'},
      {file: 'kernel/fs.c', source: has(String.raw`\bfor\s*\(\s*\w+\s*=\s*0\s*;[^;]*${SIZE}[^;]*;\s*\w+\s*\+=\s*BPB\s*\)(?:(?!\n\})[^])*\bbread\s*\(\s*dev\s*,\s*(?:BBLOCK\s*\(|sb\s*\.\s*bmapstart\s*\+)`), text: 'Output is right, but this disk\u2019s bitmap is one block, and a larger disk has more. Read one bitmap block for each `BPB` blocks of the disk, as `balloc()` does: `for(b = 0; b < sb.size; b += BPB)`, and `bread(dev, BBLOCK(b, sb))` in it.'},
    ],
    hints: [
      {stage: 'kernel', file: 'kernel/fs.c', message: 'bp|undeclared|not declared', source: lacks(String.raw`\bstruct\s+buf\s*\*`), text: 'Declare the buffer first, at the start of the body, as `balloc()` does: `struct buf *bp;`.'},
      {stage: 'run', command: 'blocks', out: '^free: 0\\n', file: 'kernel/fs.c', source: has(String.raw`\breturn\s+0\s*;\s*\n\}`), text: '`freeblocks()` gives back 0, as at the start of the task. Read the bitmap block, count the bits that are 0, and give back the count.'},
      {stage: 'endless', command: 'blocks', file: 'kernel/fs.c', source: lacks(BRELSE), text: '`freeblocks()` reads the bitmap with `bread()`, and never gives its buffer back with `brelse()`, so the buffer stays locked. The next `bread()` of the bitmap, by `freeblocks()` or by `balloc()`, waits for ever.',
        more: 'After the count, give the buffer back: `brelse(bp);`.'},
      {stage: 'endless', command: 'blocks', text: 'A process waits for the bitmap\u2019s buffer. Does `freeblocks()` give back each buffer that it reads, with `brelse(bp)`, once?'},
      {stage: 'panic', message: '^brelse$', text: 'It says `brelse`: a buffer was given back that this process did not hold. Does `freeblocks()` call `brelse(bp)` once for each `bread()`, after the count?'},
      {stage: 'panic', text: 'The kernel stopped. Does `freeblocks()` read each byte as `bp->data[bi/8]`, for `bi` below 8192, and give its buffer back once?'},
      {stage: 'run', command: 'blocks', out: '^free: 273\\n', text: '`free: 273` is the number of used blocks: 273 and 727 make 1000. Count the bits that are 0, `(bp->data[bi/8] & m) == 0`.'},
      {stage: 'run', command: 'blocks', out: '^free: (?:[1-9]\\d{3,})\\n', text: 'The count is larger than the disk, which has 1000 blocks. The bitmap block has 8192 bits, but only the first `sb.size` stand for blocks. Stop at `sb.size`.'},
      {stage: 'run', command: 'blocks', out: '^free: 681\\n', text: '`free: 681` counts 46 blocks too few. `sb.nblocks`, 954, is the number of blocks for files, but the bitmap has a bit for every block of the disk, from 0 to `sb.size - 1`, 999.'},
      {stage: 'run', command: 'blocks', out: '^free: 727\\n12 blocks: -', text: 'The first count is right, but not the next ones. Does `freeblocks()` start its count at 0 on each call? A count that is `static`, or kept outside the function, goes on from the last call.'},
      {stage: 'run', command: 'blocks', file: 'kernel/fs.c', source: lacks(WHERE), text: 'The count is not right. Which block does `freeblocks()` read? The bitmap is at `sb.bmapstart`, block 45: `BBLOCK(b, sb)` gives it for block `b`.'},
      {stage: 'run', command: 'blocks', text: 'The count is not right: the disk has 727 free blocks at the start. Block `bi`\u2019s bit is bit `bi % 8` of byte `bi / 8`, `bp->data[bi/8] & (1 << (bi % 8))`, and the block is free when it is 0. Count it for each `bi` from 0 to `sb.size - 1`.'},
    ],
    solution: {
      why: '`freeblocks()` reads each bitmap block through the cache, counts the bits that are 0 for the blocks of the disk, and gives the buffer back.',
      changes: {
        'kernel/fs.c': [[STUB, ANSWER]],
      },
    },
    pass: 'You counted the disk\u2019s free blocks from its bitmap. The 13th block of `f` cost two, its list and itself, and `rm` gave all 14 back.',
  },
};
