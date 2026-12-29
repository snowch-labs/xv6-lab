// SPDX-License-Identifier: MIT
// The breaks of lesson 14.3's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['no first header', ['    write_log();\n    write_head();\n', '    write_log();\n']],
  ['no write_log', ['    write_log();\n', '']],
  ['the header after the copies home', ['    write_head();\n    install_trans(0);\n', '    install_trans(0);\n    write_head();\n']],
  ['the copies home first', ['    write_log();\n    write_head();\n    install_trans(0);\n', '    install_trans(0);\n    write_log();\n    write_head();\n']],
  ['the header cleared before the copies', ['    install_trans(0);\n    log.lh.n = 0;\n    write_head();\n', '    log.lh.n = 0;\n    write_head();\n    install_trans(0);\n']],
  ['no last header', ['    log.lh.n = 0;\n    write_head();\n', '    log.lh.n = 0;\n']],
  ['two headers, one before the log', ['    write_log();\n    write_head();\n', '    write_head();\n    write_log();\n    write_head();\n']],
]);
