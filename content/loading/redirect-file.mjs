// SPDX-License-Identifier: MIT
// Lesson 15.5: the shell builds `>` and `<` from fork, close, open and exec: in the child, it closes the
// descriptor to replace, and open gives the file that lowest free number. A user program, as the main
// course's lessons are: the shell is a user program, and the course rebuilds only the kernel. The
// example opens before it closes; the fix closes 1 where `<` needs 0.

// The programs of this lesson open files, so they need the names of kernel/fcntl.h.
const cw = body => `#include "kernel/types.h"
#include "kernel/fcntl.h"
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
// A `{...}` with no braces in it, such as a list of words, does not end the block.
const IN_CHILD = pattern => String.raw`\bfork\s*\(\s*\)\s*==\s*0\s*\)\s*\{(?:(?!\bexec\s*\()(?:[^{}]|\{[^{}]*\}))*` + pattern;
const OPEN_IN = String.raw`\bopen\s*\(\s*"in"`;

export default {
  id: 'redirect-file',
  title: 'How the shell sends output to a file',
  objective: 'Build `echo hi > out` from `fork`, `close`, `open` and `exec`, and say why the order matters.',
  intro: [
    'When you type `echo hi > out`, the shell forks a child, and the child changes its own descriptors before it calls `exec`. These lines try to do the same: the child opens `out`, closes descriptor 1, and runs `echo hi`. Then the parent reads `out` and shows how many bytes it holds.',
    {strong: 'The C here:', text: '`O_WRONLY | O_CREATE | O_TRUNC` asks `open` to open the file for writing, to make it if there is none, and to empty it if it holds bytes. `O_RDONLY` opens it for reading.'},
  ],
  focus: [11, 13],
  program: cw(`  char *argv[] =
    {"echo", "hi", 0};
  if (fork() == 0) {
    open("out", O_WRONLY |
         O_CREATE | O_TRUNC);
    close(1);
    exec("echo", argv);
  }
  wait(0);
  char buf[20];
  int fd = open("out", O_RDONLY);
  int n = read(fd, buf, 20);
  printf("out: %d bytes\\n", n);
`),
  output: true,
  question: {
    line: 13,
    text: 'Where does `echo` write `hi`? What will Output show?',
    choices: [
      {value: 'A', output: 'out: 3 bytes',
        mistake: 'A file that a process has just opened becomes its output',
        head: 'You chose A, but Output shows `out: 0 bytes`.',
        text: '`open` gave `out` the number 3, and `echo` writes to 1, which was closed by then. Nothing reached `out`.'},
      {value: 'B', output: 'hi\nout: 0 bytes',
        mistake: 'A program that has no descriptor 1 writes to the screen',
        head: 'You chose B, but no `hi` showed.',
        text: 'The child closed 1 before `exec`, so `echo` had no descriptor 1 at all, and its `write` went nowhere: not to the screen, and not into `out`, which had the number 3.'},
      {value: 'C', output: 'out: 0 bytes', right: true,
        head: 'You chose C. Your guess is right.',
        text: '`open` gave `out` the number 3, and `echo` writes to 1, which was closed by then. Its `write` went nowhere.'},
    ],
    none: {head: 'Output shows `out: 0 bytes`.',
      text: '`open` gave `out` the number 3, and `echo` writes to 1, which was closed by then. Its `write` went nowhere.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'When line 11 ran, 0, 1 and 2 were in use, so `open` gave back 3, the lowest number that was free. Line 13 then closed 1. `exec` kept the descriptors, and `echo` wrote `hi` to 1, which stood for nothing: its `write` gave back -1, and `echo` does not check. `out` stayed empty.',
    'The shell does it the other way round. In `runcmd()` in `user/sh.c`, a command with `> out` runs `close(1)`, then `open("out", O_WRONLY|O_CREATE|O_TRUNC)`, then `exec`. `close` frees 1, so `open` gets 1, and `echo` writes into the file without knowing it. `< in` is the same with 0, the input, and `O_RDONLY`.',
    'All of this happens in the child, after `fork` and before `exec`. The shell\u2019s own descriptors stay as they were, so its next prompt still goes to the screen.',
  ],
  tries: ['Swap lines 11 to 13 round: `close(1);` first, then the `open`. Guess what Output shows now, and then run the program.'],
  takeaway: 'The shell builds `>` from the kernel\u2019s calls: in the child, after `fork`, it closes 1, opens the file, which gets the lowest free number, 1, and then calls `exec`. `<` closes 0 instead. The program that runs knows nothing of it.',
  fix: {
    lang: 'c',
    focus: [14],
    goal: ['Output should show this line:', {code: '1 2 8'},
      '`wc` counts the lines, words and bytes of its input, descriptor 0. The program writes `one two` into a file, `in`, and should then run `wc < in`, as the shell would: the child should give `wc` the file `in` as its input. But the program never ends.'],
    program: cw(`  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(1);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
`),
    expect: {out: '1 2 8 '},
    // Other words go into the file: what shows must come out of wc, reading the file.
    also: [{change: ['"one two\\n", 8', '"a b c\\n", 6'], expect: {out: '1 3 6 '},
      general: 'Output is right here, but with `"a b c\\n", 6` in the `write` the program should show `1 3 6`, and it does not. Let `wc` count what is in the file.'}],
    without: [
      {source: String.raw`^(?<![^])(?![^]*"one two\\n", 8)`, text: 'Keep `"one two\\n", 8` in the `write`: the check also runs your program with other words there.'},
      {source: String.raw`\bprintf\s*\(|\bwrite\s*\(\s*1\s*,`, text: 'Let `wc` show the numbers: they should come from `wc`, and not from a text that you write to Output.'},
      {source: String.raw`^(?<![^])(?![^]*\bexec\s*\(\s*"wc"\s*,\s*argv\s*\))`, text: 'Keep `exec("wc", argv);` in the child: `wc` should count the file.'},
      {source: String.raw`^(?<![^])(?![^]*${IN_CHILD(String.raw`(?:${CLOSE(0)}|\bdup\s*\()`)})`, out: '^1 2 8', text: 'Output is right, but change descriptor 0 in the child, after `fork`, as the shell does: the parent\u2019s own input stays the console.'},
    ],
    hints: [
      {phase: 'endless', source: String.raw`^(?<![^])(?=[^]*${IN_CHILD(CLOSE(1))})(?![^]*${IN_CHILD(CLOSE(0))})`, text: 'The program did not end: `wc` waits for input from the keyboard, because its descriptor 0 is still the console. `close(1)` freed the number 1, so `open` gave `in` the number 1. Which number is a program\u2019s input?',
        more: 'Change `close(1);` to `close(0);`, so that `open` gets the number 0.'},
      {phase: 'endless', text: 'The program did not end: `wc` waits for input from the keyboard, because its descriptor 0 is still the console. `open` gives the lowest number that is free. Close 0 in the child first, so that `open("in", O_RDONLY)` gets 0.'},
      {phase: 'output', out: 'read error', source: IN_CHILD(OPEN_IN + String.raw`[^;]*;[^}]*` + CLOSE(0)), text: '`wc` says `read error`: its descriptor 0 is closed. `open` comes before `close(0)`, so `open` gave `in` another number, and then `close(0)` left `wc` with no input. Close 0 first, then open the file.'},
      {phase: 'output', out: 'read error', text: '`wc` says `read error`: it could not read its descriptor 0. Does the child close 0 and then open `in` with `O_RDONLY`, so that 0 is the file?'},
      {phase: 'output', out: '^$', source: String.raw`${IN_CHILD(CLOSE(1))}`, text: 'Output is empty: the child closes 1, so `wc` has nowhere to write its numbers. Close only 0, the input, and keep 1, the screen.'},
      {phase: 'output', out: '^0 0 0', text: '`wc` counted nothing: the file was empty when `wc` read it. Write and close `in` before the `fork`, and give `wc` the file as descriptor 0.'},
      {phase: 'output', text: '`wc` should count the one line that the program writes into `in`: 1 line, 2 words, 8 bytes. Does the program write it once, and does the child close 0, then open `in` with `O_RDONLY`, and then run `wc`, with descriptor 1 still the screen?'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['    close(1);\n', '    close(0);\n']],
      why: '`close(0)` frees the number 0, so `open` gives `in` the number 0, and `wc` reads the file as its input.'},
    pass: '`wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.',
  },
};
