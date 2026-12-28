// SPDX-License-Identifier: MIT
// The breaks of lesson 5.1's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['only the write mended', ['read(fds[0], buf, 10)', 'read(fds[1], buf, 10)']],
  ['only the read mended', ['write(fds[1], "ok\\n", 3)', 'write(fds[0], "ok\\n", 3)']],
  ['the text typed to Output', ['  write(1, buf, n);\n', '  write(1, "ok\\n", 3);\n']],
  ['printf of the text', ['  write(1, buf, n);\n', '  printf("ok\\n");\n']],
  ['other spaces in the write', ['write(fds[1], "ok\\n", 3)', 'write( fds[1], "ok\\n", 3 )']],
  ['the count of the write as 2', ['"ok\\n", 3', '"ok\\n", 2']],
  ['read of 2 bytes', ['read(fds[0], buf, 10)', 'read(fds[0], buf, 2)']],
  ['a comment on the write', ['  write(fds[1], "ok\\n", 3);\n', '  // the write end\n  write(fds[1], "ok\\n", 3);\n']],
  ['the write below exit', ['  write(1, buf, n);\n  exit(0);\n', '  exit(0);\n  write(1, buf, n);\n']],
  ['no pipe call', ['  pipe(fds);\n', '']],
  ...COMMON,
]);
