// SPDX-License-Identifier: MIT
// The task of Chapter 6: kill in kernel/proc.c. The course takes out the body of kill, and the
// learner writes it again: find the process by its pid, mark it as killed, and wake it if it sleeps.

const H = `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
`;

const killspin = H + `  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  sleep(2);
  int r = kill(pid);
  int status;
  wait(&status);
  printf("spin: %d %d\\n", r,
         status);
  exit(0);
}
`;

const killwait = H + `  int pid = fork();
  if (pid == 0) {
    if (fork() == 0) {
      sleep(1000);
      exit(0);
    }
    wait(0);
    exit(0);
  }
  sleep(2);
  kill(pid);
  int status;
  wait(&status);
  printf("wait: %d\\n", status);
  exit(0);
}
`;

const killread = H + `  int fds[2];
  char b[1];
  pipe(fds);
  int pid = fork();
  if (pid == 0) {
    read(fds[0], b, 1);
    exit(0);
  }
  sleep(2);
  kill(pid);
  int status;
  wait(&status);
  printf("read: %d\\n", status);
  exit(0);
}
`;

const killnone = H + `  int pid = fork();
  if (pid == 0)
    exit(3);
  sleep(2);
  int r = kill(pid);
  int status;
  wait(&status);
  printf("zombie: %d %d\\n", r,
         status);
  r = kill(pid);
  printf("none: %d\\n", r);
  exit(0);
}
`;

// xv6's own body of kill, which the course takes out.
const BODY = `{
  struct proc *p;

  for(p = proc; p < &proc[NPROC]; p++){
    acquire(&p->lock);
    if(p->pid == pid){
      p->killed = 1;
      if(p->state == SLEEPING){
        // Wake process from sleep().
        p->state = RUNNABLE;
      }
      release(&p->lock);
      return 0;
    }
    release(&p->lock);
  }
  return -1;
}
`;
const GAP = `{
  // Find the process with this pid in proc[], mark it
  // as killed, and wake it if it sleeps. The task's
  // text says how.
  return -1;
}
`;
const NAME = '\nint\nkill(int pid)\n';

// The body of kill in kernel/proc.c, from its name to the `}` that starts a line.
const KILL = String.raw`\nkill\s*\(\s*int\s+pid\s*\)\s*\{(?:(?!\n\})[^])*?`;
const MARKS = KILL + String.raw`->\s*killed\s*=\s*1\s*;`;
const WAKES = KILL + String.raw`->\s*state\s*=\s*RUNNABLE\b`;
const TESTS_SLEEPING = KILL + String.raw`->\s*state\s*==\s*SLEEPING\b`;
const TESTS_PID = KILL + String.raw`->\s*pid\s*==\s*pid\b|` + KILL + String.raw`\bpid\s*==\s*\w+\s*->\s*pid\b`;
const LOCKS = KILL + String.raw`\bacquire\s*\(\s*&\s*\(?\s*\w+\s*->\s*lock\s*\)?\s*\)`;
// A `return 0;` with the lock still held: no release on the lines just above it.
const HELD = KILL + String.raw`(?<!\brelease\s*\([^;]*\)\s*;\s*)\breturn\s*\(?\s*0\s*\)?\s*;`;

export default {
  id: 'task',
  title: 'Mark it and wake it',
  objective: 'Write xv6\u2019s `kill`: find a process by its ID, mark it, and wake it if it sleeps.',
  intro: [
    'In this chapter `kill` marked a process, and woke it if it slept. A process that had not ended yet then ended at its next chance, as if it had called `exit(-1)`. The kernel does the first part in `kill`, in `kernel/proc.c`.',
    'Here the course has taken out the body of `kill`, and you write it again. Without it, `kill` gives back -1 and does nothing.',
  ],
  lab: {
    goal: [
      'Write the body of `kill`. The page builds your kernel and runs four programs in it. First `killspin`:',
      {code: killspin},
      'Then `killwait`:',
      {code: killwait},
      'Then `killread`:',
      {code: killread},
      'Then `killnone`:',
      {code: killnone},
      'They should show this:',
      {code: '$ killspin\nspin: 0 -1\n$ killwait\nwait: -1\n$ killread\nread: -1\n$ killnone\nzombie: 0 3\nnone: -1'},
      'In `killspin` the child is busy and never calls the kernel. In `killwait` the child sleeps in `wait`, for a grandchild that sleeps 1000 ticks, and in `killread` it sleeps in a `read` from an empty pipe whose write end the parent keeps open. Each of them should end soon after `kill`, with exit status -1. In `killnone` the child has ended, but its parent has not waited for it yet, so it is still in the table of processes: `kill` gives back 0 for it. After the `wait` it is gone, and `kill` gives back -1.',
      {strong: 'What to change:', text: 'the body of `kill` in `kernel/proc.c`, where the comment stands.'},
      {strong: 'Find the process:', text: 'The kernel keeps every process in the array `proc[]`, which has `NPROC` entries. Go through it with a pointer `p`, as `wakeup` does a little further up in `kernel/proc.c`. Look at an entry only while you hold its lock, `p->lock`, which `acquire` takes and `release` gives back, and give each lock back before you go on to the next entry or give back. The process you want is the one whose field `pid` equals `pid`.'},
      {strong: 'Mark it and wake it:', text: 'Set its field `killed` to 1. The kernel tests that mark each time the process is about to go back to its program, and ends it there. If the process is SLEEPING, make it RUNNABLE, so that it runs again and sees the mark. Change no other state: a process that is RUNNABLE or RUNNING already runs again, and one that is a ZOMBIE has ended. Give back 0 when you have found the process, and -1 when no process has the pid.'},
      {strong: 'The C here:', text: '`p` points to one entry of `proc[]`, and `p->pid` is its field `pid`. `p++` moves `p` to the next entry. `NPROC` is the number of entries.'},
    ],
    files: ['kernel/proc.c'],
    start: {'kernel/proc.c': [[NAME + BODY, NAME + GAP]]},
    // A command that waits for ever is stopped after 100 million cycles, about ten seconds, and not sixty.
    limit: 100,
    programs: [{name: 'killspin', source: killspin}, {name: 'killwait', source: killwait}, {name: 'killread', source: killread}, {name: 'killnone', source: killnone}],
    commands: ['killspin', 'killwait', 'killread', 'killnone'],
    expect: ['spin: 0 -1', 'wait: -1', 'read: -1', 'zombie: 0 3\nnone: -1'],
    require: [
      {file: 'kernel/proc.c', source: LOCKS, text: 'Output is right, but `kill` does not take each process\u2019s lock. The scheduler and `sleep` change `p->state` while they hold `p->lock`. Take it with `acquire(&p->lock);` before you look at the process, so that its state cannot change between your test and your change.'},
    ],
    hints: [
      {stage: 'panic', message: '^acquire$', file: 'kernel/proc.c', source: HELD, text: 'It says `acquire`: the kernel took a lock that it already held. In `kill`, `return 0;` comes before `release(&p->lock);`, so the process\u2019s lock stayed held. Release it before you give back.'},
      {stage: 'panic', message: '^acquire$', file: 'kernel/proc.c', source: KILL + String.raw`\bwakeup\s*\(`, text: 'It says `acquire`: the kernel took a lock that it already held. `wakeup` takes the lock of each process that it looks at, and `kill` already holds `p->lock`. Wake the process yourself, while you hold its lock: if `p->state == SLEEPING`, set `p->state = RUNNABLE;`.'},
      {stage: 'panic', message: '^acquire$', text: 'It says `acquire`: the kernel took a lock that it already held. Does `kill` release each process\u2019s lock, also the one of the process it marks, before it gives back?'},
      {stage: 'panic', message: '^init exiting$', file: 'kernel/proc.c', source: String.raw`^(?<![^])(?![^]*(?:${TESTS_PID}))`, text: 'It says `init exiting`: the kernel ended process 1, init, which must never end. Your `kill` does not test the ID, so it marks processes whatever their ID, init too. Mark only the process with `p->pid == pid`.'},
      {stage: 'panic', message: '^init exiting$', text: 'It says `init exiting`: `kill` marked process 1, init, which must never end. Does `kill` mark only the process whose `p->pid` equals `pid`?'},
      {stage: 'panic', message: '^zombie exit$', file: 'kernel/proc.c', source: String.raw`^(?<![^])(?![^]*${TESTS_SLEEPING})`, text: 'It says `zombie exit`: a process that had already ended ran again. In `killnone`, `kill` made the ended child, a ZOMBIE, RUNNABLE. Make a process RUNNABLE only when `p->state == SLEEPING`.'},
      {stage: 'panic', message: '^zombie exit$', text: 'It says `zombie exit`: a process that had already ended ran again. Does `kill` change `p->state` only when it is SLEEPING?'},
      {stage: 'endless', command: 'killspin', out: '^$', file: 'kernel/proc.c', source: String.raw`^(?<![^])(?![^]*${MARKS})`, text: 'Its busy child went on and on. Your `kill` does not mark the process, so the kernel never ends it. Set `p->killed = 1;` for the process whose pid it is.'},
      {stage: 'endless', command: 'killspin', text: 'Its busy child went on and on. Does `kill` set `p->killed = 1;` for the process whose `p->pid` equals `pid`?'},
      {stage: 'endless', command: 'killwait', file: 'kernel/proc.c', source: String.raw`^(?<![^])(?![^]*${WAKES})`, text: 'Its child slept in `wait`, and your `kill` marked it but did not wake it, so it never ran to see the mark. If `p->state == SLEEPING`, set `p->state = RUNNABLE;`.'},
      {stage: 'endless', command: 'killwait', text: 'Its child slept in `wait`, and nothing woke it to see its mark. Does `kill` make a SLEEPING process RUNNABLE?'},
      {stage: 'endless', command: 'killread', file: 'kernel/proc.c', source: KILL + String.raw`\bwakeup\s*\(`, text: 'Its child slept in a pipe\u2019s `read`, and your `kill` did not wake it. `wakeup(p)` wakes only the processes that sleep on the address `p`: a process in `wait` sleeps there, but one in a pipe\u2019s `read` sleeps on the pipe. Wake it yourself: if `p->state == SLEEPING`, set `p->state = RUNNABLE;`.'},
      {stage: 'endless', command: 'killread', text: 'Its child slept in a pipe\u2019s `read`, and nothing woke it to see its mark. When the process that `kill` marks is SLEEPING, does `kill` make it RUNNABLE, whatever it sleeps on?'},
      {stage: 'run', command: 'killspin', out: '^spin: -1 ', text: '`kill` gave back -1, though the child exists. Give back 0 when you have found and marked the process.'},
      {stage: 'run', command: 'killnone', out: '^zombie: -1 ', text: '`kill` gave back -1 for the child that had ended. Its parent had not waited for it yet, so it was still in `proc[]`, with its pid, as a ZOMBIE. Find it as any other process, mark it, and give back 0. Do not make it RUNNABLE.'},
      {stage: 'run', command: 'killnone', out: '\\nnone: 0', text: '`kill` gave back 0 for a pid that no process has any more. Give back 0 only when the loop finds the process, and -1 after the loop.'},
    ],
    solution: {
      why: '`kill` finds the process with its lock held, marks it, and makes it RUNNABLE if it sleeps, so that it runs again and the kernel ends it at its next chance.',
      changes: {
        'kernel/proc.c': [[GAP, BODY.replace('        // Wake process from sleep().\n', '')]],
      },
    },
    pass: '`kill` now marks a process and wakes it if it sleeps. Each killed child ended at its next chance, with exit status -1.',
  },
};
