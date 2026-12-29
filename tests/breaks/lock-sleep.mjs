// SPDX-License-Identifier: MIT
// The breaks of lesson 12.4's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const TYPE = '  static struct sleeplock one;\n', TAKE = '  acquiresleep(&one);\n', GIVE = '  releasesleep(&one);\n';
export default answer => edited(answer, [
  ['only the type changed', [TAKE + '  int r = fileread(f, p, n);\n' + GIVE, '  acquire(&one);\n  int r = fileread(f, p, n);\n  release(&one);\n']],
  ['the type as given', [TYPE, '  static struct spinlock one;\n']],
  ['release in place of releasesleep', [GIVE, '  release(&one);\n']],
  ['no lock', [TYPE + TAKE + '  int r = fileread(f, p, n);\n' + GIVE, '  int r = fileread(f, p, n);\n']],
  ['released before the read', [TAKE + '  int r = fileread(f, p, n);\n' + GIVE, TAKE + GIVE + '  int r = fileread(f, p, n);\n']],
  ['never released', [GIVE, '']],
  ['returned before the release', ['  int r = fileread(f, p, n);\n' + GIVE + '  return r;\n', '  return fileread(f, p, n);\n']],
]);
