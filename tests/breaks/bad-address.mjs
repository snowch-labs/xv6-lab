// SPDX-License-Identifier: MIT
// The breaks of lesson 3.3's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

const TEST = '  if (status != 0) {\n    printf("child failed\\n");\n  } else {\n    printf("child ok\\n");\n  }\n';
export default answer => edited(answer, [
  ['wait(0), the test kept', ['wait(&status)', 'wait(0)']],
  ['no else: both lines', [TEST, '  if (status != 0) {\n    printf("child failed\\n");\n  }\n  printf("child ok\\n");\n']],
  ['while in place of if: the parent never ends', [TEST, '  while (status != 0) {\n    printf("child failed\\n");\n  }\n']],
  ['always child failed', [TEST, '  printf("child failed\\n");\n']],
  ['the test status == -1', ['status != 0', 'status == -1']],
  ['the test status < 0', ['status != 0', 'status < 0']],
  ['the test status == 0, the lines swapped', ['status != 0', 'status == 0']],
  ['the test before wait', [`  wait(&status);\n${TEST}`, `${TEST}  wait(&status);\n`]],
  ['no exit in the child', ['    exit(0);\n  }\n  wait(&status);', '  }\n  wait(&status);']],
  ['return 0 in the child', ['    exit(0);\n  }\n  wait(&status);', '    return 0;\n  }\n  wait(&status);']],
  ['sbrk(8192) in the child', ['sbrk(4096)', 'sbrk(8192)']],
  ['sbrk(2 * 4096) in the child', ['sbrk(4096)', 'sbrk(2 * 4096)']],
  ['p[ 5000 ] with spaces', ["p[5000] = 'z'", "p[ 5000 ] = 'z'"]],
  ['p[100] in the child', ['p[5000]', 'p[100]']],
  ['child failed in capitals', ['"child failed\\n"', '"Child failed\\n"']],
  ['int r = wait(&status), a wrong test', ['  wait(&status);\n  if (status != 0) {\n', '  int r = wait(&status);\n  if (r < 0) {\n']],
  ...COMMON,
]);
