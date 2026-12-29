// SPDX-License-Identifier: MIT
// Lesson 13.6: an inode holds the numbers of 12 blocks; a larger file's other blocks are listed in one
// more block, the indirect block, whose number is the inode's 13th. So the 13th block of a file costs
// two blocks of the disk. Old lesson 4.6's 13,000-byte file is this lesson's example.
import {WRITEI_LOOP, BMAP_INDIRECT, BIG} from './parts.mjs';

// The second half of bmap() as the learner has it: from `bn -= NDIRECT;` to the end of the function.
const HALF = String.raw`\bbn\s*-=\s*NDIRECT\s*;(?:(?!\n\})[^])*`;
const KEEPS = String.raw`\bip\s*->\s*addrs\s*\[\s*NDIRECT\s*\]\s*=(?!=)`;
// Two files of 13 blocks each, f and g, written one after the other and read back.
const two = `#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

char b[1000];

// Writes 13 pieces of 1000
// bytes: c, c+1, c+2 ...
void
put(char *name, char c)
{
  int fd = open(name,
    O_CREATE|O_WRONLY);
  for(int i = 0; i < 13; i++){
    memset(b, c + i, 1000);
    write(fd, b, 1000);
  }
  close(fd);
}

// Reads them back, and counts
// the bytes that are right.
void
check(char *name, char c)
{
  int fd = open(name, 0), n = 0;
  for(int i = 0; i < 13; i++){
    if(read(fd, b, 1000) != 1000)
      break;
    for(int j = 0; j < 1000; j++)
      if(b[j] == c + i)
        n++;
  }
  close(fd);
  printf("%s: %d right\\n",
         name, n);
}

int
main(void)
{
  put("f", 'a');
  put("g", 'n');
  check("f", 'a');
  check("g", 'n');
  exit(0);
}
`;
const half = list => `  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
${list}    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
`;
const GIVEN = '    if(addr == 0)\n      addr = balloc(ip->dev);\n';
const ANSWER = '    if(addr == 0){\n      addr = balloc(ip->dev);\n      ip->addrs[NDIRECT] = addr;\n    }\n';

export default {
  id: 'indirect',
  title: 'A list for a large file',
  objective: 'Say where the numbers of a large file\u2019s blocks are kept, and what the 13th block costs.',
  intro: [
    'An inode keeps the numbers of its file\u2019s blocks in `addrs`, 13 numbers: `addrs[0]` to `addrs[12]`. `bmap(ip, bn)` in `kernel/fs.c` gives the disk block that holds block `bn` of the file, and takes a free one with `balloc()` when the file has none there yet. `writei()` writes a file one block at a time.',
    'These lines are the loop of `writei()`. Lines 3 to 7 are new: for a file, they print where each block of the file goes, when the write reaches its start. The program `big f` writes 13,000 bytes to a new file `f`: 13 blocks, the last one not full.',
  ],
  focus: [2, 3, 4, 5, 6, 7],
  program: `  for(tot = 0; tot < n;
      tot += m){
    uint a = bmap(ip, off/BSIZE);
    if(ip->type == T_FILE &&
       off % BSIZE == 0)
      printf("block %d at %d\\n",
             off/BSIZE, a);
    bp = bread(ip->dev, a);
    m = min(n - tot,
            BSIZE - off%BSIZE);
    if(either_copyin(
         bp->data + off%BSIZE,
         user_src, src, m) < 0){
      brelse(bp);
      break;
    }
    log_write(bp);
    brelse(bp);
    off += m;
    src += m;
  }
`,
  kernel: {file: 'kernel/fs.c', from: WRITEI_LOOP, programs: [{name: 'big', source: BIG}], commands: ['big f'], limit: 100},
  output: true,
  question: {
    text: 'The program `big` is a file too, and took blocks 256 to 272, so the disk\u2019s first free block is now 273, and the blocks after it are free too. Blocks 0 to 11 of `f` go to 273 to 284. Where does block 12 go?',
    choices: [
      {value: 'A', output: 'block 12 at 285',
        mistake: 'The inode lists every block of a file itself',
        head: 'You chose A, but block 12 went to 286.',
        text: '`addrs[12]` is not the number of block 12. It is the number of a block that lists the file\u2019s further blocks, and that list took 285.'},
      {value: 'B', label: 'Nowhere: `write` stops after 12 blocks, at 12,288 bytes',
        mistake: 'A file can be only as large as the numbers in its inode',
        head: 'You chose B, but `big` wrote all 13 blocks; block 12 went to 286.',
        text: 'A file can have 268 blocks: 12 listed in the inode, and 256 more listed in one block of numbers, whose own number is `addrs[12]`.'},
      {value: 'C', output: 'block 12 at 286', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'Block 285 became the list of the file\u2019s further blocks, and block 12 of the file went to the next free one, 286.'},
    ],
    none: {head: 'Block 12 went to 286.',
      text: 'Block 285 became the list of the file\u2019s further blocks, and block 12 of the file went to the next free one, 286.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `big f`. Then read Output.',
  why: [
    '`addrs[0]` to `addrs[11]` hold the numbers of a file\u2019s first 12 blocks, its direct blocks. `addrs[12]` holds the number of one more block, the indirect block: a list of 256 block numbers, 4 bytes each, for blocks 12 to 267 of the file.',
    'For block 12 of `f`, `bmap()` found `addrs[12]` still 0. So it took a free block for the list, 285, and kept its number in `addrs[12]`. Then it read the list with `bread()`, found its first number 0, took the next free block, 286, wrote 286 into the list, and gave the list\u2019s buffer back.',
    'So the 13th block of a file costs two blocks of the disk, and each further block, up to block 267, one more number in the list. A file can have at most 12 + 256 = 268 blocks, 274,432 bytes: `writei()` refuses to write past that.',
    'Each block of the file is read through the buffer cache, as lesson {block-cache} showed, and the list is too: from block 12 on, each `bmap()` reads the list and gives it back.',
  ],
  tries: ['Make line 6 print `ip->addrs[NDIRECT]` as well, the number of the list, and run it. Guess first: on which line does it change from 0?'],
  takeaway: 'An inode lists a file\u2019s first 12 blocks itself. Its 13th number is the indirect block, a list of 256 more block numbers. So the 13th block of a file costs two blocks of the disk, and a file has at most 268 blocks.',
  fix: {
    lang: 'c',
    focus: [5, 6, 7],
    goal: ['These lines are the second half of `bmap(ip, bn)`: block `bn` of the file is past the 12 direct blocks. The program `two` writes two files of 13,000 bytes, `f` and then `g`, and reads them back. Now xv6 stops with `panic: log_write outside of trans` while it reads. Mend the lines, so that `two` shows:', {code: 'f: 13000 right\ng: 13000 right'},
      {strong: 'The C here:', text: '`(uint*)bp->data` reads the block\u2019s bytes as a list of numbers of 4 bytes, `uint`: `a[bn]` is number `bn` of the list.'}],
    program: half(GIVEN),
    lab: {file: 'kernel/fs.c', from: BMAP_INDIRECT, programs: [{name: 'two', source: two}], commands: ['two'], limit: 200, expect: ['f: 13000 right\ng: 13000 right'],
      require: [
        {file: 'kernel/fs.c', source: String.raw`\bbn\s*-=\s*NDIRECT\s*;\s*if\s*\(\s*bn\s*<\s*NINDIRECT\s*\)`, text: 'Output is right, but keep `bn -= NDIRECT;` as the first line, before the test `bn < NINDIRECT`: number 0 of the list is for block 12 of the file, and the test must see the place in the list, so that a file stops at 268 blocks, where the list ends.'},
        {file: 'kernel/fs.c', source: String.raw`${HALF}\blog_write\s*\(\s*bp\s*\)\s*;(?:(?!\n\})[^])*\bbrelse\s*\(\s*bp\s*\)`, text: 'Output is right, but keep `log_write(bp);` after the new number is written into the list: the list block changed, and only a block in the log reaches the disk. Chapter 14 is about the log.'},
        {file: 'kernel/fs.c', source: String.raw`${HALF}${KEEPS}(?:(?!\n\})[^])*\baddr\s*=\s*a\s*\[`, text: 'Output is right, but keep the list\u2019s number in `ip->addrs[NDIRECT]` where the list is made, before `addr = a[bn]`: from there on, `addr` holds the number of a data block, not of the list.'},
        {file: 'kernel/fs.c', source: String.raw`${HALF}\bbrelse\s*\(\s*bp\s*\)\s*;(?:(?!\n\})[^])*\breturn\s+addr\s*;`, text: 'Output is right, but give the list\u2019s buffer back, with `brelse(bp);`, before `return addr;`. A buffer that is not given back stays locked: the next read of the list waits for ever.'},
      ],
      hints: [
        {stage: 'panic', message: '^log_write outside of trans$', file: 'kernel/fs.c', source: String.raw`^(?<![^])(?![^]*${HALF}${KEEPS})`, text: 'It says `log_write outside of trans`: `bmap()` took a new block while `two` only read the file. `addrs[NDIRECT]` was still 0: the number of the list was never kept there, so each `bmap()` made a new list.',
          more: 'When `bmap()` takes a block for the list, keep its number: `ip->addrs[NDIRECT] = addr;`.'},
        {stage: 'panic', message: '^log_write outside of trans$', text: 'It says `log_write outside of trans`: `bmap()` took a new block while `two` only read the file. Is the number of the list block kept in `ip->addrs[NDIRECT]` when it is made?'},
        {stage: 'endless', command: 'two', file: 'kernel/fs.c', source: String.raw`^(?<![^])(?![^]*${HALF}\bbrelse\s*\(\s*bp\s*\))`, text: 'A process waits for a buffer that is never given back. Does the second half of `bmap()` call `brelse(bp)` once before it returns?'},
        {stage: 'endless', command: 'two', file: 'kernel/fs.c', source: String.raw`${HALF}\baddr\s*=\s*a\s*\[(?:(?!\n\})[^])*${KEEPS}`, text: 'The list\u2019s number is kept in `ip->addrs[NDIRECT]` after `addr = a[bn]`, when `addr` already holds the number of a data block: the inode then names a data block as its list. Keep `ip->addrs[NDIRECT] = addr;` right where the list is made.'},
        {stage: 'endless', command: 'two', text: 'Is the list\u2019s number kept in `ip->addrs[NDIRECT]` right where the list is made, and is `brelse(bp)` called once before `return addr;`?'},
        {stage: 'run', command: 'two', text: 'The files did not read back whole. Block 12 of each file must go to its own block, listed in its own list block: keep the list\u2019s number in `ip->addrs[NDIRECT]`, and the data block\u2019s in `a[bn]`.'},
        {stage: 'panic', text: 'The kernel stopped. Keep the lines as they were, and add only the line that keeps the list\u2019s number in the inode, `ip->addrs[NDIRECT] = addr;`, where the list is made.'},
        {stage: 'boot', text: 'It did not reach the shell: programs are files too, and the larger ones have a list block. Keep the lines as they were, and add only `ip->addrs[NDIRECT] = addr;` where the list is made.'},
      ]},
    solution: {change: [[GIVEN, ANSWER]],
      why: 'The inode must remember where the list is: once `bmap()` makes it, `ip->addrs[NDIRECT]` holds its number.'},
    pass: 'The list block is kept in the inode, so each file\u2019s 13th block is found again.',
  },
};
