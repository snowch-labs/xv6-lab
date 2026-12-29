// SPDX-License-Identifier: MIT
// The breaks of lesson 10.3's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const TEST = '  if(ReadReg(LSR) & 0x01){\n';
export default answer => edited(answer, [
  ['bit 5 of LSR', [TEST, '  if(ReadReg(LSR) & 0x20){\n']],
  ['LSR without the bit', [TEST, '  if(ReadReg(LSR)){\n']],
  ['LSR by its number', [TEST, '  if(ReadReg(5) & 0x01){\n']],
  ['with LSR_RX_READY', [TEST, '  if(ReadReg(LSR) & LSR_RX_READY){\n']],
  ['ISR for LSR', [TEST, '  if(ReadReg(ISR) & 0x01){\n']],
  ['gives back LSR', ['    return ReadReg(RHR);\n', '    return ReadReg(LSR);\n']],
  ['gives back 0 for none', ['    return -1;\n', '    return 0;\n']],
  ['RHR loaded twice', ['    return ReadReg(RHR);\n', '    ReadReg(RHR);\n    return ReadReg(RHR);\n']],
]);
