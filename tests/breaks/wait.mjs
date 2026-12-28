// SPDX-License-Identifier: MIT
// The breaks of lesson 2.3's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['3 typed in', ['%d\\n", status)', '%d\\n", 3)']],
  ['child ended with 3 typed into the text', ['"child ended with %d\\n", status', '"child ended with 3\\n"']],
  ['wait(0) in place of wait(&status)', ['wait(&status)', 'wait(0)']],
  ['wait(status) without &', ['wait(&status)', 'wait(status)']],
  ['wait twice', ['  wait(&status);\n', '  wait(&status);\n  wait(&status);\n']],
  ['pid shown in place of status', ['%d\\n", status)', '%d\\n", pid)']],
  ['the child ends with exit(0)', ['exit(3)', 'exit(0)']],
  ['no braces around exit(3)', ['  if (pid == 0) {\n    exit(3);\n  }\n', '  if (pid == 0)\n    exit(3);\n']],
  ['the child also prints', ['    exit(3);\n', '    printf("child ended with 3\\n");\n    exit(3);\n']],
  ['int status; without = 0', ['int status = 0;', 'int status;']],
  ['exit( 3 ) with spaces, the number typed', ['    exit(3);\n  }\n  int status = 0;\n  wait(&status);\n  printf("child ended with %d\\n", status);\n', '    exit( 3 );\n  }\n  int status = 0;\n  wait(&status);\n  printf("child ended with 3\\n");\n']],
  ...COMMON,
]);
