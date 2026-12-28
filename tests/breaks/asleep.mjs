// SPDX-License-Identifier: MIT
// The breaks of lesson 6.3's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

const LOOP = '  while (wait(&s) != a)\n    ;\n';
export default answer => edited(answer, [
  ['one wait', [LOOP, '  wait(&s);\n']],
  ['two waits', [LOOP, '  wait(&s);\n  wait(&s);\n']],
  ['if and a second wait (right)', [LOOP, '  if (wait(&s) != a)\n    wait(&s);\n']],
  ['braces for the loop (right)', [LOOP, '  while (wait(&s) != a) {\n  }\n']],
  ['a pid variable (right)', [LOOP, '  int pid = wait(&s);\n  while (pid != a)\n    pid = wait(&s);\n']],
  ['== in place of !=', ['!= a', '== a']],
  ['the loop never stops', ['!= a', '!= 99']],
  ['wait(0) in the loop', ['wait(&s) != a', 'wait(0) != a']],
  ['no ; below the loop', ['  while (wait(&s) != a)\n    ;\n  printf', '  while (wait(&s) != a)\n  printf']],
  ['a comment on the loop (right)', [LOOP, '  // until a has ended\n' + LOOP]],
  ['the number typed', ['printf("a: %d\\n", s)', 'printf("a: 1\\n")']],
  ['no sleep in a', ['    sleep(5);\n', '']],
  ['exit(3) in a', ['exit(1)', 'exit(3)']],
  ['printf below exit', ['  printf("a: %d\\n", s);\n  exit(0);\n', '  exit(0);\n  printf("a: %d\\n", s);\n']],
  ...COMMON,
]);
