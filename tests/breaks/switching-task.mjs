// SPDX-License-Identifier: MIT
// The breaks of the Chapter 11 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const P = 'kernel/proc.c';
const ACQ = '      acquire(&p->lock);\n', IF = '      if(p->state == RUNNABLE) {\n', RUN = '        p->state = RUNNING;\n';
const SET = '        c->proc = p;\n', SW = '        swtch(&c->context, &p->context);\n', CLR = '        c->proc = 0;\n';
const END = '      }\n      release(&p->lock);\n    }\n';
// sched() is called in three functions: a break of yield() names the lines around it.
const YA = '  acquire(&p->lock);\n  p->state = RUNNABLE;\n', YS = '  sched();\n', YR = '  release(&p->lock);\n}\n\n// A fork child';

export default (answer, given) => {
  // The answer with only yield() as given, and with only the loop as given.
  const yieldGiven = edit(answer, P, YA + YS + '  release(&p->lock);\n', '  // Give up the processor here.\n');
  return [
    ['only the loop written, yield() as given', yieldGiven],
    // scheduler()
    ['no acquire', edit(answer, P, ACQ, '')],
    ['no release', edit(answer, P, END, '      }\n    }\n')],
    ['release only inside the if', edit(answer, P, CLR + END, CLR + '        release(&p->lock);\n      }\n    }\n')],
    ['release before swtch', edit(answer, P, SW, '        release(&p->lock);\n' + SW + '        acquire(&p->lock);\n')],
    ['no RUNNING', edit(answer, P, RUN, '')],
    ['no c->proc = p', edit(answer, P, SET, '')],
    ['no c->proc = 0', edit(answer, P, CLR, '')],
    ['swtch the other way round', edit(answer, P, SW, '        swtch(&p->context, &c->context);\n')],
    ['no if', edit(edit(answer, P, IF, ''), P, CLR + '      }\n', CLR)],
    ['if RUNNING in place of RUNNABLE', edit(answer, P, IF, '      if(p->state == RUNNING) {\n')],
    ['the state tested before the lock', edit(edit(answer, P, ACQ + IF, '      if(p->state == RUNNABLE) {\n        acquire(&p->lock);\n'), P, CLR + END, CLR + '        release(&p->lock);\n      }\n    }\n')],
    ['RUNNING after swtch', edit(edit(answer, P, RUN, ''), P, SW, SW + RUN)],
    ['c->proc set after swtch', edit(edit(answer, P, SET, ''), P, SW, SW + SET)],
    ['no swtch', edit(answer, P, SW, '')],
    ['break after a run', edit(answer, P, CLR, CLR + '        release(&p->lock);\n        break;\n')],
    ['the test with != and continue', edit(answer, P, IF, '      if(p->state != RUNNABLE){\n        release(&p->lock);\n        continue;\n      }\n      {\n')],
    ['the lock written &(p->lock)', edit(edit(answer, P, ACQ, '      acquire(&(p->lock));\n'), P, END, '      }\n      release(&(p->lock));\n    }\n')],
    ['RUNNABLE == p->state', edit(answer, P, IF, '      if(RUNNABLE == p->state) {\n')],
    ['c->proc cleared with a cast', edit(answer, P, CLR, '        c->proc = (struct proc *)0;\n')],
    ['yield() sets the state before the lock', edit(answer, P, YA, '  p->state = RUNNABLE;\n  acquire(&p->lock);\n')],
    ['as in xv6, with its comments', edit(answer, P, RUN, '        // Switch to chosen process.  It is the process\'s job\n        // to release its lock and then reacquire it\n        // before jumping back to us.\n' + RUN)],
    // yield()
    ['yield() empty', edit(answer, P, YA + YS + '  release(&p->lock);\n', '')],
    ['yield() without sched', edit(answer, P, YA + YS, YA)],
    ['yield() without RUNNABLE', edit(answer, P, '  p->state = RUNNABLE;\n  sched();', '  sched();')],
    ['yield() without acquire', edit(answer, P, '  acquire(&p->lock);\n  p->state = RUNNABLE;\n  sched();', '  p->state = RUNNABLE;\n  sched();')],
    ['yield() without release', edit(answer, P, YS + YR, YS + '}\n\n// A fork child')],
    ['yield() releases before sched', edit(answer, P, YS + YR, '  release(&p->lock);\n' + YS + '}\n\n// A fork child')],
    ['yield() with swtch in place of sched', edit(answer, P, YS + YR, '  swtch(&p->context, &mycpu()->context);\n  release(&p->lock);\n}\n\n// A fork child')],
    ['yield() marks SLEEPING', edit(answer, P, '  p->state = RUNNABLE;\n  sched();', '  p->state = SLEEPING;\n  sched();')],
    ['the loop as given, yield() written', edit(given, P, '  // Give up the processor here.\n', YA + YS + '  release(&p->lock);\n')],
  ];
};
