// SPDX-License-Identifier: MIT
// The breaks of lesson 6.4's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['wait before kill', ['  kill(pid);\n  wait(&s);\n', '  wait(&s);\n  kill(pid);\n']],
  ['no kill', ['  kill(pid);\n', '']],
  ['kill(0)', ['kill(pid)', 'kill(0)']],
  ['kill(pid + 1)', ['kill(pid)', 'kill(pid + 1)']],
  ['kill twice (right)', ['  kill(pid);\n', '  kill(pid);\n  kill(pid);\n']],
  ['kill above int s (right)', ['  int s;\n  kill(pid);\n', '  kill(pid);\n  int s;\n']],
  ['a sleep before kill (right)', ['  kill(pid);\n', '  sleep(2);\n  kill(pid);\n']],
  ['wait(0), and s shown', ['  wait(&s);\n', '  s = 0;\n  wait(0);\n']],
  ['printf before wait', ['  wait(&s);\n  printf("ended with %d\\n", s);\n', '  printf("ended with %d\\n", s);\n  wait(&s);\n']],
  ['exit(-1) in the child', ['    for (;;)\n      ;\n', '    exit(-1);\n    for (;;)\n      ;\n']],
  ['no loop in the child', ['    for (;;)\n      ;\n', '    sleep(100);\n']],
  ['the number typed', ['printf("ended with %d\\n", s)', 'printf("ended with -1\\n")']],
  ['the child on one line (right)', ['  if (pid == 0) {\n    for (;;)\n      ;\n  }\n', '  if (pid == 0) { for (;;) ; }\n']],
  ['a dead exit after the loop (right)', ['      ;\n  }\n', '      ;\n    exit(0);\n  }\n']],
  ['braces for the loop (right)', ['    for (;;)\n      ;\n', '    for (;;) { }\n']],
  ['tabs for the child (right)', ['  if (pid == 0) {\n    for (;;)\n      ;\n  }\n', '\tif (pid == 0) {\n\t\tfor (;;)\n\t\t\t;\n\t}\n']],
  ['exit(-1) in the child, a line before the loop, no kill', ['    for (;;)\n      ;\n  }\n  int s;\n  kill(pid);\n', '    exit(-1);\n    sleep(1);\n    for (;;)\n      ;\n  }\n  int s;\n']],
  ['a comment on kill (right)', ['  kill(pid);\n', '  kill(pid); // end the child\n']],
  ['printf below exit', ['  printf("ended with %d\\n", s);\n  exit(0);\n', '  exit(0);\n  printf("ended with %d\\n", s);\n']],
  ...COMMON,
]);
