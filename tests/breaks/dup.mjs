// SPDX-License-Identifier: MIT
// The breaks of lesson 4.3's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['b from a second open', ['  int b = dup(a);\n', '  int b = open("log", how);\n']],
  ['b from an open of O_WRONLY only', ['  int b = dup(a);\n', '  int b = open("log", O_WRONLY);\n']],
  ['b = a', ['  int b = dup(a);\n', '  int b = a;\n']],
  ['b = 3', ['  int b = dup(a);\n', '  int b = 3;\n']],
  ['both writes through a', ['write(b, "two\\n", 4)', 'write(a, "two\\n", 4)']],
  ['one write of both lines', ['  write(a, "one\\n", 4);\n  write(b, "two\\n", 4);\n', '  write(a, "one\\ntwo\\n", 8);\n']],
  ['dup(a) after the first write', ['  int b = dup(a);\n  write(a, "one\\n", 4);\n', '  write(a, "one\\n", 4);\n  int b = dup(a);\n']],
  ['the writes swapped', ['  write(a, "one\\n", 4);\n  write(b, "two\\n", 4);\n', '  write(b, "two\\n", 4);\n  write(a, "one\\n", 4);\n']],
  ['printf of the lines', ['  write(1, buf, n);\n', '  printf("one\\ntwo\\n");\n']],
  ['write(1, buf, 20)', ['write(1, buf, n)', 'write(1, buf, 20)']],
  ['the open of r above the writes', ['  write(a, "one\\n", 4);\n  write(b, "two\\n", 4);\n  char buf[20];\n  int r = open("log", 0);\n', '  char buf[20];\n  int r = open("log", 0);\n  write(a, "one\\n", 4);\n  write(b, "two\\n", 4);\n']],
  ['b = dup(a) with spaces', ['  int b = dup(a);\n', '  int b = dup( a );\n']],
  ['write(1, ...) below exit(0)', ['  write(1, buf, n);\n  exit(0);\n', '  exit(0);\n  write(1, buf, n);\n']],
  ['no fcntl.h', ['#include "kernel/fcntl.h"\n', '']],
  ['no write(1, buf, n)', ['  write(1, buf, n);\n', '']],
  ['int b = 4', ['int b = dup(a);', 'int b = 4;']],
  ...COMMON,
]);
