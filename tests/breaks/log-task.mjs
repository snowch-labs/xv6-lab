// SPDX-License-Identifier: MIT
// The breaks of the Chapter 14 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const F = 'kernel/sysfile.c';
const LIMIT = '  if(n < 0 || n > BSIZE)\n    return -1;\n';
const W1 = '  ilock(f1->ip);\n  int r1 = writei(f1->ip, 1, p,\n    f1->off, n);\n  if(r1 > 0)\n    f1->off += r1;\n  iunlock(f1->ip);\n';
const W2 = '  ilock(f2->ip);\n  int r2 = writei(f2->ip, 1, p,\n    f2->off, n);\n  if(r2 > 0)\n    f2->off += r2;\n  iunlock(f2->ip);\n';

export default (answer, given) => [
  ['two transactions', edit(answer, F, W1, '  ' + W1.trim().replace(/^/, '') + '\n  end_op();\n  begin_op();\n')],
  ['filewrite twice', edit(edit(answer, F, '  begin_op();\n' + W1 + W2 + '  end_op();\n  if(r1 != n || r2 != n)\n    return -1;\n  return n;\n', '  if(filewrite(f1, p, n) != n)\n    return -1;\n  return filewrite(f2, p, n);\n'), F, '', '')],
  ['no limit', edit(answer, F, LIMIT, '')],
  ['the limit at 1025', edit(answer, F, 'n > BSIZE', 'n > BSIZE + 1')],
  ['the limit with >=', edit(answer, F, 'n > BSIZE', 'n >= BSIZE')],
  ['the limit after begin_op (the operation never ends)', edit(edit(answer, F, LIMIT, ''), F, '  begin_op();\n', '  begin_op();\n' + LIMIT)],
  ['no begin_op', edit(answer, F, '  begin_op();\n', '')],
  ['no end_op', edit(answer, F, '  end_op();\n', '')],
  ['the second file not unlocked', edit(answer, F, '  iunlock(f2->ip);\n', '')],
  ['the first file locked twice', edit(answer, F, '  ilock(f2->ip);\n', '  ilock(f1->ip);\n')],
  ['the positions not moved', edit(edit(answer, F, '  if(r1 > 0)\n    f1->off += r1;\n', ''), F, '  if(r2 > 0)\n    f2->off += r2;\n', '')],
  ['both writes at the first file\u2019s position', edit(answer, F, '    f2->off, n);\n', '    f1->off, n);\n')],
  ['returns 0', edit(answer, F, '  return n;\n}', '  return 0;\n}')],
  ['only the first file', edit(answer, F, W2, '  int r2 = n;\n')],
  ['no inode locks', edit(edit(edit(edit(answer, F, '  ilock(f1->ip);\n', ''), F, '  iunlock(f1->ip);\n', ''), F, '  ilock(f2->ip);\n', ''), F, '  iunlock(f2->ip);\n', '')],
  ['the second file not locked', edit(edit(answer, F, '  ilock(f2->ip);\n', ''), F, '  iunlock(f2->ip);\n', '')],
  ['one writei in a loop (right)', edit(answer, F, '  begin_op();\n' + W1 + W2 + '  end_op();\n  if(r1 != n || r2 != n)\n    return -1;\n', '  struct file *fs[2] = {f1, f2};\n  int ok = 1;\n  begin_op();\n  for(int i = 0; i < 2; i++){\n    struct file *f = fs[i];\n    ilock(f->ip);\n    int r = writei(f->ip, 1, p,\n      f->off, n);\n    if(r > 0)\n      f->off += r;\n    iunlock(f->ip);\n    if(r != n)\n      ok = 0;\n  }\n  end_op();\n  if(!ok)\n    return -1;\n')],
  ['the second write under the first file\u2019s lock', edit(edit(answer, F, '  ilock(f2->ip);\n', '  ilock(f1->ip);\n'), F, '  iunlock(f2->ip);\n', '  iunlock(f1->ip);\n')],
  ['one lock around both writes', edit(edit(answer, F, '  iunlock(f1->ip);\n  ilock(f2->ip);\n', ''), F, '  iunlock(f2->ip);\n', '  iunlock(f1->ip);\n')],
  ['an early end_op on an error (right)', edit(answer, F, '  iunlock(f1->ip);\n  ilock(f2->ip);\n', '  iunlock(f1->ip);\n  if(r1 != n){\n    end_op();\n    return -1;\n  }\n  ilock(f2->ip);\n')],
  ['locals for the inodes (right)', edit(edit(edit(answer, F, '  begin_op();\n', '  struct inode *ip1 = f1->ip, *ip2 = f2->ip;\n  begin_op();\n'), F, W1, '  ilock(ip1);\n  int r1 = writei(ip1, 1, p,\n    f1->off, n);\n  if(r1 > 0)\n    f1->off += r1;\n  iunlock(ip1);\n'), F, W2, '  ilock(ip2);\n  int r2 = writei(ip2, 1, p,\n    f2->off, n);\n  if(r2 > 0)\n    f2->off += r2;\n  iunlock(ip2);\n')],
  ['one local reused (right)', edit(edit(edit(answer, F, '  begin_op();\n', '  struct inode *ip;\n  begin_op();\n'), F, W1, '  ip = f1->ip;\n  ilock(ip);\n  int r1 = writei(ip, 1, p,\n    f1->off, n);\n  if(r1 > 0)\n    f1->off += r1;\n  iunlock(ip);\n'), F, W2, '  ip = f2->ip;\n  ilock(ip);\n  int r2 = writei(ip, 1, p,\n    f2->off, n);\n  if(r2 > 0)\n    f2->off += r2;\n  iunlock(ip);\n')],
  ['the inode spaced differently in the lock and the write (right)', edit(answer, F, W1, '  ilock(f1->ip);\n  int r1 = writei(f1 -> ip, 1, p,\n    f1->off, n);\n  if(r1 > 0)\n    f1->off += r1;\n  iunlock( f1 ->ip );\n')],
  ['the second write under the first file\u2019s lock, spaced', edit(edit(answer, F, '  ilock(f2->ip);\n', '  ilock(f1 -> ip);\n'), F, '  iunlock(f2->ip);\n', '  iunlock(f1 -> ip);\n')],
  ['user_src 0', edit(answer, F, 'writei(f1->ip, 1, p,', 'writei(f1->ip, 0, p,')],
];
