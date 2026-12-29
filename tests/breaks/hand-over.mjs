// SPDX-License-Identifier: MIT
// The breaks of lesson 11.4's answer beyond the ones that every lesson gets. The lines inside the
// braces are indented by four spaces, so they are broken here.
import {edited} from './common.mjs';

const A = '    acquire(&p->lock);\n', R = '    release(lk);\n';
export default answer => edited(answer, [
  ['the example\u2019s order: release first', [A + R, R + A]],
  ['no acquire', [A, '']],
  ['no release', [R, '']],
  ['release twice', [R, R + R]],
  ['acquire twice', [A, A + A]],
  ['release of p->lock in place of lk', [R, '    release(&p->lock);\n']],
  ['release outside the braces', [A + R + '  }\n', A + '  }\n  release(lk);\n']],
  ['acquire of lk in place of release', [R, '    acquire(lk);\n']],
  ['with a comment', [R, '    // now let go of the caller\u2019s\n    release(lk);\n']],
]);
