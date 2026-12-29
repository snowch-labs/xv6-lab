// SPDX-License-Identifier: MIT
// The breaks of lesson 10.5's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const WAKE = '        cons.w = cons.e;\n        wakeup(&cons.r);\n';
export default answer => edited(answer, [
  ['w moved after wakeup', [WAKE, '        wakeup(&cons.r);\n        cons.w = cons.e;\n']],
  ['w moved at every key', ['      int full = cons.e ==\n        cons.r + INPUT_BUF;\n      if(c == \'\\n\' || c == C(\'D\')\n         || full){\n' + WAKE, '      cons.w = cons.e;\n      int full = cons.e ==\n        cons.r + INPUT_BUF;\n      if(c == \'\\n\' || c == C(\'D\')\n         || full){\n        wakeup(&cons.r);\n']],
  ['w moved at every key, and at Enter', ['      int full = cons.e ==\n', '      cons.w = cons.e;\n      int full = cons.e ==\n']],
  ['w one byte short', [WAKE, '        cons.w = cons.e - 1;\n        wakeup(&cons.r);\n']],
  ['w moved, no wakeup', [WAKE, '        cons.w = cons.e;\n']],
  ['e moved to w', [WAKE, '        cons.e = cons.w;\n        wakeup(&cons.r);\n']],
  ['w moved by one', [WAKE, '        cons.w++;\n        wakeup(&cons.r);\n']],
  ['w with +=', [WAKE, '        cons.w += cons.e - cons.w;\n        wakeup(&cons.r);\n']],
  ['no test for Enter', ["      if(c == '\\n' || c == C('D')\n         || full){\n", '      if(full){\n']],
]);
