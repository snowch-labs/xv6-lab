// SPDX-License-Identifier: MIT
// The breaks of lesson 8.2's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['level >= 0', ['level > 0;', 'level >= 0;']],
  ['the level-2 index at each level', ['&pagetable[PX(level, va)];', '&pagetable[PX(2, va)];']],
  ['the last index for level 1', ['return &pagetable[PX(0, va)];', 'return &pagetable[PX(1, va)];']],
  ['no PTE2PA', ['      pagetable = (pagetable_t)\n        PTE2PA(*pte);\n', '      pagetable = (pagetable_t)\n        *pte;\n']],
  ['no V on a new page', ['      *pte = PA2PTE(pagetable) |\n             PTE_V;\n', '      *pte = PA2PTE(pagetable);\n']],
  ['no memset', ['      memset(pagetable, 0,\n             PGSIZE);\n', '']],
  ['no test of V', ['    if(*pte & PTE_V) {\n', '    if(1) {\n']],
  ['level++', ['      level--) {', '      level++) {']],
  ['level = 1 to start', ['int level = 2;', 'int level = 1;']],
  ['no test of MAXVA', ['  if(va >= MAXVA)\n    panic("walk");\n', '']],
]);
