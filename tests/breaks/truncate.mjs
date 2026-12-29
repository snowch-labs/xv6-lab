// SPDX-License-Identifier: MIT
// The breaks of lesson 13.7's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const FORGET = '    ip->addrs[NDIRECT] = 0;\n', FREE = '    bfree(ip->dev,\n          ip->addrs[NDIRECT]);\n';
export default answer => [
  ['forgotten before it is freed', answer.replace(FREE + FORGET, FORGET + FREE)],
  ['forgotten after the inner }', answer.replace(FORGET + '  }\n', '  }\n  ip->addrs[NDIRECT] = 0;\n')],
  ['through a variable', answer.replace(FREE + FORGET, '    uint l = ip->addrs[NDIRECT];\n    ip->addrs[NDIRECT] = 0;\n    bfree(ip->dev, l);\n')],
  ['a[j] = 0, the number kept', answer.replace(FORGET, '').replace('        bfree(ip->dev, a[j]);\n', '        bfree(ip->dev, a[j]);\n      a[j] = 0;\n')],
  ['the list never freed, its number forgotten', answer.replace(FREE, '')],
  ...edited(answer, [
  ['== in place of =', [FORGET, '    ip->addrs[NDIRECT] == 0;\n']],
  ['addrs[0] forgotten', [FORGET, '    ip->addrs[0] = 0;\n']],
  ['no brelse', ['    brelse(bp);\n', '']],
  ['the list freed, its blocks not', ['        bfree(ip->dev, a[j]);\n', '        ;\n']],
  ]),
];
