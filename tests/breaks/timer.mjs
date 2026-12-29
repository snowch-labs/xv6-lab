// SPDX-License-Identifier: MIT
// The breaks of lesson 10.1's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const OFF = '  intr_off();\n', LOOP = '  while(ticks - ticks0 < n)\n    ;\n';
export default answer => edited(answer, [
  ['no intr_off', [OFF, '']],
  ['intr_on before ticks0', ['  ticks0 = ticks;\n  intr_on();\n', '  intr_on();\n  ticks0 = ticks;\n']],
  ['intr_on in the loop', [LOOP, '  while(ticks - ticks0 < n)\n    intr_on();\n']],
  ['intr_off and intr_on both gone', ['  intr_off();\n  ticks0 = ticks;\n  intr_on();\n', '  ticks0 = ticks;\n']],
  ['wait one tick less', [LOOP, '  while(ticks - ticks0 < n - 1)\n    ;\n']],
  ['wait with <=', [LOOP, '  while(ticks - ticks0 <= n)\n    ;\n']],
  ['no loop', [LOOP, '']],
  ['intr_off after the loop', [LOOP, LOOP + '  intr_off();\n']],
  ['xv6 own sleep', ['  intr_off();\n  ticks0 = ticks;\n  intr_on();\n  while(ticks - ticks0 < n)\n    ;\n', '  acquire(&tickslock);\n  ticks0 = ticks;\n  while(ticks - ticks0 < n)\n    sleep(&ticks, &tickslock);\n  release(&tickslock);\n']],
]);
