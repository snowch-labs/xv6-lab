// SPDX-License-Identifier: MIT
// The breaks of lesson 12.3's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const WORK = '  for(volatile int i = 0;\n      i < 5000; i++)\n    ;\n';
export default (answer, rows, given = answer) => edited(answer, [
  ['the work deleted', [WORK, '']],
  ['the work shorter', ['i < 5000', 'i < 50']],
  ['only the middle release deleted', ['  a++;\n', '  a++;\n  release(&lk);\n']],
  ['a++ after the work', ['  a++;\n' + WORK, WORK + '  a++;\n']],
  ['released before the printf', ['  b++;\n  if(a == 100)\n    printf("seen %d\\n", seen);\n  release(&lk);\n', '  b++;\n  release(&lk);\n  if(a == 100)\n    printf("seen %d\\n", seen);\n']],
  ['the test outside the lock', ['  acquire(&lk);\n  if(a != b)\n    seen++;\n', '  if(a != b)\n    seen++;\n  acquire(&lk);\n']],
  ['the lock let go around the work only', [WORK, '  release(&lk);\n' + WORK + '  acquire(&lk);\n']],
]);
