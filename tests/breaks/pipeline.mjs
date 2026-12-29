// SPDX-License-Identifier: MIT
// The breaks of each step of the project "Join two programs with a pipe", beyond the lines that
// the step adds, which tests/break-project.mjs deletes, doubles and swaps by itself.
import {COMMON, edited} from './common.mjs';

const A_START = '  if (fork() == 0) {\n    close(1);\n', B_START = '  if (fork() == 0) {\n    close(0);\n';
const NAMED_A = '  int left = fork();\n  if (left == 0) {\n', NAMED_B = '  int right = fork();\n  if (right == 0) {\n';
const COUNT = '  close(fds[1]);\n  char buf[10];\n  int all = 0;\n  int n = read(fds[0], buf, 10);\n  while (n > 0) {\n    all = all + n;\n    n = read(fds[0], buf, 10);\n  }\n  printf("%d bytes\\n", all);\n  wait(0);\n';
const B_BLOCK = '  if (fork() == 0) {\n    close(0);\n    dup(fds[0]);\n    close(fds[1]);\n    exec(b[0], b);\n    exit(1);\n  }\n';
// Like edited(), with one or more [old text, new text] pairs: a break with every old text there.
const apply = (answer, list) => list.map(([name, ...pairs]) => Array.isArray(pairs[0][0]) ? [name, ...pairs[0]] : [name, ...pairs])
  .filter(([, ...pairs]) => pairs.every(([from]) => answer.includes(from))).map(([name, ...pairs]) => [name, pairs.reduce((text, [from, to]) => text.replace(from, to), answer)]);
const STATUS = '  int sa, sb, s;\n  for (int i = 0; i < 2; i++) {\n    int pid = wait(&s);\n    if (pid == left)\n      sa = s;\n    else\n      sb = s;\n  }\n';

export default {
  left: answer => edited(answer, [
    ['no pipe', ['  pipe(fds);\n', '']],
    ['no close(1) and no dup', ['    close(1);\n    dup(fds[1]);\n', '']],
    ['close(0) in place of close(1)', ['    close(1);\n', '    close(0);\n']],
    ['dup(fds[0]) in place of dup(fds[1])', ['    dup(fds[1]);\n', '    dup(fds[0]);\n']],
    ['dup before close(1)', ['    close(1);\n    dup(fds[1]);\n', '    dup(fds[1]);\n    close(1);\n']],
    ['no dup', ['    dup(fds[1]);\n', '']],
    ['the write end closed before dup', ['    close(1);\n    dup(fds[1]);\n', '    close(1);\n    close(fds[1]);\n    dup(fds[1]);\n']],
    ['both ends closed after dup', ['    dup(fds[1]);\n', '    dup(fds[1]);\n    close(fds[0]);\n    close(fds[1]);\n']],
    ['exec("echo", a)', ['exec(a[0], a)', 'exec("echo", a)']],
    ['no exit(1) after exec', ['    exit(1);\n', '']],
    ['the parent keeps its write end', ['  close(fds[1]);\n  char buf', '  char buf']],
    ['the parent types the count', ['printf("%d bytes\\n", all)', 'printf("8 bytes\\n")']],
    ['if (fork() != 0)', ['fork() == 0', 'fork() != 0']],
    ['int left = fork(); if (left == 0)', [A_START, NAMED_A + '    close(1);\n']],
    ['spaces and a comment', ['    close(1);\n', '    close( 1 ); // the screen\n']],
    ['the braces on lines of their own', ['  if (fork() == 0) {\n', '  if (fork() == 0)\n  {\n']],
    ...COMMON,
  ]),
  right: answer => edited(answer, [
    ['b keeps its write end', ['    close(fds[1]);\n    exec(b[0], b);\n', '    exec(b[0], b);\n']],
    ['the parent keeps its write end', ['  close(fds[1]);\n  wait(0);\n', '  wait(0);\n']],
    ['the parent closes its write end after the waits', ['  close(fds[1]);\n  wait(0);\n  wait(0);\n', '  wait(0);\n  wait(0);\n  close(fds[1]);\n']],
    ['b closes 1 in place of 0', [B_START, '  if (fork() == 0) {\n    close(1);\n']],
    ['b: dup(fds[1])', ['    dup(fds[0]);\n', '    dup(fds[1]);\n']],
    ['b: dup before close(0)', ['    close(0);\n    dup(fds[0]);\n', '    dup(fds[0]);\n    close(0);\n']],
    ['the parent still reads and counts', ['  close(fds[1]);\n  wait(0);\n  wait(0);\n', COUNT + '  wait(0);\n']],
    ['the parent waits for a before it starts b', [B_BLOCK, '  wait(0);\n' + B_BLOCK]],
    ['one wait only', ['  wait(0);\n  wait(0);\n', '  wait(0);\n']],
    ['no wait', ['  wait(0);\n  wait(0);\n', '']],
    ['exec(b[0], a)', ['exec(b[0], b)', 'exec(b[0], a)']],
    ['exec("wc", b)', ['exec(b[0], b)', 'exec("wc", b)']],
    ['b started after the parent closes its write end, without its own close', [B_BLOCK + '  close(fds[1]);\n', '  close(fds[1]);\n' + B_BLOCK.replace('    close(fds[1]);\n', '')]],
    ['b: no exit(1)', ['    exec(b[0], b);\n    exit(1);\n', '    exec(b[0], b);\n']],
    ['b written as {"wc",0}', ['{"wc", 0}', '{"wc",0}']],
    ['no list b', ['  char *b[] = {"wc", 0};\n', '']],
    ['b: the braces on lines of their own', [B_START, '  if (fork() == 0)\n  {\n    close(0);\n']],
    ['the parent types wc\'s line', ['  wait(0);\n  wait(0);\n', '  wait(0);\n  wait(0);\n  printf("1 2 8 \\n");\n']],
    ...COMMON,
  ]),
  unused: answer => apply(answer, [
    ['the parent closes fds[0] in place of fds[1]', ['  close(fds[0]);\n  close(fds[1]);\n  wait(0);\n', '  close(fds[0]);\n  wait(0);\n']],
    ['a and b keep their extra ends', ['    close(fds[0]);\n    close(fds[1]);\n    exec(a[0], a);\n', '    close(fds[0]);\n    exec(a[0], a);\n'], ['    close(fds[0]);\n    close(fds[1]);\n    exec(b[0], b);\n', '    close(fds[1]);\n    exec(b[0], b);\n']],
    ['the lists not changed', ['  char *a[] =\n    {"cat", "README", 0};\n  char *b[] = {"echo", "hi", 0};\n', '  char *a[] =\n    {"echo", "one", "two", 0};\n  char *b[] = {"wc", 0};\n']],
    ['only b changed', ['{"cat", "README", 0}', '{"echo", "one", "two", 0}']],
    ['a keeps its read end', ['    close(fds[0]);\n    close(fds[1]);\n    exec(a[0], a);\n', '    close(fds[1]);\n    exec(a[0], a);\n']],
    ['the parent keeps its read end', ['  close(fds[0]);\n  close(fds[1]);\n  wait(0);\n', '  close(fds[1]);\n  wait(0);\n']],
    ['a and the parent keep their read ends', ['    close(fds[0]);\n    close(fds[1]);\n    exec(a[0], a);\n', '    close(fds[1]);\n    exec(a[0], a);\n'], ['  close(fds[0]);\n  close(fds[1]);\n  wait(0);\n', '  close(fds[1]);\n  wait(0);\n']],
    ['b keeps its extra read end', ['    close(fds[0]);\n    close(fds[1]);\n    exec(b[0], b);\n', '    close(fds[1]);\n    exec(b[0], b);\n']],
    ['a keeps its extra write end', ['    close(fds[0]);\n    close(fds[1]);\n    exec(a[0], a);\n', '    close(fds[0]);\n    exec(a[0], a);\n']],
    ['the parent closes its read end after the waits', ['  close(fds[0]);\n  close(fds[1]);\n  wait(0);\n  wait(0);\n', '  close(fds[1]);\n  wait(0);\n  wait(0);\n  close(fds[0]);\n']],
    ['the parent closes its read end before it starts b', ['  if (fork() == 0) {\n    close(0);\n', '  close(fds[0]);\n  if (fork() == 0) {\n    close(0);\n'], ['  close(fds[0]);\n  close(fds[1]);\n  wait(0);\n', '  close(fds[1]);\n  wait(0);\n']],
    ['b written as {"echo","hi",0}', ['{"echo", "hi", 0}', '{"echo","hi",0}']],
    ['a on one line', ['  char *a[] =\n    {"cat", "README", 0};\n', '  char *a[] = {"cat", "README", 0};\n']],
    ['a printf of its own in the parent', ['  wait(0);\n  wait(0);\n', '  printf("children started\\n");\n  wait(0);\n  wait(0);\n']],
    ['the parent types cat\'s words', ['  wait(0);\n  wait(0);\n', '  wait(0);\n  wait(0);\n  printf("cat: write error\\n");\n']],
    ...COMMON,
  ]),
  'wait-both': answer => edited(answer, [
    ['no else: b\'s status never kept', ['    if (pid == left)\n      sa = s;\n    else\n      sb = s;\n', '    if (pid == left)\n      sa = s;\n']],
    ['b: no exit(1) after exec', ['    exec(b[0], b);\n    exit(1);\n', '    exec(b[0], b);\n']],
    ['the parent keeps its write end', ['  close(fds[0]);\n  close(fds[1]);\n  int sa', '  close(fds[0]);\n  int sa']],
    ['the first wait taken for a', [STATUS, '  int sa, sb;\n  wait(&sa);\n  wait(&sb);\n']],
    ['the first wait taken for b', [STATUS, '  int sa, sb;\n  wait(&sb);\n  wait(&sa);\n']],
    ['pid == right, else a', [STATUS, STATUS.replace('pid == left', 'pid == right').replace('      sa = s;\n    else\n      sb = s;\n', '      sb = s;\n    else\n      sa = s;\n')]],
    ['no printf', ['  printf("a: %d\\n", sa);\n  printf("b: %d\\n", sb);\n', '']],
    ['the statuses typed', ['  printf("a: %d\\n", sa);\n  printf("b: %d\\n", sb);\n', '  printf("a: 1\\n");\n  printf("b: 0\\n");\n']],
    ['the loop once', ['i < 2', 'i < 1']],
    ['a wait before b is started', [NAMED_B, '  wait(0);\n' + NAMED_B]],
    ['the printf in the loop', ['      sb = s;\n  }\n  printf("a: %d\\n", sa);\n  printf("b: %d\\n", sb);\n', '      sb = s;\n    printf("a: %d\\n", sa);\n    printf("b: %d\\n", sb);\n  }\n']],
    ['if (left == 0) kept as fork() == 0 for a', [NAMED_A, '  int left = 0;\n  if (fork() == 0) {\n']],
    ['the IDs swapped', ['pid == left', 'pid == 0']],
    ...COMMON,
  ]),
  'cat-wc': answer => edited(answer, [
    ['no else: b\'s status never kept', ['    if (pid == left)\n      sa = s;\n    else\n      sb = s;\n', '    if (pid == left)\n      sa = s;\n']],
    ['b\'s status typed as an argument', ['printf("b: %d\\n", sb)', 'printf("b: %d\\n", 0)']],
    ['a keeps its extra write end', ['    close(fds[0]);\n    close(fds[1]);\n    exec(a[0], a);\n', '    close(fds[0]);\n    exec(a[0], a);\n']],
    ['b not changed', ['{"wc", 0}', '{"echo", "hi", 0}']],
    ['b written as {"wc",0}', ['{"wc", 0}', '{"wc",0}']],
    ['b keeps its write end', ['    close(fds[1]);\n    exec(b[0], b);\n', '    exec(b[0], b);\n']],
    ['the parent closes its read end before it starts b', [NAMED_B, '  close(fds[0]);\n' + NAMED_B]],
    ['a wait before b is started', [NAMED_B, '  wait(0);\n' + NAMED_B]],
    ['the first wait taken for a', [STATUS, '  int sa, sb;\n  wait(&sa);\n  wait(&sb);\n']],
    ['the first wait taken for b', [STATUS, '  int sa, sb;\n  wait(&sb);\n  wait(&sa);\n']],
    ['b closes 1 in place of 0', [NAMED_B + '    close(0);\n', NAMED_B + '    close(1);\n']],
    ['no exit(1) after a\'s exec', ['    exec(a[0], a);\n    exit(1);\n', '    exec(a[0], a);\n']],
    ['a keeps its read end', ['    close(fds[0]);\n    close(fds[1]);\n    exec(a[0], a);\n', '    close(fds[1]);\n    exec(a[0], a);\n']],
    ['the statuses typed', ['  printf("a: %d\\n", sa);\n  printf("b: %d\\n", sb);\n', '  printf("a: 0\\n");\n  printf("b: 0\\n");\n']],
    ...COMMON,
  ]),
};
