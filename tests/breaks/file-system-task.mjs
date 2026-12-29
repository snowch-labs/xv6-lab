// SPDX-License-Identifier: MIT
// The breaks of the Chapter 13 task's answer (tests/break-lab.mjs): each is the answer's files with one
// change in kernel/fs.c, as [name, files].
const S = 'kernel/fs.c';
// Changes the body of freeblocks() alone, not a line of balloc() or bfree() that looks the same.
const edit = (files, from, to) => {
  const text = files[S], start = text.indexOf('freeblocks(int dev)\n{'), end = text.indexOf('\n}\n', start);
  const body = text.slice(start, end);
  if (start < 0 || !body.includes(from)) throw Error(`${S}: no ${JSON.stringify(from)} in freeblocks()`);
  return {...files, [S]: text.slice(0, start) + body.replace(from, to) + text.slice(end)};
};
const LOOP = '  for(b = 0; b < sb.size;\n      b += BPB){\n', READ = '    bp = bread(dev,\n          BBLOCK(b, sb));\n';
const TEST = '      if((bp->data[bi/8] &\n          (1 << (bi % 8))) == 0)\n';
const ONE = '  struct buf *bp;\n  int b, bi, n = 0;\n\n  for(b = 0; b < sb.size;\n      b += BPB){\n    bp = bread(dev,\n          BBLOCK(b, sb));\n    for(bi = 0; bi < BPB &&\n        b + bi < sb.size; bi++)\n      if((bp->data[bi/8] &\n          (1 << (bi % 8))) == 0)\n        n++;\n    brelse(bp);\n  }\n';
const INNER = '    for(bi = 0; bi < BPB &&\n        b + bi < sb.size; bi++)\n';
export default answer => [
  ['no brelse', edit(answer, '    brelse(bp);\n', '')],
  ['brelse twice', edit(answer, '    brelse(bp);\n', '    brelse(bp);\n    brelse(bp);\n')],
  ['counts the used blocks', edit(answer, ')) == 0)\n', ')) != 0)\n')],
  ['counts all 8192 bits', edit(answer, INNER, '    for(bi = 0; bi < BPB; bi++)\n')],
  ['counts to nblocks', edit(answer, INNER, '    for(bi = 0; bi < BPB &&\n        b + bi < sb.nblocks; bi++)\n')],
  ['the wrong byte', edit(answer, 'bp->data[bi/8]', 'bp->data[bi]')],
  ['the bit and the byte swapped', edit(answer, TEST, '      if((bp->data[bi%8] &\n          (1 << (bi / 8))) == 0)\n')],
  ['the place, not the bit', edit(answer, '(1 << (bi % 8))', '(bi % 8)')],
  ['the superblock read in place of the bitmap', edit(answer, READ, '    bp = bread(dev, 1);\n')],
  ['the first inode block read', edit(answer, READ, '    bp = bread(dev, sb.inodestart);\n')],
  ['block 45 by number', edit(answer, READ, '    bp = bread(dev, 45);\n')],
  ['sb.bmapstart', edit(answer, READ, '    bp = bread(dev, sb.bmapstart);\n')],
  ['1000 by number', edit(edit(answer, LOOP, '  for(b = 0; b < 1000;\n      b += BPB){\n'), INNER, '    for(bi = 0; bi < BPB &&\n        b + bi < 1000; bi++)\n')],
  ['one block, no outer loop', edit(answer, ONE, '  struct buf *bp;\n  int bi, n = 0;\n\n  bp = bread(dev, sb.bmapstart);\n  for(bi = 0; bi < sb.size; bi++)\n    if((bp->data[bi/8] & (1 << (bi % 8))) == 0)\n      n++;\n  brelse(bp);\n')],
  ['the count not started at 0', edit(answer, '  int b, bi, n = 0;\n', '  int b, bi;\n  static int n;\n')],
  ['no struct buf', edit(answer, '  struct buf *bp;\n  int b, bi, n = 0;\n', '  int b, bi, n = 0;\n')],
  ['larger disk not handled: inner bi < sb.size', edit(answer, INNER, '    for(bi = 0; bi < sb.size; bi++)\n')],
  ['outer loop with b++', edit(answer, '      b += BPB){\n', '      b++){\n')],
  ['for(int b = 0', edit(edit(answer, '  int b, bi, n = 0;\n', '  int bi, n = 0;\n'), LOOP, '  for(int b = 0; b < sb.size;\n      b += BPB){\n')],
  ['b = b + BPB', edit(answer, '      b += BPB){\n', '      b = b + BPB){\n')],
  ['b/BPB + sb.bmapstart', edit(answer, READ, '    bp = bread(dev,\n          b/BPB + sb.bmapstart);\n')],
];
