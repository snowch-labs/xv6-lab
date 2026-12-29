// SPDX-License-Identifier: MIT
// Lesson 14.1: the log has room for 30 blocks. Each operation reserves room for the most it may
// write, 10 blocks, before it starts, so a fourth waits while three are in progress. And a block
// that one transaction writes again takes no more room: log_write() finds it, and logs it once.
import {BEGIN, LOG_WRITE, four, mkbig} from './parts.mjs';

// The fix: log_write() without its search, so that every call adds a block.
const noSearch = `  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  i = log.lh.n;
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
`;
const BODY = String.raw`\blog_write\s*\(\s*struct\s+buf\s*\*\s*b\s*\)\s*\{(?:(?!\n\})[^])*`;
// A test of the log's blocks against b's number, before the block is put in: a for or a while loop.
const SAME = String.raw`(?:\blog\.lh\.block\s*\[\s*\w+\s*\]\s*[!=]=\s*b->blockno|\bb->blockno\s*[!=]=\s*log\.lh\.block\s*\[)`;
const LOOP = String.raw`${BODY}\b(?:for|while)\s*\((?:(?!\n\})[^])*${SAME}(?:(?!\n\})[^])*\blog\.lh\.block\s*\[\s*i\s*\]\s*=\s*b->blockno`;

export default {
  id: 'log-room',
  title: 'Room in the log',
  objective: 'Say how much room an operation takes in the log, and why a block written twice takes room once.',
  intro: [
    'A change to a file writes several blocks of the disk: the file\u2019s bytes, the block that holds its inode, the bitmap of free blocks. If the power went off between two of them, the disk would be half changed. So xv6 first writes the blocks of a change to the log, a fixed place on the disk with room for 30 blocks, and copies them home only once all of them are there. The blocks wait in memory, in the kernel\u2019s cache of disk blocks, until then.',
    'Each system call that writes calls `begin_op()` before its first block: one operation. These lines are the loop of `begin_op()` in `kernel/log.c`, with one `printf` added. `MAXOPBLOCKS` is 10, the most blocks that one operation may write, and `LOGSIZE` is 30. `log.outstanding` counts the operations in progress, and `log.lh.n` the blocks already in the log.',
  ],
  focus: [5, 6, 7, 11, 13],
  program: `  acquire(&log.lock);
  while(1){
    if(log.committing){
      sleep(&log, &log.lock);
    } else if(log.lh.n +
        (log.outstanding + 1) *
        MAXOPBLOCKS > LOGSIZE){
      printf("wait: %d ops, "
        "%d blocks\\n",
        log.outstanding, log.lh.n);
      sleep(&log, &log.lock);
    } else {
      log.outstanding += 1;
      release(&log.lock);
      break;
    }
  }
`,
  kernel: {file: 'kernel/log.c', from: BEGIN, programs: [{name: 'four', source: four}], commands: ['four'], limit: 100},
  output: true,
  question: {
    text: '`four` starts four processes. Each makes a file and writes 3 blocks to it, at about the same time. Does an operation ever wait on line 11 for room in the log?',
    choices: [
      {value: 'A', label: 'No: four small writes need far fewer than 30 blocks',
        mistake: 'Room in the log is counted by the blocks that operations have written so far',
        head: 'You chose A, but the first line says `wait: 3 ops, 0 blocks`.',
        text: 'The log was still empty, and the fourth operation waited all the same. An operation does not know in advance how many blocks it will write, so it reserves room for the most it may: 10. Three operations already held 30.'},
      {value: 'B', label: 'Yes: while three operations are in progress, a fourth waits', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The first line says `wait: 3 ops, 0 blocks`. Each operation reserves room for the most it may write, 10 blocks, before it starts. Three operations held all 30, so the fourth waited, though the log was still empty.'},
      {value: 'C', label: 'Yes: one operation at a time, and every other one waits',
        mistake: 'A transaction is one system call, and calls take turns',
        head: 'You chose C, but the first line says `wait: 3 ops, 0 blocks`.',
        text: 'Three operations were in progress at once, and only the fourth waited. Operations share the log: each reserves 10 of its 30 blocks.'},
    ],
    none: {head: 'The first line says `wait: 3 ops, 0 blocks`.',
      text: 'Each operation reserves room for the most it may write, 10 blocks, before it starts. Three operations held all 30, so the fourth waited, though the log was still empty.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `four`. Then read Output.',
  why: [
    'An operation cannot know in advance how many blocks it will write, so line 5 counts the most it may write: 10 for each operation in progress, and 10 more for this one, on top of the blocks already logged. With three in progress and an empty log, that is 0 + 4 \u00d7 10 = 40, more than 30, so the fourth process slept on line 11 until an operation ended and woke it.',
    'The later lines say `2 ops, 3 blocks`: 3 + 3 \u00d7 10 = 33 is too much too. Blocks already logged count in full, and stay until the next commit.',
    'Why does it never run out? Because a system call is made to write at most 10 blocks. `write` of 3072 bytes, as here, is the most that `write` puts in one operation: a longer write is cut into several operations of 3 blocks of data each, with room left for the inode, the bitmap and more.',
    'And a block that an operation writes twice takes room once. The file system calls `log_write(b)` after each change to a block `b`; `log_write` looks for `b` among the blocks of the log, and adds it only if it is not there yet. Making a file changes its inode\u2019s block twice, and logs it once.',
  ],
  tries: ['Change `MAXOPBLOCKS` on line 7 to `5`, for this test only. Does an operation still wait? (xv6 itself counts 10, because an operation may really write that many.)'],
  takeaway: 'Each operation reserves room in the log for the most blocks it may write, before it starts, and waits when the log has no room left. A block that one transaction changes again is logged once.',
  fix: {
    lang: 'c',
    focus: [8],
    goal: ['These lines are the body of `log_write(b)` in `kernel/log.c`, without its search: every call adds `b` to the log, also when the transaction has it already. Now `rm` of a file of 30 blocks stops with `panic: too big a transaction`: removing a file frees each of its blocks, and each free changes the same block, the bitmap. Put the search back, so that a block is logged once. The page runs `mkbig`, which writes a file `big` of 30 blocks, then `rm big` and `ls big`. Output shows:', {code: 'ls: cannot open big'},
      {strong: 'The C here:', text: '`log.lh.block[i]` is the number of the `i`th block in the log, and `b->blockno` the number of block `b`. `break` leaves a loop at once.'}],
    program: noSearch,
    lab: {file: 'kernel/log.c', from: LOG_WRITE, programs: [{name: 'mkbig', source: mkbig}], commands: ['mkbig', 'rm big', 'ls big'], limit: 300, expect: ['', '', 'ls: cannot open big'],
      require: [
        {file: 'kernel/log.c', source: LOOP, text: 'Output is right, but `log_write` does not look for the block among the blocks of the log. Loop over `i` from 0 to `log.lh.n`, and stop where `log.lh.block[i] == b->blockno`, in place of line 8.'},
      ],
      hints: [
        {stage: 'panic', message: '^too big a transaction$', file: 'kernel/log.c', source: String.raw`${BODY}\bfor\s*\(`, text: 'It says `too big a transaction`: every call still added a block. Does the loop stop where it finds the block, with `break`? Without it, `i` always ends at `log.lh.n`.',
          more: 'Inside the loop: `if (log.lh.block[i] == b->blockno) break;`.'},
        {stage: 'panic', message: '^too big a transaction$', text: 'It says `too big a transaction`: `rm big` changed the bitmap\u2019s block 30 times, and each call added it again. In place of line 8, look for `b` among the blocks of the log: loop over `i` from 0 to `log.lh.n`, and stop where `log.lh.block[i] == b->blockno`.'},
        {stage: 'panic', message: '^bget: no buffers$', text: 'It says `bget: no buffers`: the kernel\u2019s cache of disk blocks filled up with blocks kept for the log. Does `log.lh.block[i] = b->blockno;` put the block in, and are `bpin(b);` and `log.lh.n++;` done only `if (i == log.lh.n)`, for a block that the search did not find?'},
        {stage: 'panic', message: '^(?:acquire|release)$', text: 'It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Take it once, `acquire(&log.lock);`, before the search, and give it back once, `release(&log.lock);`, on every way out.'},
        {stage: 'panic', message: '^log_write outside of trans$', text: 'It says `log_write outside of trans`. Keep the first five lines, the two tests, as they were: the change goes after `acquire(&log.lock);`.'},
        {stage: 'run', command: 'rm big', out: 'failed', text: '`rm big` failed: the search did not find the right place for `b`. Does the loop start at 0, run while `i < log.lh.n`, and stop where `log.lh.block[i] == b->blockno`?'},
        {stage: 'kernel', text: 'The kernel did not build. Read the compiler\u2019s words: they name a line of these lines.'},
        {stage: 'panic', text: 'The kernel stopped. Does the loop look only at the blocks in the log, `i < log.lh.n`, and leave `i` at the block it found, or at `log.lh.n` when it found none?'},
        {stage: 'run', command: 'ls big', text: '`big` is still there: `rm big` did not remove it. Look at what `rm big` showed.'},
      ]},
    solution: {change: [['  i = log.lh.n;\n', '  for (i = 0; i < log.lh.n; i++) {\n    if (log.lh.block[i] == b->blockno)\n      break;\n  }\n']],
      why: 'The loop stops at the block when the log has it, so the `if` after it adds a block only when it is new.'},
    pass: 'A block that one transaction changes many times is logged once, so `rm` of a big file fits in the log.',
  },
};
