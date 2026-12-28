// SPDX-License-Identifier: MIT
// The breaks of lesson 3.2's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['given back and asked for again, as given', ['  write(1, p, 3);\n  sbrk(-4096);\n', '  sbrk(-4096);\n  p = sbrk(4096);\n  write(1, p, 3);\n']],
  ['sbrk(-4096) deleted', ['  sbrk(-4096);\n', '']],
  ['sbrk(-4096) above the letters', ["  p[0] = 'o';\n", "  sbrk(-4096);\n  p[0] = 'o';\n"]],
  ['the letters put into the new page', ['  write(1, p, 3);\n  sbrk(-4096);\n', "  sbrk(-4096);\n  p = sbrk(4096);\n  p[0] = 'o';\n  p[1] = 'k';\n  p[2] = '\\n';\n  write(1, p, 3);\n"]],
  ['write after sbrk(-4096), no new page', ['  write(1, p, 3);\n  sbrk(-4096);\n', '  sbrk(-4096);\n  write(1, p, 3);\n']],
  ['asked for again after write', ['  sbrk(-4096);\n', '  sbrk(-4096);\n  p = sbrk(4096);\n']],
  ['sbrk(-4096) twice', ['  sbrk(-4096);\n', '  sbrk(-4096);\n  sbrk(-4096);\n']],
  ['sbrk(4096) in place of sbrk(-4096)', ['sbrk(-4096)', 'sbrk(4096)']],
  ['printf of a text', ['write(1, p, 3)', 'printf("ok\\n")']],
  ['write of 1 byte', ['write(1, p, 3)', 'write(1, p, 1)']],
  ['write below exit(0)', ['  write(1, p, 3);\n  sbrk(-4096);\n  exit(0);\n', '  sbrk(-4096);\n  exit(0);\n  write(1, p, 3);\n']],
  ...COMMON,
]);
