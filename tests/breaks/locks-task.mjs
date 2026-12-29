// SPDX-License-Identifier: MIT
// The breaks of the Chapter 12 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const S = 'kernel/sleeplock.c';
const edit = (files, from, to) => {
  if (!files[S].includes(from)) throw Error(`${S}: no ${JSON.stringify(from)}`);
  return {...files, [S]: files[S].replace(from, to)};
};
const SPIN = '  acquire(&lk->lk);\n', UNSPIN = '  release(&lk->lk);\n';
const WAIT = '  while(lk->locked)\n    sleep(lk, &lk->lk);\n';
const SET = '  lk->locked = 1;\n', OWNER = '  lk->pid = myproc()->pid;\n';
const CLEAR = '  lk->locked = 0;\n', UNOWN = '  lk->pid = 0;\n', WAKE = '  wakeup(lk);\n';
// The two bodies of the answer, to change one of them alone.
const A = SPIN + WAIT + SET + OWNER + UNSPIN, R = SPIN + CLEAR + UNOWN + WAKE + UNSPIN;
const inA = (files, from, to) => edit(files, A, A.replace(from, to));
const inR = (files, from, to) => edit(files, R, R.replace(from, to));

export default answer => [
  // acquiresleep()
  ['acquiresleep: no spin lock taken', inA(answer, SPIN, '')],
  ['acquiresleep: the spin lock never given back', inA(answer, UNSPIN, '')],
  ['acquiresleep: if in place of while', inA(answer, '  while(lk->locked)\n', '  if(lk->locked)\n')],
  ['acquiresleep: sleeps on the spin lock', inA(answer, 'sleep(lk, &lk->lk)', 'sleep(&lk->lk, &lk->lk)')],
  ['acquiresleep: no owner', inA(answer, OWNER, '')],
  ['acquiresleep: locked never set', inA(answer, SET, '')],
  ['acquiresleep: spins with the spin lock held', inA(answer, WAIT, '  while(lk->locked)\n    ;\n')],
  ['acquiresleep: spins, letting go of the spin lock', inA(answer, WAIT, '  while(lk->locked){\n    release(&lk->lk);\n    acquire(&lk->lk);\n  }\n')],
  ['acquiresleep: no wait at all', inA(answer, WAIT, '')],
  ['acquiresleep: locked set before the wait', inA(answer, WAIT + SET, SET + WAIT)],
  ['acquiresleep: the spin lock given back before the marks', inA(answer, SET + OWNER + UNSPIN, UNSPIN + SET + OWNER)],
  ['acquiresleep: while with braces and != 0', inA(answer, WAIT, '  while (lk->locked != 0) {\n    sleep(lk, &lk->lk);\n  }\n')],
  ['acquiresleep: the owner always 1', inA(answer, OWNER, '  lk->pid = 1;\n')],
  ['acquiresleep: the test before the spin lock', edit(answer, A, '  while(lk->locked){\n    acquire(&lk->lk);\n    sleep(lk, &lk->lk);\n    release(&lk->lk);\n  }\n' + SPIN + SET + OWNER + UNSPIN)],
  ['acquiresleep: the spin lock let go between the wait and the marks', inA(answer, WAIT, WAIT + UNSPIN + SPIN)],
  ['acquiresleep: the owner through a variable', inA(answer, OWNER, '  struct proc *p = myproc();\n  lk->pid = p->pid;\n')],
  ['acquiresleep: while locked > 0', inA(answer, '  while(lk->locked)\n', '  while(lk->locked > 0)\n')],
  ['acquiresleep: for with a break', inA(answer, WAIT, '  for(;;){\n    if(!lk->locked)\n      break;\n    sleep(lk, &lk->lk);\n  }\n')],
  ['a spin lock in its place, no wakeup', inR(inA(answer, WAIT, '  while(lk->locked)\n    ;\n'), WAKE, '')],
  // releasesleep()
  ['releasesleep: no spin lock taken', inR(answer, SPIN, '')],
  ['releasesleep: no spin lock at all', edit(answer, R, CLEAR + UNOWN + WAKE)],
  ['releasesleep: locked never cleared', inR(answer, CLEAR, '')],
  ['releasesleep: no wakeup', inR(answer, WAKE, '')],
  ['releasesleep: wakes the spin lock', inR(answer, WAKE, '  wakeup(&lk->lk);\n')],
  ['releasesleep: the owner kept', inR(answer, UNOWN, '')],
  ['releasesleep: wakes first', inR(answer, CLEAR + UNOWN + WAKE, WAKE + CLEAR + UNOWN)],
  ['releasesleep: the spin lock never given back', inR(answer, UNSPIN, '')],
  // Both
  ['both on the spin lock as channel', inR(inA(answer, 'sleep(lk, &lk->lk)', 'sleep(&lk->lk, &lk->lk)'), WAKE, '  wakeup(&lk->lk);\n')],
  ['the answer with comments', edit(answer, A, '  // the fields change only\n  // under lk->lk\n' + A)],
];
