// SPDX-License-Identifier: MIT
// The breaks of lesson 12.2's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const TEST = '  if(c->noff == 0 && c->intena)\n';
const CHECK = '  if(intr_get()) panic(\n    "pop_off - interruptible");\n';
export default answer => edited(answer, [
  ['only noff', [TEST, '  if(c->noff == 0)\n']],
  ['noff 1', [TEST, '  if(c->noff == 1 && c->intena)\n']],
  ['or in place of and', [TEST, '  if(c->noff == 0 || c->intena)\n']],
  ['the other order', [TEST, '  if(c->intena && c->noff == 0)\n']],
  ['with !', [TEST, '  if(!c->noff && c->intena)\n']],
  ['noff <= 0', [TEST, '  if(c->noff <= 0 && c->intena)\n']],
  ['intena == 1', [TEST, '  if(c->noff == 0 && c->intena == 1)\n']],
  ['two ifs', [TEST, '  if(c->noff == 0)\n    if(c->intena)\n']],
  ['always on', [TEST, '  if(1)\n']],
  ['never on', [TEST, '  if(0)\n']],
  ['the check deleted, the test as given', [CHECK + '  if(c->noff < 1)\n    panic("pop_off");\n  c->noff -= 1;\n' + TEST, '  if(c->noff < 1)\n    panic("pop_off");\n  c->noff -= 1;\n  if(c->intena)\n']],
  ['the count taken after the test', ['  c->noff -= 1;\n' + TEST + '    intr_on();\n', TEST.replace('== 0', '== 1') + '    intr_on();\n  c->noff -= 1;\n']],
]);
