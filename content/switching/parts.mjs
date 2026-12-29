// SPDX-License-Identifier: MIT
// What the kernel lessons of Chapter 11 share: their user programs, and xv6's lines that a lesson's
// part stands in for. The course's copy is the same code in lines of at most 33 characters, with
// shorter comments.

// A user program: these lines, the body, and exit(0) and a brace.
export const c = body => `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
${body}  exit(0);
}
`;

// A parent that is busy for a few ticks while its child prints. With the timer's yield the child
// prints first; without it the parent runs until it makes a call that waits.
export const ORDER = c(`  int pid = fork();
  if (pid == 0) {
    printf("child\\n");
    exit(0);
  }
  int x = 0;
  int i = 0;
  while (i < 300000) {
    x = x + i;
    i++;
  }
  printf("parent\\n");
  wait(0);
`);

// In scheduler() in kernel/proc.c: the switch to the process that it chose.
export const SWITCH = '        c->proc = p;\n        swtch(&c->context, &p->context);\n';
// In allocproc() in kernel/proc.c: the context of a new process.
export const NEW_CONTEXT = '  memset(&p->context, 0, sizeof(p->context));\n  p->context.ra = (uint64)forkret;\n  p->context.sp = p->kstack + PGSIZE;\n';
// The body of yield() in kernel/proc.c, after `struct proc *p = myproc();`.
export const YIELD = '  acquire(&p->lock);\n  p->state = RUNNABLE;\n  sched();\n  release(&p->lock);\n';
// At the end of usertrap() in kernel/trap.c: the timer's interrupt gives up the processor.
export const USER_YIELD = '  // give up the CPU if this is a timer interrupt.\n  if(which_dev == 2)\n    yield();\n\n  usertrapret();\n';
// In kerneltrap() in kernel/trap.c: the same, when the timer goes off while the kernel runs.
export const KERNEL_YIELD = '  // give up the CPU if this is a timer interrupt.\n  if(which_dev == 2 && myproc() != 0 && myproc()->state == RUNNING)\n    yield();\n';
// In sleep() in kernel/proc.c: it takes p->lock, then lets go of the caller's lock.
export const HAND_OVER = '  if(lk != &p->lock){  //DOC: sleeplock0\n    acquire(&p->lock);  //DOC: sleeplock1\n    release(lk);\n  }\n';
