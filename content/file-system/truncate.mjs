// SPDX-License-Identifier: MIT
// Lesson 13.7: itrunc() gives a file's blocks back to the bitmap and forgets their numbers. `>` truncates
// a file before it writes, and `rm` truncates a file that has no name left. A freed block is the first
// free one again, so the file's next block is the same block. A number that is not forgotten is freed
// twice.
import {ITRUNC_DIRECT, ITRUNC_INDIRECT, BIG} from './parts.mjs';

// itrunc()'s part for the indirect block, as the learner has it: from its test to the end of the function.
const PART = String.raw`\bif\s*\(\s*ip\s*->\s*addrs\s*\[\s*NDIRECT\s*\]\s*\)(?:(?!\n\})[^])*`;
const FORGETS = String.raw`\bip\s*->\s*addrs\s*\[\s*NDIRECT\s*\]\s*=\s*0\s*;`;
const part = forget => `  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
${forget}  }
`;

export default {
  id: 'truncate',
  title: 'Giving a file\u2019s blocks back',
  objective: 'Say when a file\u2019s blocks are freed, and why the kernel must forget their numbers.',
  intro: [
    '`itrunc(ip)` in `kernel/fs.c` empties a file: it gives each of its blocks back with `bfree()`, which clears the block\u2019s bit in the bitmap, and sets the file\u2019s size to 0. Two things call it. `open()` with `O_TRUNC`, which the shell uses for `>`, empties a file before it is written again. And when a file has no name left and nobody has it open, as after `rm`, it is emptied before its inode is freed.',
    'These lines are `itrunc()`\u2019s loop over the 12 direct blocks. Lines 3 and 4 are new: they print each block that it frees.',
  ],
  focus: [3, 4],
  program: `  for(i = 0; i < NDIRECT; i++){
    if(ip->addrs[i]){
      printf("free %d\\n",
             ip->addrs[i]);
      bfree(ip->dev,
            ip->addrs[i]);
      ip->addrs[i] = 0;
    }
  }
`,
  kernel: {file: 'kernel/fs.c', from: ITRUNC_DIRECT, commands: ['echo hello > f', 'echo hi > f', 'rm f'], limit: 100},
  output: true,
  question: {
    text: '`echo hello > f` makes `f`, in block 256. `echo hi > f` empties `f`, and writes `hi` to it. Then `rm f` removes it. What does `rm f` print?',
    choices: [
      {value: 'A', label: 'Nothing: `echo hi > f` already freed `f`\u2019s block',
        mistake: 'A file that was emptied once has no blocks to free',
        head: 'You chose A, but `rm f` printed `free 256`.',
        text: '`echo hi > f` freed 256, and then wrote `hi` to a new block. The first free block was 256 again, so `rm f` freed it once more.'},
      {value: 'B', output: 'free 257',
        mistake: 'A freed block is not used again at once',
        head: 'You chose B, but `rm f` printed `free 256`.',
        text: '`balloc()` takes the first free block from block 0 up, and 256 was free again: `hi` went to 256.'},
      {value: 'C', output: 'free 256', right: true,
        head: 'You chose C. Your guess is right.',
        text: '`echo hi > f` freed 256, and `balloc()` gave it to `f` again for `hi`, since it was the first free block. `rm f` freed it once more.'},
    ],
    none: {head: '`rm f` printed `free 256`.',
      text: '`echo hi > f` freed 256, and `balloc()` gave it to `f` again for `hi`, since it was the first free block. `rm f` freed it once more.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and types the three commands. Then read Output.',
  why: [
    '`echo hi > f` printed `free 256`: the shell opened `f` with `O_TRUNC`, and `open()` called `itrunc()` before `echo` wrote. Then `writei()` asked `bmap()` for block 0 of `f`, found `addrs[0]` 0, and `balloc()` took the first free block: 256, just freed.',
    '`rm f` took away the last name of `f`. Once nobody had it open, the kernel called `itrunc()` and then marked the inode free. It printed `free 256` again: the same block, now holding `hi`.',
    'Line 7 matters as much as `bfree()`. A number left in `addrs` would still say that the file has that block, while the bitmap says it is free: `bmap()` would use it without asking `balloc()`, another file could get it too, and a second `itrunc()` would free it twice. `bfree()` stops the kernel with `panic: freeing free block` when it finds a bit that is already 0.',
    'After the direct blocks, `itrunc()` reads the indirect block, frees each block in its list, then frees the list itself, and sets `addrs[12]` to 0 too.',
  ],
  tries: ['Delete line 7, and run it. Guess first: what does `rm f` do now?'],
  takeaway: '`itrunc()` gives each block of a file back to the bitmap, and forgets its number, so that no other code can use the block as this file\u2019s. `>` empties a file this way before it writes, and `rm` does it once the file has no name and nobody has it open.',
  fix: {
    lang: 'c',
    focus: [11, 12, 13],
    goal: ['These lines are the end of `itrunc(ip)`: they free the blocks in the list, and the list itself. The page types four commands: `big f` writes 13 blocks to `f`; `echo hi > f` empties `f` and writes `hi`; `big f` writes 13 blocks again; and `rm f` removes `f`. Now `rm f` stops xv6 with `panic: freeing free block`. Mend the lines, so that no command shows anything:', {code: '$ big f\n$ echo hi > f\n$ big f\n$ rm f'},
      {strong: 'The C here:', text: '`(uint*)bp->data` reads the list block\u2019s bytes as numbers of 4 bytes: `a[j]` is the number of block 12 + `j` of the file.'}],
    program: part(''),
    lab: {file: 'kernel/fs.c', from: ITRUNC_INDIRECT, programs: [{name: 'big', source: BIG}], commands: ['big f', 'echo hi > f', 'big f', 'rm f'], limit: 100, expect: ['', '', '', ''],
      require: [
        {file: 'kernel/fs.c', source: String.raw`${PART}\bbfree\s*\(\s*ip\s*->\s*dev\s*,(?!\s*a\s*\[)[^;]*\)\s*;`, text: 'Output is right, but free the list block itself too, after the blocks in it: `bfree(ip->dev, ip->addrs[NDIRECT]);`. Forgetting its number alone leaves it used in the bitmap for ever, though no file has it.'},
        {file: 'kernel/fs.c', source: String.raw`${PART}\bbfree\s*\(\s*ip\s*->\s*dev\s*,\s*a\s*\[\s*j\s*\]\s*\)`, text: 'Output is right, but keep the loop that frees each block in the list: `bfree(ip->dev, a[j]);`. Without it, those blocks stay used in the bitmap for ever, though no file has them.'},
        {file: 'kernel/fs.c', source: String.raw`^(?<![^])(?![^]*${PART}${FORGETS}(?:(?!\n\})[^])*\bbfree\s*\(\s*ip\s*->\s*dev\s*,\s*ip\s*->\s*addrs\s*\[\s*NDIRECT\s*\]\s*\))`, text: 'Output is right, but free the list block first, and then forget its number: `bfree(ip->dev, ip->addrs[NDIRECT]);`, then `ip->addrs[NDIRECT] = 0;`.'},
      ],
      hints: [
        {stage: 'panic', message: '^freeing free block$', file: 'kernel/fs.c', source: String.raw`^(?<![^])(?![^]*${PART}${FORGETS})`, text: 'It says `freeing free block`. `echo hi > f` freed the list block, but `addrs[NDIRECT]` kept its number. So the second `big f` used that old list, without `balloc()`, and `rm f` freed its blocks a second time.',
          more: 'After the list is freed, forget its number: `ip->addrs[NDIRECT] = 0;`.'},
        {stage: 'panic', message: '^freeing free block$', text: 'It says `freeing free block`: a block was freed twice. After the list block is freed, `ip->addrs[NDIRECT]` must be 0, so that `bmap()` makes a new list.'},
        {stage: 'endless', text: 'A process waits for a buffer that is never given back. Does the part call `brelse(bp)` once, after the loop?'},
        {stage: 'panic', text: 'The kernel stopped. Keep the lines as they were, and add only the line that forgets the list\u2019s number, `ip->addrs[NDIRECT] = 0;`, after the last `bfree`.'},
        {stage: 'run', text: 'A command showed something. Keep the lines as they were, and add only `ip->addrs[NDIRECT] = 0;` after the list is freed.'},
        {stage: 'boot', text: 'It did not reach the shell. Keep the lines as they were, and add only `ip->addrs[NDIRECT] = 0;` after the list is freed.'},
      ]},
    solution: {change: [['          ip->addrs[NDIRECT]);\n  }\n', '          ip->addrs[NDIRECT]);\n    ip->addrs[NDIRECT] = 0;\n  }\n']],
      why: 'A freed block\u2019s number must leave the inode, or the file goes on using a block that the bitmap calls free.'},
    pass: '`itrunc()` frees the list and forgets it, so the file\u2019s next write makes a new one.',
  },
};
