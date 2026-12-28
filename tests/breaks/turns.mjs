// SPDX-License-Identifier: MIT
// The breaks of lesson 6.2's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

const WAITS = '  int s, t;\n  wait(&s);\n  wait(&t);\n  printf("got %d\\n", s + t);\n';
export default answer => edited(answer, [
  ['one wait', [WAITS, '  int s;\n  wait(&s);\n  printf("got %d\\n", s);\n']],
  ['one wait, and 1 added', [WAITS, '  int s;\n  wait(&s);\n  printf("got %d\\n", s + 1);\n']],
  ['both waits into s', [WAITS, '  int s;\n  wait(&s);\n  wait(&s);\n  printf("got %d\\n", s + s);\n']],
  ['the second wait with 0', ['  wait(&t);\n', '  wait(0);\n']],
  ['the number typed', ['printf("got %d\\n", s + t)', 'printf("got 3\\n")']],
  ['t + s (right)', ['s + t', 't + s']],
  ['two lines for the variables (right)', ['  int s, t;\n', '  int s;\n  int t;\n']],
  ['a sum variable (right)', ['  printf("got %d\\n", s + t);\n', '  int sum = s + t;\n  printf("got %d\\n", sum);\n']],
  ['three waits (right)', ['  wait(&t);\n', '  wait(&t);\n  wait(0);\n']],
  ['printf between the waits', ['  wait(&t);\n  printf("got %d\\n", s + t);\n', '  printf("got %d\\n", s + t);\n  wait(&t);\n']],
  ['a comment on the waits (right)', ['  wait(&s);\n', '  // one for each child\n  wait(&s);\n']],
  ['no sleep in the first child', ['    sleep(2);\n', '']],
  ['exit(3) in the first child', ['exit(1)', 'exit(3)']],
  ['exit(1) in the second child', ['    exit(2);\n', '    exit(1);\n']],
  ['the second child without exit', ['  if (fork() == 0)\n    exit(2);\n', '  fork();\n']],
  ['printf below exit', ['  printf("got %d\\n", s + t);\n  exit(0);\n', '  exit(0);\n  printf("got %d\\n", s + t);\n']],
  ...COMMON,
]);
