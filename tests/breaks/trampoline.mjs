// SPDX-License-Identifier: MIT
// The breaks of lesson 8.5's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const FN = '  uint64 fn = TRAMPOLINE +\n    (userret - trampoline);\n';
export default answer => edited(answer, [
  ['TRAMPOLINE alone', [FN, '  uint64 fn = TRAMPOLINE;\n']],
  ['the kernel address again', [FN, '  uint64 fn = (uint64)userret;\n']],
  ['uservec in place of userret', [FN, '  uint64 fn = TRAMPOLINE +\n    (uservec - trampoline);\n']],
  ['the difference turned round', [FN, '  uint64 fn = TRAMPOLINE +\n    (trampoline - userret);\n']],
  ['TRAPFRAME in place of TRAMPOLINE', [FN, '  uint64 fn = TRAPFRAME +\n    (userret - trampoline);\n']],
  ['on one line', [FN, '  uint64 fn = TRAMPOLINE + (userret - trampoline);\n']],
  ['TRAMPOLINE in the call', ['    TRAPFRAME, satp);\n', '    TRAMPOLINE, satp);\n']],
]);
