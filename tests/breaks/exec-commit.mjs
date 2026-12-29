// SPDX-License-Identifier: MIT
// The breaks of lesson 15.4's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['p->sz set after uvmclear', ['  sp = sz;\n', '  p->sz = sz;\n  sp = sz;\n']],
  ['p->sz set at the end', ['  stackbase = sp - PGSIZE;\n', '  stackbase = sp - PGSIZE;\n  p->sz = sz;\n']],
  ['one page of stack', ['sz + 2*PGSIZE', 'sz + PGSIZE']],
  ['no uvmclear', ['  uvmclear(pagetable,\n           sz - 2*PGSIZE);\n', '']],
  ['three pages', ['sz + 2*PGSIZE', 'sz + 3*PGSIZE']],
]);
