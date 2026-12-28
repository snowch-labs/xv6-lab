// SPDX-License-Identifier: MIT
// The breaks of lesson 7.2's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['the saved a0', ['p->trapframe->sp', 'p->trapframe->a0']],
  ['the saved s0', ['p->trapframe->sp', 'p->trapframe->s0']],
  ['the test for write', ['num == SYS_getpid', 'num == SYS_write']],
  ['no test', ['    if(num == SYS_getpid)\n      printf', '    printf']],
  ['%d in place of %p', ['"sp %p\\n"', '"sp %d\\n"']],
  ['the print before the call', ['    p->trapframe->a0 =\n      syscalls[num]();\n    if(num == SYS_getpid)\n      printf("sp %p\\n",\n             p->trapframe->sp);\n', '    if(num == SYS_getpid)\n      printf("sp %p\\n",\n             p->trapframe->sp);\n    p->trapframe->a0 =\n      syscalls[num]();\n']],
  ['the result not stored', ['    p->trapframe->a0 =\n      syscalls[num]();\n', '    syscalls[num]();\n']],
  ['%x in place of %p', ['"sp %p\\n"', '"sp %x\\n"']],
]);
