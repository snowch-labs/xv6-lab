// SPDX-License-Identifier: MIT
// The breaks of lesson 3.1's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['sbrk(0) above sbrk(4096), p from sbrk(0)', ['  char *p = sbrk(4096);\n', '  char *p = sbrk(0);\n  sbrk(4096);\n']],
  ['sbrk(4096) kept, p from sbrk(4096) too', ['  char *p = sbrk(4096);\n', '  sbrk(4096);\n  char *p = sbrk(4096);\n']],
  ['sbrk(0) only', ['sbrk(4096)', 'sbrk(0)']],
  ['sbrk(3)', ['sbrk(4096)', 'sbrk(3)']],
  ['p from sbrk(0) minus 4096', ['  char *p = sbrk(4096);\n', '  sbrk(4096);\n  char *p = sbrk(0) - 4096;\n']],
  ['write of 1 byte', ['write(1, p, 3)', 'write(1, p, 1)']],
  ['write of a text', ['write(1, p, 3)', 'write(1, "hi\\n", 3)']],
  ['printf of the bytes', ['write(1, p, 3);', 'printf("%c%c\\n", p[0], p[1]);']],
  ['h in capitals', ["'h'", "'H'"]],
  ['p[3] in place of p[2]', ["p[2] = '\\n'", "p[3] = '\\n'"]],
  ['write below exit(0)', ['  write(1, p, 3);\n  exit(0);\n', '  exit(0);\n  write(1, p, 3);\n']],
  ...COMMON,
]);
