// SPDX-License-Identifier: MIT
// What the kernel lessons of Chapter 7 share: their user programs, and xv6's lines that a lesson's
// part stands in for, with the course's own copy of them. The course's copy is the same code in
// lines of at most 33 characters, with shorter comments.

// A user program: these lines, the body, and exit(0) and a brace.
export const c = body => `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
${body}  exit(0);
}
`;

// In usertrap() in kernel/trap.c: what the kernel does with a trap from a program.
export const USERTRAP = `  if(r_scause() == 8){
    // system call

    if(p->killed)
      exit(-1);

    // sepc points to the ecall instruction,
    // but we want to return to the next instruction.
    p->trapframe->epc += 4;

    // an interrupt will change sstatus &c registers,
    // so don't enable until done with those registers.
    intr_on();

    syscall();
  } else if((which_dev = devintr()) != 0){
    // ok
  } else {
    printf("usertrap(): unexpected scause %p pid=%d\\n", r_scause(), p->pid);
    printf("            sepc=%p stval=%p\\n", r_sepc(), r_stval());
    p->killed = 1;
  }
`;
export const usertrap = (cause = 8) => `  if(r_scause() == ${cause}){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
`;

// In syscall() in kernel/syscall.c: from the call's number to its result.
export const SYSCALL = `  num = p->trapframe->a7;
  if(num > 0 && num < NELEM(syscalls) && syscalls[num]) {
    p->trapframe->a0 = syscalls[num]();
  } else {
    printf("%d %s: unknown sys call %d\\n",
            p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
`;
// The course's copy, with `more` after the line that stores the result.
export const syscall = (more = '') => `  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
${more}  } else {
    printf("%d %s: unknown "
      "sys call %d\\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
`;

// sys_getpid() in kernel/sysproc.c.
export const GETPID = `uint64
sys_getpid(void)
{
  return myproc()->pid;
}
`;
