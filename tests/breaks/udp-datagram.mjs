// SPDX-License-Identifier: MIT
// The breaks of lesson 18.2's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const MIN = '  if(n > d->len)\n    n = d->len;\n';
export default answer => edited(answer, [
  ['always the whole datagram', [MIN, '  n = d->len;\n']],
  ['>= for >', [MIN, '  if(n >= d->len)\n    n = d->len;\n']],
  ['< for >', [MIN, '  if(n < d->len)\n    n = d->len;\n']],
  ['with ?:', [MIN, '  n = n < d->len ? n : d->len;\n']],
  ['the other way round with ?:', [MIN, '  n = d->len < n ? d->len : n;\n']],
  ['after the copy', [MIN + '  struct proc *p = myproc();\n  if(copyout(p->pagetable, buf,\n             d->data, n) < 0)\n    n = -1;\n', '  struct proc *p = myproc();\n  if(copyout(p->pagetable, buf,\n             d->data, n) < 0)\n    n = -1;\n' + MIN]],
  ['the length in the copy only', [MIN + '  struct proc *p = myproc();\n  if(copyout(p->pagetable, buf,\n             d->data, n) < 0)\n', '  struct proc *p = myproc();\n  if(copyout(p->pagetable, buf,\n             d->data, d->len) < 0)\n']],
  ['the length in the copy, n kept', ['  struct proc *p = myproc();\n  if(copyout(p->pagetable, buf,\n             d->data, n) < 0)\n', '  struct proc *p = myproc();\n  if(copyout(p->pagetable, buf,\n             d->data, d->len) < 0)\n']],
  ['MAXDATA', [MIN, '  if(n > MAXDATA)\n    n = MAXDATA;\n']],
  ['r not counted', ['  pt->r += 1;\n', '']],
  ['the newest', ['    &pt->q[pt->r % NQ];\n', '    &pt->q[(pt->w - 1) % NQ];\n']],
]);
