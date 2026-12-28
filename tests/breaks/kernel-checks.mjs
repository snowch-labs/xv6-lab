// SPDX-License-Identifier: MIT
// The breaks of lesson 3.4's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['end, as given', ['write(1, p, 3)', 'write(1, end, 3)']],
  ['end - 4096', ['write(1, p, 3)', 'write(1, end - 4096, 3)']],
  ['p + 4096', ['write(1, p, 3)', 'write(1, p + 4096, 3)']],
  ['the address 0x40000000', ['write(1, p, 3)', 'write(1, (char *)0x40000000, 3)']],
  ['write of a text', ['write(1, p, 3)', 'write(1, "ok\\n", 3)']],
  ['write of 1 byte', ['write(1, p, 3)', 'write(1, p, 1)']],
  ['sbrk(0) only', ['sbrk(4096)', 'sbrk(0)']],
  ['write below exit(0)', ['  write(1, p, 3);\n  exit(0);\n', '  exit(0);\n  write(1, p, 3);\n']],
  ...COMMON,
]);
