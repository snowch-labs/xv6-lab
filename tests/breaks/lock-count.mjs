// SPDX-License-Identifier: MIT
// The breaks of each step of the kernel project "Count the waits at a lock", beyond the lines that the
// step adds, which tests/break-project.mjs deletes, doubles and swaps by itself. Each is
// [name, files]: the step's answer with one or more changes.
const edit = (files, file, ...pairs) => ({...files, [file]: pairs.reduce((text, [from, to]) => {
  if (!text.includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return text.replace(from, () => to);
}, files[file])});
const SPIN = 'kernel/spinlock.c', PIPE = 'kernel/pipe.c', PROC = 'kernel/proc.c';
const ZERO = '  lk->takes = 0;\n  lk->waits = 0;\n  lk->waited = 0;\n';
const COUNT = '  lk->cpu = mycpu();\n  lk->takes++;\n';
const PRINT = '    // the last end: show the counts\n    printf("pipe: takes %d waits %d ticks %d\\n",\n           pi->lock.takes, pi->lock.waits,\n           pi->lock.waited);\n';
const FREE = '    release(&pi->lock);\n    kfree((char*)pi);\n';
const WAIT = '  // a wait at lk, counted while\n  // lk is held\n  lk->waits++;\n';
const T0 = '    // before p->lock: clockintr() takes\n    // tickslock, then p->lock\n    t0 = now(lk);\n';
const ADD = '    // lk is held again, p->lock not\n    lk->waited += now(lk) - t0;\n';
const GET = '  acquire(&tickslock);\n  t = ticks;\n  release(&tickslock);\n  return t;\n';
const NOW_IF = '  if(lk == &tickslock)\n    return ticks;\n';

export default {
  takes: answer => [
    ['no counts set to 0', edit(answer, SPIN, [ZERO, ''])],
    ['only takes set to 0', edit(answer, SPIN, [ZERO, '  lk->takes = 0;\n'])],
    ['waited not set to 0', edit(answer, SPIN, [ZERO, '  lk->takes = 0;\n  lk->waits = 0;\n'])],
    ['the count before the swap\'s loop', edit(answer, SPIN, [COUNT, '  lk->cpu = mycpu();\n'], ['  if(holding(lk))\n    panic("acquire");\n', '  if(holding(lk))\n    panic("acquire");\n  lk->takes++;\n'])],
    ['the count before push_off()', edit(answer, SPIN, [COUNT, '  lk->cpu = mycpu();\n'], ['  push_off(); // disable', '  lk->takes++;\n  push_off(); // disable'])],
    ['the count in release(), before it lets go', edit(answer, SPIN, [COUNT, '  lk->cpu = mycpu();\n'], ['  lk->cpu = 0;\n\n  // Tell', '  lk->takes++;\n  lk->cpu = 0;\n\n  // Tell'])],
    ['the count in the swap\'s loop', edit(answer, SPIN, [COUNT, '  lk->cpu = mycpu();\n'], ['  while(__sync_lock_test_and_set(&lk->locked, 1) != 0)\n    ;\n', '  while(__sync_lock_test_and_set(&lk->locked, 1) != 0)\n    lk->takes++;\n'])],
    ['the count set to 1, not added', edit(answer, SPIN, [COUNT, '  lk->cpu = mycpu();\n  lk->takes = 1;\n'])],
    ['the print after kfree()', edit(answer, PIPE, [PRINT, ''], [FREE, FREE + PRINT])],
    ['the print after release(), before kfree()', edit(answer, PIPE, [PRINT + FREE, '    release(&pi->lock);\n' + PRINT + '    kfree((char*)pi);\n'])],
    ['the print at every close', edit(answer, PIPE, [PRINT, ''], ['  if(pi->readopen == 0 && pi->writeopen == 0){\n', PRINT.replaceAll('    ', '  ').replace('  // the last end', '  // every close') + '  if(pi->readopen == 0 && pi->writeopen == 0){\n'])],
    ['the print in the other branch', edit(answer, PIPE, [PRINT, ''], ['  } else\n    release(&pi->lock);\n}', '  } else {\n' + PRINT + '    release(&pi->lock);\n  }\n}'])],
    ['waits and ticks swapped in the print', edit(answer, PIPE, ['pi->lock.takes, pi->lock.waits,\n           pi->lock.waited', 'pi->lock.takes, pi->lock.waited,\n           pi->lock.waits'])],
    ['takes counted in the pipe functions', edit(edit(answer, SPIN, [COUNT, '  lk->cpu = mycpu();\n']), PIPE, ['  acquire(&pi->lock);\n  if(writable){', '  acquire(&pi->lock);\n  pi->lock.takes++;\n  if(writable){'])],
    ['the print without "ticks"', edit(answer, PIPE, ['waits %d ticks %d', 'waits %d %d'])],
  ],
  waits: answer => [
    ['the wait counted after release(lk)', edit(answer, PROC, [WAIT, ''], ['    release(lk);\n  }\n', '    release(lk);\n  }\n  lk->waits++;\n'])],
    ['the wait counted after acquire(lk)', edit(answer, PROC, [WAIT, ''], ['    acquire(lk);\n  }\n}', '    acquire(lk);\n  }\n  lk->waits++;\n}'])],
    ['the wait counted after sched(), before acquire(lk)', edit(answer, PROC, [WAIT, ''], ['  sched();\n\n  // Tidy up.\n', '  sched();\n\n  // Tidy up.\n  lk->waits++;\n'])],
    ['the wait counted in piperead() only', edit(edit(answer, PROC, [WAIT, '']), PIPE, ['    sleep(&pi->nread, &pi->lock); //DOC: piperead-sleep\n', '    pi->lock.waits++;\n    sleep(&pi->nread, &pi->lock); //DOC: piperead-sleep\n'])],
    ['the wait counted in pipewrite() only', edit(edit(answer, PROC, [WAIT, '']), PIPE, ['      sleep(&pi->nwrite, &pi->lock);\n', '      pi->lock.waits++;\n      sleep(&pi->nwrite, &pi->lock);\n'])],
    ['the wait counted in both pipe functions', edit(edit(answer, PROC, [WAIT, '']), PIPE, ['    sleep(&pi->nread, &pi->lock); //DOC: piperead-sleep\n', '    pi->lock.waits++;\n    sleep(&pi->nread, &pi->lock); //DOC: piperead-sleep\n'], ['      sleep(&pi->nwrite, &pi->lock);\n', '      pi->lock.waits++;\n      sleep(&pi->nwrite, &pi->lock);\n'])],
    ['the wait counted inside if(lk != &p->lock)', edit(answer, PROC, [WAIT, ''], ['  if(lk != &p->lock){  //DOC: sleeplock0\n', '  if(lk != &p->lock){  //DOC: sleeplock0\n    lk->waits++;\n'])],
    ['the wait set to 1, not added', edit(answer, PROC, ['  lk->waits++;\n', '  lk->waits = 1;\n'])],
    ['also a count of the ticks, as a guess', edit(answer, PROC, [WAIT, WAIT + '  lk->waited++;\n'])],
    ['the count in acquire() too, for a lock not held', edit(answer, SPIN, ['  while(__sync_lock_test_and_set(&lk->locked, 1) != 0)\n    ;\n', '  while(__sync_lock_test_and_set(&lk->locked, 1) != 0)\n    lk->waits++;\n'])],
  ],
  ticks: answer => [
    ['tickslock taken every time', edit(answer, PROC, [NOW_IF, ''])],
    ['tickslock let go when lk is tickslock', edit(answer, PROC, [NOW_IF, '  if(lk == &tickslock){\n    t = ticks;\n    release(&tickslock);\n    return t;\n  }\n'])],
    ['tickslock taken only when lk is tickslock', edit(answer, PROC, [NOW_IF + '  acquire(&tickslock);\n', '  if(lk == &tickslock)\n    acquire(&tickslock);\n'])],
    ['tickslock not let go', edit(answer, PROC, ['  t = ticks;\n  release(&tickslock);\n', '  t = ticks;\n'])],
    ['ticks read without tickslock', edit(answer, PROC, [NOW_IF + GET, '  return ticks;\n'])],
    ['ticks read before acquire(&tickslock)', edit(answer, PROC, [GET, '  t = ticks;\n  acquire(&tickslock);\n  release(&tickslock);\n  return t;\n'])],
    ['the start read bare: t0 = ticks', edit(answer, PROC, [T0, '    t0 = ticks;\n'])],
    ['the end read bare: ticks - t0', edit(answer, PROC, ['lk->waited += now(lk) - t0;', 'lk->waited += ticks - t0;'])],
    ['holding(&tickslock) in place of the test of lk', edit(answer, PROC, [NOW_IF, '  if(holding(&tickslock))\n    return ticks;\n'])],
    ['the test of lk, with != and two ifs', edit(answer, PROC, [NOW_IF + GET, '  if(lk != &tickslock)\n    acquire(&tickslock);\n  t = ticks;\n  if(lk != &tickslock)\n    release(&tickslock);\n  return t;\n'])],
    ['the test of lk, with != and else', edit(answer, PROC, [NOW_IF + GET, '  if(lk != &tickslock){\n    acquire(&tickslock);\n    t = ticks;\n    release(&tickslock);\n  } else\n    t = ticks;\n  return t;\n'])],
    ['the test of lk with !=, and return ticks after it', edit(answer, PROC, [NOW_IF + GET, '  if(lk != &tickslock){\n    acquire(&tickslock);\n    t = ticks;\n    release(&tickslock);\n    return t;\n  }\n  return ticks;\n'])],
    ['the same, without the return in the if', edit(answer, PROC, [NOW_IF + GET, '  if(lk != &tickslock){\n    acquire(&tickslock);\n    t = ticks;\n    release(&tickslock);\n  }\n  return ticks;\n'])],
    ['inline, with no function of its own', edit(answer, PROC, [T0, '    if(lk == &tickslock)\n      t0 = ticks;\n    else {\n      acquire(&tickslock);\n      t0 = ticks;\n      release(&tickslock);\n    }\n'])],
    ['t0 read at the top, also when lk is p->lock', edit(answer, PROC, [T0, ''], ['  uint t0 = 0;\n', '  uint t0 = now(lk);\n'])],
    ['the add after the if, also when lk is p->lock', edit(answer, PROC, [ADD + '  }\n}\n', '  }\n  lk->waited += now(lk) - t0;\n}\n'])],
    ['t0 read after acquire(&p->lock)', edit(answer, PROC, [T0 + '    acquire(&p->lock);  //DOC: sleeplock1\n', '    acquire(&p->lock);  //DOC: sleeplock1\n    t0 = now(lk);\n'])],
    ['t0 read with p->lock held, inline', edit(answer, PROC, [T0, ''], ['  // Go to sleep.\n', '  acquire(&tickslock);\n  t0 = ticks;\n  release(&tickslock);\n  // Go to sleep.\n'])],
    ['both readings after the wait', edit(answer, PROC, [T0, ''], [ADD, '    t0 = now(lk);\n' + ADD])],
    ['the difference the wrong way', edit(answer, PROC, ['now(lk) - t0', 't0 - now(lk)'])],
    ['the end read between release(&p->lock) and acquire(lk)', edit(answer, PROC, ['    acquire(lk);\n' + ADD, '    uint t1 = now(lk);\n    acquire(lk);\n    lk->waited += t1 - t0;\n'])],
    ['the add between release(&p->lock) and acquire(lk)', edit(answer, PROC, ['    acquire(lk);\n' + ADD, '    lk->waited += now(lk) - t0;\n    acquire(lk);\n'])],
    ['the add right after sched(), with p->lock held', edit(answer, PROC, [ADD, ''], ['  sched();\n\n  // Tidy up.\n', '  sched();\n  lk->waited += now(lk) - t0;\n\n  // Tidy up.\n'])],
    ['= in place of +=', edit(answer, PROC, ['lk->waited += now(lk) - t0;', 'lk->waited = now(lk) - t0;'])],
    ['the ticks counted as waits', edit(answer, PROC, ['lk->waited += now(lk) - t0;', 'lk->waits += now(lk) - t0;'])],
    ['the ticks timed in the pipe, not in sleep()', edit(edit(answer, PROC, [T0, ''], [ADD, '']), PIPE, ['      sleep(&pi->nwrite, &pi->lock);\n', '      acquire(&tickslock);\n      uint w0 = ticks;\n      release(&tickslock);\n      sleep(&pi->nwrite, &pi->lock);\n      acquire(&tickslock);\n      pi->lock.waited += ticks - w0;\n      release(&tickslock);\n'], ['    sleep(&pi->nread, &pi->lock); //DOC: piperead-sleep\n', '    acquire(&tickslock);\n    uint r0 = ticks;\n    release(&tickslock);\n    sleep(&pi->nread, &pi->lock); //DOC: piperead-sleep\n    acquire(&tickslock);\n    pi->lock.waited += ticks - r0;\n    release(&tickslock);\n'])],
  ],
};
