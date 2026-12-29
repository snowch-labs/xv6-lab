// SPDX-License-Identifier: MIT
// The breaks of lesson 16.1's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const CMD = '    config[1] =\n      (1 << 1) | (1 << 2);\n';
export default answer => edited(answer, [
  ['bus master alone', [CMD, '    config[1] = (1 << 2);\n']],
  ['memory alone, as 2', [CMD, '    config[1] = 2;\n']],
  ['both bits as 6', [CMD, '    config[1] = 6;\n']],
  ['both bits as 0x6, with |=', [CMD, '    config[1] |= 0x6;\n']],
  ['bits 0 and 1', [CMD, '    config[1] = (1 << 0) | (1 << 1);\n']],
  ['no store to the command register', [CMD, '']],
  ['no BAR0', ['    config[4] = E1000_REGS;\n', '']],
  ['the command before BAR0', ['    config[4] = E1000_REGS;\n    __sync_synchronize();\n    // the command register\n' + CMD, '    // the command register\n' + CMD + '    config[4] = E1000_REGS;\n    __sync_synchronize();\n']],
  ['memory alone, and no BAR0', ['    config[4] = E1000_REGS;\n    __sync_synchronize();\n    // the command register\n' + CMD, '    __sync_synchronize();\n    // the command register\n    config[1] = (1 << 1);\n']],
  ['BAR0 into config[5]', ['    config[4] = E1000_REGS;\n', '    config[5] = E1000_REGS;\n']],
]);
