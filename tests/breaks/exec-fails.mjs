// SPDX-License-Identifier: MIT
// The breaks of lesson 2.6's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['exit(0) in place of exit(1)', ['  exit(1);\n', '  exit(0);\n']],
  ['no exit(1)', ['  exit(1);\n', '']],
  ['exit(2)', ['  exit(1);\n', '  exit(2);\n']],
  ['the printf before exec', ['  exec("ehco", argv);\n  printf("cannot run ehco\\n");\n', '  printf("cannot run ehco\\n");\n  exec("ehco", argv);\n']],
  ['exit(1) before exec', ['  exec("ehco", argv);\n  printf("cannot run ehco\\n");\n  exit(1);\n', '  exit(1);\n  exec("ehco", argv);\n  printf("cannot run ehco\\n");\n']],
  ['echo spelt right', ['"ehco", "hi"', '"echo", "hi"']],
  ['exec removed', ['  exec("ehco", argv);\n', '']],
  ['if (exec(...) < 0)', ['  exec("ehco", argv);\n  printf("cannot run ehco\\n");\n  exit(1);\n', '  if (exec("ehco", argv) < 0) {\n    printf("cannot run ehco\\n");\n    exit(1);\n  }\n']],
  ['cannot run echo, misspelt the other way', ['cannot run ehco', 'cannot run echo']],
  ['the example pasted in', ['  exec("ehco", argv);\n  printf("cannot run ehco\\n");\n', '  exec("nosuch", argv);\n  printf("exec failed\\n");\n']],
  ...COMMON,
]);
