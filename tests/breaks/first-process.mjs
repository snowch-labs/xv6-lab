// SPDX-License-Identifier: MIT
// The breaks of lesson 9.5's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const EPC = '  p->trapframe->epc = 0;\n', SP = '  p->trapframe->sp = PGSIZE;\n';
export default answer => edited(answer, [
  ['epc 4', [EPC, '  p->trapframe->epc = 4;\n']],
  ['epc at the last word of the page', [EPC, '  p->trapframe->epc = PGSIZE - 4;\n']],
  ['epc at initcode in the kernel', [EPC, '  p->trapframe->epc =\n    (uint64)initcode;\n']],
  ['epc 0 written as 0x0', [EPC, '  p->trapframe->epc = 0x0;\n']],
  ['sp 0', [SP, '  p->trapframe->sp = 0;\n']],
  ['sp 4096', [SP, '  p->trapframe->sp = 4096;\n']],
  ['sp from p->sz', [SP, '  p->trapframe->sp = p->sz;\n']],
  ['sp in the next page', [SP, '  p->trapframe->sp = 2 * PGSIZE;\n']],
]);
