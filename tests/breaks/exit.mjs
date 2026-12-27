// SPDX-License-Identifier: MIT
// The breaks of lesson 1.2's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['exit(0) after save', ['  printf("save\\n");\n', '  printf("save\\n");\n  exit(0);\n']],
  ['exit(1) after load', ['  printf("load\\n");\n', '  printf("load\\n");\n  exit(1);\n']],
  ['Exit with a capital', ['  exit(0);\n}', '  Exit(0);\n}']],
  ['exit() with no number', ['  exit(0);\n}', '  exit();\n}']],
  ['no semicolon after exit', ['  exit(0);\n}', '  exit(0)\n}']],
  ['quit before save', ['  printf("save\\n");\n  printf("quit\\n");', '  printf("quit\\n");\n  printf("save\\n");']],
  ['Save with a capital', ['"save', '"Save']],
  ['all three in one printf, exit, then save and quit', ['  printf("load\\n");\n  printf("save\\n");\n  printf("quit\\n");\n', '  printf("load\\nsave\\nquit\\n");\n  exit(0);\n  printf("save\\n");\n  printf("quit\\n");\n']],
  ['the example pasted in', ['  printf("load\\n");\n  printf("save\\n");\n  printf("quit\\n");\n', '  printf("one\\n");\n  exit(0);\n  printf("two\\n");\n']],
  ...COMMON,
]);
