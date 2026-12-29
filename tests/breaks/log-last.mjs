// SPDX-License-Identifier: MIT
// The breaks of lesson 14.2's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const IF = '  if(log.outstanding == 0){\n', ELSE = '  } else {\n    wakeup(&log);\n  }\n';
export default answer => edited(answer, [
  ['no else', [ELSE, '  }\n']],
  ['== 1 in place of == 0', [IF, '  if(log.outstanding == 1){\n']],
  ['<= 0 (right)', [IF, '  if(log.outstanding <= 0){\n']],
  ['> 0: commits while others are busy', [IF, '  if(log.outstanding > 0){\n']],
  ['the test before the decrement', ['  log.outstanding -= 1;\n  if(log.committing)\n    panic("log.committing");\n' + IF, '  if(log.committing)\n    panic("log.committing");\n  if(log.outstanding == 0){\n'.replace('== 0', '== 1')]],
  ['wakeup in both', [ELSE, '  }\n  wakeup(&log);\n']],
  ['the else with the commit, if with the wakeup', [IF + '    do_commit = 1;\n    log.committing = 1;\n' + ELSE, '  if(log.outstanding != 0){\n    wakeup(&log);\n  } else {\n    do_commit = 1;\n    log.committing = 1;\n  }\n']],
  ['no log.committing = 1', ['    log.committing = 1;\n', '']],
  ['no do_commit = 1', ['    do_commit = 1;\n', '']],
]);
