// SPDX-License-Identifier: MIT
// The task of Chapter 12: write xv6's sleep lock. The bodies of acquiresleep() and releasesleep() in
// kernel/sleeplock.c are taken out for the learner to write. The file system takes a sleep lock for each
// block and inode, so a broken lock stops the boot, and `readers` makes three processes want the same
// inode's lock at once. Our own task, not one of MIT's.
const ACQUIRE = `  acquire(&lk->lk);
  while (lk->locked) {
    sleep(lk, &lk->lk);
  }
  lk->locked = 1;
  lk->pid = myproc()->pid;
  release(&lk->lk);
`;
const RELEASE = `  acquire(&lk->lk);
  lk->locked = 0;
  lk->pid = 0;
  wakeup(lk);
  release(&lk->lk);
`;
const ACQUIRE_GIVEN = '  // Take the sleep lock here.\n';
const RELEASE_GIVEN = '  // Give it back here.\n';
const ACQUIRE_ANSWER = `  acquire(&lk->lk);
  while(lk->locked)
    sleep(lk, &lk->lk);
  lk->locked = 1;
  lk->pid = myproc()->pid;
  release(&lk->lk);
`;
const RELEASE_ANSWER = `  acquire(&lk->lk);
  lk->locked = 0;
  lk->pid = 0;
  wakeup(lk);
  release(&lk->lk);
`;
// Three children read README at the same time; each ends with 0 when it read all 2059 bytes.
const readers = `#include "kernel/types.h"
#include "user/user.h"

// Reads README to its end, and
// gives back how many bytes.
int
count(void)
{
  char b[512];
  int fd = open("README", 0);
  int n = 0;
  for(;;){
    int k = read(fd, b, 512);
    if(k <= 0)
      return n;
    n += k;
  }
}

// Three processes read README
// at the same time.
int
main(void)
{
  for(int i = 0; i < 3; i++)
    if(fork() == 0)
      exit(count() != 2059);
  int ok = 0, s;
  while(wait(&s) >= 0)
    if(s == 0)
      ok++;
  printf("%d read README\\n", ok);
  exit(0);
}
`;

// The two bodies as the learner has them: from the function's own `{` to the `}` that starts a line.
const IN = String.raw`(?:(?!\n\})[^])*`;
const A = String.raw`\bacquiresleep\s*\(\s*struct\s+sleeplock\s*\*\s*lk\s*\)\s*\{`, R = String.raw`\breleasesleep\s*\(\s*struct\s+sleeplock\s*\*\s*lk\s*\)\s*\{`;
const lacks = (start, code) => String.raw`${start}(?!${IN}${code})`;
const has = (start, code) => String.raw`${start}${IN}${code}`;
const SPIN = String.raw`\bacquire\s*\(\s*&\s*lk\s*->\s*lk\s*\)`, UNSPIN = String.raw`\brelease\s*\(\s*&\s*lk\s*->\s*lk\s*\)`;
const SLEEP_ANY = String.raw`\bsleep\s*\(`, SLEEP_LK = String.raw`\bsleep\s*\(\s*lk\s*,\s*&\s*lk\s*->\s*lk\s*\)`;
// A sleep that lets go of the spin lock, whatever its channel.
const SLEEPS = String.raw`\bsleep\s*\([^;]*,\s*&\s*lk\s*->\s*lk\s*\)`;
const SET = String.raw`\blk\s*->\s*locked\s*=\s*1\s*;`;
const WAKE_ANY = String.raw`\bwakeup\s*\(`, WAKE_LK = String.raw`\bwakeup\s*\(\s*lk\s*\)`;
// The owner noted: a process's ID, as myproc()->pid or through a variable such as p->pid.
const PID = String.raw`\blk\s*->\s*pid\s*=[^;]*\bpid\s*;`;
const CLEARS = String.raw`\blk\s*->\s*locked\s*=\s*0\s*;`;
const WHILE = String.raw`\bwhile\s*\(\s*lk\s*->\s*locked\s*(?:!=\s*0\s*|==\s*1\s*|>\s*0\s*)?\)`;
// A loop that tests locked again after each wakeup: a while on it, or a for with a test inside.
const LOOPS = String.raw`(?:${WHILE}|\bfor\s*\(\s*;\s*;\s*\)\s*\{\s*if\s*\(\s*!\s*lk\s*->\s*locked\s*\))`;
// The first look at locked comes after acquire(&lk->lk), with no release between.
const NOREAD = String.raw`(?:(?!\n\}|\blk\s*->\s*locked\b)[^])*`, NOUNSPIN = String.raw`(?:(?!\n\}|\brelease\s*\(\s*&\s*lk\s*->\s*lk\s*\))[^])*`;
const TESTS_HELD = String.raw`${A}${NOREAD}${SPIN}${NOUNSPIN}\blk\s*->\s*locked\b(?!\s*=[^=])`;
// A loop on `locked` whose body lets go of the spin lock and takes it again, with no sleep.
const LETS_GO = has(A, String.raw`${WHILE}\s*\{?\s*${UNSPIN}`);

export default {
  id: 'task',
  title: 'Write the sleep lock',
  objective: 'Write `acquiresleep()` and `releasesleep()`: a lock that its holder may keep while it sleeps.',
  intro: [
    'In this chapter you saw how a spin lock claims itself and notes its owner, why it keeps interrupts off, why a change must be made whole under it, why a process may not sleep while it holds one, how `sleep` and `wakeup` meet on a channel, why locks are taken in one order, and why a test holds only under the lock. Here you put most of that together, in the lock that the file system uses.',
    'The file system takes a sleep lock for each block of the disk that it works on, and for each file, and keeps it while the disk reads. `kernel/sleeplock.c` has lost the bodies of `acquiresleep()` and `releasesleep()`. As it is, xv6 stops with `panic: brelse` as it starts: `holdingsleep()` finds that no process holds a block that the file system has just used.',
  ],
  lab: {
    goal: [
      'A sleep lock is a `struct sleeplock` with these fields (`kernel/sleeplock.h`):',
      {list: [
        '`locked`, 1 while some process holds the lock;',
        '`lk`, a spin lock that guards the fields of the sleep lock, for a moment at a time;',
        '`pid`, the ID of the process that holds it, which `holdingsleep()` checks.',
      ]},
      'Write the body of `acquiresleep(lk)`:',
      {list: [
        'take `lk->lk`;',
        'while `lk->locked` is 1, sleep, on the sleep lock\u2019s own address as the channel, letting go of `lk->lk` while asleep (lesson {lock-sleep});',
        'then mark the lock as yours: `locked` and `pid`;',
        'and give back `lk->lk`.',
      ]},
      'Then write the body of `releasesleep(lk)`: under `lk->lk`, clear `locked` and `pid`, and wake the processes that sleep on the same channel (lesson {lock-channel}).',
      'The page builds your kernel, starts it, and types two commands at its shell. `readers` makes three processes that read `README` at the same time, so two of them find the file\u2019s lock held and must sleep on it. It should show this:',
      {code: '$ readers\n3 read README\n$ echo hi\nhi'},
      {strong: 'The C here:', text: '`lk` is a pointer to the sleep lock, so its fields are `lk->locked`, `lk->pid` and `lk->lk`, and `&lk->lk` is the address of its spin lock. `myproc()->pid` is the ID of the process that runs this code.'},
    ],
    files: ['kernel/sleeplock.c'],
    start: {
      'kernel/sleeplock.c': [[ACQUIRE, ACQUIRE_GIVEN], [RELEASE, RELEASE_GIVEN]],
    },
    programs: [{name: 'readers', source: readers}],
    commands: ['readers', 'echo hi'],
    expect: ['3 read README', 'hi'],
    limit: 100,
    require: [
      {file: 'kernel/sleeplock.c', source: has(A, SLEEPS), text: 'Output is right, but `acquiresleep()` should wait by sleeping, with `sleep(lk, &lk->lk);`. A loop that does not sleep keeps coming back to the processor while it waits; a sleeping process leaves it to the others until it is woken.'},
      {file: 'kernel/sleeplock.c', source: TESTS_HELD, text: 'Output is right, but `acquiresleep()` must test `lk->locked` while it holds `lk->lk`: take it first, with `acquire(&lk->lk);`, and keep it until `sleep` lets go of it. A test made without it can go out of date before the process sleeps or takes the lock: a wakeup is lost, or two processes take the lock.'},
      {file: 'kernel/sleeplock.c', source: has(A, LOOPS), text: 'Output is right, but test `lk->locked` in a `while` loop, as `while(lk->locked)`, so that a woken process tests again: `wakeup` wakes every process on the channel, and only one of them may take the lock.'},
      {file: 'kernel/sleeplock.c', source: has(A, String.raw`${LOOPS}${NOUNSPIN}${SET}`), text: 'Output is right, but `acquiresleep()` lets go of `lk->lk` between its wait and `lk->locked = 1;`. Between the two, interrupts are on: the timer can let another process in, which finds the lock free and takes it too. Keep `lk->lk` from the test to the marks.'},
      {file: 'kernel/sleeplock.c', source: String.raw`${A}(?=${IN}${SET}${IN}${UNSPIN})(?=${IN}${PID}${IN}${UNSPIN})`, text: 'Output is right, but `acquiresleep()` should mark the lock as its own, `locked` and `pid`, before it gives back `lk->lk`. Between the two, interrupts are on: the timer can let another process in, which would find the lock free, and take it too.'},
      {file: 'kernel/sleeplock.c', source: has(R, String.raw`${SPIN}${IN}${CLEARS}${IN}${UNSPIN}`), text: 'Output is right, but `releasesleep()` should change `locked` only while it holds `lk->lk`: `acquire(&lk->lk);` first, `release(&lk->lk);` last. The spin lock is what keeps a test of `locked` in `acquiresleep()` true until that process is asleep.'},
      {file: 'kernel/sleeplock.c', source: has(R, String.raw`\blk\s*->\s*pid\s*=\s*0\s*;`), text: 'Output is right, but `releasesleep()` should also clear the owner: `lk->pid = 0;`.'},
    ],
    hints: [
      {stage: 'panic', message: '^brelse$', file: 'kernel/sleeplock.c', source: lacks(A, String.raw`\blk\s*->\s*locked\s*=\s*1\b`), text: 'It says `brelse`: the file system gave back a block, and `holdingsleep()` found that no process held its lock. `acquiresleep()` never sets `lk->locked` to 1.'},
      {stage: 'panic', message: '^(?:brelse|bwrite|iunlock|ilock)$', file: 'kernel/sleeplock.c', source: lacks(A, String.raw`\b(?:while|if)\s*\(\s*lk\s*->\s*locked`), text: 'The file system checked that it holds a lock, and `holdingsleep()` said no. `acquiresleep()` never waits: it marks the lock as its own even while another process holds it, so two processes hold it, and `lk->pid` names only the second. While `lk->locked` is 1, sleep.'},
      {stage: 'panic', message: '^(?:brelse|bwrite|iunlock|ilock)$', file: 'kernel/sleeplock.c', source: lacks(A, PID), text: 'The file system checked that it holds a lock, and `holdingsleep()` said no: it tests `lk->locked` and `lk->pid == myproc()->pid`. `acquiresleep()` does not note the owner as `myproc()->pid`.',
        more: 'In `acquiresleep()`, once the lock is yours: `lk->pid = myproc()->pid;`.'},
      {stage: 'panic', message: '^release$', file: 'kernel/sleeplock.c', source: lacks(A, SPIN), text: 'It says `release`: a spin lock was given back while it was not held. `sleep(lk, &lk->lk)` lets go of `lk->lk`, and `acquiresleep()` never took it. Begin with `acquire(&lk->lk);`.'},
      {stage: 'panic', message: '^release$', file: 'kernel/sleeplock.c', source: lacks(R, SPIN), text: 'It says `release`: a spin lock was given back while it was not held. `releasesleep()` gives back `lk->lk` without taking it first. Begin with `acquire(&lk->lk);`.'},
      {stage: 'panic', message: '^sched locks$', file: 'kernel/sleeplock.c', source: lacks(A, UNSPIN), text: 'It says `sched locks`: a process gave up the processor while it held a spin lock. `acquiresleep()` takes `lk->lk` and never gives it back, so the holder of the sleep lock keeps a spin lock while the disk reads. End with `release(&lk->lk);`.'},
      {stage: 'panic', message: '^sched locks$', text: 'It says `sched locks`: a process gave up the processor while it held a spin lock. Is `lk->lk` given back at the end of both functions, and does the wait in `acquiresleep()` go through `sleep(lk, &lk->lk)`, which lets go of it?'},
      {stage: 'panic', message: '^acquire$', text: 'It says `acquire`: a spin lock was taken while this processor already held it. Does each function take `lk->lk` once, and give it back once?'},
      {stage: 'panic', message: '^iunlock$', file: 'kernel/sleeplock.c', source: has(A, String.raw`\bif\s*\(\s*lk\s*->\s*locked`), text: 'It says `iunlock`: a process gave back a file\u2019s lock that, by `lk->pid`, another process held. With `if`, a process that is woken takes the lock without testing again, and `wakeup` wakes all the sleepers on the channel: two of `readers`\u2019 processes held the lock at once.',
        more: 'Test again after each wakeup: `while(lk->locked)` around the `sleep`.'},
      {stage: 'panic', message: '^iunlock$', text: 'It says `iunlock`: a process gave back a file\u2019s lock that, by `lk->pid`, another process held. Two processes held the lock at once. Does `acquiresleep()` test `lk->locked` again each time it wakes?'},
      {stage: 'panic', text: 'The kernel stopped. Read the panic\u2019s words. Does each function take `lk->lk` first and give it back last, and does `acquiresleep()` set `locked` and `pid`?'},
      {stage: 'boot', file: 'kernel/sleeplock.c', source: has(A, String.raw`${SET}${IN}${WHILE}`), text: 'It did not reach the shell. `acquiresleep()` sets `lk->locked = 1;` before its loop, so the loop finds the lock held, by the process itself, and it sleeps for ever. Mark the lock after the loop.'},
      {stage: 'boot', file: 'kernel/sleeplock.c', source: lacks(R, CLEARS), text: 'It did not reach the shell. `releasesleep()` never sets `lk->locked = 0;`, so the first lock that the file system gives back stays held, and the next process that wants it sleeps for ever.'},
      {stage: 'boot', text: 'It did not reach the shell: a process sleeps for ever as xv6 starts. Does `releasesleep()` clear `locked` and wake the sleepers? Does `acquiresleep()` stop waiting once `locked` is 0?'},
      {stage: 'endless', command: 'readers', file: 'kernel/sleeplock.c', source: String.raw`^(?<![^])(?=[^]*${has(A, SLEEP_ANY)})(?=[^]*${lacks(R, WAKE_ANY)})`, text: '`readers` never ended. Two of its processes slept on the file\u2019s lock, and `releasesleep()` wakes no one, so they sleep on.',
        more: 'In `releasesleep()`, wake the sleepers: `wakeup(lk);`.'},
      {stage: 'endless', command: 'readers', file: 'kernel/sleeplock.c', source: String.raw`^(?<![^])(?=[^]*${has(A, SLEEP_ANY)})(?=[^]*(?:${lacks(A, SLEEP_LK)}|${lacks(R, WAKE_LK)}))`, text: '`readers` never ended. Its processes slept on the file\u2019s lock, and no wakeup reached them. The channel of `sleep` and of `wakeup` must be the same address: the sleep lock\u2019s own, `lk`.'},
      {stage: 'endless', command: 'readers', file: 'kernel/sleeplock.c', source: lacks(A, SLEEP_ANY), text: '`readers` never ended. The wait in `acquiresleep()` does not sleep: it loops while it holds `lk->lk`, with interrupts off, so the holder can never run to give the lock back. Wait with `sleep(lk, &lk->lk);`.'},
      {stage: 'endless', command: 'readers', text: '`readers` never ended: a process waits for a file\u2019s lock, and is never woken, or never sees it free. Do `sleep` and `wakeup` use the same channel, `lk`?'},
      {stage: 'run', command: 'readers', out: '^[0-2] read README', text: 'Not every reader read all 2059 bytes of README. Two processes may have held the file\u2019s lock at once. Does `acquiresleep()` test `lk->locked` in a `while` loop, under `lk->lk`?'},
    ],
    solution: {
      why: '`acquiresleep()` waits for `locked` under the spin lock, sleeping on the lock\u2019s address, then marks the lock as its own. `releasesleep()` clears the lock under the spin lock, and wakes the sleepers on the same address.',
      changes: {
        'kernel/sleeplock.c': [[ACQUIRE_GIVEN, ACQUIRE_ANSWER], [RELEASE_GIVEN, RELEASE_ANSWER]],
      },
    },
    pass: 'Your sleep lock works: three readers took turns at one file\u2019s lock, and each one that waited slept until it was its turn.',
  },
};
