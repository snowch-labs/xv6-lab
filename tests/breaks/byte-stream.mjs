// SPDX-License-Identifier: MIT
// The breaks of lesson 5.3's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['only the second read of 2', ['  int n = read(fds[0], buf, 2);\n', '  int n = read(fds[0], buf, 10);\n']],
  ['only the first read of 2', ['  n = read(fds[0], buf, 2);\n', '  n = read(fds[0], buf, 10);\n']],
  ['reads of 1', ['  int n = read(fds[0], buf, 2);\n', '  int n = read(fds[0], buf, 1);\n'], ],
  ['reads of 4', ['  int n = read(fds[0], buf, 2);\n', '  int n = read(fds[0], buf, 4);\n']],
  ['reads of 3 and 10', ['  int n = read(fds[0], buf, 2);\n  write(1, buf, n);\n  write(1, "\\n", 1);\n  n = read(fds[0], buf, 2);\n', '  int n = read(fds[0], buf, 3);\n  write(1, buf, n);\n  write(1, "\\n", 1);\n  n = read(fds[0], buf, 10);\n']],
  ['one write of both words', ['  write(fds[1], "ab", 2);\n  write(fds[1], "cd", 2);\n', '  write(fds[1], "abcd", 4);\n']],
  ['the words typed', ['  write(1, buf, n);\n', '  write(1, "ab", 2);\n']],
  ['printf of the words', ['  int n = read(fds[0], buf, 2);\n  write(1, buf, n);\n  write(1, "\\n", 1);\n  n = read(fds[0], buf, 2);\n  write(1, buf, n);\n  write(1, "\\n", 1);\n', '  printf("ab\\ncd\\n");\n']],
  ['a line end written into the pipe', ['"ab", 2', '"ab\\n", 3']],
  ['the second write of buf below exit', ['  n = read(fds[0], buf, 2);\n  write(1, buf, n);\n  write(1, "\\n", 1);\n  exit(0);\n', '  n = read(fds[0], buf, 2);\n  write(1, "\\n", 1);\n  exit(0);\n  write(1, buf, n);\n']],
  ['other spaces in the reads', ['read(fds[0], buf, 2)', 'read( fds[0], buf, 2 )']],
  ['printf of the last line end', ['  write(1, buf, n);\n  write(1, "\\n", 1);\n  exit(0);\n', '  write(1, buf, n);\n  printf("\\n");\n  exit(0);\n']],
  ...COMMON,
]);
