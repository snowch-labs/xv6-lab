// SPDX-License-Identifier: MIT
// The breaks of lesson 10.6's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const FLAGS = '  if(write) // the disk reads\n    disk.desc[idx[1]].flags = 0;\n  else // the disk writes\n    disk.desc[idx[1]].flags =\n      VRING_DESC_F_WRITE;\n';
export default answer => edited(answer, [
  ['always WRITE', [FLAGS, '  disk.desc[idx[1]].flags =\n    VRING_DESC_F_WRITE;\n']],
  ['the other way round', [FLAGS, '  if(write)\n    disk.desc[idx[1]].flags =\n      VRING_DESC_F_WRITE;\n  else\n    disk.desc[idx[1]].flags = 0;\n']],
  ['with ?:', [FLAGS, '  disk.desc[idx[1]].flags =\n    write ? 0 : VRING_DESC_F_WRITE;\n']],
  ['if !write', [FLAGS, '  disk.desc[idx[1]].flags = 0;\n  if(!write)\n    disk.desc[idx[1]].flags =\n      VRING_DESC_F_WRITE;\n']],
  ['with = for |=', ['  disk.desc[idx[1]].flags |=\n', '  disk.desc[idx[1]].flags =\n']],
  ['2 for the flag', [FLAGS, '  if(write)\n    disk.desc[idx[1]].flags = 0;\n  else\n    disk.desc[idx[1]].flags = 2;\n']],
  ['write != 1', [FLAGS, '  if(write != 1)\n    disk.desc[idx[1]].flags =\n      VRING_DESC_F_WRITE;\n  else\n    disk.desc[idx[1]].flags = 0;\n']],
  ['?: with 2', [FLAGS, '  disk.desc[idx[1]].flags =\n    write ? 0 : 2;\n']],
  ['half a block', ['  disk.desc[idx[1]].len = BSIZE;\n', '  disk.desc[idx[1]].len = 512;\n']],
]);
