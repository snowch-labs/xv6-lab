// SPDX-License-Identifier: MIT
// The breaks of lesson 11.1's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const RA = '  p->context.ra =\n    (uint64)forkret;\n', SP = '  p->context.sp =\n    p->kstack + PGSIZE;\n';
const ZERO = '  memset(&p->context, 0,\n         sizeof(p->context));\n';
export default answer => edited(answer, [
  ['ra usertrapret', [RA, '  p->context.ra = (uint64)usertrapret;\n']],
  ['ra sched', [RA, '  p->context.ra = (uint64)sched;\n']],
  ['ra scheduler', [RA, '  p->context.ra = (uint64)scheduler;\n']],
  ['ra with &', [RA, '  p->context.ra = (uint64)&forkret;\n']],
  ['ra 0', [RA, '  p->context.ra = 0;\n']],
  ['ra set before the memset', [ZERO + RA, RA + ZERO]],
  ['sp at the bottom of the stack', [SP, '  p->context.sp = p->kstack;\n']],
  ['sp a page too high', [SP, '  p->context.sp =\n    p->kstack + 2 * PGSIZE;\n']],
  ['sp not set', [SP, '']],
  ['ra and sp swapped', [RA + SP, '  p->context.sp = (uint64)forkret;\n  p->context.ra =\n    p->kstack + PGSIZE;\n']],
  ['ra with a comment', [RA, '  // a new process goes on here\n' + RA]],
  ['ra on one line', [RA, '  p->context.ra = (uint64)forkret;\n']],
  ['sp on forkret, ra right', [SP, '  p->context.sp = (uint64)forkret;\n']],
]);
