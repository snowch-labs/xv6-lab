// SPDX-License-Identifier: MIT
// The breaks of lesson 5.5's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['close(0) and dup(fds[1])', ['    dup(fds[0]);\n', '    dup(fds[1]);\n']],
  ['no close(0)', ['    close(0);\n', '']],
  ['no close of the write end in the child', ['    close(fds[1]);\n    exec', '    exec']],
  ['no close of the read end in the child', ['    close(fds[0]);\n    close(fds[1]);\n', '    close(fds[1]);\n']],
  ['dup before close(0)', ['    close(0);\n    dup(fds[0]);\n', '    dup(fds[0]);\n    close(0);\n']],
  ['close(1) and close(0)', ['    close(0);\n', '    close(1);\n    close(0);\n']],
  ['no close of the write end in the parent', ['  close(fds[1]);\n  wait(0);\n', '  wait(0);\n']],
  ['the parent writes to Output', ['  write(fds[1], "one two\\n", 8);\n', '  write(fds[1], "one two\\n", 8);\n  write(1, "one two\\n", 8);\n']],
  ['echo in place of cat', ['exec("cat", argv)', 'exec("echo", argv)']],
  ['close( 0 ) with spaces', ['    close(0);\n', '    close( 0 );\n']],
  ['the write after wait', ['  write(fds[1], "one two\\n", 8);\n  close(fds[1]);\n  wait(0);\n', '  close(fds[1]);\n  wait(0);\n  write(fds[1], "one two\\n", 8);\n']],
  ['close(1) kept, close(0) after exec', ['    close(0);\n    dup(fds[0]);\n    close(fds[0]);\n    close(fds[1]);\n    exec("cat", argv);\n', '    close(1);\n    dup(fds[0]);\n    close(fds[0]);\n    close(fds[1]);\n    exec("cat", argv);\n    close(0);\n']],
  ['close(1) kept, exit(1) after exec', ['    close(0);\n    dup(fds[0]);\n    close(fds[0]);\n    close(fds[1]);\n    exec("cat", argv);\n', '    close(1);\n    dup(fds[0]);\n    close(fds[0]);\n    close(fds[1]);\n    exec("cat", argv);\n    exit(1);\n']],
  ['printf of a line end in the parent', ['  wait(0);\n', '  wait(0);\n  printf("\\n");\n']],
  ...COMMON,
]);
