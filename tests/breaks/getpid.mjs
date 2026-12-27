// SPDX-License-Identifier: MIT
// The breaks of lesson 1.3's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['the number 3 typed in', ['%d\\n", getpid())', '%d\\n", 3)']],
  ['3 typed into the text', ['"my number is %d\\n", getpid()', '"my number is 3\\n"']],
  ['getpid without brackets', ['getpid())', 'getpid)']],
  ['Getpid with a capital', ['getpid()', 'Getpid()']],
  ['getpid() + 1', ['getpid())', 'getpid() + 1)']],
  ['%x in place of %d', ['%d', '%x']],
  ['no %d', ['is %d\\n"', 'is \\n"']],
  ['getpid() on its own line, nothing after the text', ['  printf("my number is %d\\n", getpid());', '  getpid();\n  printf("my number is %d\\n");']],
  ['no \\n', ['%d\\n"', '%d"']],
  ['a quotation mark lost', ['%d\\n",', '%d\\n,']],
  ['the example pasted in', ['printf("my number is %d\\n", getpid());', 'printf("%d\\n", getpid());\n  printf("%d\\n", getpid());']],
  ...COMMON,
]);
