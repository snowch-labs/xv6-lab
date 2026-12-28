// SPDX-License-Identifier: MIT

// Every program of this chapter starts with these lines, and ends with exit(0) and a brace.
const c = body => `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
${body}  exit(0);
}
`;

const CLOSE = n => String.raw`\bclose\s*\(\s*${n}\s*\)`;
// The child's block, from `if (fork() == 0) {` to its `exec` (or its first `}`), holds this pattern:
// a line after `exec` never runs when `exec` works.
const IN_CHILD = pattern => String.raw`\bfork\s*\(\s*\)\s*==\s*0\s*\)\s*\{(?:(?!\bexec\s*\()[^}])*` + pattern;

export default {
  id: 'redirect',
  title: 'Send a program\u2019s output into a pipe',
  objective: 'Say where a program writes after `close(1)` and `dup` of a pipe\u2019s write end.',
  intro: [
    'A program writes its output to descriptor 1. Here the child closes descriptor 1 and calls `dup(fds[1])`. Then it runs `echo hi` with `exec`. The parent waits for it, reads from the pipe, and shows how many bytes it got.',
    {strong: 'The C here:', text: '`char *argv[] = {"echo", "hi", 0};`, here on two lines, is the list of texts for `exec`, as in lesson {exec}: the program\u2019s name, its argument, and 0 to end the list.'},
  ],
  focus: [13],
  program: c(`  int fds[2];
  char *argv[] =
    {"echo", "hi", 0};
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec("echo", argv);
  }
  close(fds[1]);
  wait(0);
  char buf[20];
  int n = read(fds[0], buf, 20);
  printf("pipe: %d bytes\\n", n);
`),
  output: true,
  question: {
    line: 13,
    text: 'Where does `echo` write `hi`? What will Output show?',
    choices: [
      {value: 'A', output: 'hi\npipe: 0 bytes',
        mistake: 'exec gives the new program fresh descriptors, with 1 for the screen',
        head: 'You chose A, but Output shows `pipe: 3 bytes`, and no `hi`.',
        text: '`exec` kept the child\u2019s descriptors. Its descriptor 1 was the write end of the pipe, so `echo` wrote `hi` into the pipe.'},
      {value: 'B', output: 'pipe: 3 bytes', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The child\u2019s descriptor 1 was the write end of the pipe, so `echo` wrote `hi` and its line end into the pipe, and not to the screen.'},
      {value: 'C', output: 'hi\npipe: 3 bytes',
        mistake: 'dup copies the output, so it goes to both places',
        head: 'You chose C, but Output shows only `pipe: 3 bytes`.',
        text: 'Descriptor 1 stood only for the write end of the pipe. Nothing went to the screen.'},
    ],
    none: {head: 'Output shows `pipe: 3 bytes`.',
      text: 'The child\u2019s descriptor 1 was the write end of the pipe, so `echo` wrote `hi` and its line end into the pipe, and not to the screen.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 12 closed descriptor 1, so the number 1 was free. `dup` gives back the lowest number that is free, so line 13 made descriptor 1 a second descriptor for the write end of the pipe.',
    'Line 14 ran `echo` in the child, and `exec` kept the descriptors as they were. `echo` writes its output to descriptor 1, as every program does. So `hi` and its line end, 3 bytes, went into the pipe.',
    'The parent waited for the child, and then read the 3 bytes from the pipe.',
    'A program reads its input from descriptor 0 in the same way. This is how a shell runs `echo hi | wc`: the output of `echo` goes into a pipe, and `wc` reads its input from that pipe.',
  ],
  tries: ['Delete line 12, `close(1);`. Guess what Output shows now, and then run the program.'],
  takeaway: 'A program writes its output to descriptor 1 and reads its input from descriptor 0, and `exec` keeps the descriptors. So `close` and `dup` before `exec` can join a program\u2019s output or its input to a pipe.',
  fix: {
    lang: 'c',
    focus: [11, 12],
    goal: ['Output should show this line:', {code: 'one two'},
      '`cat` reads its input, descriptor 0, until `read` gives back 0, and writes what it read to its output, descriptor 1. The child should run `cat` with the read end of the pipe as its input, so that `cat` shows what the parent writes into the pipe. But the program never ends.'],
    program: c(`  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\\n", 8);
  close(fds[1]);
  wait(0);
`),
    expect: {out: 'one two'},
    // Other words go through the pipe: what shows must come out of cat, not a typed text.
    also: [{change: ['"one two\\n", 8', '"three\\n", 6'], expect: {out: 'three'},
      general: 'Output is right here, but with `"three\\n", 6` in the parent\u2019s `write` the program should show `three`, and it does not. Let `cat` show what came through the pipe.'}],
    without: [
      {source: String.raw`^(?<![^])(?![^]*"one two\\n", 8)`, text: 'Keep `"one two\\n", 8` in the parent\u2019s `write`: the check also runs your program with other words there.'},
      {source: String.raw`\bwrite\s*\(\s*1\s*,\s*"(?!\\n")|\bprintf\s*\(\s*"(?:\\.|[^"%\\])*?[a-z]`, text: 'Let `cat` show the words: they should come out of the pipe, and not from a text that you write to Output.'},
      {source: String.raw`^(?<![^])(?![^]*\bexec\s*\(\s*"cat"\s*,\s*argv\s*\))`, text: 'Keep `exec("cat", argv);` in the child: `cat` should show what comes through the pipe.'},
    ],
    hints: [
      {phase: 'output', source: String.raw`^(?<![^])(?![^]*\bpipe\s*\(\s*fds\s*\)[^]*\bfork\s*\()`, text: 'The program does not call `pipe(fds);` before `fork()`, so parent and child do not share one pipe. Call `pipe(fds);` first: `fork` copies its two ends into the child.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?![^]*\bpipe\s*\(\s*fds\s*\)[^]*\bfork\s*\()`, text: 'The program did not end. It does not call `pipe(fds);` before `fork()`, so parent and child do not share one pipe. Call `pipe(fds);` first: `fork` copies its two ends into the child.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?=[^]*${IN_CHILD(CLOSE(1))})(?![^]*${IN_CHILD(CLOSE(0))})`, text: 'The program did not end: `cat` waits for input from the keyboard, because its descriptor 0 is still the console. `close(1)` freed the number 1, so `dup(fds[0])` gave the read end the number 1. Which number is a program\u2019s input?',
        more: 'Change `close(1);` to `close(0);`, so that `dup(fds[0])` gets the number 0.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?![^]*${IN_CHILD(CLOSE(0))})`, text: 'The program did not end: `cat` waits for input from the keyboard, because its descriptor 0 is still the console. `dup(fds[0])` gives the read end the lowest number that is free. Close 0 first, so that this number is 0.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?![^]*${IN_CHILD(String.raw`\bclose\s*\(\s*fds\s*\[\s*1\s*\]\s*\)`)})`, text: 'The program did not end: `cat` reads until `read` gives back 0, and that needs every write end closed. The child no longer closes its own `fds[1]` before `exec`, so `cat` holds a write end itself. Keep `close(fds[1]);` in the child.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?![^]*\bexec\s*\(\s*"cat"\s*,\s*argv\s*\)\s*;[^}]*\}(?:(?!\bwait\s*\()[^])*\bclose\s*\(\s*fds\s*\[\s*1\s*\]\s*\))`, text: 'The program did not end. `cat` reads until `read` gives back 0, and that needs every write end closed. The parent still holds its `fds[1]` while it waits for the child, so `cat` waits for more bytes, and the parent waits for `cat`. Close `fds[1]` in the parent before `wait(0);`.'},
      {phase: 'output', out: '^cat: write error$', source: IN_CHILD(CLOSE(1)), text: '`cat` says `write error`: the child closes descriptor 1, so `cat` has no output. Close only 0, the input, and keep 1, the screen.'},
      {phase: 'output', out: '^cat: read error$', source: IN_CHILD(String.raw`\bdup\s*\(\s*fds\s*\[\s*1\s*\]`), text: '`cat` says `read error`. `dup(fds[1])` gave `cat` the write end of the pipe as its input, and a `read` from the write end gives back -1. Its input should be the read end, `fds[0]`.'},
      {phase: 'output', out: '^cat: read error$', source: IN_CHILD(String.raw`\bdup\s*\([^;]*;[^}]*` + CLOSE(0)), text: '`cat` says `read error`: its descriptor 0 is closed. `dup` comes before `close(0)`, so `dup` gave the read end another number, and then `close(0)` left `cat` with no input. Close 0 first, and then `dup(fds[0])` gets the number 0.'},
      {phase: 'output', out: '^cat: read error$', text: '`cat` says `read error`: it could not read its descriptor 0. Does the child close 0 and then `dup(fds[0])`, so that 0 is the read end of the pipe?'},
      {phase: 'output', out: '^$', source: String.raw`\bwait\s*\([^]*\bwrite\s*\(\s*fds\s*\[\s*1`, text: 'Output is empty. The parent writes into the pipe only after `wait(0)`, but `cat` had ended by then: the pipe was empty, and no write end was open. Write into the pipe first, then close `fds[1]`, and then wait.'},
      {phase: 'output', out: '^$', source: String.raw`\}[^]*\bclose\s*\(\s*fds\s*\[\s*1\s*\]\s*\)[^]*\bwrite\s*\(\s*fds\s*\[\s*1`, text: 'Output is empty. The parent closes `fds[1]` before it writes into it, so its `write` gives back -1, and `cat` gets nothing. Write first, and then close `fds[1]`.'},
      {phase: 'output', out: '^$', text: 'Output is empty. Does the parent write into `fds[1]` before it closes it, and does the child close 0 and then `dup(fds[0])`, so that `cat` reads from the pipe?'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['    close(1);\n', '    close(0);\n']],
      why: 'Now `close(0)` frees the number 0, so `dup(fds[0])` makes descriptor 0 the read end of the pipe. `cat` reads its input from the pipe, and writes to descriptor 1, the screen.'},
    pass: '`cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.',
  },
};
