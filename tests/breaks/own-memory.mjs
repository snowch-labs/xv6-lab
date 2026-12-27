// SPDX-License-Identifier: MIT
// The breaks of lesson 2.4's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['5 typed in', ['%d\\n", status)', '%d\\n", 5)']],
  ['2 + 3 in the printf', ['%d\\n", status)', '%d\\n", 2 + 3)']],
  ['sum shown, exit(sum) kept', ['%d\\n", status)', '%d\\n", sum)']],
  ['exit(0) in the child, status shown', ['exit(sum)', 'exit(0)']],
  ['exit(5) typed in the child', ['exit(sum)', 'exit(5)']],
  ['the sum worked out in the parent', ['  wait(&status);\n', '  wait(&status);\n  sum = 2 + 3;\n']],
  ['wait(0), status shown', ['wait(&status)', 'wait(0)']],
  ['exit(sum) after the braces', ['    exit(sum);\n  }\n', '  }\n  exit(sum);\n']],
  ['no fork', ['  if (fork() == 0) {', '  if (0 == 0) {']],
  ...COMMON,
]);
