// SPDX-License-Identifier: MIT
// The breaks of lesson 12.3's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const WORK = '  for(volatile int i = 0;\n      i < 5000; i++)\n    ;\n';
// The program to fix, with its work moved out of the gap: the lock is still let go between a++ and b++.
const SPLIT = (work, where) => `  static struct spinlock lk;
  static int a, b, seen;
${where === 'first' ? work : ''}  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  release(&lk);
  acquire(&lk);
  b++;
  if(a == 100)
    printf("seen %d\\n", seen);
  release(&lk);
${where === 'last' ? work : ''}  return myproc()->pid;
`;
export default answer => [
  ['the work after the last release, the lock still let go', SPLIT(WORK, 'last')],
  ['the work before the first acquire, the lock still let go', SPLIT(WORK, 'first')],
  ...edited(answer, [
  ['the work deleted', [WORK, '']],
  ['the work shorter', ['i < 5000', 'i < 50']],
  ['only the middle release deleted', ['  a++;\n', '  a++;\n  release(&lk);\n']],
  ['a++ after the work', ['  a++;\n' + WORK, WORK + '  a++;\n']],
  ['released before the printf', ['  b++;\n  if(a == 100)\n    printf("seen %d\\n", seen);\n  release(&lk);\n', '  b++;\n  release(&lk);\n  if(a == 100)\n    printf("seen %d\\n", seen);\n']],
  ['the test outside the lock', ['  acquire(&lk);\n  if(a != b)\n    seen++;\n', '  if(a != b)\n    seen++;\n  acquire(&lk);\n']],
  ['the lock let go around the work only', [WORK, '  release(&lk);\n' + WORK + '  acquire(&lk);\n']],
  ]),
];
