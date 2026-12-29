// SPDX-License-Identifier: MIT
// The breaks of lesson 8.1's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['level 1 shifted by 22', ['(p >> 21)', '(p >> 22)']],
  ['level 2 shifted by 29', ['(p >> 30)', '(p >> 29)']],
  ['level 0 shifted by 9', ['(p >> 12) & 0x1ff', '(p >> 9) & 0x1ff']],
  ['level 0 kept 8 bits', ['(p >> 12) & 0x1ff', '(p >> 12) & 0xff']],
  ['level 1 kept 8 bits', ['(p >> 21) & 0x1ff', '(p >> 21) & 0xff']],
  ['the offset kept 9 bits', ['p & 0xfff', 'p & 0x1ff']],
  ['the offset as the page number', ['p & 0xfff', 'p >> 12']],
  ['PX for every index', ['      (p >> 30) & 0x1ff,\n      (p >> 21) & 0x1ff,\n      (p >> 12) & 0x1ff,\n', '      PX(2, p), PX(1, p),\n      PX(0, p),\n']],
  ['% 512 in place of & 0x1ff', ['(p >> 21) & 0x1ff', '(p >> 21) % 512']],
  ['the levels in the wrong order', ['      (p >> 30) & 0x1ff,\n      (p >> 21) & 0x1ff,\n      (p >> 12) & 0x1ff,\n', '      (p >> 12) & 0x1ff,\n      (p >> 21) & 0x1ff,\n      (p >> 30) & 0x1ff,\n']],
  ['no test of the name', ["  if(myproc()->name[0] == 'w')\n", '']],
  ['the test of another name', ["name[0] == 'w'", "name[0] == 'x'"]],
]);
