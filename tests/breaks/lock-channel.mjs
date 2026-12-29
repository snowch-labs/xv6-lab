// SPDX-License-Identifier: MIT
// The breaks of lesson 12.5's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const WAKE = '  wakeup1(original_parent);\n';
export default answer => edited(answer, [
  ['the parent through p', [WAKE, '  wakeup1(p->parent);\n']],
  ['wakeup in place of wakeup1', [WAKE, '  wakeup(original_parent);\n']],
  ['init', [WAKE, '  wakeup1(initproc);\n']],
  ['myproc()', [WAKE, '  wakeup1(myproc());\n']],
  ['the address of the pointer', [WAKE, '  wakeup1((struct proc *)&original_parent);\n']],
  ['the child, by its channel', [WAKE, '  wakeup1(p->chan);\n']],
]);
