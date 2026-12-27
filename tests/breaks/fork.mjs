// SPDX-License-Identifier: MIT
// The breaks of lesson 2.1's answer beyond the ones that every lesson gets (tests/break-answer.mjs).
export default function breaks(answer, rows) {
  const all = [];
  const fork = rows.findIndex(row => row.includes('fork'));
  for (let at = 6; at < rows.length - 1; at++) if (at !== fork) {
    const without = rows.filter((_, j) => j !== fork); without.splice(at > fork ? at - 1 : at, 0, rows[fork]);
    all.push([`fork moved to line ${at + 1}`, without.join('\n')]);
  }
  const edits = [
    ['no semicolon after fork()', ['fork();', 'fork()']], ['Fork with a capital', ['fork();', 'Fork();']], ['fork without brackets', ['fork();', 'fork;']],
    ['forks instead of fork', ['fork();', 'forks();']], ['print instead of printf', ['printf("go', 'print("go']],
    ['Ready with a capital', ['ready', 'Ready']], ['go! instead of go', ['go\\n', 'go!\\n']], ['no \\n after go', ['go\\n', 'go']],
    ['no \\n after set', ['set\\n', 'set']], ['a space before go', ['"go', '" go']], ['a quotation mark lost', ['"go\\n"', '"go\\n']],
    ['curly quotation marks', ['"ready\\n"', '\u201cready\\n\u201d']], ['exit(1) in place of exit(0)', ['exit(0)', 'exit(1)']], ['no closing brace', ['}\n', '\n']],
    ['an include lost', ['#include "user/user.h"\n', '']], ['stdio.h in place of user.h', ['user/user.h', 'stdio.h']],
    ['return 0 in place of exit(0)', ['exit(0);', 'return 0;']], ['return 0 above exit(0)', ['  exit(0);', '  return 0;\n  exit(0);']],
    ['a bad write in place of exit(0)', ['  exit(0);', '  *(int*)0x40000000 = 1;']], ['fork() twice in one line', ['fork();', 'fork(); fork();']],
    ['two printf of go and no fork', ['  fork();\n', '  printf("go\\n");\n']],
    ['fork commented out with //', ['  fork();', '  // fork();']], ['fork commented out with /* */', ['  fork();', '  /* fork(); */']],
    ['a comment that says fork();', ['  exit(0);', '  // one fork(); is enough\n  exit(0);']],
    ['ready and set swapped above fork', ['  printf("ready\\n");\n  printf("set\\n");', '  printf("set\\n");\n  printf("ready\\n");']],
    ['go above fork, set below', ['  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("go\\n");\n  fork();\n  printf("set\\n");']],
    ['wait(0) added at the end', ['  exit(0);', '  wait(0);\n  exit(0);']],
    ['the child sleeps before go', ['  printf("go\\n");', '  if (fork() == 0) sleep(5);\n  printf("go\\n");']],
    ['four forks', ['  fork();', '  fork();\n  fork();\n  fork();\n  fork();']],
    ['a loop of 10 printf after fork', ['  printf("go\\n");', '  for (int i = 0; i < 10; i++) printf("go\\n");']],
    ['an endless loop', ['  exit(0);', '  for(;;);\n  exit(0);']],
    ['a null pointer written', ['  exit(0);', '  *(int*)0 = 1;\n  exit(0);']],
    ['go twice, fork at the end', ['  fork();\n  printf("go\\n");', '  printf("go\\n");\n  printf("go\\n");\n  fork();']],
    ['go after ready and after set, fork at the end', ['  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("go\\n");\n  printf("set\\n");\n  printf("go\\n");\n  fork();']],
    ['go first and last, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("go\\n");\n  printf("ready\\n");\n  printf("set\\n");\n  printf("go\\n");\n  fork();']],
    ['go twice in one printf, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("ready\\n");\n  printf("set\\n");\n  printf("go\\ngo\\n");\n  fork();']],
    ['all four lines in one printf, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("ready\\nset\\ngo\\ngo\\n");\n  fork();']],
    ['go twice through %s, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("ready\\n");\n  printf("set\\n");\n  printf("%s\\n%s\\n", "go", "go");\n  fork();']],
    ['go twice in a loop, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("ready\\n");\n  printf("set\\n");\n  for (int i = 0; i < 2; i++) printf("go\\n");\n  fork();']],
    ['redy, misspelt', ['"ready\\n"', '"redy\\n"']],
    ['all three printf twice, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("ready\\n");\n  printf("set\\n");\n  printf("go\\n");\n  printf("ready\\n");\n  printf("set\\n");\n  printf("go\\n");\n  fork();']],
  ];
  for (const [name, [from, to]] of edits) if (answer.includes(from)) all.push([name, answer.replace(from, to)]);
  const example = 'printf("one\\n");\n  fork();\n  printf("two\\n");';
  // The answer with a delay before fork: the processes then take turns at other moments, also
  // in the middle of a line and of exit().
  for (const n of [44200, 45900, 49300, 51000, 52700]) all.push([`the answer, with a delay of ${n} before fork`, answer.replace('  fork();', `  for (volatile int i = 0; i < ${n}; i++);\n  fork();`)]);
  all.push(['the example pasted in', answer.replace(/printf\("ready[^]*go\\n"\);/, example)]);
  all.push(['fork where the example has it', answer.replace('  printf("set\\n");\n  fork();', '  fork();\n  printf("set\\n");')]);
  return all;
}
