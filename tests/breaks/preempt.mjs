// SPDX-License-Identifier: MIT
// The breaks of lesson 11.3's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const IF = '  if(which_dev == 2 &&\n     myproc() != 0 &&\n     myproc()->state == RUNNING)\n    yield();\n';
export default answer => edited(answer, [
  ['no yield at all', [IF, '']],
  ['myproc() tested after the state', [IF, '  if(which_dev == 2 &&\n     myproc()->state == RUNNING &&\n     myproc() != 0)\n    yield();\n']],
  ['myproc() alone as the test', [IF, '  if(which_dev == 2 &&\n     myproc() &&\n     myproc()->state == RUNNING)\n    yield();\n']],
  ['in a variable', [IF, '  struct proc *p = myproc();\n  if(which_dev == 2 && p != 0 &&\n     p->state == RUNNING)\n    yield();\n']],
  ['no RUNNING test', [IF, '  if(which_dev == 2 &&\n     myproc() != 0)\n    yield();\n']],
  ['for any device', [IF, '  if(myproc() != 0 &&\n     myproc()->state == RUNNING)\n    yield();\n']],
  ['|| in place of &&', [IF, '  if(which_dev == 2 &&\n     (myproc() != 0 ||\n     myproc()->state == RUNNING))\n    yield();\n']],
  ['== 0 in place of != 0', [IF, '  if(which_dev == 2 &&\n     myproc() == 0 &&\n     myproc()->state == RUNNING)\n    yield();\n']],
  ['which_dev 1', [IF, '  if(which_dev == 1 &&\n     myproc() != 0 &&\n     myproc()->state == RUNNING)\n    yield();\n']],
]);
