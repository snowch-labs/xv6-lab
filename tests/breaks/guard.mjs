// SPDX-License-Identifier: MIT
// The breaks of lesson 8.3's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const U = '  if((*pte & PTE_U) == 0)\n    return 0;\n';
export default answer => edited(answer, [
  ['U tested the wrong way', [U, '  if(*pte & PTE_U)\n    return 0;\n']],
  ['W tested in place of U', [U, '  if((*pte & PTE_W) == 0)\n    return 0;\n']],
  ['U tested as a number', [U, '  if((*pte & 16) == 0)\n    return 0;\n']],
  ['U and V in one test', ['  if((*pte & PTE_V) == 0)\n    return 0;\n' + U, '  if((*pte & (PTE_V | PTE_U)) != (PTE_V | PTE_U))\n    return 0;\n']],
  ['U tested after pa is taken', [U + '  pa = PTE2PA(*pte);\n', '  pa = PTE2PA(*pte);\n' + U]],
  ['U gives back -1', [U, '  if((*pte & PTE_U) == 0)\n    return -1;\n']],
  ['no test of V', ['  if((*pte & PTE_V) == 0)\n    return 0;\n', '']],
  ['no test of pte == 0', ['  if(pte == 0)\n    return 0;\n', '']],
  ['U as a comment', [U, '  // if((*pte & PTE_U) == 0)\n  //   return 0;\n']],
]);
