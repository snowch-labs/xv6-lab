// SPDX-License-Identifier: MIT
// The breaks of lesson 7.6's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['the ID in a0, and 0 given back', ['  return p->pid;\n', '  p->trapframe->a0 = p->pid;\n  return 0;\n']],
  ['the ID in a1 kept, and given back', ['  return p->pid;\n', '  p->trapframe->a1 = p->pid;\n  return p->pid;\n']],
  ['the ID in a0, and given back', ['  return p->pid;\n', '  p->trapframe->a0 = p->pid;\n  return p->pid;\n']],
  ['one more', ['  return p->pid;\n', '  return p->pid + 1;\n']],
  ['myproc() directly', ['  struct proc *p = myproc();\n  return p->pid;\n', '  return myproc()->pid;\n']],
]);
