// SPDX-License-Identifier: MIT
// Lesson 12.7 (old 6.6): the pipe's lock guards its counters, nread and nwrite, and what a test of them
// found holds only while the lock is held. A writer that lets go of the lock between its test and its
// sleep misses the reader's wakeup. yield() stands for the timer at that moment, so that the run is the
// same every time. The fix is the reader's side, in piperead().
import {c, FULL, EMPTY} from './parts.mjs';

// The parent writes 600 bytes in one write; its child reads them all.
const big = c(`  static char b[600];
  int fds[2];
  pipe(fds);
  if(fork() == 0){
    close(fds[1]);
    int n = 0, k;
    while((k = read(fds[0], b,
                    600)) > 0)
      n += k;
    printf("read %d\\n", n);
    exit(0);
  }
  close(fds[0]);
  write(fds[1], b, 600);
  close(fds[1]);
  wait(0);
`);
// The writer closes its end while the reader is between its test and its sleep: the child tells the
// parent through a second pipe, `go`, that it is about to read.
const closed = c(`  int fds[2], go[2];
  char ch;
  pipe(fds);
  pipe(go);
  if(fork() == 0){
    close(fds[1]);
    write(go[1], "x", 1);
    int n = read(fds[0], &ch, 1);
    printf("read %d\\n", n);
    exit(0);
  }
  close(fds[0]);
  read(go[0], &ch, 1);
  close(fds[1]);
  wait(0);
`);
const empty = `  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    sleep(&pi->nread, &pi->lock);
  }
`;
const BODY = String.raw`\bpiperead\s*\([^)]*\)\s*\{(?:(?!\n\})[^])*`;
const IN = String.raw`(?:(?!\n\})[^])*`;
// After yield() and acquire(), a sleep() that no test of the counters guards.
const UNTESTED = String.raw`${BODY}\byield\s*\(\s*\)\s*;\s*acquire\s*\(\s*&\s*pi\s*->\s*lock\s*\)\s*;\s*sleep\s*\(`;
// After acquire(), a test that the pipe is empty, then the sleep.
const EMPTY_TEST = String.raw`pi\s*->\s*nread\s*==\s*pi\s*->\s*nwrite|pi\s*->\s*nwrite\s*==\s*pi\s*->\s*nread`;
// After acquire(), before the next sleep(), a test that names both nread and writeopen, in any order or form.
const NOSLEEP = String.raw`(?:(?!\bsleep\s*\()[^])*`;
const RETESTS = String.raw`${BODY}\byield\s*\(\s*\)\s*;\s*acquire\s*\(\s*&\s*pi\s*->\s*lock\s*\)\s*;(?=${NOSLEEP}\b(?:if|while)\s*\([^;{]*\bwriteopen\b)(?=${NOSLEEP}\b(?:if|while)\s*\([^;{]*\b(?:pi\s*->\s*nread\s*[!=]=\s*pi\s*->\s*nwrite|pi\s*->\s*nwrite\s*[!=]=\s*pi\s*->\s*nread)\b)`;
const YIELDS = String.raw`${BODY}\brelease\s*\(\s*&\s*pi\s*->\s*lock\s*\)\s*;\s*yield\s*\(\s*\)\s*;`;

export default {
  id: 'lock-pipe',
  title: 'A test holds under the lock',
  objective: 'Say what a pipe\u2019s lock protects, and why a test of the counters holds only while the lock is held.',
  intro: [
    'A pipe is a record in the kernel: 512 bytes of `data`, two counters, `nwrite`, the bytes written so far, and `nread`, the bytes read, and whether each end is open. One spin lock, `pi->lock`, guards all of it. The pipe is full when `nwrite == nread + 512`, and empty when `nread == nwrite`.',
    'These lines are in `pipewrite()` in `kernel/pipe.c`, and run when the pipe is full. They wake the reader, then let go of the lock and `yield()` the processor, to let the reader run first, as the timer may do at any moment. Then they take the lock back and sleep until the reader wakes them.',
  ],
  focus: [3, 4, 5, 6],
  program: `    if(pi->nwrite ==
       pi->nread + PIPESIZE){
      wakeup(&pi->nread);
      release(&pi->lock);
      yield();
      acquire(&pi->lock);
      sleep(&pi->nwrite,
            &pi->lock);
    } else {
`,
  kernel: {file: 'kernel/pipe.c', from: FULL, programs: [{name: 'big', source: big}], commands: ['big'], limit: 100},
  output: true,
  question: {
    text: '`big` writes 600 bytes into a pipe with one `write`. Its child reads until the end, and prints how many bytes it read. After 512 bytes the pipe is full, and these lines run. What happens?',
    choices: [
      {value: 'A', output: 'read 600',
        mistake: 'Letting go of a lock for a moment changes nothing',
        head: 'You chose A, but nothing was printed.',
        text: 'While the writer had let go of the lock, the reader emptied the pipe, woke the writer, which was not asleep yet, and went to sleep for more. Then the writer slept too, on a test that was no longer true. Both slept for ever.'},
      {value: 'B', output: 'read 512',
        mistake: 'The reader takes what is there, and the rest is lost',
        head: 'You chose B, but nothing was printed.',
        text: 'The reader read the first 512 bytes, but then waited for the rest. The writer had gone to sleep on a full pipe that the reader had already emptied, so the rest never came, and the page stopped both.'},
      {value: 'C', label: 'Nothing: both processes sleep for ever', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'While the writer had let go of the lock, the reader emptied the pipe, woke the writer, which was not asleep yet, and went to sleep for more. Then the writer slept too, on a test that was no longer true. Both slept for ever.'},
    ],
    none: {head: 'Nothing was printed, and the page stopped `big`.',
      text: 'While the writer had let go of the lock, the reader emptied the pipe, woke the writer, which was not asleep yet, and went to sleep for more. Then the writer slept too. Both slept for ever.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `big`. Then read Output.',
  why: [
    'Line 1 found the pipe full, under the lock. Line 4 let go of it, and the reader ran: it took all 512 bytes, and called `wakeup(&pi->nwrite)`. No one slept there yet, so the wakeup was lost. The reader found the pipe empty, and slept. Back in the writer, line 7 slept because the pipe had been full, though it was empty now. Each waited for the other.',
    'What a test of `nread` and `nwrite` finds is true only while `pi->lock` is held: no one else can change them then. Once the lock is let go, the test is old news, and must be made again.',
    '`sleep(chan, lk)` is built for this. It takes the process\u2019s own lock, `p->lock`, before it lets go of `lk`, and `wakeup` must take `p->lock` too, so no wakeup can come between the test and the sleep. xv6\u2019s own `pipewrite` does not let go of the lock here: it tests, then calls `sleep` with `&pi->lock`. When it wakes, its loop tests again.',
    'This one lock guards the whole pipe: the bytes, both counters and both ends. Every test and every change of them is made while it is held, by readers, writers and `close` alike.',
  ],
  tries: ['Take out lines 4 to 6, as in xv6. Does `big` print `read 600`?'],
  takeaway: 'A pipe\u2019s lock guards its bytes, its counters and its ends. A test of the counters holds only while the lock is held, so a process tests and goes to sleep under the lock, and `sleep` lets go of it only once no wakeup can be missed.',
  fix: {
    lang: 'c',
    focus: [8, 9, 10, 11],
    goal: ['These lines are the wait of `piperead()` in `kernel/pipe.c`, the reader\u2019s side. While the pipe is empty and the write end open, they let the writer run first, as the example did, then sleep. `pr->killed` is the mark of a killed process. The page runs `big` again, and it waits for ever. Mend the lines, so that the reader never sleeps on a test that is no longer true. Keep the `yield()`. The page also runs `closed`: its parent closes the write end, without writing, while the reader lets the writer run first. A reader of an empty pipe whose write end is closed gets 0. Output shows:', {code: 'read 600\nread 0'}],
    program: empty,
    lab: {file: 'kernel/pipe.c', from: EMPTY, programs: [{name: 'big', source: big}, {name: 'closed', source: closed}], commands: ['big', 'closed'], limit: 100, expect: ['read 600', 'read 0'],
      require: [
        {file: 'kernel/pipe.c', source: YIELDS, text: 'Output is right, but keep the `release(&pi->lock);` and `yield();` that let the writer run first, and make the reader right with them: test the counters again after `acquire(&pi->lock);`.'},
        {file: 'kernel/pipe.c', source: RETESTS, text: 'Output is right, but make the test right in every case: once `acquire(&pi->lock);` has taken the lock back, test again, under it, that the pipe is still empty and the write end still open, `pi->nread == pi->nwrite && pi->writeopen`, and sleep only then.'},
        {file: 'kernel/pipe.c', source: String.raw`${BODY}\bsleep\s*\(\s*&\s*pi\s*->\s*nread\s*,\s*&\s*pi\s*->\s*lock\s*\)`, text: 'Output is right, but the reader should still sleep while the pipe is empty, with `sleep(&pi->nread, &pi->lock);`, so that it does not take the processor from the writer.'},
      ],
      hints: [
        {stage: 'endless', command: 'big', file: 'kernel/pipe.c', source: UNTESTED, text: 'Both processes slept for ever. The reader sleeps right after it takes the lock back, on the test it made before it let go. Meanwhile the writer may have written its bytes or closed its end, and its wakeup came while the reader was not asleep yet.',
          more: 'After `acquire(&pi->lock);`, sleep only if the pipe is still empty and the write end open: `if(pi->nread == pi->nwrite && pi->writeopen)` before `sleep`.'},
        {stage: 'endless', command: 'closed', file: 'kernel/pipe.c', source: String.raw`${BODY}\byield\s*\(\s*\)\s*;\s*acquire\s*\(\s*&\s*pi\s*->\s*lock\s*\)\s*;\s*(?:if|while)\s*\(\s*(?:${EMPTY_TEST})\s*\)`, text: '`closed` never ended. Its reader slept on an empty pipe whose write end was closed while the reader had let go of the lock, so no one is left to wake it. After the lock is taken back, test `pi->writeopen` too before you sleep.'},
        {stage: 'endless', text: 'A command did not end. After the reader takes the lock back, does it test again, under the lock, that the pipe is still empty and the write end still open, `pi->nread == pi->nwrite && pi->writeopen`, and sleep only then?'},
        {stage: 'run', out: '^read [0-9]', text: 'The reader did not get all 600 bytes. Keep the loop `while(pi->nread == pi->nwrite && pi->writeopen)`, so that a reader waits for bytes, and gives back 0 only once the write end is closed.'},
        {stage: 'panic', message: '^(?:acquire|release)$', text: 'A lock was taken twice, or given back while it was not held. Each `release(&pi->lock);` needs its `acquire(&pi->lock);` before the lock is used again, and `sleep` needs it held.'},
        {stage: 'panic', text: 'The kernel stopped. Keep the lock held when the loop tests the counters and when it calls `sleep`.'},
      ]},
    solution: {change: [['    acquire(&pi->lock);\n    sleep(&pi->nread, &pi->lock);\n', '    acquire(&pi->lock);\n    if(pi->nread == pi->nwrite\n       && pi->writeopen)\n      sleep(&pi->nread,\n            &pi->lock);\n']],
      why: 'After the lock is taken back, the reader tests the counters again, under the lock, and sleeps only if the pipe is still empty.'},
    pass: 'The reader now sleeps only on a test made under the lock, so the writer\u2019s wakeup cannot be lost.',
  },
};
