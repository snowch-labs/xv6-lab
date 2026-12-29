// SPDX-License-Identifier: MIT
// The breaks of lesson 8.6's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const CUT = '    n = PGSIZE - (dstva - va0);\n    if(n > len)\n      n = len;\n';
export default answer => edited(answer, [
  ['n < len, turned round', [CUT, '    n = PGSIZE - (dstva - va0);\n    if(n < len)\n      n = len;\n']],
  ['no if(n > len)', [CUT, '    n = PGSIZE - (dstva - va0);\n']],
  ['n = PGSIZE', [CUT, '    n = PGSIZE;\n    if(n > len)\n      n = len;\n']],
  ['n = PGSIZE - dstva', [CUT, '    n = PGSIZE - dstva;\n    if(n > len)\n      n = len;\n']],
  ['n = dstva - va0', [CUT, '    n = dstva - va0;\n    if(n > len)\n      n = len;\n']],
  ['n = len', [CUT, '    n = len;\n']],
  ['copied to the page\u2019s start', ['    memmove((void *)(pa0 +\n      (dstva - va0)), src, n);\n', '    memmove((void *)pa0,\n      src, n);\n']],
  ['the next page from dstva', ['    dstva = va0 + PGSIZE;\n', '    dstva = dstva + PGSIZE;\n']],
  ['dstva += n', ['    dstva = va0 + PGSIZE;\n', '    dstva += n;\n']],
  ['no len -= n', ['    len -= n;\n', '']],
  ['no src += n', ['    src += n;\n', '']],
  ['no test of pa0', ['    if(pa0 == 0)\n      return -1;\n', '']],
  ['a ternary', [CUT, '    n = PGSIZE - (dstva - va0) < len ?\n      PGSIZE - (dstva - va0) : len;\n']],
]);
