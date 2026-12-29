// SPDX-License-Identifier: MIT
// The breaks of lesson 16.4's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const MASK = '  regs[E1000_IMS] =\n    E1000_ICR_RXT0;\n';
export default answer => edited(answer, [
  ['both causes', [MASK, '  regs[E1000_IMS] =\n    E1000_ICR_TXDW | E1000_ICR_RXT0;\n']],
  ['RXT0 as 0x80', [MASK, '  regs[E1000_IMS] = 0x80;\n']],
  ['no cause', [MASK, '  regs[E1000_IMS] = 0;\n']],
  ['RXT0 into ICR', [MASK, '  regs[E1000_ICR] =\n    E1000_ICR_RXT0;\n']],
  ['RXT0 into IMC', [MASK, '  regs[E1000_IMC] =\n    E1000_ICR_RXT0;\n']],
  ['all causes', [MASK, '  regs[E1000_IMS] = 0xffffffff;\n']],
]);
