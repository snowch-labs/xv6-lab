// SPDX-License-Identifier: MIT
// The project of Part 2. One program goes through all its steps: each step begins with the
// program that passed the step before. README.md in content/ says what a project holds.

// Every program of this project starts with these lines, and ends with exit(0) and a brace.
const c = body => `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
${body}  exit(0);
}
`;

// The lists of the two programs. A list that is too wide for a phone stands on two lines.
const A_ECHO = '  char *a[] =\n    {"echo", "one", "two", 0};\n';
const A_CAT = '  char *a[] =\n    {"cat", "README", 0};\n';
const B_WC = '  char *b[] = {"wc", 0};\n';
const B_ECHO = '  char *b[] = {"echo", "hi", 0};\n';
const PIPE = '  int fds[2];\n  pipe(fds);\n';
// The parent of step 1 reads the pipe until `read` gives back 0, as in lesson 5.4, and counts.
const COUNT = `  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\\n", all);
  wait(0);
`;
// The two children. `tidy` closes the ends that a child no longer uses after `dup`.
const LEFT = (tidy, start = 'if (fork() == 0) {') => `  ${start}
    close(1);
    dup(fds[1]);
${tidy ? '    close(fds[0]);\n    close(fds[1]);\n' : ''}    exec(a[0], a);
    exit(1);
  }
`;
const RIGHT = (tidy, start = 'if (fork() == 0) {') => `  ${start}
    close(0);
    dup(fds[0]);
${tidy ? '    close(fds[0]);\n' : ''}    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
`;
const WAITS = '  wait(0);\n  wait(0);\n';
const STATUS = `  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\\n", sa);
  printf("b: %d\\n", sb);
`;
const NAMED = ['int left = fork();\n  if (left == 0) {', 'int right = fork();\n  if (right == 0) {'];

const GIVEN = c(`${A_ECHO}  int fds[2];

  // Make the pipe, and start a.

${COUNT}`);
const ONE = c(`${A_ECHO}${PIPE}${LEFT(false)}${COUNT}`);
const TWO = c(`${A_ECHO}${B_WC}${PIPE}${LEFT(false)}${RIGHT(false)}  close(fds[1]);
${WAITS}`);
const THREE = c(`${A_CAT}${B_ECHO}${PIPE}${LEFT(true)}${RIGHT(true)}  close(fds[0]);
  close(fds[1]);
${WAITS}`);
const FOUR = c(`${A_CAT}${B_ECHO}${PIPE}${LEFT(true, NAMED[0])}${RIGHT(true, NAMED[1])}  close(fds[0]);
  close(fds[1]);
${STATUS}`);
const FIVE = FOUR.replace(B_ECHO, B_WC);

// Patterns for hints. They read the program without its comments.
const S = String.raw`\s*`;
const FDS = n => String.raw`fds${S}\[${S}${n}${S}\]`;
const CLOSE = what => String.raw`\bclose${S}\(${S}${what}${S}\)`;
// A child's block runs from `== 0) {` to its `exec`: a line after `exec` does not run when `exec` works.
// The first block is a's, and the second is b's.
// A child's block starts with `== 0) {`, or `0 == left) {`.
const HEAD = String.raw`(?:==${S}0|\b0${S}==${S}\w+)${S}\)${S}\{`;
const BLOCK = String.raw`${HEAD}(?:(?!\bexec${S}\()[^}])*`;
const IN_A = pattern => String.raw`^(?:(?!${HEAD})[^])*${BLOCK}${pattern}`;
const IN_B = pattern => String.raw`^(?:(?!${HEAD})[^])*${BLOCK}[^]*?${BLOCK}${pattern}`;
const NOT = pattern => String.raw`^(?<![^])(?![^]*${pattern})`;
const NOT_IN_A = pattern => String.raw`^(?<![^])(?!${IN_A(pattern).slice(1)})`;
const NOT_IN_B = pattern => String.raw`^(?<![^])(?!${IN_B(pattern).slice(1)})`;
// The parent's part: after the brace that ends the block of the last `exec`.
const PARENT_AT = String.raw`\bexec${S}\([^;]*;[^}]*\}(?![^]*\bexec${S}\()`, PARENT = PARENT_AT + '[^]*';
// The parent's part has a `wait` before it closes this end.
const LATE = what => String.raw`${PARENT_AT}(?:(?!${CLOSE(what)})[^])*\bwait${S}\(`;
const NOT_IN_PARENT = pattern => String.raw`^(?<![^])(?![^]*${PARENT}${pattern})`;
// A child that the page starts. Its lines are only what the step asks for, so a hint about one
// line holds when the rest of the block is as the step gave it.
const TWO_CHILDREN = String.raw`(?=[^]*${BLOCK}[^]*${BLOCK})`;

// Typed words are not what a program showed.
const TYPED = words => ({source: String.raw`\b(?:printf|fprintf|write)${S}\([^;"]*"(?:[^"\\\n]|\\.)*?(?:${words})`, text: 'Let the programs show these words, not a `printf` or a `write` of your own: the check also runs your program with other programs as `a` and `b`.'});
// The words of `cat` and `echo hi` in steps 3 to 5.
const WORDS = String.raw`write error|\bhi\b|\bcat\b`;
const KEEP = (text, line) => ({source: String.raw`^(?<![^])(?![^]*${text.replace(/[[\]{}().*+?^$|\\]/g, '\\$&')})`, text: `Write the list as the goal shows it: \`${line}\`. The check also runs your program with other words in it.`});
const KEEP_A_CAT = KEEP('{"cat", "README", 0}', 'char *a[] = {"cat", "README", 0};');
const KEEP_B_ECHO = KEEP('{"echo", "hi", 0}', 'char *b[] = {"echo", "hi", 0};');
const KEEP_B_WC = KEEP('{"wc", 0}', 'char *b[] = {"wc", 0};');

const WC_WAITS = 'Your program is right for `echo hi`, which does not read. But the page also tried `wc` as `b`, and the program did not end. `wc` waits while any write end is open, or for the keyboard if its descriptor 0 is still the console. Does every process close `fds[1]` before `wc` reads, and does `b`\u2019s child close 0 before `dup(fds[0])`?';
const NO_PIPE = 'No pipe is made before `fork()`. Call `pipe(fds);` first, before you start `a`: `fork` copies both ends into the child.';
// Ends that no run can show: a child that keeps one after `dup` behaves the same. The rule speaks
// only when the run showed the right Output (`out`), so that it never hides why a run went wrong.
const TIDY = out => [
  {source: NOT_IN_A(CLOSE(FDS(1))), text: 'In `a`\u2019s child, close `fds[1]` too after `dup`: `a` uses only its descriptor 1. No run can show this end, so the page looks for the line `close(fds[1]);` before `exec`.', out},
  {source: NOT_IN_B(CLOSE(FDS(0))), text: 'In `b`\u2019s child, close `fds[0]` too after `dup`: `b` uses only its descriptor 0. No run can show this end, so the page looks for the line `close(fds[0]);` before `exec`.', out},
];
// A status typed in place of the one that `wait` gave.
const STATUS_TYPED = {source: String.raw`\bprintf${S}\(${S}"[ab]:${S}(?:[01]\b|(?:[^"\\\n]|\\.)*"${S},${S}-?\d)`, text: 'Show the status that `wait` gave, with `%d` and its variable, not a number that you typed: the check also runs your program with other programs.'};
const HOLDS_WRITE = 'The program did not end. `wc` reads until `read` gives back 0, and that needs every write end of the pipe closed. Which process still holds `fds[1]` while `wc` reads: the parent, or `b` itself after `exec`?';
const KEYBOARD = 'The program did not end: `wc` waits for input from the keyboard, because its descriptor 0 is still the console. In `b`\u2019s child, close 0 before `dup(fds[0])`, so that the copy gets the number 0.';
const READ_ERROR = '`wc` says `read error`: its descriptor 0 is not the read end of the pipe. Does `b`\u2019s child close 0 and then call `dup(fds[0])`, in that order? And does the parent keep `fds[0]` until both `fork` calls, so that `b` gets it?';
const HOLDS_READ = 'The program did not end. `echo hi` does not read, and ends. `cat` waits for room in the pipe while a read end is open anywhere, and the pipe holds only 512 bytes. Which process still holds `fds[0]`: the parent, or `a` itself after `exec`?';

export default {
  id: 'pipeline',
  part: 1,
  title: 'Join two programs with a pipe',
  objective: 'Run `a | b`: two programs, joined by one pipe.',
  intro: [
    'A shell runs `cat README | wc` with a pipe: `cat` writes into it, and `wc` reads from it. In this project you write that program yourself, with what Parts 1 and 2 showed: `fork`, `exec` and `wait`, and `pipe`, `close` and `dup`.',
    'You build one program in five steps. After each step you run it, and the page checks your work. The project is optional. You can stop at any time, because your program is kept in this browser.',
  ],
  finished: {
    text: 'Your finished program runs `a | b` for the two lists `a` and `b`. Each program gets its end of the pipe, every unused end is closed, and the parent says how each ended:',
    table: {head: ['`a`', '`b`', 'What `b` shows', 'Then'], rows: [['`echo one two`', '`wc`', '`1 2 8`', '`a: 0`, `b: 0`'], ['`cat README`', '`wc`', '`45 295 2059`', '`a: 0`, `b: 0`'], ['`cat README`', '`echo hi`', '`hi`', '`a: 1`, `b: 0`'], ['`nope`, which is not there', '`wc`', '`0 0 0`', '`a: 1`, `b: 0`']]},
  },
  steps: [{
    id: 'left',
    title: 'Start `a` with its output on the pipe',
    goal: [
      'The list `a` holds the program `echo` and its arguments, as for `exec` in lesson {exec}. `a[0]` is its first text, `"echo"`, the name of the program.',
      'Make the pipe with `pipe(fds)`, as in lesson {pipe}. Then start `a` in a child, with its descriptor 1 as the write end of the pipe, as lesson {redirect} does. The parent is written for you: it reads the pipe until `read` gives back 0, and counts the bytes. Output should show:',
      {code: '8 bytes'},
    ],
    help: [
      'Lesson {redirect} sends `echo`\u2019s output into a pipe with `close(1)` and `dup(fds[1])` before `exec`.',
      'If `exec` fails, the child goes on with the next line. End it there with `exit(1)`, as in lesson {exec-fails}.',
    ],
    outline: ['make the pipe', 'fork a child', 'in the child: close descriptor 1', 'make a copy of the write end, which gets the number 1', 'run `a` with `exec(a[0], a)`', 'end the child with `exit(1)` in case `exec` fails'],
    program: GIVEN,
    expect: {out: '8 bytes'},
    // Other words, and another program: the bytes must come from `a`, through the pipe.
    without: [{...TYPED('\\d'), text: 'Let the parent show the count that it read, with `%d` and `all`: the check also runs your program with another program as `a`.'}],
    also: [{change: ['{"echo", "one", "two", 0}', '{"cat", "README", 0}'], expect: {out: '2059 bytes'},
      general: 'Output is right here. But with `{"cat", "README", 0}` as `a`, the program should show `2059 bytes`, and it does not. Start the program that `a` names, `a[0]`, with the list `a`.'}],
    hints: [
      {phase: 'output', source: NOT(String.raw`\bpipe${S}\(${S}fds${S}\)[^]*\bfork${S}\(`), text: NO_PIPE},
      {phase: 'endless', source: NOT(String.raw`\bpipe${S}\(${S}fds${S}\)[^]*\bfork${S}\(`), text: 'The program did not end. ' + NO_PIPE},
      {phase: 'output', out: '^one two\\n0 bytes$', source: NOT_IN_A(CLOSE(1)), text: '`one two` is on the screen, and the pipe got 0 bytes: `echo` wrote to descriptor 1, the screen. In the child, close 1 before `dup(fds[1])`, so that the copy gets the number 1.'},
      {phase: 'output', out: '^one two\\n0 bytes$', source: NOT_IN_A(String.raw`\bdup${S}\(${S}${FDS(1)}`), text: '`one two` is on the screen, and the pipe got 0 bytes: `echo` wrote to descriptor 1, the screen. After `close(1);` the child should call `dup(fds[1])`, so that 1 is the write end of the pipe.'},
      {phase: 'output', out: '^0 bytes$', source: IN_A(String.raw`\bdup${S}\(${S}${FDS(0)}`), text: 'The pipe got 0 bytes. `dup(fds[0])` gave `echo` the read end as its output, and a `write` to the read end gives back -1. Its output should be the write end, `fds[1]`.'},
      {phase: 'output', out: '^0 bytes$', source: IN_A(String.raw`\bdup${S}\([^;]*;(?:(?!\bexec${S}\()[^}])*${CLOSE(1)}`), text: 'The pipe got 0 bytes. `dup` comes before `close(1)`, so the copy got another number, and then `close(1)` left `echo` with no output. Close 1 first.'},
      {phase: 'output', out: '^one two\\n0 bytes$', text: '`one two` is on the screen, and the pipe got 0 bytes. Does the child close descriptor 1 and then call `dup(fds[1])`, before `exec`?'},
      {phase: 'output', out: '^0 bytes$', source: NOT(String.raw`\bfork${S}\(`), text: 'Nothing wrote into the pipe yet. Where the comment says, start `a` in a child: `fork`, and in the child `exec(a[0], a)`.'},
      {phase: 'output', out: '^0 bytes$', source: NOT_IN_A(String.raw`\bexec${S}\(`), text: 'The pipe got 0 bytes: the child never runs `a`. Add `exec(a[0], a);` in the child, after `dup`.'},
      {phase: 'output', out: '^0 bytes$', source: IN_A(String.raw`\bexit${S}\([^;]*;(?:(?!\bexec${S}\()[^}])*\bexec`), text: 'The pipe got 0 bytes: the child calls `exit(1)` before `exec`, so it ends before `a` runs. `exit(1)` belongs after `exec`, for the case that `exec` fails.'},
      {phase: 'output', out: '^0 bytes$', source: IN_A(String.raw`${CLOSE(FDS(1))}(?:(?!\bexec${S}\()[^}])*\bdup${S}\(${S}${FDS(1)}`), text: 'The pipe got 0 bytes. The child closes `fds[1]` before `dup(fds[1])`, so there is nothing left to copy. Close `fds[1]` only after `dup`.'},
      {phase: 'output', out: '^0 bytes$', source: `(?=${IN_A(CLOSE(1))})${NOT_IN_A(String.raw`\bdup${S}\(${S}${FDS(1)}`).slice(1)}`, text: 'The pipe got 0 bytes. The child closes 1, but does not make the write end its new descriptor 1 before `exec`, so `echo` has no output. Call `dup(fds[1])` after `close(1)`.'},
      {phase: 'output', out: '^$', source: String.raw`^(?:(?!${HEAD})[^])*${CLOSE(1)}`, text: 'Output is empty. `close(1)` stands before the child\u2019s block, so the parent closed its own descriptor 1 too, and its `printf` went nowhere. Move `close(1);` into the child\u2019s block.'},
      {phase: 'endless', source: NOT_IN_PARENT(CLOSE(FDS(1))), text: 'The program did not end. The parent keeps its own write end open, so its `read` never gives back 0. Keep `close(fds[1]);` in the parent, before it reads.'},
    ],
    general: 'Output should show exactly this:',
    answer: ONE,
    why: 'The child closes 1 and copies the write end, which then gets the number 1, so `echo` writes into the pipe.',
    pass: '`echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.',
  }, {
    id: 'right',
    title: 'Start `b` with its input on the pipe',
    goal: [
      'Now a second program reads the pipe in place of the parent. Add the list `b` under `a`:',
      {code: 'char *b[] = {"wc", 0};'},
      '`wc` reads its input, descriptor 0, until `read` gives back 0. Then it writes how many lines, words and bytes it read. Start `b` in a second child, with its descriptor 0 as the read end of the pipe. Take out the parent\u2019s lines that read and count, and let the parent wait for both children: `wait(0);` twice. Output should show:',
      {code: '1 2 8'},
    ],
    help: [
      'The second child is like the first one, with the other end: close 0, and copy `fds[0]`. Lesson {redirect}\u2019s program to fix does this for `cat`.',
      '`wc` ends only when every write end is closed, as lesson {pipe-end} shows. Each process that holds `fds[1]` and does not write should close it.',
    ],
    outline: ['the list `b` under `a`', 'fork a second child', 'in it: close 0, and copy the read end', 'close the write end that this child does not use', 'run `b`, and `exit(1)` after it', 'in the parent: close the write end, and wait twice'],
    expect: {out: '1 2 8 '},
    // README is larger than the pipe, so `a` and `b` must both be running, and take turns.
    also: [{change: ['{"echo", "one", "two", 0}', '{"cat", "README", 0}'], expect: {out: '45 295 2059 '},
      general: 'Output is right here. But with `{"cat", "README", 0}` as `a`, the program should show `45 295 2059`, and it does not. README has 2059 bytes and the pipe holds 512, so `cat` waits for room until `wc` reads. Does the parent start `b` before it waits?'},
    {change: ['{"wc", 0}', '{"cat", 0}'], expect: {out: 'one two'},
      general: 'Output is right here. But with `{"cat", 0}` as `b`, the program should show `one two`, and it does not. Start the program that `b` names, `b[0]`, with the list `b`.'}],
    without: [KEEP_B_WC, TYPED('\\d'), {source: NOT(String.raw`\bwait${S}\(`), text: 'Let the parent wait for both children, with `wait(0);` twice, so that it ends after them.'}],
    hints: [
      {phase: 'endless', source: NOT(String.raw`\bchar${S}\*${S}b${S}\[`), text: 'The program did not end. Add the list `b` under `a`, and start it in a second child.'},
      {phase: 'endless', source: NOT_IN_PARENT(CLOSE(FDS(1))), text: 'The program did not end. `wc` reads until every write end is closed, and the parent still holds `fds[1]` while it waits. Close it in the parent, after both `fork` calls and before `wait`.'},
      {phase: 'endless', source: String.raw`${TWO_CHILDREN}${NOT_IN_B(CLOSE(0)).slice(1)}`, text: KEYBOARD},
      {phase: 'endless', source: LATE(FDS(1)), text: 'The program did not end. The parent closes `fds[1]` only after a `wait`, but `wc` cannot end while the parent holds that write end. Close `fds[1]` in the parent before the `wait` calls.'},
      {phase: 'endless', source: String.raw`${TWO_CHILDREN}${NOT_IN_B(CLOSE(FDS(1))).slice(1)}`, text: HOLDS_WRITE,
        more: 'In `b`\u2019s child, close `fds[1]` before `exec`: after `exec` the child is `wc`, and its own write end keeps the pipe open.'},
      {phase: 'endless', text: HOLDS_WRITE},
      {phase: 'output', out: '^wc: read error$', text: READ_ERROR},
      {phase: 'output', out: '^$', source: String.raw`${TWO_CHILDREN}${NOT_IN_B(String.raw`\bexec${S}\(`).slice(1)}`, text: 'Output is empty: `b`\u2019s child never runs `b`. Add `exec(b[0], b);` in that child, after `dup`.'},
      {phase: 'output', out: '^$', source: IN_B(String.raw`\bexit${S}\([^;]*;(?:(?!\bexec${S}\()[^}])*\bexec`), text: 'Output is empty: `b`\u2019s child calls `exit(1)` before `exec`, so it ends before `wc` runs. `exit(1)` belongs after `exec`.'},
      {phase: 'output', source: String.raw`${PARENT}\bread${S}\(${S}${FDS(0)}`, text: 'The parent still reads from the pipe, so it takes bytes that `wc` should get. Take out the parent\u2019s lines that read and count.'},
      {phase: 'output', out: '(?:^|\\n)\\d+ bytes(?:\\n|$)', text: 'Output still shows the parent\u2019s count. Take out the parent\u2019s lines that read and count, and start `wc` in a second child.'},
      {phase: 'output', out: '^0 0 0 $', text: '`wc` read nothing. Does `a`\u2019s child still have descriptor 1 as the write end, and does the parent leave the bytes in the pipe?'},
    ],
    general: 'Output should show exactly what `wc` writes:',
    answer: TWO,
    why: 'The second child closes 0 and copies the read end, and closes its own write end. The parent closes its write end too, so `wc` sees the end of the pipe.',
    pass: '`wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.',
  }, {
    id: 'unused',
    title: 'Close every unused end',
    goal: [
      'What if `b` does not read? Change the lists to these:',
      {code: 'char *a[] =\n  {"cat", "README", 0};\nchar *b[] = {"echo", "hi", 0};'},
      '`echo hi` writes `hi` and ends without reading. `cat` fills the pipe, which holds 512 bytes, and then waits for room. While any read end is open, the kernel lets it wait. Once every read end is closed, the `write` that `cat` waits in gives back -1, and `cat` says `write error` and ends.',
      'Close every end that a process does not use: in each child, both ends after `dup`, and in the parent, both ends after the two `fork` calls. Output should show:',
      {code: 'hi\ncat: write error'},
    ],
    help: [
      'After `dup`, a child has two descriptors for one end: the number 0 or 1, and the one in `fds`. The program that `exec` starts uses only 0 or 1.',
      'The parent uses neither end after both `fork` calls. Its `fds[0]` keeps the pipe open for reading as long as it waits.',
    ],
    outline: ['the two new lists', 'in `a`\u2019s child: close `fds[0]` and `fds[1]` after `dup`', 'in `b`\u2019s child: close `fds[0]` and `fds[1]` after `dup`', 'in the parent: close `fds[0]` and `fds[1]` before the `wait` calls'],
    expect: {out: 'hi\ncat: write error'},
    also: [{change: ['{"echo", "hi", 0}', '{"echo", "bye", 0}'], expect: {out: 'bye\ncat: write error'},
      general: 'Output is right here. But with `{"echo", "bye", 0}` as `b`, the program should show `bye` and then `cat: write error`, and it does not. Let the two programs show their words.'},
    {change: ['{"echo", "hi", 0}', '{"wc", 0}'], expect: {out: '45 295 2059 '},
      hints: [{out: '^wc: read error', text: 'Your program is right for `echo hi`, which does not read. But the page also tried `wc` as `b`, and `wc` said `read error`: its descriptor 0 was not the read end. Does the parent close `fds[0]` only after both `fork` calls, so that `b` still gets it?'},
        {out: '^$', ended: 'other', text: WC_WAITS}],
      general: 'Output is right here. But with `{"wc", 0}` as `b`, the program should show `45 295 2059`, and it does not. Does `b` get the read end as its descriptor 0, and is every write end closed once `cat` ends?'}],
    without: [KEEP_A_CAT, KEEP_B_ECHO, TYPED(WORDS), ...TIDY('^hi\\ncat: write error\\n?$')],
    hints: [
      {phase: 'output', out: '^hi$', text: 'Output shows only `hi`, so `cat` said nothing. Does `a`\u2019s child run `exec(a[0], a);` after `dup`, with `exit(1)` only after it?'},
      {phase: 'endless', source: NOT_IN_PARENT(CLOSE(FDS(0))), text: HOLDS_READ,
        more: 'Close `fds[0]` in the parent, after both `fork` calls and before `wait`.'},
      {phase: 'endless', source: NOT_IN_A(CLOSE(FDS(0))), text: HOLDS_READ,
        more: 'In `a`\u2019s child, close `fds[0]` before `exec`. After `exec` the child is `cat`, and its own read end keeps it waiting.'},
      {phase: 'endless', source: LATE(FDS(0)), text: 'The program did not end. The parent closes `fds[0]` only after a `wait`, but `cat` cannot end while the parent holds that read end. Close `fds[0]` in the parent before the `wait` calls.'},
      {phase: 'endless', text: 'The program did not end. Once `echo` has ended, no process reads the pipe, so `cat` should get `write error`, and the parent should see both end. Which process still holds an end of the pipe that it does not use?'},
    ],
    general: 'Output should show exactly this:',
    answer: THREE,
    why: 'Every process closes the ends that it does not use, so when `echo` ends, no read end is left open, and `cat` gets `write error` in place of waiting for ever.',
    pass: 'When `echo` ended, no read end was left open, so `cat` stopped with `write error` and did not wait for ever.',
  }, {
    id: 'wait-both',
    title: 'Wait for both, and say how each ended',
    goal: [
      'The parent should say how each program ended, `a` first:',
      {code: 'a: 1\nb: 0'},
      '`cat` ended with exit status 1 after its `write error`, and `echo` with 0. `wait(&s)` puts the exit status of a child into `s`, as in lesson {wait}, and gives back the process ID of that child. `fork` gives each child\u2019s ID to the parent, as lesson {fork-result} shows. Keep each one: `int left = fork();` in place of `fork()` for `a`, and `int right = fork();` for `b`. Then `if (left == 0)` asks whether this is the child.',
      'The children may end in either order, so look at the ID that each `wait` gives back. Output should show:',
      {code: 'hi\ncat: write error\na: 1\nb: 0'},
    ],
    help: [
      '`for (int i = 0; i < 2; i++) { ... }` runs its lines twice, as in lesson {reader-waits}. One `wait` in it is enough.',
      'Here `b` ends first: `cat` cannot end until `echo` has. So a program that takes the first `wait` for `a` shows the two numbers the wrong way round.',
    ],
    outline: ['keep the ID of each child: `int left = fork();`, `int right = fork();`', 'in the parent: `wait(&s)` twice, and keep the ID it gives back', 'if that ID is `left`, its status is `a`\u2019s, else `b`\u2019s', 'then show `a:` and `b:` with `printf("a: %d\\n", sa);`'],
    expect: {out: 'hi\ncat: write error\na: 1\nb: 0'},
    also: [{change: ['{"echo", "hi", 0}', '{"wc", 0}'], expect: {out: '45 295 2059 \na: 0\nb: 0'},
      hints: [{out: '^$', ended: 'other', text: WC_WAITS.replace('`echo hi`, which does not read', '`cat README` and `echo hi`')},
        {out: 'wc: read error', text: READ_ERROR}],
      general: 'Output is right here. But with `{"wc", 0}` as `b`, the program should show `45 295 2059`, then `a: 0` and `b: 0`, and it does not. Does `wc` get the read end and see every write end closed, and does the parent show the status that each `wait` gave?'},
    {change: ['{"echo", "hi", 0}', '{"nope", 0}'], expect: {out: 'cat: write error\na: 1\nb: 1'},
      general: 'Output is right here. But with `{"nope", 0}` as `b`, a program that is not there, the program should show `cat: write error`, `a: 1` and `b: 1`, and it does not. Does `b`\u2019s child end with `exit(1)` after `exec`, and does the parent keep the status of `b` too?'}],
    without: [KEEP_A_CAT, KEEP_B_ECHO, STATUS_TYPED, TYPED(WORDS), ...TIDY('^hi\\ncat: write error\\na: 1\\nb: 0\\n?$')],
    hints: [
      {phase: 'output', out: '\\na: 0\\nb: 1$', text: 'The two numbers are the wrong way round: `cat` ends with 1 here, and `echo` with 0. Give each status to the child whose ID `wait` gave back: compare that ID with `left`, which `fork` gave for `a`.'},
      {phase: 'output', out: '^hi\\ncat: write error$', text: 'The parent does not say yet how the two ended. After the waits, show `a:` and `b:` with their exit status.'},
      {phase: 'endless', source: String.raw`\bwait${S}\([^]*\bfork${S}\(`, text: 'The program did not end. The parent waits before it starts `b`. `cat` cannot end while no one reads, so that `wait` never comes back. Start both children first, then close the ends, then wait.'},
      {phase: 'endless', text: 'The program did not end. Does the parent start both children, close both ends, and only then wait twice?'},
    ],
    general: 'Output should show exactly this:',
    answer: FOUR,
    why: 'The parent keeps each child\u2019s ID from `fork`, and each `wait` gives back the ID of the child that ended, so its status goes to the right program.',
    pass: 'The parent waited for both, and showed how each ended. The page also tried `wc` and `nope` as `b`. Step 5 tries a case where `a` ends first.',
  }, {
    id: 'cat-wc',
    title: 'Run `cat README | wc`',
    goal: [
      'Now the real pipeline. Change `b` back to `wc`:',
      {code: 'char *b[] = {"wc", 0};'},
      'README has 2059 bytes, and the pipe holds 512. So `cat` and `wc` are both running, and take turns on the one processor: `cat` waits for room while `wc` reads, many times over. Output should show:',
      {code: '45 295 2059\na: 0\nb: 0'},
      'The page also runs your program with `echo hi` and `{"nope", 0}` as `b`, and with `{"nope", 0}` as `a`. There is no program `nope`. Then `exec` fails, `a`\u2019s child ends with `exit(1)`, and `wc` reads an empty pipe to its end. Here `a` ends first. Output should then show:',
      {code: '0 0 0\na: 1\nb: 0'},
    ],
    help: ['The list `b` changes. If the program does not end, look at where the parent waits and closes.', 'When `exec` fails, the child goes on with the line after it. Without `exit(1)` there, it runs the parent\u2019s lines too.'],
    outline: ['the list `b` with `wc`'],
    expect: {out: '45 295 2059 \na: 0\nb: 0'},
    also: [{change: ['{"cat", "README", 0}', '{"echo", "one", "two", 0}'], expect: {out: '1 2 8 \na: 0\nb: 0'},
      general: 'Output is right here. But with `{"echo", "one", "two", 0}` as `a`, the program should show `1 2 8`, then `a: 0` and `b: 0`, and it does not. Let `wc` show its count, and show the status that `wait` gave.'},
    {change: ['{"wc", 0}', '{"echo", "hi", 0}'], expect: {out: 'hi\ncat: write error\na: 1\nb: 0'},
      hints: [{out: '\\na: 0\\nb: 1$', text: 'With `echo hi` as `b`, the two numbers are the wrong way round: `cat` ends with 1 there, and `echo` with 0. Give each status to the child whose ID `wait` gave back: compare that ID with `left`.'}],
      general: 'Output is right here. But with `{"echo", "hi", 0}` as `b`, as in step 4, the program should show `hi`, `cat: write error`, `a: 1` and `b: 0`, and it does not. Does each status go to the child whose ID `wait` gave back, and does every process close the ends that it does not use?'},
    {change: ['{"wc", 0}', '{"nope", 0}'], expect: {out: 'cat: write error\na: 1\nb: 1'},
      general: 'Output is right here. But with `{"nope", 0}` as `b`, the program should show `cat: write error`, `a: 1` and `b: 1`, and it does not. Does `b`\u2019s child end with `exit(1)` after `exec`, and does the parent keep the status of `b` too?'},
    {change: ['{"cat", "README", 0}', '{"nope", 0}'], expect: {out: '0 0 0 \na: 1\nb: 0'},
      hints: [{out: '\\na: 0\\nb: 1$', text: 'With `nope` as `a`, the two numbers are the wrong way round: `a`\u2019s child ends with 1 there, and `wc` with 0. Give each status to the child whose ID `wait` gave back: compare that ID with `left`.'}],
      general: 'Output is right here. But with `{"nope", 0}` as `a`, a program that is not there, the program should show `0 0 0`, then `a: 1` and `b: 0`, and it does not. Does `a`\u2019s child end with `exit(1)` right after `exec`, and does each status go to the child whose ID `wait` gave back?'}],
    without: [KEEP_A_CAT, KEEP_B_WC, STATUS_TYPED, TYPED('\\d|' + WORDS), ...TIDY('^45 295 2059 \\na: 0\\nb: 0\\n?$')],
    hints: [
      {phase: 'output', out: 'wc: read error', text: READ_ERROR},
      {phase: 'endless', source: String.raw`\bwait${S}\([^]*\bfork${S}\(`, text: 'The program did not end. The parent waits before it starts `b`, and `cat` cannot end until someone reads. Start both children first, then close the ends, then wait.'},
      {phase: 'endless', source: String.raw`${TWO_CHILDREN}${NOT_IN_B(CLOSE(0)).slice(1)}`, text: KEYBOARD},
      {phase: 'endless', text: HOLDS_WRITE},
    ],
    general: 'Output should show exactly this:',
    answer: FIVE,
    why: 'With `b` as `wc`, the same program runs `cat README | wc`: `cat` writes into the pipe while `wc` reads from it.',
    pass: 'Your program runs `cat README | wc`, as a shell does: one pipe, two programs that are running together, every unused end closed, and both waited for. It also says how each ended when `a` cannot start.',
  }],
};
