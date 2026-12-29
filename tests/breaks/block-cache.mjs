// SPDX-License-Identifier: MIT
// The breaks of lesson 13.2's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const DOWN = '  b->refcnt--;\n', LOCK = '  acquire(&bcache.lock);\n';
const TEST = '  if(b->refcnt == 0){\n';
export default answer => [
  ['the count after the test', answer.replace(DOWN, '').replace('    bcache.head.next = b;\n  }\n', '    bcache.head.next = b;\n  }\n' + DOWN)],
  ['the count before the lock', answer.replace(LOCK + DOWN, DOWN + LOCK)],
  ['the count inside the test', answer.replace(DOWN + TEST, TEST + '    b->refcnt--;\n')],
  ['the count in the test, --b->refcnt == 0', answer.replace(DOWN + TEST, '  if(--b->refcnt == 0){\n')],
  ['the count in the test, b->refcnt-- == 1', answer.replace(DOWN + TEST, '  if(b->refcnt-- == 1){\n')],
  ['the count after the lock is given back', answer.replace(DOWN, '').replace('  release(&bcache.lock);\n', '  release(&bcache.lock);\n' + DOWN)],
  ...edited(answer, [
  ['-= 1', [DOWN, '  b->refcnt -= 1;\n']],
  ['-- before', [DOWN, '  --b->refcnt;\n']],
  ['written out', [DOWN, '  b->refcnt = b->refcnt - 1;\n']],
  ['++ in place of --', [DOWN, '  b->refcnt++;\n']],
  ['set to 0', [DOWN, '  b->refcnt = 0;\n']],
  ]),
];
