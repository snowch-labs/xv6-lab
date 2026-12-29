// SPDX-License-Identifier: MIT
// The breaks of lesson 15.2's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const SET = '    memset(mem, 0, PGSIZE);\n';
export default answer => edited(answer, [
  ['half the page', [SET, '    memset(mem, 0, PGSIZE / 2);\n']],
  ['the byte 1', [SET, '    memset(mem, 1, PGSIZE);\n']],
  ['sizeof(mem) bytes', [SET, '    memset(mem, 0, sizeof(mem));\n']],
  ['before the test of 0', ['    mem = kalloc();\n    if(mem == 0){\n      uvmdealloc(pagetable, a,\n                 oldsz);\n      return 0;\n    }\n' + SET, '    mem = kalloc();\n' + SET + '    if(mem == 0){\n      uvmdealloc(pagetable, a,\n                 oldsz);\n      return 0;\n    }\n']],
  ['4096 written out', [SET, '    memset(mem, 0, 4096);\n']],
  ['no test of 0', ['    if(mem == 0){\n      uvmdealloc(pagetable, a,\n                 oldsz);\n      return 0;\n    }\n', '']],
  ['no return in the test', ['      return 0;\n', '']],
  ['memset inside the test of 0', ['      return 0;\n    }\n' + SET, '      memset(mem, 0, PGSIZE);\n      return 0;\n    }\n']],
  ['a loop of zeros', [SET, '    for(int i = 0; i < PGSIZE; i++)\n      mem[i] = 0;\n']],
  ['the byte as a character', [SET, "    memset(mem, '\\0', PGSIZE);\n"]],
  ['with a cast', [SET, '    memset((char *)mem, 0, PGSIZE);\n']],
]);
