// SPDX-License-Identifier: MIT
// The breaks of lesson 14.1's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const LOOP = '  for (i = 0; i < log.lh.n; i++) {\n    if (log.lh.block[i] == b->blockno)\n      break;\n  }\n';
export default answer => edited(answer, [
  ['no break', ['      break;\n', '      ;\n']],
  ['the loop to <=', ['i < log.lh.n;', 'i <= log.lh.n;']],
  ['!= in place of ==', ['log.lh.block[i] == b->blockno', 'log.lh.block[i] != b->blockno']],
  ['the loop from 1', ['for (i = 0;', 'for (i = 1;']],
  ['every block added, found or not', ['  if (i == log.lh.n) {\n    bpin(b);\n    log.lh.n++;\n  }\n', '  bpin(b);\n  log.lh.n++;\n']],
  ['a while loop (right)', [LOOP, '  i = 0;\n  while (i < log.lh.n &&\n         log.lh.block[i] != b->blockno)\n    i++;\n']],
  ['the loop with return, the lock held', ['      break;\n', '      return;\n']],
  ['the loop with release and return (right)', ['      break;\n', '    {\n      release(&log.lock);\n      return;\n    }\n']],
  ['the loop after the block is put in', [LOOP + '  log.lh.block[i] = b->blockno;\n', '  i = log.lh.n;\n  log.lh.block[i] = b->blockno;\n' + LOOP]],
  ['compares the buffer, not its number', ['log.lh.block[i] == b->blockno', 'log.lh.block[i] == (uint64)b']],
]);
