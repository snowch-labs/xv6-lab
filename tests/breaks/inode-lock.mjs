// SPDX-License-Identifier: MIT
// The breaks of lesson 13.3's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const VALID = '  ip->valid = 0;\n', REL = '  release(&icache.lock);\n';
export default answer => [
  ['valid set after the lock is given back', answer.replace(VALID + REL, REL + VALID)],
  ['valid set first', answer.replace(VALID, '').replace('  ip->dev = dev;\n', VALID.replace('ip->', 'empty->') + '  ip->dev = dev;\n')],
  ...edited(answer, [
  ['valid 1', [VALID, '  ip->valid = 1;\n']],
  ['the size cleared in its place', [VALID, '  ip->size = 0;\n']],
  ['the type cleared in its place', [VALID, '  ip->type = 0;\n']],
  ]),
];
