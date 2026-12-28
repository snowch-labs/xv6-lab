// SPDX-License-Identifier: MIT
// The breaks of lesson 3.6's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['wait in the loop and twice after it', ['    wait(0);\n  }\n', '    wait(0);\n  }\n  wait(0);\n  wait(0);\n']],
  ['wait above the if', ['    if (fork() == 0) {', '    wait(0);\n    if (fork() == 0) {']],
  ['wait(0) in the child too, the parent waits in the loop', ['      exit(0);\n    }\n    wait(0);\n', '      wait(0);\n      exit(0);\n    }\n    wait(0);\n']],
  ['wait in the child', ['      exit(0);\n    }\n    wait(0);\n', '      wait(0);\n      exit(0);\n    }\n']],
  ['sbrk(5000000)', ['sbrk(10000000)', 'sbrk(5000000)']],
  ['the loop runs once', ['i < 2', 'i < 1']],
  ['the child gives the memory back', ['        printf("got it\\n");\n', '        printf("got it\\n");\n      sbrk(-10000000);\n']],
  ['no exit in the child', ['      exit(0);\n', '']],
  ['if and else with braces in the child', ['      if (p == (char *)-1)\n        printf("no memory\\n");\n      else\n        printf("got it\\n");\n', '      if (p == (char *)-1) {\n        printf("no memory\\n");\n      } else {\n        printf("got it\\n");\n      }\n']],
  ['the children end with exit(1)', ['        printf("got it\\n");\n      exit(0);\n', '        printf("got it\\n");\n      exit(1);\n']],
  ['exit(1) in the no-memory branch, exit(0) last', ['      if (p == (char *)-1)\n        printf("no memory\\n");\n', '      if (p == (char *)-1) {\n        printf("no memory\\n");\n        exit(1);\n      }\n']],
  ...COMMON,
]);
