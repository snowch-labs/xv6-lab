// SPDX-License-Identifier: MIT
// The breaks of lesson 4.1's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['no close', ['    close(fd);\n', '']],
  ['close after the loop', ['    close(fd);\n  }\n', '  }\n  close(fd);\n']],
  ['close above n++', ['    n++;\n    close(fd);\n', '    close(fd);\n    n++;\n']],
  ['close above the check', ['    int fd = open("README", 0);\n', '    int fd = open("README", 0);\n    close(fd);\n']],
  ['close(3)', ['close(fd)', 'close(3)']],
  ['close only in the if, after exit(1)', ['      exit(1);\n    }\n    n++;\n    close(fd);\n', '      exit(1);\n      close(fd);\n    }\n    n++;\n']],
  ['the check fd == -1', ['fd < 0', 'fd == -1']],
  ['the check gone', ['    if (fd < 0) {\n      printf("open failed\\n");\n      exit(1);\n    }\n', '']],
  ['the check emptied, no close', ['      printf("open failed\\n");\n      exit(1);\n    }\n    n++;\n    close(fd);\n', '    }\n    n++;\n']],
  ['continue in the check, no close', ['      printf("open failed\\n");\n      exit(1);\n    }\n    n++;\n    close(fd);\n', '      continue;\n    }\n    n++;\n']],
  ['no printf of open failed, no close', ['      printf("open failed\\n");\n      exit(1);\n    }\n    n++;\n    close(fd);\n', '      exit(1);\n    }\n    n++;\n']],
  ['no exit(1)', ['      exit(1);\n', '']],
  ['i < 13', ['i < 20', 'i < 13']],
  ['the count typed', ['printf("opened %d times\\n", n)', 'printf("opened 20 times\\n")']],
  ['open once, above the loop', ['  for (int i = 0; i < 20; i++) {\n    int fd = open("README", 0);\n', '  int fd = open("README", 0);\n  for (int i = 0; i < 20; i++) {\n']],
  ['n++ twice', ['    n++;\n', '    n++;\n    n++;\n']],
  ['the braces of the for on their own line', ['  for (int i = 0; i < 20; i++) {\n', '  for (int i = 0; i < 20; i++)\n  {\n']],
  ['a comment in the loop', ['    n++;\n', '    n++; // one more\n']],
  ['printf below exit(0)', ['  printf("opened %d times\\n", n);\n  exit(0);\n', '  exit(0);\n  printf("opened %d times\\n", n);\n']],
  ['exit(2) in the check, no close', ['      exit(1);\n    }\n    n++;\n    close(fd);\n', '      exit(2);\n    }\n    n++;\n']],
  ...COMMON,
]);
