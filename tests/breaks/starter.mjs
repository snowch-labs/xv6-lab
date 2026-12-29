// SPDX-License-Identifier: MIT
// The breaks of each step of the project "Start a program and say how it ended", beyond the lines
// that the step adds, which tests/break-project.mjs deletes, doubles and swaps by itself.
import {COMMON, edited} from './common.mjs';

const SAY = '    printf("%s in process %d\\n",\n      argv[0], getpid());\n';
const OPEN = '  if (fork() == 0) {\n';
const ENDED = '  wait(0);\n  printf("ended\\n");\n';
const PRINT = '  printf("ended with status ");\n  printf("%d\\n", status);\n';
const STATUS = '  int status;\n  wait(&status);\n' + PRINT;
const FAILED = '    printf("failed to start\\n");\n    exit(1);\n';
const CALLS = '  start(a);\n  start(b);\n';
const LOOP = '  for (int i = 0; i < 3; i++)\n    start(all[i]);\n';

export default {
  child: answer => edited(answer, [
    ['no fork: the line in the starter', [OPEN, '  if (1) {\n']],
    ['if (fork() != 0): the line in the parent', ['fork() == 0', 'fork() != 0']],
    ['the line before fork', [OPEN + SAY, SAY + OPEN]],
    ['no exit(0) in the child', ['    exit(0);\n', '']],
    ['exit(0) before the line', [SAY + '    exit(0);\n', '    exit(0);\n' + SAY]],
    ['no wait in the parent', ['  wait(0);\n', '']],
    ['the name typed', ['argv[0], getpid()', '"echo", getpid()']],
    ['the number typed', ['argv[0], getpid()', 'argv[0], 4']],
    ['the whole line typed', [SAY, '    printf("echo in process 4\\n");\n']],
    ['a[0] in place of argv[0]', ['argv[0], getpid()', 'a[0], getpid()']],
    ['%d in place of %s', ['"%s in process', '"%d in process']],
    ['int pid = fork(); if (pid == 0)', [OPEN, '  int pid = fork();\n  if (pid == 0) {\n']],
    ['if (0 == fork())', ['fork() == 0', '0 == fork()']],
    ['the braces on lines of their own', [OPEN, '  if (fork() == 0)\n  {\n']],
    ['the line on one line', [SAY, '    printf("%s in process %d\\n", argv[0], getpid());\n']],
    ['the parent does not show ended', [ENDED, '  wait(0);\n']],
    ...COMMON,
  ]),
  exec: answer => edited(answer, [
    ['int pid = fork(); if (pid == 0)', [OPEN, '  int pid = fork();\n  if (pid == 0) {\n']],
    ['if (!fork())', ['fork() == 0', '!fork()']],
    ['pid form, exit(0) before exec', [OPEN + SAY + '    exec(argv[0], argv);\n    exit(0);\n', '  int pid = fork();\n  if (pid == 0) {\n' + SAY + '    exit(0);\n    exec(argv[0], argv);\n']],
    ['exec("echo", argv)', ['exec(argv[0], argv)', 'exec("echo", argv)']],
    ['exec(argv[1], argv)', ['exec(argv[0], argv)', 'exec(argv[1], argv)']],
    ['exec before the line', [SAY + '    exec(argv[0], argv);\n', '    exec(argv[0], argv);\n' + SAY]],
    ['exec after exit(0)', ['    exec(argv[0], argv);\n    exit(0);\n', '    exit(0);\n    exec(argv[0], argv);\n']],
    ['no exit(0) after exec', ['    exit(0);\n  }', '  }']],
    ['exec in the parent, after the block', ['    exec(argv[0], argv);\n    exit(0);\n  }\n', '    exit(0);\n  }\n  exec(argv[0], argv);\n']],
    ['the line deleted', [SAY, '']],
    ['the line typed', [SAY, '    printf("echo in process 4\\n");\n']],
    ...COMMON,
  ]),
  fails: answer => edited(answer, [
    ['int pid = fork(); if (pid == 0)', [OPEN, '  int pid = fork();\n  if (pid == 0) {\n']],
    ['if (!fork())', ['fork() == 0', '!fork()']],
    ['exit(0) and then exit(1)', [FAILED, '    printf("failed to start\\n");\n    exit(0);\n    exit(1);\n']],
    ['if (exec(...) < 0) { the line }', ['    exec(argv[0], argv);\n    printf("failed to start\\n");\n', '    if (exec(argv[0], argv) < 0) {\n      printf("failed to start\\n");\n    }\n']],
    ['the step 2 program with b added', [FAILED, '    exit(0);\n']],
    ['exit(0) after the line', [FAILED, '    printf("failed to start\\n");\n    exit(0);\n']],
    ['no exit after the line', [FAILED, '    printf("failed to start\\n");\n']],
    ['the line before exec', ['    exec(argv[0], argv);\n    printf("failed to start\\n");\n', '    printf("failed to start\\n");\n    exec(argv[0], argv);\n']],
    ['the line in the parent', [FAILED + '  }\n', '    exit(1);\n  }\n  printf("failed to start\\n");\n']],
    ['no start(b)', ['  start(b);\n', '']],
    ['b not made', ['  char *b[] = {"nope", 0};\n', '']],
    ['b written as {"nope",0}', ['{"nope", 0}', '{"nope",0}']],
    ['b started first', [CALLS, '  start(b);\n  start(a);\n']],
    ['exit(1) in a block of its own, as if (1)', ['    exit(1);\n', '    if (1)\n      exit(1);\n']],
    ['exit(-1)', ['    exit(1);\n', '    exit(-1);\n']],
    ['the line typed', [SAY, '    printf("nope in process 5\\n");\n']],
    ['a comment after the line', ['"failed to start\\n");\n', '"failed to start\\n"); // exec gave -1\n']],
    ...COMMON,
  ]),
  status: answer => edited(answer, [
    ['int pid = fork(); if (pid == 0)', [OPEN, '  int pid = fork();\n  if (pid == 0) {\n']],
    ['if (!fork())', ['fork() == 0', '!fork()']],
    ['exit(1) after the child\'s block', ['    exit(1);\n  }\n', '  }\n  exit(1);\n']],
    ['wait(0) and wait(&status)', ['  wait(&status);\n', '  wait(0);\n  wait(&status);\n']],
    ['wait(0) kept', ['  wait(&status);\n', '  wait(0);\n']],
    ['the status shown before wait', ['  wait(&status);\n' + PRINT, PRINT + '  wait(&status);\n']],
    ['the old line kept', [STATUS, STATUS + '  printf("ended\\n");\n']],
    ['the status typed', [PRINT, '  printf("ended with status 0\\n");\n']],
    ['the status typed as an argument', ['"%d\\n", status)', '"%d\\n", 0)']],
    ['no \\n', ['"%d\\n", status)', '"%d", status)']],
    ['exit(0) after failed to start', [FAILED, '    printf("failed to start\\n");\n    exit(0);\n']],
    ['one printf', [PRINT, '  printf("ended with status %d\\n",\n    status);\n']],
    ['int status = 0', ['  int status;\n', '  int status = 0;\n']],
    ...COMMON,
  ]),
  loop: answer => edited(answer, [
    ['int pid = fork(); if (pid == 0)', [OPEN, '  int pid = fork();\n  if (pid == 0) {\n']],
    ['if (!fork())', ['fork() == 0', '!fork()']],
    ['c written as {"cat","nope",0}', ['{"cat", "nope", 0}', '{"cat","nope",0}']],
    ['c added, no all and no loop', ['  char **all[] = {a, b, c};\n' + LOOP, '  start(a);\n  start(b);\n']],
    ['the step 4 calls kept, with c', [LOOP, CALLS + '  start(c);\n']],
    ['i <= 3', ['i < 3', 'i <= 3']],
    ['i < 2', ['i < 3', 'i < 2']],
    ['start(a) in the loop', ['start(all[i])', 'start(a)']],
    ['c not in all', ['{a, b, c}', '{a, b}']],
    ['all written as {a,b,c}', ['{a, b, c}', '{a,b,c}']],
    ['a loop with braces', [LOOP, '  for (int i = 0; i < 3; i++) {\n    start(all[i]);\n  }\n']],
    ['a while loop', [LOOP, '  int i = 0;\n  while (i < 3) {\n    start(all[i]);\n    i++;\n  }\n']],
    ['c on one line', ['  char *c[] =\n    {"cat", "nope", 0};\n', '  char *c[] = {"cat", "nope", 0};\n']],
    ['a loop that calls each by name', [LOOP, '  for (int i = 0; i < 1; i++) {\n    start(a);\n    start(b);\n    start(c);\n  }\n']],
    ['the statuses typed', ['"%d\\n", status)', '"1\\n")']],
    ...COMMON,
  ]),
};
