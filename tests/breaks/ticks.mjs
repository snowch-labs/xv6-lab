// SPDX-License-Identifier: MIT
// The breaks of lesson 6.1's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

const TEST = '  if (t1 - t0 >= 5)\n    printf("waited enough\\n");\n  else\n    printf("too soon\\n");\n';
export default answer => edited(answer, [
  ['more than 5', ['t1 - t0 >= 5', 't1 - t0 > 5']],
  ['not 5', ['t1 - t0 >= 5', 't1 - t0 != 5']],
  ['exactly 6', ['t1 - t0 >= 5', 't1 - t0 == 6']],
  ['at least 0', ['t1 - t0 >= 5', 't1 - t0 >= 0']],
  ['more than 4 (right)', ['t1 - t0 >= 5', 't1 - t0 > 4']],
  ['5 <= t1 - t0 (right)', ['t1 - t0 >= 5', '5 <= t1 - t0']],
  ['no spaces (right)', ['t1 - t0 >= 5', 't1-t0>=5']],
  ['t1 alone', ['t1 - t0 >= 5', 't1 >= 5']],
  ['braces around each line (right)', [TEST, '  if (t1 - t0 >= 5) {\n    printf("waited enough\\n");\n  } else {\n    printf("too soon\\n");\n  }\n']],
  ['a comment on the test (right)', ['  if (t1 - t0 >= 5)\n', '  // at least 5 ticks\n  if (t1 - t0 >= 5)\n']],
  ['no test, the line typed', [TEST, '  printf("waited enough\\n");\n']],
  ['no else', ['  else\n', '']],
  ['the lines of the test swapped', [TEST, '  if (t1 - t0 >= 5)\n    printf("too soon\\n");\n  else\n    printf("waited enough\\n");\n']],
  ['sleep(6)', ['sleep(5)', 'sleep(6)']],
  ['k < 2', ['k < 3', 'k < 2']],
  ['children busy until tick 3', ['uptime() - t0 < 8', 'uptime() - t0 < 3']],
  ['no empty body in the child', ['        ;\n', '']],
  ['no exit in the child', ['      exit(0);\n    }\n  }\n', '    }\n  }\n']],
  ['the test above the sleep', ['  sleep(5);\n  int t1 = uptime();\n', '  int t1 = uptime();\n  sleep(5);\n']],
  ['a second if, off by one, in place of else', ['  else\n    printf("too soon\\n");\n', '  if (t1 - t0 <= 5)\n    printf("too soon\\n");\n']],
  ['two sleeps', ['  sleep(5);\n', '  sleep(5);\n  sleep(5);\n']],
  ['printf below exit', [TEST + '  exit(0);\n', '  exit(0);\n' + TEST]],
  ...COMMON,
]);
