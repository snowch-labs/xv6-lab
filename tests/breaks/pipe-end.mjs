// SPDX-License-Identifier: MIT
// The breaks of lesson 5.2's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['the close in the child', ['    exit(0);\n  }\n  close(fds[1]);\n', '    close(fds[1]);\n    exit(0);\n  }\n']],
  ['the close in the child, after the write', ['    write(fds[1], "abc", 3);\n    exit(0);\n  }\n  close(fds[1]);\n', '    write(fds[1], "abc", 3);\n    close(fds[1]);\n    exit(0);\n  }\n']],
  ['the close before fork', ['  if (fork() == 0) {\n', '  close(fds[1]);\n  if (fork() == 0) {\n'], ],
  ['the close after the second read', ['  close(fds[1]);\n  int a = read(fds[0], buf, 10);\n  int b = read(fds[0], buf, 10);\n', '  int a = read(fds[0], buf, 10);\n  int b = read(fds[0], buf, 10);\n  close(fds[1]);\n']],
  ['the close between the reads', ['  close(fds[1]);\n  int a = read(fds[0], buf, 10);\n', '  int a = read(fds[0], buf, 10);\n  close(fds[1]);\n']],
  ['close(fds[0]) in place of close(fds[1])', ['  close(fds[1]);\n  int a', '  close(fds[0]);\n  int a']],
  ['close of the read end in the child too', ['    exit(0);\n  }\n', '    close(fds[0]);\n    exit(0);\n  }\n']],
  ['b typed as 0', ['int b = read(fds[0], buf, 10);', 'int b = 0;']],
  ['the printf typed', ['printf("%d then %d\\n", a, b)', 'printf("3 then 0\\n")']],
  ['close with spaces', ['  close(fds[1]);\n  int a', '  close( fds[1] );\n  int a']],
  ['the close below exit', ['  close(fds[1]);\n  int a = read(fds[0], buf, 10);\n  int b = read(fds[0], buf, 10);\n  printf("%d then %d\\n", a, b);\n  exit(0);\n', '  int a = read(fds[0], buf, 10);\n  int b = read(fds[0], buf, 10);\n  printf("%d then %d\\n", a, b);\n  exit(0);\n  close(fds[1]);\n']],
  ['the brace of the if on its own line', ['  if (fork() == 0) {\n', '  if (fork() == 0)\n  {\n']],
  ['a comment holding close(fds[1]) in the child', ['    exit(0);\n  }\n  close(fds[1]);\n', '    exit(0); // close(fds[1]);\n  }\n']],
  ...COMMON,
]);
