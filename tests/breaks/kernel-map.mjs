// SPDX-License-Identifier: MIT
// The breaks of lesson 8.4's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const SIZE = '         PHYSTOP - (uint64)etext,\n';
export default answer => edited(answer, [
  ['up to PHYSTOP - 1 MB', [SIZE, '         PHYSTOP - 0x100000\n           - (uint64)etext,\n']],
  ['16 MB from etext', [SIZE, '         0x1000000,\n']],
  ['PHYSTOP - KERNBASE', [SIZE, '         PHYSTOP - KERNBASE,\n']],
  ['PHYSTOP as the size', [SIZE, '         PHYSTOP,\n']],
  ['only R', ['         PTE_R | PTE_W);\n', '         PTE_R);\n']],
  ['from KERNBASE', ['  kvmmap(kpgtbl, (uint64)etext,\n         (uint64)etext,\n', '  kvmmap(kpgtbl, KERNBASE,\n         KERNBASE,\n']],
  ['to another address', ['         (uint64)etext,\n         PHYSTOP', '         (uint64)etext + 4096,\n         PHYSTOP']],
  ['the size in other spaces', [SIZE, '         PHYSTOP-(uint64)etext,\n']],
  ['the size in brackets', [SIZE, '         (PHYSTOP - (uint64) etext),\n']],
]);
