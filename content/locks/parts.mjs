// SPDX-License-Identifier: MIT
// What the kernel lessons of Chapter 12 share: their user programs, and xv6's lines that a lesson's
// part stands in for. The course's copy is the same code in lines of at most 33 characters, with
// shorter comments.
export {c} from '../traps/parts.mjs';

// The body of sys_getpid() in kernel/sysproc.c.
export const GETPID_BODY = '  return myproc()->pid;\n';

// sys_sleep() in kernel/sysproc.c, from the lock to the end: it sleeps until n ticks have passed.
export const NAP = `  acquire(&tickslock);
  ticks0 = ticks;
  while(ticks - ticks0 < n){
    if(myproc()->killed){
      release(&tickslock);
      return -1;
    }
    sleep(&ticks, &tickslock);
  }
  release(&tickslock);
  return 0;
`;

// The body of acquire() in kernel/spinlock.c, and of pop_off().
export const ACQUIRE = `  push_off(); // disable interrupts to avoid deadlock.
  if(holding(lk))
    panic("acquire");

  // On RISC-V, sync_lock_test_and_set turns into an atomic swap:
  //   a5 = 1
  //   s1 = &lk->locked
  //   amoswap.w.aq a5, a5, (s1)
  while(__sync_lock_test_and_set(&lk->locked, 1) != 0)
    ;

  // Tell the C compiler and the processor to not move loads or stores
  // past this point, to ensure that the critical section's memory
  // references happen strictly after the lock is acquired.
  // On RISC-V, this emits a fence instruction.
  __sync_synchronize();

  // Record info about lock acquisition for holding() and debugging.
  lk->cpu = mycpu();
`;
export const POP_OFF = `  struct cpu *c = mycpu();
  if(intr_get())
    panic("pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
`;

// The body of sys_link() in kernel/sysfile.c, which includes sleeplock.h. Lessons 12.6's parts take
// its place, for their program alone: neither the shell nor init calls link().
export const LINK = `  char name[DIRSIZ], new[MAXPATH], old[MAXPATH];
  struct inode *dp, *ip;

  if(argstr(0, old, MAXPATH) < 0 || argstr(1, new, MAXPATH) < 0)
    return -1;

  begin_op();
  if((ip = namei(old)) == 0){
    end_op();
    return -1;
  }

  ilock(ip);
  if(ip->type == T_DIR){
    iunlockput(ip);
    end_op();
    return -1;
  }

  ip->nlink++;
  iupdate(ip);
  iunlock(ip);

  if((dp = nameiparent(new, name)) == 0)
    goto bad;
  ilock(dp);
  if(dp->dev != ip->dev || dirlink(dp, name, ip->inum) < 0){
    iunlockput(dp);
    goto bad;
  }
  iunlockput(dp);
  iput(ip);

  end_op();

  return 0;

bad:
  ilock(ip);
  ip->nlink--;
  iupdate(ip);
  iunlockput(ip);
  end_op();
  return -1;
`;

// The last line of sys_read() in kernel/sysfile.c.
export const READ = '  return fileread(f, p, n);\n';

// In exit() in kernel/proc.c: the child wakes its parent, which may sleep in wait().
export const EXIT_WAKE = `  // Give any children to init.
  reparent(p);

  // Parent might be sleeping in wait().
  wakeup1(original_parent);
`;

// In pipewrite() in kernel/pipe.c: a full pipe makes the writer sleep. In piperead(): the reader's wait.
export const FULL = `    if(pi->nwrite == pi->nread + PIPESIZE){ //DOC: pipewrite-full
      wakeup(&pi->nread);
      sleep(&pi->nwrite, &pi->lock);
    } else {
`;
export const EMPTY = `  while(pi->nread == pi->nwrite && pi->writeopen){  //DOC: pipe-empty
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    sleep(&pi->nread, &pi->lock); //DOC: piperead-sleep
  }
`;
