// SPDX-License-Identifier: MIT
// The breaks of lesson 1.4's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ...['fd < 0', 'fd <= -1', 'fd != 0', 'fd == 1', 'fd == 3', 'fd < 1', 'fd > 0', 'fd = -1', '-1 == fd', 'fd == - 1', 'fd', 'fd != 3', '1'].map(check => [`if (${check})`, ['fd == -1', check]]),
  ['README in place of notes', ['"notes", 0', '"README", 0']],
  ['the check deleted, no notes shown always', ['  if (fd == -1) {\n    printf("no notes\\n");\n    exit(0);\n  }\n  printf("notes are open\\n");\n', '  printf("no notes\\n");\n']],
  ['notes are open changed to no notes', ['"notes are open\\n"', '"no notes\\n"']],
  ['exit(-1) in the braces', ['    exit(0);\n', '    exit(-1);\n']],
  ['no exit in the braces', ['    exit(0);\n', '']],
  ['no braces', ['  if (fd == -1) {\n    printf("no notes\\n");\n    exit(0);\n  }\n', '  if (fd == -1)\n    printf("no notes\\n");\n']],
  ['a quotation mark lost', ['"notes", 0', '"notes, 0']],
  ['the example pasted in', ['  int fd = open("notes", 0);', '  int fd = open("nosuch", 0);\n  printf("%d\\n", fd);']],
  ...COMMON,
]);
