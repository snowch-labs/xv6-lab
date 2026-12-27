// SPDX-License-Identifier: MIT
// The breaks of lesson 3.2's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['sbrk(5000), one byte too few', ['sbrk(8192)', 'sbrk(5000)']],
  ['sbrk(4097)', ['sbrk(8192)', 'sbrk(4097)']],
  ['sbrk(4096 + 1)', ['sbrk(8192)', 'sbrk(4096 + 1)']],
  ['sbrk(4096 + 905), just enough', ['sbrk(8192)', 'sbrk(4096 + 905)']],
  ['sbrk(5001), just enough', ['sbrk(8192)', 'sbrk(5001)']],
  ['sbrk(4096) as given', ['sbrk(8192)', 'sbrk(4096)']],
  ['sbrk(4096) twice', ['  char *p = sbrk(8192);\n', '  char *p = sbrk(4096);\n  sbrk(4096);\n']],
  ['p[4095] in place of p[5000]', ["p[5000] = 'z'", "p[4095] = 'z'"]],
  ['p[0] shown', ['p[5000]);', 'p[0]);']],
  ['p[9000] written, p[5000] shown', ["p[5000] = 'z'", "p[9000] = 'z'"]],
  ['sbrk(100000)', ['sbrk(8192)', 'sbrk(100000)']],
  ...COMMON,
]);
