// SPDX-License-Identifier: MIT
// The project of Part 4, a kernel project: give every spin lock counts, and show them for a pipe's
// lock when the pipe is freed: how often it was taken, how often a process gave it up to wait in
// sleep(), and for how many ticks. On this machine's one processor, acquire() never finds a lock
// held by another process, so sleep() is where a process waits at a lock. Our own task, not one of
// MIT's. README.md in content/ says what it holds.

// Every program of this project starts with these lines.
const c = body => `#include "kernel/types.h"
#include "user/user.h"

${body}`;

// Step 1: one pipe, used once each way, then closed. No one waits.
const LOCK1 = c(`int
main(void)
{
  int fds[2];
  char b[2];
  pipe(fds);
  write(fds[1], "hi", 2);
  read(fds[0], b, 2);
  close(fds[1]);
  close(fds[0]);
  printf("closed\\n");
  exit(0);
}
`);
// Step 2, and step 3 with sleep(): a read that waits for its child's write, then a write of 600
// bytes that waits for room in a pipe of 512.
const waits = (first, second) => c(`int
main(void)
{
  static char b[600];
  int fds[2];

  // a read that waits
  pipe(fds);
  if(fork() == 0){${first}
    write(fds[1], "x", 1);
    exit(0);
  }
  read(fds[0], b, 1);
  wait(0);
  close(fds[1]);
  close(fds[0]);

  // a write that waits
  pipe(fds);
  if(fork() == 0){${second}
    read(fds[0], b, 600);
    exit(0);
  }
  write(fds[1], b, 600);
  wait(0);
  close(fds[1]);
  close(fds[0]);
  exit(0);
}
`);
const LOCK2 = waits('', '');
const LOCK3 = waits('\n    sleep(2);', '\n    sleep(4);');

// What each step's program shows, on the kernel of that step's answer.
const OUT1 = 'pipe: takes 4 waits 0 ticks 0\nclosed';
const OUT2 = 'pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0';
const OUT3 = 'pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4';

// The lines that the project gives ready-made (lab.start), and the places that the answers change.
// The check in acquire() makes the wrong lock order panic, even on one processor: clockintr() takes
// tickslock, then a process's p->lock, so no process may take tickslock while it holds its p->lock.
const OWNER_AT = '    panic("acquire");\n';
const ORDER = OWNER_AT + `  // Given: no taking tickslock while
  // this process holds its p->lock.
  if(lk == &tickslock && myproc() &&
     holding(&myproc()->lock))
    panic("tickslock after p->lock");
`;
const FIELDS_AT = '  struct cpu *cpu;   // The cpu holding the lock.\n';
const FIELDS = FIELDS_AT + `
  // Counts, for every lock:
  uint takes;   // times it was taken
  uint waits;   // times a process gave it
                // up to wait in sleep()
  uint waited;  // ticks spent waiting
`;
const INIT = '  lk->cpu = 0;\n}\n';
const INIT_ANSWER = '  lk->cpu = 0;\n  lk->takes = 0;\n  lk->waits = 0;\n  lk->waited = 0;\n}\n';
const TAKEN = '  lk->cpu = mycpu();\n}\n';
const TAKEN_ANSWER = '  lk->cpu = mycpu();\n  lk->takes++;\n}\n';
const FREED = '  if(pi->readopen == 0 && pi->writeopen == 0){\n';
const FREED_ANSWER = FREED + `    // the last end: show the counts
    printf("pipe: takes %d waits %d ticks %d\\n",
           pi->lock.takes, pi->lock.waits,
           pi->lock.waited);
`;
const SLEEP_TOP = '  struct proc *p = myproc();\n  \n  // Must acquire p->lock in order to\n';
const WAIT_ANSWER = '  struct proc *p = myproc();\n\n  // a wait at lk, counted while\n  // lk is held\n  lk->waits++;\n  \n  // Must acquire p->lock in order to\n';
const SLEEP_HEAD = '// Atomically release lock and sleep on chan.\n';
const NOW = `// The ticks now. tickslock guards
// ticks, but sleep() is called with
// tickslock held too, by sys_sleep().
static uint
now(struct spinlock *lk)
{
  uint t;

  if(lk == &tickslock)
    return ticks;
  acquire(&tickslock);
  t = ticks;
  release(&tickslock);
  return t;
}

`;
const WAITED_TOP = '  lk->waits++;\n';
const WAITED_TOP_ANSWER = '  lk->waits++;\n  uint t0 = 0;\n';
const SLEEP_START = '  if(lk != &p->lock){  //DOC: sleeplock0\n    acquire(&p->lock);  //DOC: sleeplock1\n';
const SLEEP_START_ANSWER = '  if(lk != &p->lock){  //DOC: sleeplock0\n    // before p->lock: clockintr() takes\n    // tickslock, then p->lock\n    t0 = now(lk);\n    acquire(&p->lock);  //DOC: sleeplock1\n';
const SLEEP_END = '    release(&p->lock);\n    acquire(lk);\n  }\n}\n';
const SLEEP_END_ANSWER = '    release(&p->lock);\n    acquire(lk);\n    // lk is held again, p->lock not\n    lk->waited += now(lk) - t0;\n  }\n}\n';

// Patterns for hints and checks: the body of a function, from its `{` to the `}` that starts a line.
const IN = String.raw`(?:(?!\n\})[^])*`;
const ACQUIRE = String.raw`\bacquire\s*\(\s*struct\s+spinlock\s*\*\s*lk\s*\)\s*\{`;
const RELEASE = String.raw`\brelease\s*\(\s*struct\s+spinlock\s*\*\s*lk\s*\)\s*\{`;
const SLEEP = String.raw`\bsleep\s*\(\s*void\s*\*\s*chan\s*,\s*struct\s+spinlock\s*\*\s*lk\s*\)\s*\{`;
const SWAP = String.raw`__sync_lock_test_and_set`;
const INITLOCK = String.raw`\binitlock\s*\([^)]*\)\s*\{`;
// initlock() without a line that sets the count to 0.
const UNSET = count => String.raw`${INITLOCK}(?!${IN}\b${count}\s*=\s*0\b)`;
// pipeclose() prints the three counts, in order.
const PRINTS = String.raw`\bprintf\s*\(\s*"[^"]*"\s*,[^,;]*\btakes\s*,[^,;]*\bwaits\s*,[^,;]*\bwaited\s*\)`;
// A count of takes in acquire() before the swap's loop has claimed the lock.
const EARLY = String.raw`${ACQUIRE}(?:(?!${SWAP})(?!\n\})[^])*\btakes\b`;
const LK = String.raw`\(\s*lk\s*\)`;
// A count that is added to, not set: x++, ++x, x += n, x = x + n.
const ADDS = x => String.raw`(?:\b${x}\s*(?:\+\+|\+=)|\+\+\s*(?:\w+\s*->\s*)?${x}\b|\b${x}\s*=\s*[^;]*\b${x}\s*\+)`;
// In sleep(), between release(lk) and acquire(lk), where lk is not held.
const UNHELD = String.raw`${SLEEP}${IN}\brelease\s*${LK}\s*;(?:(?!\bacquire\s*${LK})(?!\n\})[^])*`;
// In sleep(), from acquire(&p->lock) to the last acquire(lk): there p->lock is held, or lk is not.
const AWAY = String.raw`${SLEEP}${IN}\bacquire\s*\(\s*&\s*p\s*->\s*lock\s*\)\s*;(?=${IN}\bacquire\s*${LK})(?:(?!\bacquire\s*${LK}(?!${IN}\bacquire\s*${LK}))(?!\n\})[^])*`;
// A read of ticks that tickslock does not guard: not after acquire(&tickslock) with no release
// between, and not in the branch of a test that lk is tickslock, or in the else of the opposite test,
// or in the return after an `if(lk != &tickslock){ ... return ...; }` block.
const TICKSLOCK_IS = String.raw`(?:\blk\s*==\s*&\s*tickslock\b|&\s*tickslock\s*==\s*lk\b|(?<!!\s*)\bholding\s*\(\s*&\s*tickslock\s*\))`;
const TICKSLOCK_NOT = String.raw`(?:\blk\s*!=\s*&\s*tickslock\b|&\s*tickslock\s*!=\s*lk\b|!\s*holding\s*\(\s*&\s*tickslock\s*\))`;
const BARE = String.raw`(?<!\bacquire\s*\(\s*&\s*tickslock\s*\)\s*;(?:(?!\brelease\s*\(\s*&\s*tickslock\s*\))[^])*)(?<!${TICKSLOCK_IS}\s*\)\s*\{?[^;{}]*)(?<!${TICKSLOCK_NOT}[^]{0,300}?\belse\s*\{?[^;{}]*)(?<!${TICKSLOCK_NOT}\s*\)\s*\{(?:(?!\n\})[^])*?\breturn\b[^;]*;\s*\}\s*return\s+)\bticks\b`;

export default {
  id: 'lock-count',
  part: 3,
  title: 'Count the waits at a lock',
  objective: 'Make every spin lock count how often a process waited at it, and for how long, and show it for a pipe.',
  intro: [
    'A lock that is often waited for slows the programs that need it. Kernels count this, so that people can see which lock to split or to hold for less time. In this project you give every spin lock of xv6 three counts, and show them for a pipe\u2019s lock when the pipe is freed: how often the lock was taken, how often a process gave it up to wait, and for how many ticks. It uses what Part 4 showed: `acquire()`, the pipe\u2019s lock, `sleep()` handing over its lock, and the timer\u2019s ticks.',
    'You change xv6 in three steps. After each step the page builds your kernel, runs a program, and checks what it shows. The project is optional. You can stop at any time, because your files are kept in this browser.',
  ],
  finished: {
    text: 'In your finished kernel every spin lock counts. When a pipe\u2019s last end is closed, the kernel prints its lock\u2019s counts:',
    table: {head: ['The program', 'What the kernel prints'], rows: [
      ['A `write`, a `read` and two `close`s', '`pipe: takes 4 waits 0 ticks 0`'],
      ['A `read` that finds the pipe empty, and a child that writes', '`waits 1`: the reader gave the lock up to wait, once'],
      ['The same, with the child\u2019s `sleep(2)` before it writes', '`ticks 2`: the reader waited two ticks'],
      ['A `write` of 600 bytes into a pipe of 512', '`waits 1`: the writer waited for room'],
    ]},
  },
  lab: {
    files: ['kernel/spinlock.c', 'kernel/pipe.c', 'kernel/proc.c', 'kernel/spinlock.h'],
    // The three counts are given, in struct spinlock.
    start: {
      'kernel/spinlock.h': [[FIELDS_AT, FIELDS]],
      'kernel/spinlock.c': [[OWNER_AT, ORDER]],
    },
    // A wait for ever is stopped sooner than by the page's own limit.
    limit: 100,
  },
  steps: [{
    id: 'takes',
    title: 'Count the takes, and show them',
    goal: [
      '`struct spinlock` in `kernel/spinlock.h` has three counts now: `takes`, `waits` and `waited`. This step makes them start at 0 and counts `takes`, and shows all three for a pipe.',
      {list: [
        'In `kernel/spinlock.c`, make `initlock()` set all three counts to 0.',
        'In `acquire()`, add 1 to `takes` once the lock is held.',
        'In `pipeclose()` in `kernel/pipe.c`, when both ends are closed, print the counts of the pipe\u2019s lock, `pi->lock`, before the pipe\u2019s page is freed, as `pipe: takes 4 waits 0 ticks 0`.',
      ]},
      'The page builds your kernel, and runs this program, `lock1`:',
      {code: LOCK1},
      'It should show this:',
      {code: `$ lock1\n${OUT1}`},
      {list: [
        'The pipe\u2019s lock was taken 4 times: by `write`, by `read`, and by each `close`. The last `close` prints while it holds the lock, so its own take is counted.',
        'No process waited, so `waits` and `ticks` stay 0 until the next steps count them.',
      ]},
      'On a computer with many processors, `acquire()` could also count the turns of its loop, while another processor holds the lock. Here there is one processor, and a process that holds a spin lock has interrupts off, so it keeps the processor until it lets go (lesson {lock-nesting}). The loop never finds the lock held by another process, and such a count would stay 0. A process waits at a lock in another way here, which the next step counts.',
    ],
    help: [
      '`pipealloc()` takes the pipe\u2019s page from `kalloc()`, which fills it with the byte 5 (lesson {allocator}), and calls `initlock()`. So a count that `initlock()` does not set starts at a large number.',
      '`kfree()` fills a page with the byte 1 as it frees it. Print before `kfree()`.',
    ],
    outline: ['in `initlock()`: `takes`, `waits` and `waited` set to 0', 'in `acquire()`, after `lk->cpu = mycpu();`: `lk->takes++;`', 'in `pipeclose()`, in the branch where both ends are closed, before `release` and `kfree`: the `printf` of `pi->lock.takes`, `pi->lock.waits` and `pi->lock.waited`'],
    programs: [{name: 'lock1', source: LOCK1}],
    commands: ['lock1'],
    expect: [OUT1],
    require: [
      {file: 'kernel/pipe.c', source: String.raw`^(?<![^])(?![^]*\bprintf\s*\([^;]*\btakes\b)|${PRINTS}`, text: 'Output is right, but print the counts in this order: `pi->lock.takes`, `pi->lock.waits`, then `pi->lock.waited`, so that each number stands after its name.'},
      {file: 'kernel/spinlock.c', source: String.raw`${ACQUIRE}${IN}\btakes\b`, text: 'Output is right, but count the takes in `acquire()`, so that every lock counts them, not only the pipe\u2019s.'},
      {file: 'kernel/spinlock.c', source: String.raw`^(?<![^])(?![^]*${EARLY})`, text: 'Output is right, but count in `acquire()` after the loop of `__sync_lock_test_and_set`, once the lock is held. Before it, a count is made without the lock: on many processors, two of them could add 1 at once, and one of the adds would be lost, as lesson {lock-whole} showed for `a` and `b`.'},
    ],
    hints: [
      {stage: 'run', out: '^pipe: takes 16843009 ', text: 'Every count is 16843009, which is 0x01010101: the bytes of a page that `kfree()` has freed. The line was printed after `kfree()` gave the pipe\u2019s page back. Print it first, while the page is still the pipe\u2019s.'},
      {stage: 'run', out: '^pipe: takes \\d{7,} ', file: 'kernel/spinlock.c', source: UNSET('takes'), text: 'The counts start at nonsense: `kalloc()` filled the pipe\u2019s page with the byte 5, and `initlock()` did not set the counts. In `initlock()`, set `takes`, `waits` and `waited` to 0.'},
      {stage: 'run', out: '^pipe: takes \\d+ waits \\d{7,} ', file: 'kernel/spinlock.c', source: UNSET('waits'), text: '`waits` starts at nonsense: `kalloc()` filled the pipe\u2019s page with the byte 5. In `initlock()`, set all three counts to 0: `takes`, `waits` and `waited`.'},
      {stage: 'run', out: '^pipe: takes \\d+ waits \\d+ ticks \\d{7,}\\n', file: 'kernel/spinlock.c', source: UNSET('waited'), text: '`ticks` starts at nonsense: `kalloc()` filled the pipe\u2019s page with the byte 5. In `initlock()`, set `waited` to 0 too.'},
      {stage: 'run', out: '^closed\\n?$', text: 'No line was printed for the pipe. In `pipeclose()` in `kernel/pipe.c`, in the branch where `readopen` and `writeopen` are both 0, print the counts of `pi->lock` before `kfree()`.'},
      {stage: 'run', out: '^pipe: [^\\n]*\\npipe: ', text: 'Two lines were printed for one pipe: one at each `close`. Print only in the branch of `pipeclose()` where both ends are closed, just before the pipe is freed.'},
      {stage: 'run', out: '^pipe: takes -?\\d+ waits -?\\d+ ticks -?\\d+\\n', file: 'kernel/pipe.c', source: String.raw`^(?<![^])(?![^]*${PRINTS})`, text: 'The numbers are not the lock\u2019s three counts. Give `printf` one value for each `%d`, in this order: `pi->lock.takes`, `pi->lock.waits` and `pi->lock.waited`.'},
      {stage: 'run', out: '^pipe: takes 0 ', file: 'kernel/spinlock.c', source: String.raw`${ACQUIRE}${IN}\btakes\b`, text: '`takes 0`: `acquire()` has a count, but it never ran. Is it in the loop of `__sync_lock_test_and_set`? On this machine that loop never turns, as the goal says. Count after the loop, once the lock is held.'},
      {stage: 'run', out: '^pipe: takes 0 ', file: 'kernel/spinlock.c', source: String.raw`${ACQUIRE}(?!${IN}\btakes\b)`, text: '`takes 0`: the lock was taken, but not counted. In `acquire()`, add 1 to `lk->takes` once the lock is held, after `lk->cpu = mycpu();`.'},
      {stage: 'run', out: '^pipe: takes 3 ', file: 'kernel/spinlock.c', source: String.raw`${RELEASE}${IN}\btakes\b`, text: '`takes 3`: the count is made in `release()`. The last `close` prints while it still holds the lock, so its own take is not counted yet. Count in `acquire()`, once the lock is held.'},
      {stage: 'run', out: '^pipe: takes 3 ', text: '`takes 3`: one take is missing. The line should be printed by the last `close`, in the branch of `pipeclose()` where both ends are closed, while that `close` holds the lock.'},
      {stage: 'run', out: '^pipe: takes 8 ', text: '`takes 8`: twice the 4 takes. Each `acquire()` should add 1 to `takes`, once.'},
      {stage: 'run', out: '^pipe: takes [0-35-9]\\d* ', text: '`takes` should be 4: `write`, `read`, and each `close` take the lock once. Add 1 to `lk->takes` in `acquire()`, once the lock is held, and print while the last `close` holds the lock.'},
      {stage: 'run', out: '^(?!pipe: takes \\d+ waits \\d+ ticks \\d+\\n)', text: 'Look at the line for the pipe. It should be `pipe: takes 4 waits 0 ticks 0`, with `takes`, `waits` and `waited` of `pi->lock`, each printed with `%d`.'},
    ],
    answer: {'kernel/spinlock.c': [[INIT, INIT_ANSWER], [TAKEN, TAKEN_ANSWER]], 'kernel/pipe.c': [[FREED, FREED_ANSWER]]},
    why: '`initlock()` starts the counts at 0, `acquire()` counts each take once the lock is held, and the last `close` prints the counts before the page is freed.',
    pass: 'Every lock starts its counts at 0 and counts its takes, and a pipe shows its lock\u2019s counts when it is freed.',
  }, {
    id: 'waits',
    title: 'Count the waits',
    goal: [
      'A reader that finds the pipe empty cannot go on. It calls `sleep(&pi->nread, &pi->lock)`, which gives the lock up while the process sleeps, and takes it back when the process wakes (lesson {hand-over}). A writer that finds the pipe full does the same. That is a wait at the lock: the process needs what the lock guards, and must let another process change it first.',
      'Count it in `sleep()` in `kernel/proc.c`, so that every lock counts its waits: add 1 to `lk->waits`, while `lk` is held.',
      'The page builds your kernel, and runs `lock2`:',
      {code: LOCK2},
      'It should show this:',
      {code: `$ lock2\n${OUT2}`},
      {list: [
        'In the first pipe the parent\u2019s `read` finds the pipe empty, and waits until its child has written. In the second, the parent\u2019s `write` fills the 512 bytes of the pipe, and waits until its child has read them.',
        'Each pipe\u2019s lock is taken once more than in `lock1`: `sleep()` takes it back after the wait.',
      ]},
    ],
    help: [
      '`sleep()` holds `lk` when it is called, and lets go of it in `release(lk)`. Count before that line, or after `acquire(lk)` at the end.',
    ],
    outline: ['in `sleep()`, before `release(lk)`: `lk->waits++;`'],
    programs: [{name: 'lock2', source: LOCK2}],
    commands: ['lock2'],
    expect: [OUT2],
    require: [
      {file: 'kernel/proc.c', source: String.raw`${SLEEP}${IN}\blk\s*->\s*waits\b`, text: 'Output is right, but count the wait in `sleep()`, with `lk->waits`, so that every lock that a process waits at counts, not only the pipe\u2019s.'},
      {file: 'kernel/proc.c', source: String.raw`${SLEEP}${IN}${ADDS('waits')}`, text: 'Output is right, but `lk->waits` is set, not added to. Each pipe here was waited at once, so 1 looked right; a lock waited at twice would still show 1. Add 1: `lk->waits++;`.'},
      {file: 'kernel/spinlock.c', source: String.raw`^(?<![^])(?![^]*${ACQUIRE}${IN}\bwaits\b)`, text: 'Output is right, but `acquire()` counts waits too. Its loop never turns on this machine, as step 1 said, and `waits` counts the waits in `sleep()` only. Take the count out of `acquire()`.'},
      {file: 'kernel/proc.c', source: String.raw`^(?<![^])(?![^]*${UNHELD}\bwaits\b)`, text: 'Output is right, but `lk->waits` is changed between `release(lk)` and `acquire(lk)`, while `lk` is not held. Another process may take `lk` then and count too, and one count would be lost. Count before `release(lk)`.'},
    ],
    hints: [
      {stage: 'run', out: '^pipe: takes 5 waits 0 ticks 0\\npipe: takes 5 waits 0 ', text: '`waits 0`: both processes waited, but no wait was counted. In `sleep()` in `kernel/proc.c`, add 1 to `lk->waits`, before `release(lk)`.'},
      {stage: 'run', out: '^pipe: takes 5 waits 1 ticks 0\\npipe: takes 5 waits 0 ', file: 'kernel/pipe.c', source: String.raw`\bpiperead\s*\([^)]*\)\s*\{${IN}\bwaits\b`, text: 'The reader\u2019s wait was counted, but not the writer\u2019s. Count in `sleep()`, which both call, not in `piperead()`.'},
      {stage: 'run', out: '^pipe: takes 5 waits 0 ticks 0\\npipe: takes 5 waits 1 ', file: 'kernel/pipe.c', source: String.raw`\bpipewrite\s*\([^)]*\)\s*\{${IN}\bwaits\b`, text: 'The writer\u2019s wait was counted, but not the reader\u2019s. Count in `sleep()`, which both call, not in `pipewrite()`.'},
      {stage: 'run', out: '^pipe: takes 5 waits (?:1 ticks 0\\npipe: takes 5 waits 0|0 ticks 0\\npipe: takes 5 waits 1) ', text: 'One of the two waits was not counted: the reader\u2019s in the first pipe, or the writer\u2019s in the second. Count in `sleep()`, which both call.'},
      {stage: 'run', out: '^pipe: takes 5 waits 2 ', text: '`waits 2`: one wait was counted twice. Add 1 to `lk->waits` once in `sleep()`.'},
      {stage: 'run', out: '^pipe: takes (?!5 )\\d+ ', text: '`takes` should be 5: as in `lock1`, and once more when `sleep()` takes the lock back. Keep `acquire()` as step 1 left it, and change only `sleep()`.'},
      {stage: 'run', out: '^pipe: takes 5 waits 1 ticks (?!0\\n)\\d', text: '`ticks` should still be 0: this step counts the waits only. Leave `waited` for the next step.'},
    ],
    answer: {'kernel/proc.c': [[SLEEP_TOP, WAIT_ANSWER]]},
    why: '`sleep()` is where a process gives a lock up to wait, so one line there counts the waits of every lock, while the lock is still held.',
    pass: 'Every lock now counts how often a process gave it up to wait.',
  }, {
    id: 'ticks',
    title: 'Count the ticks of each wait',
    goal: [
      'Now count how long each wait lasted, in the timer\u2019s ticks (lesson {timer}). In `sleep()`, read `ticks` before the process sleeps, and again after it has taken `lk` back, and add the difference to `lk->waited`, while `lk` is held.',
      '`ticks` is guarded by `tickslock`, as `sys_uptime()` shows: take it to read `ticks`. Two things to keep:',
      {list: [
        '`sys_sleep()` calls `sleep()` with `tickslock` itself as `lk`, so `lk` may be held already when you need it.',
        '`clockintr()` takes `tickslock`, and then each process\u2019s `p->lock`, as it wakes the sleepers. Take `tickslock` only while you do not hold `p->lock`, so that the two locks are always taken in that one order (lesson {lock-order}). On one processor the other order would never stop anything, so the project has put a check into `acquire()`: it panics with `tickslock after p->lock`.',
        '`wait()` calls `sleep(p, &p->lock)`: there `lk` is `p->lock` itself, held from the start to the end. Such a wait is counted in `waits`, but not timed: count the ticks only when `lk` is not `&p->lock`, in the two `if` blocks of `sleep()`.',
      ]},
      'The page builds your kernel, and runs `lock3`. It is `lock2` with a `sleep(2)` in the first child and a `sleep(4)` in the second, before they use the pipe:',
      {code: LOCK3},
      'It should show this:',
      {code: `$ lock3\n${OUT3}`},
      'Time here is counted in the machine\u2019s own ticks, not in real seconds. The reader waited the 2 ticks of its child\u2019s `sleep(2)`, and the writer the 4 ticks of `sleep(4)`.',
    ],
    help: [
      'A small function that gives back the ticks now keeps `sleep()` short: when `lk == &tickslock`, it reads `ticks` at once; otherwise it takes `tickslock`, reads `ticks`, and lets go.',
      'In `sleep()`, when `lk` is not `&p->lock`, `p->lock` is held from `acquire(&p->lock)` until the `release(&p->lock)` after `sched()`. Read the ticks before the first, and after `acquire(lk)` at the end, inside the same `if` blocks.',
    ],
    outline: ['a function `now(lk)`: `ticks`, read under `tickslock` unless `lk` is `&tickslock`', 'in `sleep()`: `uint t0 = 0;`', 'in the first `if(lk != &p->lock)`, before `acquire(&p->lock)`: `t0 = now(lk);`', 'in the last `if`, after `acquire(lk)`: `lk->waited += now(lk) - t0;`'],
    programs: [{name: 'lock3', source: LOCK3}],
    commands: ['lock3'],
    expect: [OUT3],
    require: [
      {file: 'kernel/proc.c', source: String.raw`${SLEEP}${IN}\blk\s*->\s*waited\b`, text: 'Output is right, but add the ticks of a wait to `lk->waited` in `sleep()`, so that every lock that a process waits at counts them, not only the pipe\u2019s.'},
      {file: 'kernel/proc.c', source: String.raw`^(?<![^])(?![^]*${BARE})`, text: 'Output is right, but `kernel/proc.c` reads `ticks` where `tickslock` is not held. `tickslock` guards `ticks`: read it after `acquire(&tickslock)`, before the `release`, or, when `lk` is `&tickslock`, which is held already, at once.'},
      {file: 'kernel/proc.c', source: String.raw`\bacquire\s*\(\s*&\s*tickslock\s*\)`, text: 'Output is right, but write the code that reads `ticks` in `kernel/proc.c`, beside `sleep()`, and take `tickslock` there to read it, unless `lk` is `&tickslock`.'},
      {file: 'kernel/proc.c', source: String.raw`^(?<![^])(?![^]*${AWAY}(?:\btickslock\b|\bticks\b|\b(?!(?:release|acquire|sched|if|while)\b)[A-Za-z_]\w*\s*\())`, text: 'Output is right, but the ticks are read between `acquire(&p->lock)` and the `acquire(lk)` at the end. There `p->lock` is held, or `lk` is not; when `lk` is `&tickslock`, a reading there is not guarded. Read them before `acquire(&p->lock)`, and after `acquire(lk)`.'},
      {file: 'kernel/proc.c', source: String.raw`${SLEEP}${IN}${ADDS('waited')}`, text: 'Output is right, but `lk->waited` is set, not added to. Each pipe here was waited at once, so the last wait\u2019s ticks looked right; a lock waited at twice would show only the second wait. Add to it: `lk->waited += now - t0;`.'},
      {file: 'kernel/proc.c', source: String.raw`${SLEEP}${IN}\bacquire\s*${LK}${IN}\bwaited\b`, text: 'Output is right, but `lk->waited` is changed while `lk` is not held. Add to it after `acquire(lk)` at the end of `sleep()`.'},
    ],
    hints: [
      {stage: 'panic', message: '^tickslock after p->lock$', text: 'The kernel stopped in the check that the project put into `acquire()`: `tickslock` was taken while this process held its `p->lock`. `clockintr()` takes them in the other order, so on many processors the two could wait for each other for ever (lesson {lock-order}). Read the ticks before `acquire(&p->lock)` and after `acquire(lk)` at the end, and not at all when `lk` is `&p->lock`, as in `wait()`.'},
      {stage: 'panic', message: '^acquire$', text: 'The kernel stopped in `acquire()`: a lock was taken by the processor that already held it (lesson {lock-owner}). Look at each `acquire(&tickslock)`. `sys_sleep()` calls `sleep()` with `tickslock` held, as `lk`: when `lk` is `&tickslock`, read `ticks` without taking it again. And take it once for each reading, letting go before the next.'},
      {stage: 'panic', message: '^release$', text: 'The kernel stopped in `release()`: a lock was let go that was not held. Let go of `tickslock` only where you took it. When `lk` is not `&tickslock`, take it, read `ticks`, and let go; when `lk` is `&tickslock`, do neither: `sys_sleep()` holds it, and lets go of it itself.'},
      {stage: 'panic', message: '^sched locks$', text: 'The kernel stopped in `sched()`: a process gave up the processor while it held a spin lock besides `p->lock`. Each `acquire(&tickslock)` in your code needs its `release(&tickslock)` before the process sleeps.'},
      {stage: 'run', out: '^pipe: takes 5 waits 1 ticks 0\\npipe: takes 5 waits 1 ticks 0', text: '`ticks 0`: the time of the waits was not counted. Read `ticks` before the process sleeps, before `acquire(&p->lock)`, and again after `acquire(lk)` at the end, and add the difference to `lk->waited`.'},
      {stage: 'run', out: '^pipe: takes 5 waits 1 ticks -', text: 'A negative count: the difference is taken the wrong way round. The later reading is larger: add `now - t0` to `lk->waited`.'},
      {stage: 'run', out: '^pipe: takes 5 waits 1 ticks (?:4|6)\\npipe: takes 5 waits 1 ticks (?:8|12)\\n', text: 'Every wait is counted twice or more. Add the difference to `lk->waited` once, at the end of `sleep()`.'},
      {stage: 'run', out: '^pipe: takes 5 waits 1 ticks \\d+\\n', text: 'The ticks are not those of the waits: the reader should show 2, and the writer 4. Read `ticks` once before the process sleeps and once after it has taken `lk` back, and add the difference to `lk->waited`.'},
      {stage: 'run', out: '^pipe: takes 5 waits (?!1 )\\d+ ', text: '`waits` should still be 1. Add the ticks to `lk->waited`, not to `lk->waits`, which step 2 counts.'},
      {stage: 'run', out: '^pipe: takes (?!5 )\\d+ ', text: '`takes` should still be 5. Leave `acquire()` and the count of the waits as the steps before left them, and change only how `sleep()` counts the ticks.'},
    ],
    answer: {'kernel/proc.c': [[SLEEP_HEAD, NOW + SLEEP_HEAD], [WAITED_TOP, WAITED_TOP_ANSWER], [SLEEP_START, SLEEP_START_ANSWER], [SLEEP_END, SLEEP_END_ANSWER]]},
    why: '`now()` reads `ticks` under `tickslock`, unless `lk` is `tickslock` and held already. `sleep()` reads it, when `lk` is not `p->lock`, before it takes `p->lock` and after it takes `lk` back, so `tickslock` is never taken while `p->lock` is held, and `waited` changes only while `lk` is held.',
    pass: 'Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.',
  }],
};
