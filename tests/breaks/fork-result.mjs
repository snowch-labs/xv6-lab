// SPDX-License-Identifier: MIT
// The breaks of lesson 2.2's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ...['pid != 0', 'pid > 0', 'pid', '!pid', 'pid = 0', '0 == pid', 'pid == 4', 'pid == 3'].map(check => [`if (${check})`, ['pid == 0', check]]),
  ['4 typed in', ['%d\\n", getpid())', '%d\\n", 4)']],
  ['I am 4 typed into the text', ['"I am %d\\n", getpid()', '"I am 4\\n"']],
  ['pid shown in place of getpid()', ['getpid())', 'pid)']],
  ['no braces', ['  if (pid == 0) {\n    printf("I am %d\\n", getpid());\n  }\n', '  if (pid == 0)\n    printf("I am %d\\n", getpid());\n']],
  ['fork() in the if, no pid', ['  int pid = fork();\n  if (pid == 0) {', '  if (fork() == 0) {']],
  ['no fork', ['  int pid = fork();\n', '  int pid = 0;\n']],
  ['the child returns from main, only the child runs on', ['    printf("I am %d\\n", getpid());\n  }\n', '    printf("I am %d\\n", getpid());\n    return 0;\n  }\n']],
  ['the parent exits first, no exit at the end of main', ['  if (pid == 0) {\n    printf("I am %d\\n", getpid());\n  }\n  exit(0);\n}', '  if (pid != 0) {\n    exit(0);\n  }\n  printf("I am %d\\n", getpid());\n}']],
  ['the example pasted in', ['printf("I am %d\\n", getpid());', 'printf("I am the child\\n");']],
  ...COMMON,
]);
