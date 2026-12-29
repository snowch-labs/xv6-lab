// SPDX-License-Identifier: MIT
// The breaks of lesson 12.6's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const PAIR = '    int lo = from, hi = to;\n    if(lo > hi){\n      lo = to;\n      hi = from;\n    }\n';
const TAKES = '    acquiresleep(&lk[lo]);\n    yield();\n    acquiresleep(&lk[hi]);\n';
export default answer => edited(answer, [
  ['to first, then from', [PAIR + TAKES, '    acquiresleep(&lk[to]);\n    yield();\n    acquiresleep(&lk[from]);\n']],
  ['0, then 1, written out', [PAIR + TAKES, '    acquiresleep(&lk[0]);\n    yield();\n    acquiresleep(&lk[1]);\n']],
  ['the higher first', ['    if(lo > hi){\n', '    if(lo < hi){\n']],
  ['the swap only half done', ['      lo = to;\n      hi = from;\n', '      lo = to;\n']],
  ['one order by an if and else', [PAIR + TAKES, '    if(from < to){\n      acquiresleep(&lk[from]);\n      yield();\n      acquiresleep(&lk[to]);\n    } else {\n      acquiresleep(&lk[to]);\n      yield();\n      acquiresleep(&lk[from]);\n    }\n']],
  ['no yield', ['    yield();\n', '']],
  ['the first given back before the second', [TAKES, '    acquiresleep(&lk[lo]);\n    releasesleep(&lk[lo]);\n    yield();\n    acquiresleep(&lk[hi]);\n']],
  ['only one lock', ['    yield();\n    acquiresleep(&lk[hi]);\n', '    yield();\n']],
  ['the releases in the other order', ['    releasesleep(&lk[to]);\n    releasesleep(&lk[from]);\n', '    releasesleep(&lk[from]);\n    releasesleep(&lk[to]);\n']],
]);
