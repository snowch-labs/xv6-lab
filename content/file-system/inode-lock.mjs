// SPDX-License-Identifier: MIT
// Lesson 13.3: iget() gives a slot of the inode table for an inode, but does not read the inode from
// the disk; ilock() does, when the slot's `valid` is 0. A slot that held another inode keeps that
// inode's fields until then, so iget() must mark it as not read.
import {OPEN, IGET} from './parts.mjs';

// The end of iget() as the learner has it, from the test for a free slot to the function's own `}`.
const TAKEN = String.raw`\bip\s*=\s*empty\s*;(?:(?!\n\})[^])*`;
const CLEARS = String.raw`\b(?:ip|empty)\s*->\s*valid\s*=\s*0\s*;`;
// From the test for a free slot to the function's own `}`: where the slot gets its fields.
const TAIL = String.raw`\bpanic\s*\(\s*"iget: no inodes"\s*\)\s*;(?:(?!\n\})[^])*`;
const take = valid => `  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
${valid}  release(&icache.lock);

  return ip;
`;

export default {
  id: 'inode-lock',
  title: 'An inode is read when it is locked',
  objective: 'Say when the kernel reads a file\u2019s inode from the disk, and what its record in memory holds before that.',
  intro: [
    'Each file has an inode on the disk: its type, its size, how many names it has, and the numbers of its blocks. The kernel keeps a table of 50 slots in memory, each a `struct inode`, for the inodes that it is using. `iget()` gives the slot of an inode. `ilock(ip)` takes the slot\u2019s sleep lock, so that one process at a time works on the file.',
    'These lines are in `sys_open()` in `kernel/sysfile.c`. `namei(path)` follows the file\u2019s name to its slot, with `iget()`. Lines 5 to 7 and 9 to 11 are new: when the name starts with `R`, they print the slot\u2019s `valid` and `size` before and after `ilock()`.',
  ],
  focus: [5, 6, 7, 8, 9, 10, 11],
  program: `  if((ip = namei(path)) == 0){
    end_op();
    return -1;
  }
  if(path[0] == 'R')
    printf("valid %d size %d\\n",
      ip->valid, ip->size);
  ilock(ip);
  if(path[0] == 'R')
    printf("valid %d size %d\\n",
      ip->valid, ip->size);
`,
  kernel: {file: 'kernel/sysfile.c', from: OPEN, commands: ['wc README'], limit: 100},
  output: true,
  question: {
    text: '`wc README` opens `README`, a file of 2059 bytes. What does line 6 print, before `ilock()`?',
    choices: [
      {value: 'A', output: 'valid 1 size 2059',
        mistake: 'Finding an inode by its name reads it',
        head: 'You chose A, but before `ilock()` the slot was not read yet.',
        text: '`iget()` only gives a slot, and marks it `valid 0`. The size it showed, 7688, is `wc`\u2019s own, from a file that used the slot a moment before.'},
      {value: 'B', output: 'valid 0 size 0',
        mistake: 'A slot that was not read is empty',
        head: 'You chose B: `valid 0` is right, but the size was not 0.',
        text: '`iget()` clears nothing but `valid`. The slot still held 7688, the size of `wc`, a file that used it a moment before.'},
      {value: 'C', label: '`valid 0`, and a size that is not `README`\u2019s', right: true,
        head: 'You chose C. Your guess is right.',
        text: '`iget()` only gives a slot, and marks it `valid 0`. The size it showed, 7688, is `wc`\u2019s own, from a file that used the slot a moment before.'},
    ],
    none: {head: 'Before `ilock()`, the slot said `valid 0`, with the size of `wc`, 7688.',
      text: '`iget()` only gives a slot, and marks it `valid 0`. The size it showed is left from another file that used the slot a moment before.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and types `wc README`. Then read Output.',
  why: [
    '`iget()` looks through the table for a slot with the same inode number and a count of users above 0. `README` had none, so it took a free slot and wrote only four fields: the device, the inode number, a count of 1 user, and `valid = 0`. It did not read the disk. The other fields kept what the last file in that slot had: 7688 is the size of `wc` itself. As the shell started `wc`, `exec` read `wc`\u2019s inode into that slot, and let go of it once the program was in memory.',
    '`ilock()` takes the slot\u2019s sleep lock. Then, if `valid` is 0, it reads the inode\u2019s block with `bread()`, copies the type, the size and the block numbers into the slot, and sets `valid` to 1. That is the second line: `valid 1 size 2059`.',
    'So a slot is read only under its lock. Two processes that open the same file get the same slot from `iget()`; the first to lock it reads it, and the second waits on the lock, then finds it read. Code may use `ip->size`, `ip->type` or the block numbers only while it holds the lock.',
    'Why two steps? An open file keeps its slot for a long time, as a count of users, but locks it only for each read or write. A path is followed one directory at a time, and each is locked only while it is searched, as lesson {path-names} shows.',
  ],
  tries: ['Delete line 8, `ilock(ip);`, and run it. Guess first: what does line 10 print now, and does `wc` get to the end?'],
  takeaway: '`iget()` gives an inode a slot in memory, with a count of users, but does not read it: the slot says `valid 0`. `ilock()` takes the slot\u2019s sleep lock, and reads the inode from the disk if it is not read yet. Its fields mean something only under that lock.',
  fix: {
    lang: 'c',
    focus: [6, 7, 8, 9],
    goal: ['These lines are the end of `iget(dev, inum)`: the inode is not in the table, and it takes a free slot, `empty`. Now xv6 never reaches the shell as it starts. Mend `iget()`, so that xv6 starts and the page can type `wc README` at its shell. Output shows:', {code: '45 295 2059 README'},
      {strong: 'The C here:', text: '`ip` points to the slot, so `ip->valid` is its field `valid`. `icache.lock` is a spin lock that guards the table while `iget()` looks through it.'}],
    program: take(''),
    lab: {file: 'kernel/fs.c', from: IGET, commands: ['wc README'], limit: 100, expect: ['45 295 2059 README'],
      require: [
        {file: 'kernel/fs.c', source: String.raw`(?=${TAKEN}\bip\s*->\s*dev\s*=\s*dev\s*;)(?=${TAKEN}\bip\s*->\s*inum\s*=\s*inum\s*;)(?=${TAKEN}\bip\s*->\s*ref\s*=\s*1\s*;)`, text: 'Output is right, but after `ip = empty;`, keep all the fields that the slot gets as they were: `ip->dev = dev;`, `ip->inum = inum;` and `ip->ref = 1;`. Here every inode is on one device, so a lost `dev` does not show, but it would on a machine with two disks.'},
        {file: 'kernel/fs.c', source: String.raw`${TAIL}${CLEARS}(?:(?!\n\})[^])*\brelease\s*\(\s*&\s*icache\s*\.\s*lock\s*\)`, text: 'Output is right, but mark the slot as not read before `release(&icache.lock);`. Once the lock is given back, another process may find the slot with `iget()` and lock it.'},
      ],
      hints: [
        {stage: 'boot', file: 'kernel/fs.c', source: String.raw`^(?<![^])(?![^]*${TAIL}${CLEARS})`, text: 'It did not reach the shell. A free slot still says `valid 1` from the inode that used it before, so `ilock()` does not read the new inode: the kernel works with another file\u2019s type, size and blocks. Mark the slot as not read.',
          more: 'After `ip->ref = 1;`, add `ip->valid = 0;`.'},
        {stage: 'boot', text: 'It did not reach the shell. Does the new slot get all four fields: `dev`, `inum`, `ref = 1` and `valid = 0`?'},
        {stage: 'run', text: 'Output is not `README`\u2019s line. Does the new slot get `valid = 0`, so that `ilock()` reads `README`\u2019s inode?'},
        {stage: 'panic', text: 'The kernel stopped. Keep the lines of `iget()` as they were, and add only the line that marks the slot as not read.'},
      ]},
    solution: {change: [['  ip->ref = 1;\n', '  ip->ref = 1;\n  ip->valid = 0;\n']],
      why: 'The slot still holds another inode\u2019s fields; `valid = 0` makes `ilock()` read the new inode from the disk.'},
    pass: 'A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.',
  },
};
