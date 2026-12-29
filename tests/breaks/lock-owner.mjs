// SPDX-License-Identifier: MIT
// The breaks of lesson 12.1's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const OWNER = '  lk->cpu = mycpu();\n', FENCE = '  __sync_synchronize();\n';
const LAST = FENCE + OWNER;
export default answer => [
  ['the owner before the test', answer.replace(LAST, FENCE).replace('  push_off(); // interrupts off\n', '  push_off(); // interrupts off\n' + OWNER)],
  ['the owner before the loop', answer.replace(LAST, FENCE).replace('    panic("acquire");\n', '    panic("acquire");\n' + OWNER)],
  ...edited(answer, [
  ['the owner as 0', [OWNER, '  lk->cpu = 0;\n']],
  ['the owner as the process', [OWNER, '  lk->cpu = (struct cpu *)myproc();\n']],
  ['no spaces', [OWNER, '  lk->cpu=mycpu();\n']],
  ['the loop ends on 1', ['&lk->locked, 1) != 0)', '&lk->locked, 1) == 0)']],
  ['locked set by hand', ['  while(__sync_lock_test_and_set(\n          &lk->locked, 1) != 0)\n    ;\n', '  while(lk->locked)\n    ;\n  lk->locked = 1;\n']],
  ]),
];
