// SPDX-License-Identifier: MIT
// The breaks of lesson 13.1's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const READ = '  bp = bread(dev, 1);\n';
export default answer => edited(answer, [
  ['block 2, the log', [READ, '  bp = bread(dev, 2);\n']],
  ['block 45, the bitmap', [READ, '  bp = bread(dev, 45);\n']],
  ['ROOTINO, which is 1', [READ, '  bp = bread(dev, ROOTINO);\n']],
  ['the size of the pointer', ['          sizeof(*sb));\n', '          sizeof(sb));\n']],
  ['the size of the record by name', ['          sizeof(*sb));\n', '          sizeof(struct superblock));\n']],
  ['brelse before the copy', ['  memmove(sb, bp->data,\n          sizeof(*sb));\n  brelse(bp);\n', '  brelse(bp);\n  memmove(sb, bp->data,\n          sizeof(*sb));\n']],
]);
