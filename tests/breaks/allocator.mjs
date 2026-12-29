// SPDX-License-Identifier: MIT
// The breaks of lesson 9.4's answer beyond the ones that every lesson gets. The lines of the loop are
// indented by more than two spaces: they are here.
import {edited} from './common.mjs';

const START = '  p = (char*)PGROUNDUP(\n        (uint64)pa_start);\n';
export default answer => edited(answer, [
  ['rounded down', [START, '  p = (char*)PGROUNDDOWN((uint64)pa_start);\n']],
  ['one page on, not rounded', [START, '  p = (char*)pa_start + PGSIZE;\n']],
  ['rounded by hand', [START, '  p = (char*)(((uint64)pa_start + PGSIZE - 1)\n             & ~(PGSIZE - 1));\n']],
  ['rounded by hand, one page too far', [START, '  p = (char*)(((uint64)pa_start + PGSIZE)\n             & ~(PGSIZE - 1));\n']],
  ['PGROUNDUP without the cast', [START, '  p = (char*)PGROUNDUP(pa_start);\n']],
  ['the end left out', ['  for(; p + PGSIZE <=\n', '  for(; p + PGSIZE <\n']],
  ['a step of one byte', ['      p += PGSIZE)\n', '      p++)\n']],
  ['no kfree', ['    kfree(p);\n', '    ;\n']],
  ['to pa_end, past it', ['  for(; p + PGSIZE <=\n        (char*)pa_end;\n', '  for(; p <=\n        (char*)pa_end;\n']],
]);
