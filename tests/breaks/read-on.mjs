// SPDX-License-Identifier: MIT
// The breaks of lesson 4.2's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['no read in the loop', ['    n = read(fd, buf, 100);\n', '']],
  ['read in the loop above the add', ['    total = total + n;\n    n = read(fd, buf, 100);\n', '    n = read(fd, buf, 100);\n    total = total + n;\n']],
  ['the add after the loop', ['    total = total + n;\n    n = read(fd, buf, 100);\n  }\n', '    n = read(fd, buf, 100);\n  }\n  total = total + n;\n']],
  ['while (n == 100)', ['while (n > 0)', 'while (n == 100)']],
  ['while (n >= 0)', ['while (n > 0)', 'while (n >= 0)']],
  ['a loop of 21 reads', ['  int n = read(fd, buf, 100);\n  while (n > 0) {\n    total = total + n;\n    n = read(fd, buf, 100);\n  }\n', '  for (int i = 0; i < 21; i++) {\n    int n = read(fd, buf, 100);\n    total = total + n;\n  }\n']],
  ['a while loop with the read in its test', ['  int n = read(fd, buf, 100);\n  while (n > 0) {\n    total = total + n;\n    n = read(fd, buf, 100);\n  }\n', '  int n;\n  while ((n = read(fd, buf, 100)) > 0)\n    total = total + n;\n']],
  ['total += n', ['total = total + n;', 'total += n;']],
  ['two reads, no loop', ['  while (n > 0) {\n    total = total + n;\n    n = read(fd, buf, 100);\n  }\n', '  total = total + n;\n  n = read(fd, buf, 100);\n  total = total + n;\n']],
  ['total = n', ['total = total + n;', 'total = n;']],
  ['the number typed', ['printf("%d bytes\\n", total)', 'printf("2059 bytes\\n")']],
  ['read(fd, buf, 99) in the loop', ['    n = read(fd, buf, 100);\n', '    n = read(fd, buf, 99);\n']],
  ['the brace of the while on its own line', ['  while (n > 0) {\n', '  while (n > 0)\n  {\n']],
  ['printf in the loop', ['    n = read(fd, buf, 100);\n  }\n  printf("%d bytes\\n", total);\n', '    n = read(fd, buf, 100);\n    printf("%d bytes\\n", total);\n  }\n']],
  ['printf below exit(0)', ['  printf("%d bytes\\n", total);\n  exit(0);\n', '  exit(0);\n  printf("%d bytes\\n", total);\n']],
  ...COMMON,
]);
