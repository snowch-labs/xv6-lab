// SPDX-License-Identifier: MIT
// The breaks of lesson 15.3's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const A1 = '  p->trapframe->a1 = sp;\n';
export default answer => edited(answer, [
  ['a0 in place of a1', [A1, '  p->trapframe->a0 = sp;\n']],
  ['a1 the stack base', [A1, '  p->trapframe->a1 = stackbase;\n']],
  ['a1 the top of the stack', [A1, '  p->trapframe->a1 = sz;\n']],
  ['a0 set to argc as well', [A1, A1 + '  p->trapframe->a0 = argc;\n']],
  ['a1 the kernel\'s argv', [A1, '  p->trapframe->a1 = (uint64)argv;\n']],
]);
