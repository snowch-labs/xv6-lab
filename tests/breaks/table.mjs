// SPDX-License-Identifier: MIT
// The breaks of lesson 7.4's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['only getpid mended', ['[SYS_uptime]  sys_uptime,', '[SYS_uptime]  sys_getpid,']],
  ['only uptime mended', ['[SYS_getpid]  sys_getpid,', '[SYS_getpid]  sys_uptime,']],
  ['getpid twice', ['[SYS_uptime]  sys_uptime,', '[SYS_uptime]  sys_getpid,'], ],
  ['the uptime place deleted', ['[SYS_uptime]  sys_uptime,\n', '']],
  ['the getpid place deleted', ['[SYS_getpid]  sys_getpid,\n', '']],
  ['other spaces', ['[SYS_getpid]  sys_getpid,', '[SYS_getpid] sys_getpid,']],
  ['the lines in another order', ['[SYS_getpid]  sys_getpid,\n[SYS_sbrk]    sys_sbrk,\n', '[SYS_sbrk]    sys_sbrk,\n[SYS_getpid]  sys_getpid,\n']],
]);
