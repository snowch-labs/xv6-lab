// SPDX-License-Identifier: MIT
// The breaks of lesson 18.4's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const UNBOUND = '  if(pt == 0){\n    // no program bound the port\n    release(&netlock);\n    return;\n  }\n';
export default answer => edited(answer, [
  ['!pt', ['  if(pt == 0){', '  if(!pt){']],
  ['pt != 0', ['  if(pt == 0){', '  if(pt != 0){']],
  ['no release', [UNBOUND, '  if(pt == 0)\n    return;\n']],
  ['one test with ||', [UNBOUND + '  if(pt->w == pt->r + NQ){\n', '  if(pt == 0 ||\n     pt->w == pt->r + NQ){\n']],
  ['the test after the queue\u2019s', [UNBOUND + '  if(pt->w == pt->r + NQ){\n    // its queue is full\n    release(&netlock);\n    return;\n  }\n', '  if(pt->w == pt->r + NQ){\n    // its queue is full\n    release(&netlock);\n    return;\n  }\n' + UNBOUND]],
  ['no test of a full queue', [UNBOUND + '  if(pt->w == pt->r + NQ){\n    // its queue is full\n    release(&netlock);\n    return;\n  }\n', UNBOUND]],
  ['the full test changed to pt == 0', [UNBOUND + '  if(pt->w == pt->r + NQ){\n', UNBOUND + '  if(pt == 0){\n']],
  ['without braces', [UNBOUND, '  if(pt == 0)\n    release(&netlock);\n    return;\n']],
  ['a panic of its own', [UNBOUND, '  if(pt == 0)\n    panic("no port");\n']],
  ['without braces, return only', [UNBOUND, '  if(pt == 0)\n    release(&netlock);\n  if(pt == 0)\n    return;\n']],
]);
