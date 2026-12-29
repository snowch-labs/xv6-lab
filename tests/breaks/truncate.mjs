// SPDX-License-Identifier: MIT
// The breaks of lesson 13.7's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const FORGET = '    ip->addrs[NDIRECT] = 0;\n', FREE = '    bfree(ip->dev,\n          ip->addrs[NDIRECT]);\n';
export default answer => [
  ['forgotten before it is freed', answer.replace(FREE + FORGET, FORGET + FREE)],
  ...edited(answer, [
  ['== in place of =', [FORGET, '    ip->addrs[NDIRECT] == 0;\n']],
  ['addrs[0] forgotten', [FORGET, '    ip->addrs[0] = 0;\n']],
  ['no brelse', ['    brelse(bp);\n', '']],
  ['the list freed, its blocks not', ['        bfree(ip->dev, a[j]);\n', '        ;\n']],
  ]),
];
