// SPDX-License-Identifier: MIT
// The breaks of lesson 7.3's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['the parent of the caller', ['return myproc()->pid;', 'return myproc()->parent->pid;']],
  ['a fixed 3', ['return myproc()->pid;', 'return 3;']],
  ['a local pointer', ['  return myproc()->pid;\n', '  struct proc *p = myproc();\n  return p->pid;\n']],
  ['static kept, found again each time', ['  return myproc()->pid;\n', '  static struct proc *p;\n  p = myproc();\n  return p->pid;\n']],
  ['brackets around the return', ['return myproc()->pid;', 'return (myproc()->pid);']],
  ['a null pointer', ['  return myproc()->pid;\n', '  struct proc *p = 0;\n  return p->pid;\n']],
]);
