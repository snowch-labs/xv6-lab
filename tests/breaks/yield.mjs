// SPDX-License-Identifier: MIT
// The breaks of lesson 11.2's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const A = '  acquire(&p->lock);\n', S = '  p->state = RUNNABLE;\n', CALL = '  sched();\n', R = '  release(&p->lock);\n';
export default answer => edited(answer, [
  ['the example\u2019s order: release after sched, as given', [CALL + R, R + CALL]],
  ['state SLEEPING', [S, '  p->state = SLEEPING;\n']],
  ['state RUNNING', [S, '  p->state = RUNNING;\n']],
  ['swtch in place of sched', [CALL, '  swtch(&p->context,\n        &mycpu()->context);\n']],
  ['no sched and no release', [CALL + R, '']],
  ['release twice after sched', [R, R + R]],
  ['acquire after the state', [A + S, S + A]],
  ['the lock written &(p->lock)', [A, '  acquire(&(p->lock));\n']],
  ['with comments', [CALL + R, '  sched(); // switch away\n  // back: unlock\n  release(&p->lock);\n']],
]);
