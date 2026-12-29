// SPDX-License-Identifier: MIT
// Lesson 14.2: the operations that run at the same time share one transaction, and the last one to
// end commits it. Two processes that each do what `save` does commit twice in all, not four times.
// The fix: end_op() that commits at the end of every operation stops with `panic: log.committing`.
import {END, two} from './parts.mjs';

// The part: end_op() up to `if(do_commit)`, where xv6's own lines go on (and wake the waiters again).
const BODY = String.raw`\bend_op\s*\(\s*void\s*\)\s*\{(?:(?!\n\}|\bif\s*\(\s*do_commit\b)[^])*`;
// The commit decided by a test of log.outstanding; the waiters woken; a commit marked as in progress.
// A test of log.outstanding: `log.outstanding == 0`, `!log.outstanding`, `0 == log.outstanding`, ...
const TEST = String.raw`\bif\s*\(\s*(?:!\s*\(?\s*|0\s*(?:==|!=|<=|>=|<|>)\s*)?log\.outstanding\b`;
const LAST = String.raw`${BODY}${TEST}`;
// The waiters woken when this operation does not commit: in an else, after the if, or under a test that
// some operation is still in progress.
const WAKE = String.raw`\bwakeup\s*\(\s*&\s*log\s*\)`;
const WAKES = String.raw`${BODY}(?:\belse\b\s*\{?\s*${WAKE}|\}\s*\n\s*${WAKE}|\bif\s*\(\s*(?:log\.outstanding\s*(?:(?:!=|>)\s*0\s*|>=\s*1\s*)?|0\s*(?:!=|<)\s*log\.outstanding\s*)\)\s*\{?\s*${WAKE})`;
const MARKS = String.raw`${BODY}\blog\.committing\s*=\s*1\s*;`;

const everyOne = `  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  // commit now
  do_commit = 1;
  log.committing = 1;
  release(&log.lock);
`;

export default {
  id: 'log-last',
  title: 'The last one commits',
  objective: 'Say when the kernel commits the log, and why it waits for the last operation in progress.',
  intro: [
    'To commit is to make the blocks in the log count: the kernel writes them to the log on the disk, marks them as whole, and then copies each one home. `save` makes a file `a` and writes 6 bytes to it: two operations that change blocks. Run alone, it commits twice, once after each.',
    'These lines are the start of `end_op()` in `kernel/log.c`, which a system call calls after its last block, with two `printf` lines added. When `do_commit` is 1, the rest of `end_op()` commits. `two` makes a child, and parent and child each do what `save` does, to their own file, at the same time.',
  ],
  focus: [5, 6, 12, 14],
  program: `  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
    if(log.lh.n > 0)
      printf("commit: %d "
        "blocks\\n", log.lh.n);
  } else {
    printf("%d still busy\\n",
      log.outstanding);
    wakeup(&log);
  }
  release(&log.lock);
`,
  kernel: {file: 'kernel/log.c', from: END, programs: [{name: 'two', source: two}], commands: ['two'], limit: 100},
  output: true,
  question: {
    text: 'Parent and child each run two operations that change blocks: four in all. How many commits does Output show?',
    choices: [
      {value: 'A', output: '4',
        mistake: 'Every operation commits its own blocks when it ends',
        head: 'You chose A, but Output shows 2 commits.',
        text: 'Three times an operation ended while another was still busy, and did not commit. Only the last operation in progress commits, and it commits the blocks of all of them.'},
      {value: 'B', output: '2', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Three times an operation ended while another was still busy, and did not commit. Only the last operation in progress commits, and it commits the blocks of all of them: 5, then 3.'},
      {value: 'C', output: '1',
        mistake: 'A program\u2019s changes are committed when it ends',
        head: 'You chose C, but Output shows 2 commits.',
        text: 'There was a moment when no operation was in progress, and the last one to end committed then. Commits do not wait for a program to end, only for the operations in progress.'},
    ],
    none: {head: 'Output shows 2 commits.',
      text: 'Three times an operation ended while another was still busy, and did not commit. Only the last operation in progress commits, and it commits the blocks of all of them: 5, then 3.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `two`. Then read Output.',
  why: [
    'One processor runs one process at a time, but an operation often sleeps in the middle, while the disk reads a block for it. The other process then runs, and starts its own operation. So operations overlap, and while one is busy, another ends.',
    'An operation that ends while another is busy cannot commit: the other has changed some blocks in the cache and not yet the rest, and a commit now would write half of its change. So line 5 commits only when `log.outstanding` is 0, and then it commits every block that the overlapping operations logged, as one transaction.',
    'The `else` wakes processes that wait in `begin_op()` for room: an operation that ended no longer reserves its 10 blocks. While a commit is in progress, `log.committing` is 1, and `begin_op()` makes new operations wait until it is done.',
  ],
  tries: ['Look at the `commit: 5 blocks`: two files made in one transaction. Which blocks could they share? (Both inodes are in one block of the disk, and both names in the root directory\u2019s block.)'],
  takeaway: 'Operations that overlap share one transaction. The last one to end commits it, when no operation is half done.',
  fix: {
    lang: 'c',
    focus: [5, 6, 7],
    goal: ['These lines are the start of `end_op()` again, but every operation commits when it ends. Now `two` stops with `panic: log.committing`: an operation ended while another one\u2019s commit was still writing. Commit only when no operation is left in progress, and otherwise wake the processes that wait for room, with `wakeup(&log);`. The page runs `two`, then `cat a b`. Output shows:', {code: 'hello\nhello'},
      {strong: 'The C here:', text: 'In C, `else` runs its block when the test of the `if` before it is false.'}],
    program: everyOne,
    lab: {file: 'kernel/log.c', from: END, programs: [{name: 'two', source: two}], commands: ['two', 'cat a b'], limit: 100, expect: ['', 'hello\nhello'],
      require: [
        {file: 'kernel/log.c', source: String.raw`\bend_op\s*\(\s*void\s*\)\s*\{(?:(?!\n\}|\blog\.outstanding\b)[^])*\bacquire\s*\(\s*&\s*log\.lock\s*\)`, text: 'Output is right, but `log.outstanding` is used before `acquire(&log.lock);`. Other processes change it too: take the lock first, as line 1 does.'},
        {file: 'kernel/log.c', source: LAST, text: 'Output is right, but the commit is not decided by `log.outstanding`. Commit only `if(log.outstanding == 0)`.'},
        {file: 'kernel/log.c', source: String.raw`\bend_op\s*\(\s*void\s*\)\s*\{(?:(?!\n\}|\bdo_commit\s*=\s*1)[^])*${TEST}`, text: 'Output is right, but `do_commit = 1;` comes before the test of `log.outstanding`, so every operation commits. Set it only when the test finds no operation left.'},
        {file: 'kernel/log.c', source: WAKES, text: 'Output is right, but an operation that ends without a commit wakes no one. A process may wait in `begin_op()` for the room that this operation reserved: add `else` with `wakeup(&log);`.'},
        {file: 'kernel/log.c', source: MARKS, text: 'Output is right, but the commit is not marked as in progress. Keep `log.committing = 1;` with `do_commit = 1;`: while it is 1, `begin_op()` makes new operations wait, so that none changes a block while the commit writes it.'},
      ],
      hints: [
        {stage: 'panic', message: '^log\\.committing$', file: 'kernel/log.c', source: String.raw`${BODY}\bif\s*\(\s*log\.outstanding`, text: 'It says `log.committing`: an operation ended while a commit was in progress. Does the `if` commit only when `log.outstanding == 0`, after line 2 took this operation away?'},
        {stage: 'panic', message: '^log\\.committing$', text: 'It says `log.committing`: an operation ended while another operation\u2019s commit was still writing. Set `do_commit` and `log.committing` only `if(log.outstanding == 0)`.',
          more: 'Put lines 6 and 7 in `if(log.outstanding == 0){ ... }`, and add `else` with `wakeup(&log);`.'},
        {stage: 'endless', text: 'A command did not end: a process waits for ever. Does every operation that ends while others are busy wake the waiting ones, with `wakeup(&log);`? And does the last one set `do_commit = 1;`?'},
        {stage: 'run', command: 'cat a b', text: 'The files do not hold what the two processes wrote. Does the last operation in progress set `do_commit = 1;` and `log.committing = 1;`?'},
        {stage: 'boot', text: 'xv6 did not reach the shell: an operation as it started never committed, and the next ones waited in `begin_op()` for ever. Does line 2 take this operation away, `log.outstanding -= 1;`, and does the last one set `do_commit = 1;`?'},
        {stage: 'panic', message: '^(?:acquire|release)$', text: 'It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Keep `acquire(&log.lock);` first and `release(&log.lock);` last, once each.'},
        {stage: 'panic', message: '^log_write outside of trans$', text: 'It says `log_write outside of trans`: `log.outstanding` fell below 1 while an operation was still writing. Does line 2 take away 1 from it, once, for this operation?'},
        {stage: 'kernel', text: 'The kernel did not build. Read the compiler\u2019s words: they name a line of these lines.'},
        {stage: 'panic', text: 'The kernel stopped. Does line 2 still take this operation away, and does the `if` test `log.outstanding == 0`?'},
      ]},
    solution: {change: [['  // commit now\n  do_commit = 1;\n  log.committing = 1;\n', '  if(log.outstanding == 0){\n    do_commit = 1;\n    log.committing = 1;\n  } else {\n    wakeup(&log);\n  }\n']],
      why: 'Only the last operation in progress commits; the others wake the processes that wait for room.'},
    pass: 'The overlapping operations now commit together, once the last of them ends.',
  },
};
