// SPDX-License-Identifier: MIT
// The breaks of lesson 7.5's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['only old mended', ['argstr(1, new,', 'argstr(0, new,']],
  ['only new mended', ['argstr(0, old,', 'argstr(1, old,']],
  ['both from 0', ['argstr(1, new,', 'argstr(0, new,']],
  ['new from 2', ['argstr(1, new,', 'argstr(2, new,']],
  ['on one line', ['  if(argstr(0, old,\n            MAXPATH) < 0 ||\n     argstr(1, new,\n            MAXPATH) < 0)\n', '  if(argstr(0, old, MAXPATH) < 0 || argstr(1, new, MAXPATH) < 0)\n']],
  ['no return -1', ['    return -1;\n', '    ;\n']],
]);
