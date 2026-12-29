// SPDX-License-Identifier: MIT
// Lesson 13.2: the buffer cache keeps each block that it read, so a second read of the same block does
// not go to the disk. A buffer's refcnt counts its users, and only a buffer that nobody uses is taken
// for another block. Without the count going down, the 30 buffers run out.
import {BREAD, BRELSE} from './parts.mjs';

// The body of brelse() as the learner has it: from the function's own `{` to the `}` that starts a line.
const BODY = String.raw`\bbrelse\s*\(\s*struct\s+buf\s*\*\s*b\s*\)\s*\{(?:(?!\n\})[^])*`;
const DOWN = String.raw`(?:\bb\s*->\s*refcnt\s*(?:--|-=\s*1\b)|--\s*b\s*->\s*refcnt\b|\bb\s*->\s*refcnt\s*=\s*b\s*->\s*refcnt\s*-\s*1\b)`;
const release = down => `  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
${down}  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
`;

export default {
  id: 'block-cache',
  title: 'Blocks stay in memory',
  objective: 'Say when a block is read from the disk, and when the kernel may use its buffer for another block.',
  intro: [
    'The kernel reads a block of the disk with `bread(dev, blockno)`. It gets a buffer, a `struct buf` in memory, with the block\u2019s 1024 bytes in `b->data`, and gives it back with `brelse(b)`. xv6 has 30 buffers, its buffer cache.',
    'These lines are `bread()` in `kernel/bio.c`. `bget()` finds a buffer for the block. `b->valid` says whether the buffer already holds the block\u2019s bytes; if not, line 3 asks the disk for them. Line 4 is new: it prints the number of each block that is read from the disk.',
  ],
  focus: [2, 3, 4],
  program: `  b = bget(dev, blockno);
  if(!b->valid) {
    virtio_disk_rw(b, 0);
    printf("disk %d\\n", blockno);
    b->valid = 1;
  }
  return b;
`,
  kernel: {file: 'kernel/bio.c', from: BREAD, commands: ['wc README', 'wc README'], limit: 100},
  output: true,
  question: {
    text: 'The page types `wc README` twice. The first `wc` reads 8 blocks from the disk: 5 of the program `wc`, and the 3 blocks of `README`. What does the second `wc` read from the disk?',
    choices: [
      {value: 'A', label: 'The same 8 blocks again: each command starts afresh',
        mistake: 'Each read goes to the disk',
        head: 'You chose A, but the second `wc` read nothing from the disk.',
        text: 'All 8 blocks were still in buffers, with `valid` set, so `bread()` gave those buffers back at once.'},
      {value: 'B', label: '`README`\u2019s 3 blocks: the program stays loaded, but a file is read again',
        mistake: 'Only a program is kept in memory',
        head: 'You chose B, but the second `wc` read nothing from the disk.',
        text: 'The cache does not care what a block holds. `README`\u2019s blocks were still in buffers too.'},
      {value: 'C', label: 'Nothing: every block that it needs is still in a buffer', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'All 8 blocks were still in buffers, with `valid` set, so `bread()` gave those buffers back at once.'},
    ],
    none: {head: 'The second `wc` read nothing from the disk.',
      text: 'All 8 blocks were still in buffers, with `valid` set, so `bread()` gave those buffers back at once.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and types `wc README` twice. Then read Output.',
  why: [
    '`brelse()` gives a buffer back, but the buffer keeps its block: its `dev`, `blockno` and bytes stay. `bget()` first looks through all 30 buffers for the block. When it finds it, `bread()` sees `valid` set and does not ask the disk. That is why the second `wc` printed no `disk` line.',
    'Each buffer counts its users in `b->refcnt`. `bget()` adds 1, and `brelse()` takes 1 away. A buffer whose count is above 0 is in use: another process may be waiting for its lock, as in Chapter 12. `bget()` takes a buffer for another block only when its count is 0.',
    '`brelse()` also moves a buffer whose count reached 0 to the front of a list. So when a new block needs a buffer, `bget()` looks from the back, and takes the free one that was used the longest time ago. A block that was used a moment ago stays.',
    'When all 30 buffers are in use, `bget()` cannot go on, and stops the kernel with `panic: bget: no buffers`. 30 buffers hold 30 blocks: a program that reads more than that sees the oldest ones read from the disk again.',
  ],
  tries: ['Move line 4 above line 2, so that it prints every block that `bread()` is asked for, read from the disk or not. Guess first: does the second `wc` print any lines now?'],
  takeaway: 'The buffer cache keeps each block that was read, so a block that is still there is not read from the disk again. Each buffer counts its users, and only a buffer that nobody uses is taken for another block, the one unused the longest.',
  fix: {
    lang: 'c',
    focus: [6],
    goal: ['These lines are the body of `brelse(b)`. It should give back a buffer: one user fewer. Now `wc README` stops the kernel with `panic: bget: no buffers`. Mend `brelse()`, so that the page can type `wc README` and `echo hi` at its shell. Output shows:', {code: '45 295 2059 README\nhi'},
      {strong: 'The C here:', text: '`b->refcnt--` takes 1 away from `b->refcnt`. `bcache` is the cache: `bcache.lock` guards its list and the counts, and `bcache.head` is where the list starts and ends.'}],
    program: release(''),
    lab: {file: 'kernel/bio.c', from: BRELSE, commands: ['wc README', 'echo hi'], limit: 100, expect: ['45 295 2059 README', 'hi'],
      require: [
        {file: 'kernel/bio.c', source: String.raw`${BODY}${DOWN}`, text: 'Output is right, but take 1 from the count, `b->refcnt--;`. Another process may still use the buffer, or wait for its lock: setting the count to 0 would let `bget()` take the buffer from under it.'},
        {file: 'kernel/bio.c', source: String.raw`^(?<![^])(?![^]*\bbrelse\s*\(\s*struct\s+buf\s*\*\s*b\s*\)\s*\{(?:(?!\n\})[^])*?\breleasesleep\s*\((?:(?!\n\})[^])*?\breleasesleep\s*\()`, text: 'Output is right, but give back the buffer\u2019s sleep lock once: `releasesleep(&b->lock);`, as it was.'},
        {file: 'kernel/bio.c', source: String.raw`${BODY}\bacquire\s*\(\s*&\s*bcache\s*\.\s*lock\s*\)(?:(?!\brelease\s*\(\s*&\s*bcache)[^])*${DOWN}`, text: 'Output is right, but change `b->refcnt` only while you hold `bcache.lock`: `bget()` reads the counts under that lock, as it looks for a buffer to take.'},
        {file: 'kernel/bio.c', source: String.raw`${BODY}(?:${DOWN}(?:(?!\n\})[^])*\bif\s*\(\s*b\s*->\s*refcnt\s*==\s*0\s*\)|\bif\s*\(\s*(?:--\s*b\s*->\s*refcnt\s*==\s*0|b\s*->\s*refcnt\s*--\s*==\s*1)\s*\))`, text: 'Output is right, but take 1 from the count before the test `if(b->refcnt == 0)`: the buffer goes to the front of the list only once nobody uses it.'},
      ],
      hints: [
        {stage: 'panic', message: '^bget: no buffers$', file: 'kernel/bio.c', source: String.raw`^(?<![^])(?![^]*${BODY}${DOWN})`, text: 'It says `bget: no buffers`: all 30 buffers were in use. A buffer is free again only when `b->refcnt` is 0, and `brelse()` never makes the count smaller.',
          more: 'In `brelse()`, under `bcache.lock` and before the test: `b->refcnt--;`.'},
        {stage: 'panic', message: '^bget: no buffers$', text: 'It says `bget: no buffers`: all 30 buffers were in use. Does `brelse()` take 1 from `b->refcnt` each time, under `bcache.lock`?'},
        {stage: 'panic', message: '^(?:brelse|release|acquire)$', text: 'The kernel stopped in a lock: a lock was given back that was not held, or taken twice. Keep the lines of `brelse()` as they were, and add only the line that takes 1 from the count.'},
        {stage: 'panic', text: 'The kernel stopped. Keep the lines of `brelse()` as they were, and add only `b->refcnt--;`, after `acquire(&bcache.lock);`.'},
        {stage: 'boot', text: 'It did not reach the shell: a process waits for ever as xv6 starts. Does `brelse()` give back the sleep lock and `bcache.lock`, and take 1 from the count only once?'},
        {stage: 'endless', text: 'A command did not end: a process waits for ever. Does `brelse()` take 1 from the count only once, and give back both locks?'},
      ]},
    solution: {change: [['  acquire(&bcache.lock);\n', '  acquire(&bcache.lock);\n  b->refcnt--;\n']],
      why: 'Each `bget()` adds a user, so each `brelse()` must take one away; a buffer is free for another block only at 0.'},
    pass: 'Buffers are free again once nobody uses them, so 30 of them are enough.',
  },
};
