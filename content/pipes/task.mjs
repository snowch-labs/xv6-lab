// SPDX-License-Identifier: MIT
// The task of Chapter 5: the reader's wait in kernel/pipe.c. The course takes out the loop in
// piperead that waits while the pipe is empty, and the wakeup in pipeclose that tells a waiting
// reader that the last write end has closed. The learner writes them again.

const H = `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
`;

const pipewait = H + `  int fds[2];
  char b[10];
  pipe(fds);
  if (fork() == 0) {
    sleep(5);
    write(fds[1], "hi", 2);
    sleep(5);
    exit(0);
  }
  close(fds[1]);
  int n = read(fds[0], b, 10);
  printf("first: %d\\n", n);
  n = read(fds[0], b, 10);
  printf("then: %d\\n", n);
  wait(0);
  exit(0);
}
`;

const pipekill = H + `  int fds[2];
  char b[1];
  pipe(fds);
  int pid = fork();
  if (pid == 0) {
    read(fds[0], b, 1);
    exit(0);
  }
  sleep(5);
  kill(pid);
  int status;
  wait(&status);
  printf("killed: %d\\n", status);
  exit(0);
}
`;

const pipetwo = H + `  int fds[2];
  char b[1];
  pipe(fds);
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      int n = read(fds[0], b, 1);
      exit(n);
    }
  }
  sleep(5);
  write(fds[1], "a", 1);
  sleep(5);
  write(fds[1], "b", 1);
  close(fds[1]);
  int s1, s2;
  wait(&s1);
  wait(&s2);
  printf("two readers: %d\\n",
         s1 + s2);
  exit(0);
}
`;

// xv6's own lines, which the course takes out.
const LOOP = `  while(pi->nread == pi->nwrite && pi->writeopen){  //DOC: pipe-empty
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    sleep(&pi->nread, &pi->lock); //DOC: piperead-sleep
  }
`;
const GAP = `  // Wait here while the pipe is empty and a write end
  // is still open. The task's text says how.
`;
const CLOSE_WAKE = '    pi->writeopen = 0;\n    wakeup(&pi->nread);\n';

// A function's body in kernel/pipe.c, from its name to the `}` that starts a line.
const body = name => String.raw`\b${name}\s*\([^)]*\)\s*\{(?:(?!\n\})[^])*?`;
const WAKES = body('pipeclose') + String.raw`\bwakeup\s*\(\s*&\s*pi\s*->\s*nread\s*\)`;
const TESTS_OPEN = body('piperead') + String.raw`\bwriteopen\b`;
// `&pi->nread` may also be written `&(pi->nread)`.
const SLEEPS = body('piperead') + String.raw`\bsleep\s*\(\s*&\s*\(?\s*pi\s*->\s*nread\s*\)?\s*,\s*&\s*\(?\s*pi\s*->\s*lock\s*\)?\s*\)`;
const KILLED = body('piperead') + String.raw`->\s*killed\b`;
const KILLED_FAILS = body('piperead') + String.raw`->\s*killed\b[^}]*\breturn\s*\(?\s*-\s*1\s*\)?\s*;`;
const SLEEPS_AT_ALL = body('piperead') + String.raw`\bsleep\s*\(`;

export default {
  id: 'task',
  title: 'The reader\u2019s wait',
  objective: 'Write the part of xv6\u2019s pipe that makes a reader wait for bytes, and see the end of the pipe.',
  intro: [
    'In this chapter a `read` from an empty pipe waited until a `write` put bytes in, and gave back 0 only when every write end was closed. The kernel does this in `piperead`, in `kernel/pipe.c`.',
    'Here the course has taken that part out of xv6, and you write it again. Without it, a `read` from an empty pipe gives back 0 at once, as if the pipe had ended.',
  ],
  lab: {
    goal: [
      'Make `piperead` wait. The page builds your kernel and runs three programs in it. First `pipewait`:',
      {code: pipewait},
      'Then `pipekill`:',
      {code: pipekill},
      'Then `pipetwo`:',
      {code: pipetwo},
      'They should show this:',
      {code: '$ pipewait\nfirst: 2\nthen: 0\n$ pipekill\nkilled: -1\n$ pipetwo\ntwo readers: 2'},
      'In `pipewait` the first `read` waits for the child\u2019s 2 bytes. The second gives back 0 when the child has ended, because then no write end is open. In `pipekill` the parent ends the child with `kill(pid)` while the child waits in `read`: xv6 ends a killed process as if it had called `exit(-1)`, and the parent shows that status. In `pipetwo` two children wait in `read` on one pipe. Each of them should get one byte: one gets `a`, and the other waits on until `b` comes.',
      {strong: 'What to change:', text: 'two places in `kernel/pipe.c`.'},
      {strong: '1. In `piperead`:', text: 'Where the comment stands, write a loop: `while(pi->nread == pi->nwrite && pi->writeopen){ ... }`. The pipe is empty when the count of bytes read, `pi->nread`, equals the count of bytes written, `pi->nwrite`, and `pi->writeopen` is 1 while a write end is open. In the loop, first give back -1 if `pr->killed` is set, after `release(&pi->lock);`, as `pipewrite` does. Then sleep with `sleep(&pi->nread, &pi->lock);`. A `while` tests again after each wake: another reader may have taken the bytes first.'},
      {strong: '2. In `pipeclose`:', text: 'When the last write end closes, wake a reader that sleeps: `wakeup(&pi->nread);` after `pi->writeopen = 0;`. Otherwise it sleeps for ever, though no bytes can come.'},
      {strong: 'The C here:', text: '`pi` points to the pipe, and `pi->nread` is its field `nread`. `sleep(&pi->nread, &pi->lock)` puts the process to sleep, waiting on the address `&pi->nread`. It lets go of the pipe\u2019s lock while the process sleeps, so that a writer can take it, and takes it back before it returns. `wakeup(&pi->nread)` wakes every process that sleeps on that address: `pipewrite` calls it after each `write`.'},
    ],
    files: ['kernel/pipe.c'],
    start: {'kernel/pipe.c': [[LOOP, GAP], [CLOSE_WAKE, '    pi->writeopen = 0;\n']]},
    // A command that waits for ever is stopped after 100 million cycles, about ten seconds, and not sixty.
    limit: 100,
    programs: [{name: 'pipewait', source: pipewait}, {name: 'pipekill', source: pipekill}, {name: 'pipetwo', source: pipetwo}],
    commands: ['pipewait', 'pipekill', 'pipetwo'],
    expect: ['first: 2\nthen: 0', 'killed: -1', 'two readers: 2'],
    require: [
      {file: 'kernel/pipe.c', source: KILLED_FAILS, text: 'Output is right, but when the process has been killed, `piperead` should give back -1, as `pipewrite` does: the `read` did not get its bytes. Give back -1 after `release(&pi->lock);`.'},
      {file: 'kernel/pipe.c', source: SLEEPS, text: 'Output is right, but `piperead` does not call `sleep(&pi->nread, &pi->lock)`. A reader that does not sleep keeps the processor busy while it waits, and other processes get less of it. Sleep in the loop, on `&pi->nread`.'},
    ],
    hints: [
      {stage: 'run', command: 'pipewait', out: '^first: 0\\n', text: 'The first `read` in `pipewait` gave back 0 at once. The pipe was empty, but the child\u2019s write end was still open, so more bytes could come: the `read` should wait. Write the loop in `piperead` where the comment stands.'},
      {stage: 'endless', command: 'pipewait', out: '^first: 2\\n$', file: 'kernel/pipe.c', source: String.raw`^(?<![^])(?![^]*${TESTS_OPEN})`, text: 'It got its 2 bytes, but its second `read` never ended. The child had ended, so no write end was open, and that `read` should give back 0. Your loop in `piperead` waits while the pipe is empty, whether or not a write end is open. Test `pi->writeopen` too.'},
      {stage: 'endless', command: 'pipewait', out: '^first: 2\\n$', file: 'kernel/pipe.c', source: String.raw`^(?<![^])(?![^]*${WAKES})`, text: 'It got its 2 bytes, but its second `read` never ended. It was asleep when the child ended, and nothing woke it to see that no write end was open. In `pipeclose`, add `wakeup(&pi->nread);` after `pi->writeopen = 0;`.'},
      {stage: 'endless', command: 'pipewait', out: '^first: 2\\n$', text: 'It got its 2 bytes, but its second `read` never ended, though no write end was open then. Does the loop in `piperead` stop when `pi->writeopen` is 0, and does `pipeclose` wake the reader?'},
      {stage: 'endless', command: 'pipewait', out: '^$', file: 'kernel/pipe.c', source: String.raw`^(?<![^])(?![^]*${SLEEPS})(?=[^]*${SLEEPS_AT_ALL})`, text: 'Its first `read` never ended, though the child wrote 2 bytes. The loop in `piperead` sleeps, but not with `sleep(&pi->nread, &pi->lock)`. `pipewrite` wakes the processes that sleep on `&pi->nread` after each `write`, so a reader that sleeps on another address is never woken. Sleep on `&pi->nread`.'},
      {stage: 'endless', command: 'pipewait', out: '^$', file: 'kernel/pipe.c', source: String.raw`^(?<![^])(?![^]*${SLEEPS_AT_ALL})`, text: 'Its first `read` never ended, though the child wrote 2 bytes. The loop in `piperead` does not call `sleep`: it goes round while it holds the pipe\u2019s lock, so the child can never take the lock to write. Sleep in the loop.'},
      {stage: 'endless', command: 'pipewait', out: '^$', text: 'Its first `read` never ended, though the child wrote 2 bytes. Does the loop in `piperead` stop when the pipe holds bytes, and does it sleep on `&pi->nread`, the address that `pipewrite` wakes?'},
      {stage: 'endless', command: 'pipekill', file: 'kernel/pipe.c', source: String.raw`^(?<![^])(?![^]*${KILLED})`, text: '`kill` woke the child in its `read`, but your loop put it to sleep again, so it never ended. In the loop, give back -1 when `pr->killed` is set, after `release(&pi->lock);`.'},
      {stage: 'endless', command: 'pipekill', text: '`kill` woke the child in its `read`, but it went back to sleep, so it never ended. The test of `pr->killed` must stand inside the loop, so that the child tests it each time it wakes. Give back -1 there, after `release(&pi->lock);`.'},
      {stage: 'panic', message: '^sched locks$', file: 'kernel/pipe.c', source: body('piperead') + String.raw`->\s*killed\s*\)\s*\{?\s*return\b`, text: 'It says `sched locks`: a process gave up the processor while it still held a lock. In `piperead`, the test of `pr->killed` gives back -1 without `release(&pi->lock);`, so the killed child ended while it held the pipe\u2019s lock. Release it before `return -1;`.'},
      {stage: 'panic', message: '^release$', file: 'kernel/pipe.c', source: body('piperead') + String.raw`->\s*killed\s*\)\s*(?:\{\s*release\s*\([^;]*;\s*\}|release\s*\([^;]*;(?!\s*return\b))`, text: 'It says `release`: `piperead` let go of a lock that it no longer held. The test of `pr->killed` lets go of the pipe\u2019s lock but does not give back, so the loop goes on to `sleep`, which lets go of the lock again. Add `return -1;` after `release(&pi->lock);`.'},
      {stage: 'panic', message: '^release$', file: 'kernel/pipe.c', source: body('piperead') + String.raw`\bwhile\s*\([^]*\bacquire\s*\(\s*&\s*pi\s*->\s*lock`, text: 'It says `release`: `piperead` let go of a lock that it did not hold. Your loop stands before `acquire(&pi->lock);`, and `sleep` lets go of the lock that it gets. Put the loop after the `acquire`.'},
      {stage: 'panic', file: 'kernel/pipe.c', source: body('piperead') + String.raw`\bsleep\s*\(\s*&\s*\(?\s*pi\s*->\s*nread\s*\)?\s*,(?!\s*&\s*\(?\s*pi\s*->\s*lock\b)`, text: 'The `sleep` in `piperead` does not get the pipe\u2019s lock: its second argument should be `&pi->lock`, the lock that `piperead` holds. `sleep` lets go of that lock while the process sleeps, and takes it back when it wakes.'},
      {stage: 'run', command: 'pipekill', out: '^killed: 0\\n', text: 'The child in `pipekill` ended with `exit(0)`: its `read` gave back before the parent killed it. Does the loop in `piperead` wait while the pipe is empty and a write end is open?'},
      {stage: 'run', command: 'pipetwo', out: '^two readers: 1\\n', file: 'kernel/pipe.c', source: body('piperead') + String.raw`\bif\s*\(\s*pi\s*->\s*nread\s*==`, text: 'In `pipetwo` one reader got 0. The `write` of `a` woke both readers. The first took the byte, and the second went on without testing again: the pipe was empty, and it gave back 0. Make the `if` a `while`, so that a reader that wakes tests again.'},
      {stage: 'run', command: 'pipetwo', out: '^two readers: 1\\n', text: 'In `pipetwo` one reader got 0, though `b` came later. The `write` of `a` woke both readers, and only one could have the byte. Does the other one test again after it wakes, as a `while` does, and sleep on?'},
      {stage: 'endless', text: 'A `read` in it waits for ever. Does the loop in `piperead` stop when the pipe holds bytes, or when no write end is open, and does it sleep on `&pi->nread`, the address that `pipewrite` wakes, and that `pipeclose` should wake?'},
    ],
    solution: {
      why: 'The loop waits while the pipe is empty and a write end is open, and tests again each time it wakes. `pipeclose` wakes the reader when the last write end closes, so that the reader sees the end of the pipe and gives back 0.',
      changes: {
        'kernel/pipe.c': [[GAP, LOOP.replace('  //DOC: pipe-empty', '').replace(' //DOC: piperead-sleep', '')], ['    pi->writeopen = 0;\n', CLOSE_WAKE]],
      },
    },
    pass: 'A reader now waits for bytes, wakes when they come or when the last write end closes, and then gives back 0 at the end of the pipe.',
  },
};
