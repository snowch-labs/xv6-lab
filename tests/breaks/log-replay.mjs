// SPDX-License-Identifier: MIT
// The breaks of lesson 14.4's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['no read_head', ['  read_head();\n', '']],
  ['no install_trans', ['  install_trans(1);\n', '']],
  ['the header cleared first', ['  install_trans(1);\n  log.lh.n = 0;\n  write_head();\n', '  log.lh.n = 0;\n  write_head();\n  install_trans(1);\n']],
  ['install_trans(0) (unpins what was never pinned)', ['install_trans(1)', 'install_trans(0)']],
  ['the header written, not cleared', ['  log.lh.n = 0;\n  write_head();\n', '  write_head();\n  log.lh.n = 0;\n']],
  ['the replay twice (right, and slower)', ['  install_trans(1);\n', '  install_trans(1);\n  install_trans(1);\n']],
]);
