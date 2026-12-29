// SPDX-License-Identifier: MIT
// The breaks of lesson 9.3's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const BITS = '         PTE_R | PTE_X);\n';
export default answer => edited(answer, [
  ['X only', [BITS, '         PTE_X);\n']],
  ['R, W and X', [BITS, '         PTE_R | PTE_W | PTE_X);\n']],
  ['W and X', [BITS, '         PTE_W | PTE_X);\n']],
  ['X and U', [BITS, '         PTE_X | PTE_U);\n']],
  ['R, X and U', [BITS, '         PTE_R | PTE_X | PTE_U);\n']],
  ['X before R', [BITS, '         PTE_X | PTE_R);\n']],
  ['R and W', [BITS, '         PTE_R | PTE_W);\n']],
  ['with +', [BITS, '         PTE_R + PTE_X);\n']],
  ['the size to etext', ['         (uint64)etext-KERNBASE,\n', '         (uint64)etext,\n']],
  ['the code one page higher', ['         KERNBASE,\n         (uint64)etext', '         KERNBASE + 4096,\n         (uint64)etext']],
  ['only the first page of code', ['         (uint64)etext-KERNBASE,\n', '         PGSIZE,\n']],
]);
