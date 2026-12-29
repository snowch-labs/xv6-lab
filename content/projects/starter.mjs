// SPDX-License-Identifier: MIT
// The project of Part 1. One program goes through all its steps: each step begins with the
// program that passed the step before. README.md in content/ says what a project holds.

// Every program of this project has a function `start`, which gets a list for `exec`, and a `main`
// that calls it. `fn` is the body of `start`, and `main` the lines of `main` before its exit(0).
const c = (fn, main) => `#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
${fn}}

int
main(void)
{
${main}  exit(0);
}
`;

// The lists of `main`. A list that is too wide for a phone stands on two lines.
const A = '  char *a[] =\n    {"echo", "hello", 0};\n';
const B = '  char *b[] = {"nope", 0};\n';
const C = '  char *c[] =\n    {"cat", "nope", 0};\n';
const ONE_CALL = `${A}  start(a);\n`;
const TWO_CALLS = `${A}${B}  start(a);\n  start(b);\n`;
const LOOP = `${A}${B}${C}  char **all[] = {a, b, c};\n  for (int i = 0; i < 3; i++)\n    start(all[i]);\n`;
// The child's first line: the name of the program, and the child's own process ID.
const SAY = '    printf("%s in process %d\\n",\n      argv[0], getpid());\n';
const CHILD = rest => `  if (fork() == 0) {\n${SAY}${rest}  }\n`;
const ENDED = '  wait(0);\n  printf("ended\\n");\n';
const STATUS = '  int status;\n  wait(&status);\n  printf("ended with status ");\n  printf("%d\\n", status);\n';
const FAILED = '    exec(argv[0], argv);\n    printf("failed to start\\n");\n    exit(1);\n';

const GIVEN = c(`  // Start a child here.

${ENDED}`, ONE_CALL);
const ONE = c(CHILD('    exit(0);\n') + ENDED, ONE_CALL);
const TWO = c(CHILD('    exec(argv[0], argv);\n    exit(0);\n') + ENDED, ONE_CALL);
const THREE = c(CHILD(FAILED) + ENDED, TWO_CALLS);
const FOUR = c(CHILD(FAILED) + STATUS, TWO_CALLS);
const FIVE = c(CHILD(FAILED) + STATUS, LOOP);

// Patterns for hints. They read the program without its comments.
const S = String.raw`\s*`;
const NOT = pattern => String.raw`^(?<![^])(?![^]*${pattern})`;
// The child's block starts with `if (fork() == 0) {`, `if (0 == fork()) {`, `if (!fork()) {`, or the same
// with a variable that keeps what `fork` gave, as `if (pid == 0) {`. It holds no braces of its own.
const HEAD = String.raw`\bif${S}\(${S}(?:fork${S}\(${S}\)${S}==${S}0|0${S}==${S}fork${S}\(${S}\)|!${S}fork${S}\(${S}\)|\w+${S}==${S}0|0${S}==${S}\w+|!${S}\w+)${S}\)${S}\{`;
const IN_CHILD = pattern => String.raw`${HEAD}[^}]*?${pattern}`;
const NOT_IN_CHILD = pattern => NOT(IN_CHILD(pattern));
const FORK = String.raw`\bfork${S}\(`, EXEC = String.raw`\bexec${S}\(`;
const EXIT = n => String.raw`\bexit${S}\(${S}${n}${S}\)`;
// In the child, `exit` comes before `exec`, so the child ends before it runs the program.
const EXIT_FIRST = IN_CHILD(String.raw`\bexit${S}\([^;]*;[^}]*${EXEC}`);
// In the child, `exec` comes before the line that names the program, which then never shows.
const EXEC_FIRST = IN_CHILD(String.raw`${EXEC}[^}]*\bprintf${S}\(${S}"%s in process`);
// What the child shows, typed in place of `%s` and `%d`: the check also runs the program with another list.
const TYPED_SAY = {source: String.raw`\bprintf${S}\(${S}"(?:[^"\\\n]|\\.)*(?:echo|process \d)|%d\\n"${S},[^;]*,${S}\d+${S}\)`,
  text: 'Let the child show the name with `%s` and `argv[0]`, and its number with `%d` and `getpid()`, not words or a number that you typed: the check also runs your program with another list.'};
const TYPED_STATUS = {source: String.raw`\bprintf${S}\(${S}"ended with status${S}-?\d|"(?:ended with status )?%d\\n"${S},${S}-?\d+${S}\)`,
  text: 'Show the status that `wait` gave, with `%d` and `status`, not a number that you typed: the check also runs your program with another list.'};
// A list that the program has, but not written as the goal shows it. `name` is the start of its line.
const KEEP = (name, text, line, why) => ({source: String.raw`^(?<![^])(?=[^]*${name})(?![^]*${text.replace(/[[\]{}().*+?^$|\\]/g, '\\$&')})`, text: `Write the list as the goal shows it: \`${line}\`. ${why}`});
const KEEP_B = KEEP(String.raw`\bchar${S}\*${S}b\b`, '{"nope", 0}', 'char *b[] = {"nope", 0};', 'The check also runs your program with another list there.');
const KEEP_ALL = KEEP(String.raw`\ball${S}\[${S}\]`, '{a, b, c}', 'char **all[] = {a, b, c};', 'The check also runs your program with the lists in another order.');
// A line that came from process 3, the starter itself, not from a child.
const STARTER_SAID = '(?:^|\\n)\\w+ in process 3(?:\\n|$)';
const NO_FORK = {phase: 'output', out: STARTER_SAID, source: NOT(FORK), text: 'The line says process 3: that is the starter itself, because no child was made. Where the comment says, call `fork()`, and show the line only in the child, where `fork` gave back 0.'};
const FROM_STARTER = {phase: 'output', out: STARTER_SAID, text: 'A line says process 3: the starter itself showed it, not the child. Only the child should show it: put it inside `if (fork() == 0) { ... }`.'};
// The starter's own status, from step 3 on: only a child whose `exec` failed ends with 1.
const STARTER_STATUS = [
  {phase: 'status', status: 1, source: String.raw`${HEAD}[^}]*\}[^}]*${EXIT(1)}`, text: 'The starter itself ended with status 1: `exit(1)` stands after the child\u2019s block, so the parent runs it. Move it into the block, after `failed to start`.'},
  {phase: 'status', text: 'The starter itself did not end with status 0. `main` should end with `exit(0)`, as it was given: only a child whose `exec` failed ends with `exit(1)`.'},
];
// A child that goes on past its block runs the parent's lines too.
const RAN_ON = (word, after) => ({phase: 'output', out: `(?:^|\\n)${after}ended[^\\n]*\\nended`, source: NOT_IN_CHILD(EXIT(word)),
  text: `Output shows \`ended\` twice: the child went on after its block, out of the \`if\`, and ran the parent\u2019s lines too. End the child with \`exit(${word});\` at the end of its block.`});

export default {
  id: 'starter',
  part: 0,
  title: 'Start a program and say how it ended',
  objective: 'Start programs in a child, one after another, and say how each ended.',
  intro: [
    'A shell starts each program that you type in a child process, waits for it, and then goes on. In this project you write a small starter of your own, with what Part 1 showed: `fork`, `exec`, an `exec` that fails, and `wait` with an exit status.',
    'You build one program in five steps. After each step you run it, and the page checks your work. The project is optional. You can stop at any time, because your program is kept in this browser.',
  ],
  finished: {
    text: 'Your finished program has a function `start` that runs one program in a child and says how it ended, and a loop that calls it for three lists, one after another. Before each program, the child shows its name and its process ID. Then:',
    table: {head: ['The list', 'What the child shows', 'Then the parent'], rows: [['`{"echo", "hello", 0}`', '`hello`, from `echo`', '`ended with status 0`'], ['`{"nope", 0}`, a program that is not there', '`failed to start`', '`ended with status 1`'], ['`{"cat", "nope", 0}`', '`cat: cannot open nope`, from `cat`', '`ended with status 1`'], ['`{"wc", "README", 0}`', '`45 295 2059 README`, from `wc`', '`ended with status 0`']]},
  },
  steps: [{
    id: 'child',
    title: 'Make a child',
    goal: [
      'The function `start` gets a list `argv`, such as the list `a` of `main`: the program `echo` and its arguments, as for `exec` in lesson {exec}. `argv[0]` is its first text, `"echo"`, the name of the program. `start` is a function of the program\u2019s own: `main` calls it with `start(a);`, and goes on after that line when `start` ends.',
      'Where the comment says, make a child with `fork()`, as in lesson {fork-result}. In the child, show the name of the program and the child\u2019s process ID, which `getpid()` gives back, as in lesson {getpid}. Then end the child with `exit(0)`. The line to show:',
      {code: 'printf("%s in process %d\\n",\n  argv[0], getpid());'},
      '`%s` shows a text, as `%d` shows a number. The parent is written for you: it waits for the child with `wait(0)`, as in lesson {wait}, and then shows `ended`. Output should show:',
      {code: 'echo in process 4\nended'},
    ],
    help: [
      '`if (fork() == 0) { ... }` holds the lines that only the child runs: `fork` gives back 0 in the child.',
      'Without `exit(0)` at the end of its block, the child goes on after the `if`, and runs the parent\u2019s lines too.',
    ],
    outline: ['make a child with `fork()`', 'in the child: show the name and the process ID', 'end the child with `exit(0)`'],
    program: GIVEN,
    expect: {out: 'echo in process 4\nended'},
    also: [{change: ['{"echo", "hello", 0}', '{"wc", "README", 0}'], expect: {out: 'wc in process 4\nended'},
      general: 'Output is right here. But with `{"wc", "README", 0}` as the list, the child should show `wc in process 4`, and it does not. Show the name that the list holds, `argv[0]`, with `%s`.'}],
    without: [TYPED_SAY],
    hints: [
      NO_FORK,
      FROM_STARTER,
      RAN_ON('0', ''),
      {phase: 'output', out: '^\\w+ in process 4$', source: String.raw`${HEAD}[^}]*\}[^}]*${EXIT(0)}`, text: 'Only the child\u2019s line showed. `exit(0)` stands after the child\u2019s block, so the parent runs it too, and ends before it waits and shows `ended`. Put `exit(0);` inside the block, after the line.'},
      {phase: 'output', out: '^\\w+ in process 4$', text: 'The parent did not show `ended`. After the child\u2019s block, does it still wait with `wait(0);`, and then show `ended`?'},
      {phase: 'output', out: '^ended\\n\\w+ in process', text: 'The parent showed `ended` before the child showed its line. Keep `wait(0);` before the parent\u2019s `printf`: it waits until the child has ended.'},
      {phase: 'output', out: '^ended$', source: IN_CHILD(String.raw`\bexit${S}\([^;]*;[^}]*\bprintf`), text: 'Only `ended` showed, from the parent. The child ends with `exit(0)` before its `printf`. Show the line first, then end the child.'},
      {phase: 'output', out: '^ended$', text: 'Only `ended` showed, from the parent: no process showed the line. Make a child with `fork()`, and in it show the line before `exit(0)`.'},
    ],
    general: 'Output should show exactly this:',
    answer: ONE,
    why: 'Only the child runs the lines in the braces of `if (fork() == 0)`, and it ends with `exit(0)`, so the parent alone shows `ended`.',
    pass: 'The child, process 4, showed the name in the list and its own ID, and the parent waited for it. The page also tried `{"wc", "README", 0}`.',
  }, {
    id: 'exec',
    title: 'Run the program in the child',
    goal: [
      'Now let the child run the program. After its line, the child calls `exec(argv[0], argv)`: the name of the program, and the whole list. A working `exec` puts `echo` in place of the starter in the child, as lesson {exec} shows, so `echo` runs in process 4. Output should show:',
      {code: 'echo in process 4\nhello\nended'},
    ],
    help: [
      'Put `exec` after the child\u2019s line: a working `exec` does not come back, so a line after it never runs.',
      'Keep `exit(0)` after `exec`. It runs only if `exec` fails, and step 3 is about that.',
    ],
    outline: ['in the child, after its line: `exec(argv[0], argv);`'],
    expect: {out: 'echo in process 4\nhello\nended'},
    also: [{change: ['{"echo", "hello", 0}', '{"wc", "README", 0}'], expect: {out: 'wc in process 4\n45 295 2059 README\nended'},
      general: 'Output is right here. But with `{"wc", "README", 0}` as the list, the child should run `wc`, and it does not. Run the program that the list names, with the list itself: `exec(argv[0], argv)`.'}],
    without: [TYPED_SAY],
    hints: [
      NO_FORK,
      FROM_STARTER,
      {phase: 'output', out: '^echo in process 4\\nended$', source: EXIT_FIRST, text: 'The child ends with `exit(0)` before it comes to `exec`. Put `exec(argv[0], argv);` after the child\u2019s line, and `exit(0)` after `exec`.'},
      {phase: 'output', out: '^echo in process 4\\nended$', source: NOT_IN_CHILD(EXEC), text: 'Only the child\u2019s line and `ended` showed: the child never runs `echo`. After its line, add `exec(argv[0], argv);`.'},
      {phase: 'output', out: '^echo in process 4\\nended$', text: 'Only the child\u2019s line and `ended` showed, so `echo` did not run. Does the child call `exec(argv[0], argv);` after its line, before `exit(0)`?'},
      {phase: 'output', out: '^hello\\nended$', source: EXEC_FIRST, text: 'The child\u2019s line is missing. It comes after `exec`, and a working `exec` does not come back, so that line never ran. Show the line first, then call `exec`.'},
      {phase: 'output', out: '^hello\\nended$', text: 'The child\u2019s line is missing: `echo` ran, but nothing showed its name and process ID before it. Keep the `printf` of step 1 before `exec`.'},
      RAN_ON('0', 'hello\\n'),
    ],
    general: 'Output should show exactly this:',
    answer: TWO,
    why: 'The child shows its line, and then `exec` puts the program that the list names in its place, in the same process.',
    pass: '`echo` ran in the child, process 4, in place of the starter, and the parent waited for it. The page also tried `{"wc", "README", 0}`.',
  }, {
    id: 'fails',
    title: 'When the program cannot start',
    goal: [
      'What if the program is not there? Add a second list under `a`, and start it after `a`, with `start(b);` under `start(a);`:',
      {code: 'char *b[] = {"nope", 0};'},
      'xv6 has no program `nope`. So `exec` fails, gives back -1, and the child goes on with the line after it, as lesson {exec-fails} shows. There, in place of `exit(0)`, show `failed to start`, and end the child with `exit(1)`, which says that something went wrong. Output should show:',
      {code: 'echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended'},
    ],
    help: [
      'The lines after `exec` run only when `exec` failed: a working `exec` never comes back to them.',
      'Without `exit(1)`, the child goes on out of the `if`, runs the parent\u2019s lines, and goes back into `main` too.',
    ],
    outline: ['the list `b` under `a`, and `start(b);` under `start(a);`', 'in the child, after `exec`: show `failed to start`', 'then end the child with `exit(1)`'],
    expect: {out: 'echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended'},
    also: [{change: ['{"nope", 0}', '{"wc", "README", 0}'], expect: {out: 'echo in process 4\nhello\nended\nwc in process 5\n45 295 2059 README\nended'},
      general: 'Output is right here. But with `{"wc", "README", 0}` as `b`, a program that is there, the program should show what `wc` shows, and no `failed to start`, and it does not. Show `failed to start` only after `exec`, in the child.'}],
    // No run of this step can show the child's status: step 4 shows it. So the page looks for the line,
    // and asks for it only when Output is right, so that the rule never hides why a run went wrong.
    without: [KEEP_B, {...TYPED_SAY, source: TYPED_SAY.source.replace('echo', 'echo|nope')},
      {source: NOT(String.raw`${EXEC}[^}]*\bprintf${S}\(${S}"failed to start\\n"${S}\)${S};(?:(?!\bexit${S}\()[^])*${EXIT(1)}`), out: '^echo in process 4\\nhello\\nended\\nnope in process 5\\nfailed to start\\nended\\n?$',
        text: 'Output is right. Now end the child with `exit(1);` right after `failed to start`, with no other `exit` before it: a child that could not start its program says so with exit status 1, as the program of lesson {exec-fails} does. No run of this step can show the child\u2019s status, so the page looks for the line. Step 4 shows it.'}],
    hints: [
      {phase: 'output', out: '\\nnope in process 5\\nended$', source: IN_CHILD(String.raw`${EXEC}[^}]*\bexit${S}\([^;]*;[^}]*\bprintf${S}\(${S}"failed`), text: 'After `nope in process 5`, nothing said that it failed: the child calls `exit` before its `printf`, and ends there. Show `failed to start` first, then end the child with `exit(1)`.'},
      {phase: 'output', out: '\\nnope in process 5\\nended$', text: 'After `nope in process 5`, nothing said that it failed. `exec` gave back -1, and the child went on with the lines after it. There, show `failed to start`, and end the child with `exit(1)`.'},
      {phase: 'output', out: '^nope in process 4\\n', text: 'Output starts with `nope`: `b` was started first. Start `a` first: `start(b);` goes under `start(a);`.'},
      ...STARTER_STATUS,
      {phase: 'output', out: '^echo in process 4\\nhello\\nended$', source: NOT(String.raw`\bchar${S}\*${S}b\b`), text: 'Only `a` was started. Add the list `b` under `a`, and `start(b);` under `start(a);` in `main`.'},
      {phase: 'output', out: '^echo in process 4\\nhello\\nended$', source: NOT(String.raw`\bstart${S}\(${S}b${S}\)`), text: 'Only `a` was started. Add `start(b);` under `start(a);` in `main`.'},
      RAN_ON('1', 'failed to start\\n'),
      {phase: 'output', out: '(?:^|\\n)echo in process 4\\nfailed to start\\nhello\\n', text: '`failed to start` showed for `echo` too, which did start. Show it only after `exec`, in the child: those lines run only when `exec` failed.'},
      {phase: 'output', out: '^echo in process 4\\nfailed to start\\n', text: '`failed to start` showed before `echo` ran. Show it after `exec`, in the child: a working `exec` never comes back to it, so it shows only when `exec` failed.'},
      {phase: 'output', out: '\\nnope in process 5\\nfailed to start$', text: 'The parent did not show `ended` after `nope`. Does the child end with `exit(1)` in its own block, after `failed to start`, so that the parent still waits and shows `ended`?'},
    ],
    general: 'Output should show exactly this:',
    answer: THREE,
    why: 'The lines after `exec` run only when it failed, so the child says so there and ends with `exit(1)`.',
    pass: 'The child saw that `exec` failed, said so, and ended with `exit(1)`. The page also tried `{"wc", "README", 0}` as `b`. Step 4 shows the status.',
  }, {
    id: 'status',
    title: 'Say how the child ended',
    goal: [
      'The parent should say how the child ended. `wait(&status)` puts the child\u2019s exit status into `status`, as in lesson {wait}. In place of `wait(0);`, keep the status with `int status;` and `wait(&status);`. In place of `ended`, show it:',
      {code: 'ended with status 0'},
      '`echo` ended with 0, and the child that could not start `nope` with 1. Output should show:',
      {code: 'echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1'},
    ],
    help: [
      'Write `int status;` before `wait(&status)`. The `&` gives `wait` the place of `status`, so that it can fill it in.',
      'The line is long for a phone. Two `printf` calls can show one line: `printf("ended with status ");`, and then the status with `%d` and the end of the line, `\\n`.',
    ],
    outline: ['`int status;`', '`wait(&status);` in place of `wait(0);`', 'show `ended with status` and the status, with `%d`'],
    expect: {out: 'echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1'},
    also: [{change: ['{"echo", "hello", 0}', '{"cat", "nope", 0}'], expect: {out: 'cat in process 4\ncat: cannot open nope\nended with status 1\nnope in process 5\nfailed to start\nended with status 1'},
      general: 'Output is right here. But with `{"cat", "nope", 0}` as `a`, the program should show `cat: cannot open nope` and `ended with status 1`, because `cat` ends with 1 when it cannot open a file, and it does not. Show the status that `wait` gave.'}],
    without: [TYPED_STATUS],
    hints: [
      ...STARTER_STATUS,
      {phase: 'output', out: '(?:^|\\n)ended(?:\\n|$)', text: 'Output still shows `ended` alone. Keep the status with `wait(&status);`, and show it in place of that line: `ended with status` and the status, with `%d`.'},
      {phase: 'output', source: NOT(String.raw`\bwait${S}\(`), text: 'The parent shows its line without waiting, so it comes before the child is done, mixed with the child\u2019s lines. Call `wait(&status);` before the `printf`.'},
      {phase: 'output', source: String.raw`\bwait${S}\(${S}0${S}\)`, text: 'The parent shows `status`, but `wait(0)` does not fill it in. Give `wait` the place of `status`: `wait(&status)`, in place of `wait(0)`, as in lesson {wait}.'},
      {phase: 'output', out: 'failed to start\\nended with status 0$', source: IN_CHILD(String.raw`"failed to start\\n"${S}\)${S};${S}${EXIT(0)}`), text: 'The child that could not start `nope` ended with status 0, as if all went well. End it with `exit(1);` after `failed to start`.'},
      {phase: 'output', source: String.raw`\bprintf${S}\(${S}"ended with status[^]*\bwait${S}\(${S}&`, text: 'The parent starts its line before `wait` has come back, so the child\u2019s lines come in the middle of it, and `status` is not filled in yet. Call `wait(&status);` first, then show the line.'},
    ],
    general: 'Output should show exactly this:',
    answer: FOUR,
    why: '`wait(&status)` puts the child\u2019s exit status into `status`: 0 from `echo`, and 1 from the child whose `exec` failed.',
    pass: 'The parent showed the status that each child ended with. The page also tried `{"cat", "nope", 0}`, which starts, and ends with 1.',
  }, {
    id: 'loop',
    title: 'Start three programs with a loop',
    goal: [
      'Now start three programs with a loop. Add a third list under `b`:',
      {code: 'char *c[] =\n  {"cat", "nope", 0};'},
      '`cat` starts, but there is no file `nope`, so it says `cat: cannot open nope` and ends with 1. Then put the three lists into one list:',
      {code: 'char **all[] = {a, b, c};'},
      '`all` holds lists, so it has one more `*` than `a`, which holds texts. `all[0]` is `a`, and `all[i]` is the list at place `i`. In place of `start(a);` and `start(b);`, start each list with a `for` loop, as in lesson {fork-copies}, that goes round three times: `i < 3`. Output should show:',
      {code: 'echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1'},
    ],
    help: [
      'In the loop, `start(all[i]);` starts the list at place `i`: `a`, then `b`, then `c`.',
      'Each list starts in a new child, so the process IDs go up: 4, 5 and 6. `start` waits for each child before the loop goes on.',
    ],
    outline: ['the list `c` under `b`', '`char **all[] = {a, b, c};`', 'a `for` loop that calls `start(all[i]);` three times, in place of `start(a);` and `start(b);`'],
    expect: {out: 'echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1'},
    also: [{change: ['{a, b, c}', '{c, a, b}'], expect: {out: 'cat in process 4\ncat: cannot open nope\nended with status 1\necho in process 5\nhello\nended with status 0\nnope in process 6\nfailed to start\nended with status 1'},
      general: 'Output is right here. But with `{c, a, b}` as `all`, the program should start `cat` first, and it does not. In the loop, start `all[i]`, the list at place `i`.'}],
    without: [KEEP_ALL, TYPED_STATUS,
      {source: NOT(String.raw`\b(?:for|while)${S}\(`), out: '^echo in process 4\\nhello\\nended with status 0\\nnope in process 5\\nfailed to start\\nended with status 1\\ncat in process 6\\ncat: cannot open nope\\nended with status 1\\n?$', text: 'Start the three lists with a loop over `all`, as the goal says: `for (int i = 0; i < 3; i++)` and `start(all[i]);` in it.'}],
    hints: [
      {phase: 'output', out: '^echo in process 4\\nhello\\nended with status 0\\nnope in process 5\\nfailed to start\\nended with status 1$', source: `(?=${NOT(String.raw`\ball${S}\[${S}\]`)})${NOT(String.raw`\bchar${S}\*${S}c\b`).slice(1)}`, text: 'Only `a` and `b` started. Add the list `c` under `b`, put the three lists into `all`, and start each with a loop, in place of `start(a);` and `start(b);`.'},
      {phase: 'output', out: '^echo in process 4\\nhello\\nended with status 0\\nnope in process 5\\nfailed to start\\nended with status 1$', source: NOT(String.raw`\ball${S}\[${S}\]`), text: 'Only `a` and `b` started. Put the three lists into `all`, as `{a, b, c}`, and start each with a loop, in place of `start(a);` and `start(b);`.'},
      {phase: 'output', out: '^echo in process 4\\nhello\\nended with status 0\\nnope in process 5\\nfailed to start\\nended with status 1$', text: 'Only `a` and `b` started: `cat` did not. Is `c` in `all`, as `{a, b, c}`, and does the loop go round three times, with `i < 3`?'},
      {phase: 'output', out: '^echo in process 4\\nhello\\nended with status 0\\necho in process 5', source: NOT(String.raw`\bstart${S}\(${S}all${S}\[`), text: 'The loop starts the same list each time. Start `all[i]`, the list at place `i`, so that each time round it is the next one.'},
      ...STARTER_STATUS,
      {phase: 'crash', source: String.raw`<=${S}3\b`, text: 'xv6 stopped the fourth child. The loop goes round four times: with `i <= 3` it also takes `all[3]`, which is not in the list. Use `i < 3`.'},
      {phase: 'output', source: String.raw`<=${S}3\b`, text: 'The loop goes round four times: with `i <= 3` it also takes `all[3]`, which is not in the list. Use `i < 3`.'},
    ],
    general: 'Output should show exactly this:',
    answer: FIVE,
    why: 'The loop gives `start` each list of `all` in turn, and `start` runs it in a child and waits for it before the loop goes on.',
    pass: 'Your starter runs three programs, one after another, each in a child of its own, and says how each ended: with status 0, failed to start, and with status 1. The page also tried the lists in another order.',
  }],
};
