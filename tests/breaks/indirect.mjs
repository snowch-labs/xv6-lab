// SPDX-License-Identifier: MIT
// The breaks of lesson 13.6's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const MADE = '    if(addr == 0){\n      addr = balloc(ip->dev);\n      ip->addrs[NDIRECT] = addr;\n    }\n';
export default answer => [
  ...edited(answer, [
  ['one line, as xv6 has it', [MADE, '    if(addr == 0)\n      ip->addrs[NDIRECT] = addr =\n        balloc(ip->dev);\n']],
  ['kept before it is taken', [MADE, '    if(addr == 0){\n      ip->addrs[NDIRECT] = addr;\n      addr = balloc(ip->dev);\n    }\n']],
  ['kept in addrs[bn]', [MADE, '    if(addr == 0){\n      addr = balloc(ip->dev);\n      ip->addrs[bn] = addr;\n    }\n']],
  ['kept without braces', [MADE, '    if(addr == 0)\n      addr = balloc(ip->dev);\n      ip->addrs[NDIRECT] = addr;\n']],
  ['kept in addrs[NDIRECT - 1]', [MADE, MADE.replace('addrs[NDIRECT]', 'addrs[NDIRECT-1]')]],
  ['kept outside the if', [MADE, '    if(addr == 0)\n      addr = balloc(ip->dev);\n    ip->addrs[NDIRECT] = addr;\n']],
  ['no log_write of the list', ['      log_write(bp);\n', '']],
  ['no brelse', ['    brelse(bp);\n    return addr;\n', '    return addr;\n']],
]),
  ['kept just after bread', answer.replace('      ip->addrs[NDIRECT] = addr;\n', '').replace('    a = (uint*)bp->data;\n', '    ip->addrs[NDIRECT] = addr;\n    a = (uint*)bp->data;\n')],
  ['kept after a[bn], before brelse', answer.replace('      ip->addrs[NDIRECT] = addr;\n', '').replace('    brelse(bp);\n', '    ip->addrs[NDIRECT] = addr;\n    brelse(bp);\n')],
];
