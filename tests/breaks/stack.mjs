// SPDX-License-Identifier: MIT
// The breaks of lesson 9.2's answer beyond the ones that every lesson gets. The lines of entry.S are
// indented by eight spaces, so the script deletes, doubles and swaps none of them: they are here.
import {edited} from './common.mjs';

const LINES = ['        la sp, stack0\n', '        li a0, 1024*4\n', '        csrr a1, mhartid\n', '        addi a1, a1, 1\n', '        mul a0, a0, a1\n', '        add sp, sp, a0\n'];
const ALL = LINES.join('');
export default answer => edited(answer, [
  ...LINES.map((line, i) => [`line ${i + 1} deleted`, [ALL, LINES.filter((_, j) => j !== i).join('')]]),
  ...LINES.map((line, i) => [`line ${i + 1} twice`, [ALL, LINES.flatMap((l, j) => j === i ? [l, l] : [l]).join('')]]),
  ...LINES.slice(0, -1).map((line, i) => [`lines ${i + 1} and ${i + 2} swapped`, [ALL, LINES.map((l, j) => j === i ? LINES[i + 1] : j === i + 1 ? LINES[i] : l).join('')]]),
  ['2 added, not 1', [LINES[3], '        addi a1, a1, 2\n']],
  ['1 added after the mul', [LINES[3] + LINES[4], LINES[4] + LINES[3]]],
  ['4096 added to sp, with no processor number', [ALL, LINES[0] + '        li a0, 4096\n' + LINES[5]]],
  ['the stack of 1024 bytes', [LINES[1], '        li a0, 1024\n']],
  ['1 added in other spaces', [LINES[3], '        addi a1,a1,1\n']],
  ['8192 in a0', [LINES[1], '        li a0, 4096*2\n']],
  ['4096 in a0, written as 4096', [LINES[1], '        li a0, 4096\n']],
  ['a comment after the addi', [LINES[3], '        addi a1, a1, 1 # one more\n']],
]);
