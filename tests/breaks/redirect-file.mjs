// SPDX-License-Identifier: MIT
// The breaks of lesson 15.5's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

const OPEN = '    open("in", O_RDONLY);\n';
export default answer => edited(answer, [
  ['close(1) as given', ['    close(0);\n', '    close(1);\n']],
  ['open before close(0)', ['    close(0);\n' + OPEN, OPEN + '    close(0);\n']],
  ['close(0) and close(1)', ['    close(0);\n', '    close(0);\n    close(1);\n']],
  ['no close at all', ['    close(0);\n', '']],
  ['dup of an opened file', ['    close(0);\n' + OPEN, '    int f = open("in", O_RDONLY);\n    close(0);\n    dup(f);\n    close(f);\n']],
  ['opened for writing', [OPEN, '    open("in", O_WRONLY);\n']],
  ['the file not closed before the fork', ['  close(fd);\n  char *argv', '  char *argv']],
  ['printf of the numbers', ['  wait(0);\n', '  wait(0);\n  printf("1 2 8 \\n");\n']],
  ['close(0) in the parent, before fork', ['  if (fork() == 0) {\n    close(0);\n', '  close(0);\n  if (fork() == 0) {\n']],
  ['argv made in the child', ['  char *argv[] = {"wc", 0};\n  if (fork() == 0) {\n', '  if (fork() == 0) {\n    char *argv[] = {"wc", 0};\n']],
  ['close( 0 ) with spaces', ['    close(0);\n', '    close( 0 );\n']],
  ['echo in place of wc', ['exec("wc", argv)', 'exec("echo", argv)']],
  ...COMMON,
]);
