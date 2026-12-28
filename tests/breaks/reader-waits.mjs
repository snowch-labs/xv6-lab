// SPDX-License-Identifier: MIT
// The breaks of lesson 5.4's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

const LOOP = '  while (n > 0) {\n    total = total + n;\n    n = read(fds[0], buf, 10);\n  }\n';
export default answer => edited(answer, [
  ['no read in the loop', ['    n = read(fds[0], buf, 10);\n  }\n', '  }\n']],
  ['read in the loop above the add', ['    total = total + n;\n    n = read(fds[0], buf, 10);\n', '    n = read(fds[0], buf, 10);\n    total = total + n;\n']],
  ['the add after the loop', [LOOP, '  while (n > 0) {\n    n = read(fds[0], buf, 10);\n  }\n  total = total + n;\n']],
  ['three reads, no loop', [LOOP, '  total = total + n;\n  n = read(fds[0], buf, 10);\n  total = total + n;\n  n = read(fds[0], buf, 10);\n  total = total + n;\n']],
  ['a for loop of 3 reads', ['  int n = read(fds[0], buf, 10);\n' + LOOP, '  for (int j = 0; j < 3; j++) {\n    int n = read(fds[0], buf, 10);\n    total = total + n;\n  }\n']],
  ['a for loop of 3 reads, with the child\'s i < 3', ['  int n = read(fds[0], buf, 10);\n' + LOOP, '  for (int i = 0; i < 3; i++) {\n    int n = read(fds[0], buf, 10);\n    total = total + n;\n  }\n']],
  ['a loop that reads but adds once', [LOOP, '  total = total + n;\n  while (n > 0) {\n    n = read(fds[0], buf, 10);\n  }\n']],
  ['while (n >= 0)', ['while (n > 0)', 'while (n >= 0)']],
  ['while (n == 2)', ['while (n > 0)', 'while (n == 2)']],
  ['no close of the write end', ['  close(fds[1]);\n', '']],
  ['the close after the loop', ['  close(fds[1]);\n  int total = 0;\n  int n = read(fds[0], buf, 10);\n' + LOOP, '  int total = 0;\n  int n = read(fds[0], buf, 10);\n' + LOOP + '  close(fds[1]);\n']],
  ['a read of 100 bytes', ['int n = read(fds[0], buf, 10);', 'int n = read(fds[0], buf, 100);']],
  ['the number typed', ['printf("%d bytes\\n", total)', 'printf("6 bytes\\n")']],
  ['total += n', ['total = total + n;', 'total += n;']],
  ['the read in the test of the while', ['  int n = read(fds[0], buf, 10);\n' + LOOP, '  int n;\n  while ((n = read(fds[0], buf, 10)) > 0)\n    total = total + n;\n']],
  ['printf below exit', ['  printf("%d bytes\\n", total);\n  exit(0);\n', '  exit(0);\n  printf("%d bytes\\n", total);\n']],
  ['i < 4 in the child', ['i < 3', 'i < 4']],
  ['the brace of the while on its own line', ['  while (n > 0) {\n', '  while (n > 0)\n  {\n']],
  ['a comment after the brace of the child\'s loop', ['    for (int i = 0; i < 3; i++) {\n', '    for (int i = 0; i < 3; i++) { // three pieces\n']],
  ['a for loop of 3 reads at the child\'s indent', ['  int n = read(fds[0], buf, 10);\n' + LOOP, '    for (int i = 0; i < 3; i++) {\n    int n = read(fds[0], buf, 10);\n    total = total + n;\n  }\n']],
  ['a for loop of 3 reads in a block', ['  int n = read(fds[0], buf, 10);\n' + LOOP, '  {\n    for (int i = 0; i < 3; i++) {\n      int n = read(fds[0], buf, 10);\n      total = total + n;\n    }\n  }\n']],
  ...COMMON,
]);
