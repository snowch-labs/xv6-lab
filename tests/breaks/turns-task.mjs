// SPDX-License-Identifier: MIT
// The breaks of the Chapter 6 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
// Each change is made in the body of kill only: proc.c has the same lines in other functions.
const edit = (files, file, ...pairs) => pairs.reduce((all, [from, to]) => {
  const text = all[file], start = text.indexOf('\nkill(int pid)\n{'), end = text.indexOf('\n}\n', start) + 3;
  const body = text.slice(start, end);
  if (start < 0 || !body.includes(from)) throw Error(`${file}: no ${JSON.stringify(from)} in kill`);
  return {...all, [file]: text.slice(0, start) + body.replace(from, to) + text.slice(end)};
}, files);
const F = 'kernel/proc.c';
const WAKE = '      if(p->state == SLEEPING){\n        p->state = RUNNABLE;\n      }\n';
const FOUND = '      release(&p->lock);\n      return 0;\n';

export default answer => [
  ['no wake', edit(answer, F, [WAKE, ''])],
  ['every state made RUNNABLE', edit(answer, F, [WAKE, '      p->state = RUNNABLE;\n'])],
  ['RUNNABLE unless a ZOMBIE (right)', edit(answer, F, [WAKE, '      if(p->state != ZOMBIE && p->state != RUNNING)\n        p->state = RUNNABLE;\n'])],
  ['no mark', edit(answer, F, ['      p->killed = 1;\n', ''])],
  ['the mark after the wake (right)', edit(answer, F, ['      p->killed = 1;\n' + WAKE, WAKE + '      p->killed = 1;\n'])],
  ['no release before return 0', edit(answer, F, [FOUND, '      return 0;\n'])],
  ['release after return 0', edit(answer, F, [FOUND, '      return 0;\n      release(&p->lock);\n'])],
  ['no release at the end of each round', edit(answer, F, ['    }\n    release(&p->lock);\n  }\n  return -1;', '    }\n  }\n  return -1;'])],
  ['no pid test', edit(answer, F, ['    if(p->pid == pid){', '    if(1){'])],
  ['pid == p->pid (right)', edit(answer, F, ['    if(p->pid == pid){', '    if(pid == p->pid){'])],
  ['return -1 when found', edit(answer, F, [FOUND, '      release(&p->lock);\n      return -1;\n'])],
  ['return 0 at the end', edit(answer, F, ['  }\n  return -1;\n}', '  }\n  return 0;\n}'])],
  ['no locks at all', edit(answer, F, ['    acquire(&p->lock);\n', ''], [FOUND, '      return 0;\n'], ['    }\n    release(&p->lock);\n  }\n  return -1;', '    }\n  }\n  return -1;'])],
  ['a zombie skipped', edit(answer, F, ['    if(p->pid == pid){', '    if(p->pid == pid && p->state != ZOMBIE){'])],
  ['a while loop (right)', edit(answer, F, ['  for(p = proc; p < &proc[NPROC]; p++){\n', '  p = proc;\n  while(p < &proc[NPROC]){\n'], ['    release(&p->lock);\n  }\n  return -1;', '    release(&p->lock);\n    p++;\n  }\n  return -1;'])],
  ['wake with wakeup on the process', edit(answer, F, [WAKE, '      wakeup(p);\n'])],
  ['wakeup after the release, no RUNNABLE', edit(answer, F, [WAKE, ''], [FOUND, '      release(&p->lock);\n      wakeup(p);\n      return 0;\n'])],
  ['no pid test, every process marked', edit(answer, F, ['    if(p->pid == pid){', '    if(1){'], [FOUND, '      release(&p->lock);\n      continue;\n'], ['  }\n  return -1;\n}', '  }\n  return 0;\n}'])],
  ['the state test with = in place of ==', edit(answer, F, ['p->state == SLEEPING', 'p->state = SLEEPING'])],
  ['the lock only in a comment', edit(answer, F, ['    acquire(&p->lock);\n', '    // acquire(&p->lock);\n'], [FOUND, '      return 0;\n'], ['    }\n    release(&p->lock);\n  }\n  return -1;', '    }\n  }\n  return -1;'])],
  ['braces of if on their own lines (right)', edit(answer, F, ['    if(p->pid == pid){\n', '    if(p->pid == pid)\n    {\n'])],
];
