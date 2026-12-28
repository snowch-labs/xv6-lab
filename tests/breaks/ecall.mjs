// SPDX-License-Identifier: MIT
// The breaks of lesson 7.1's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['the cause 2', ['r_scause() == 8', 'r_scause() == 2']],
  ['the cause 0x8000000000000001', ['r_scause() == 8', 'r_scause() == 0x8000000000000001']],
  ['no epc += 4', ['    p->trapframe->epc += 4;\n', '']],
  ['no syscall()', ['    syscall();\n', '']],
  ['no intr_on()', ['    intr_on();\n', '']],
  ['no devintr branch', ['  } else if((which_dev =\n            devintr()) != 0){\n    // an interrupt\n', '']],
  ['the process not ended', ['    p->killed = 1;\n', '']],
  ['spaces in the test', ['r_scause() == 8', 'r_scause()==8']],
  ['a comment on the test', ['  if(r_scause() == 8){\n', '  // 8: a system call\n  if(r_scause() == 8){\n']],
]);
