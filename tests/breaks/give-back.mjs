// SPDX-License-Identifier: MIT
// The breaks of lesson 3.3's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['sbrk(-4096) deleted', ['  sbrk(-4096);\n', '']],
  ['sbrk(-4096) first', ['  char *p = sbrk(4096);\n', '  sbrk(-4096);\n  char *p = sbrk(4096);\n']],
  ['sbrk(-4096) above the letters', ["  p[0] = 'o';\n", "  sbrk(-4096);\n  p[0] = 'o';\n"]],
  ['given back, then asked for again', ['  write(1, p, 3);\n  sbrk(-4096);\n', '  sbrk(-4096);\n  p = sbrk(4096);\n  write(1, p, 3);\n  sbrk(-4096);\n']],
  ['sbrk(4096) in place of sbrk(-4096)', ['sbrk(-4096)', 'sbrk(4096)']],
  ['sbrk(-1)', ['sbrk(-4096)', 'sbrk(-1)']],
  ['printf of a text', ['write(1, p, 3)', 'printf("ok\\n")']],
  ['write of 1 byte', ['write(1, p, 3)', 'write(1, p, 1)']],
  ...COMMON,
]);
