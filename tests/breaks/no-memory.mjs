// SPDX-License-Identifier: MIT
// The breaks of lesson 3.5's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

const CHECK = '  if (p == (char *)-1) {\n    printf("no memory\\n");\n    exit(1);\n  }\n';
export default answer => edited(answer, [
  ['the check against 0', ['p == (char *)-1', 'p == 0']],
  ['the check p < 0', ['p == (char *)-1', 'p < 0']],
  ['the check p == -1', ['p == (char *)-1', 'p == -1']],
  ['the check (int)p < 0, no exit(1)', [`${CHECK}`, '  if ((int)p < 0)\n    printf("no memory\\n");\n']],
  ['the check p <= -1', ['p == (char *)-1', 'p <= -1']],
  ['the check (int)p == -1', ['p == (char *)-1', '(int)p == -1']],
  ['no exit(1) in the check', ['    exit(1);\n', '']],
  ['exit(0) in the check', ['    exit(1);\n', '    exit(0);\n']],
  ['the check below p[0]', [`${CHECK}  p[0] = 'a';\n`, `  p[0] = 'a';\n${CHECK}`]],
  ['no braces: exit(1) always', [CHECK, '  if (p == (char *)-1)\n    printf("no memory\\n");\n  exit(1);\n']],
  ['done in the check', ['printf("no memory\\n")', 'printf("done\\n")']],
  ['sbrk(4096) in place of 100000000', ['100000000', '4096']],
  ['No memory in capitals', ['"no memory\\n"', '"No memory\\n"']],
  ['exit(1) before printf', ['    printf("no memory\\n");\n    exit(1);\n', '    exit(1);\n    printf("no memory\\n");\n']],
  ['else around the rest', [`  }\n  p[0] = 'a';\n  printf("done\\n");\n`, `  } else {\n    p[0] = 'a';\n    printf("done\\n");\n  }\n`]],
  ...COMMON,
]);
