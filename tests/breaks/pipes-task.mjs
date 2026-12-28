// SPDX-License-Identifier: MIT
// The breaks of the Chapter 5 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const P = 'kernel/pipe.c';
const LOOP = '  while(pi->nread == pi->nwrite && pi->writeopen){\n    if(pr->killed){\n      release(&pi->lock);\n      return -1;\n    }\n    sleep(&pi->nread, &pi->lock);\n  }\n';
const WAKE = '    pi->writeopen = 0;\n    wakeup(&pi->nread);\n';
const loop = (answer, to) => edit(answer, P, LOOP, to);

export default (answer, given) => [
  ['no wakeup in pipeclose', edit(answer, P, WAKE, '    pi->writeopen = 0;\n')],
  ['the wakeup in pipeclose, no loop', edit(given, P, '    pi->writeopen = 0;\n', WAKE)],
  ['the wakeup before writeopen = 0', edit(answer, P, WAKE, '    wakeup(&pi->nread);\n    pi->writeopen = 0;\n')],
  ['the wakeup on &pi->nwrite', edit(answer, P, WAKE, '    pi->writeopen = 0;\n    wakeup(&pi->nwrite);\n')],
  ['no test of writeopen', loop(answer, LOOP.replace(' && pi->writeopen', ''))],
  ['writeopen == 1', loop(answer, LOOP.replace('&& pi->writeopen', '&& pi->writeopen == 1'))],
  ['|| in place of &&', loop(answer, LOOP.replace('&&', '||'))],
  ['if in place of while', loop(answer, LOOP.replace('while(', 'if('))],
  ['if in place of while, with spaces', loop(answer, LOOP.replace('while(pi->nread == pi->nwrite', 'if (pi->nread==pi->nwrite'))],
  ['no test of killed', loop(answer, LOOP.replace(/    if\(pr->killed\)\{\n.*\n.*\n    \}\n/, ''))],
  ['killed without release', loop(answer, LOOP.replace('      release(&pi->lock);\n', ''))],
  ['killed with release, no return', loop(answer, LOOP.replace('      return -1;\n', ''))],
  ['killed with release, no return, no braces', loop(answer, LOOP.replace('    if(pr->killed){\n      release(&pi->lock);\n      return -1;\n    }\n', '    if(pr->killed)\n      release(&pi->lock);\n'))],
  ['killed gives back 0', loop(answer, LOOP.replace('return -1;', 'return 0;'))],
  ['no sleep', loop(answer, LOOP.replace('    sleep(&pi->nread, &pi->lock);\n', ''))],
  ['release and acquire in place of sleep', loop(answer, LOOP.replace('    sleep(&pi->nread, &pi->lock);\n', '    release(&pi->lock);\n    acquire(&pi->lock);\n'))],
  ['release and acquire, a comment with sleep', loop(answer, LOOP.replace('    sleep(&pi->nread, &pi->lock);\n', '    // not sleep(&pi->nread, &pi->lock);\n    release(&pi->lock);\n    acquire(&pi->lock);\n'))],
  ['the killed test before the loop', loop(answer, '  if(pr->killed){\n    release(&pi->lock);\n    return -1;\n  }\n  while(pi->nread == pi->nwrite && pi->writeopen){\n    sleep(&pi->nread, &pi->lock);\n  }\n')],
  ['return (-1) and &(pi->nread)', loop(answer, LOOP.replace('return -1;', 'return (-1);').replace('sleep(&pi->nread, &pi->lock)', 'sleep(&(pi->nread), &(pi->lock))'))],
  ['sleep on &pi->nwrite', loop(answer, LOOP.replace('sleep(&pi->nread', 'sleep(&pi->nwrite'))],
  ['sleep without the lock', loop(answer, LOOP.replace('sleep(&pi->nread, &pi->lock)', 'sleep(&pi->nread, 0)'))],
  ['the loop before acquire', edit(answer, P, '  acquire(&pi->lock);\n' + LOOP, LOOP + '  acquire(&pi->lock);\n')],
  ['the loop with braces on their own lines', loop(answer, '  while(pi->nread == pi->nwrite && pi->writeopen)\n  {\n    if(pr->killed)\n    {\n      release(&pi->lock);\n      return -1;\n    }\n    sleep(&pi->nread, &pi->lock);\n  }\n')],
  ['the loop testing nwrite - nread == 0', loop(answer, LOOP.replace('pi->nread == pi->nwrite', 'pi->nwrite - pi->nread == 0'))],
];
