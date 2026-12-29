// SPDX-License-Identifier: MIT
// The breaks of lesson 13.5's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const CLEAR = '  bp->data[bi/8] &= ~m; // clear\n';
export default answer => edited(answer, [
  ['^= m', [CLEAR, '  bp->data[bi/8] ^= m;\n']],
  ['written out', [CLEAR, '  bp->data[bi/8] =\n    bp->data[bi/8] & ~m;\n']],
  ['~(m)', [CLEAR, '  bp->data[bi/8] &= ~(m);\n']],
  ['~(1 << (bi % 8))', [CLEAR, '  bp->data[bi/8] &= ~(1 << (bi % 8));\n']],
  ['~bi', [CLEAR, '  bp->data[bi/8] &= ~bi;\n']],
  ['the whole byte cleared', [CLEAR, '  bp->data[bi/8] = 0;\n']],
  ['the wrong byte', [CLEAR, '  bp->data[bi] &= ~m;\n']],
  ['|= ~m', [CLEAR, '  bp->data[bi/8] |= ~m;\n']],
  ['-= m', [CLEAR, '  bp->data[bi/8] -= m;\n']],
  ['! in place of ~', [CLEAR, '  bp->data[bi/8] &= !m;\n']],
]);
