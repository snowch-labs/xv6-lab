// SPDX-License-Identifier: MIT
// The breaks of lesson 12.7's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const RETEST = '    if(pi->nread == pi->nwrite\n       && pi->writeopen)\n      sleep(&pi->nread,\n            &pi->lock);\n';
const LETGO = '    release(&pi->lock);\n    yield();\n    acquire(&pi->lock);\n';
export default answer => edited(answer, [
  ['the re-test without writeopen', [RETEST, '    if(pi->nread == pi->nwrite)\n      sleep(&pi->nread,\n            &pi->lock);\n']],
  ['the re-test as a while', [RETEST, '    while(pi->nread == pi->nwrite\n          && pi->writeopen)\n      sleep(&pi->nread,\n            &pi->lock);\n']],
  ['as xv6: no letting go', [LETGO + RETEST, '    sleep(&pi->nread, &pi->lock);\n']],
  ['writeopen tested first', [RETEST, '    if(pi->writeopen\n       && pi->nread == pi->nwrite)\n      sleep(&pi->nread,\n            &pi->lock);\n']],
  ['a break when not empty', [RETEST, '    if(pi->nread != pi->nwrite\n       || !pi->writeopen)\n      break;\n    sleep(&pi->nread,\n          &pi->lock);\n']],
  ['a test that is never true', [RETEST, '    if(pi->nread > pi->nwrite\n       && pi->writeopen)\n      sleep(&pi->nread,\n            &pi->lock);\n']],
  ['no sleep', [RETEST, '']],
  ['the re-test before the lock is taken back', [LETGO + RETEST, '    release(&pi->lock);\n    yield();\n    if(pi->nread == pi->nwrite\n       && pi->writeopen){\n      acquire(&pi->lock);\n      sleep(&pi->nread, &pi->lock);\n    } else\n      acquire(&pi->lock);\n']],
  ['the re-test inverted', ['    if(pi->nread == pi->nwrite\n', '    if(pi->nread != pi->nwrite\n']],
  ['sleep on nwrite', ['      sleep(&pi->nread,\n', '      sleep(&pi->nwrite,\n']],
]);
