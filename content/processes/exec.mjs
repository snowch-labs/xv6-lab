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

export default {
  id: 'exec',
  title: 'Run another program with exec',
  objective: 'Say what happens to the lines after a working `exec`.',
  intro: [
    '`exec` asks the kernel to run another program in this process. Line 8 runs `echo`, a small program of xv6 that shows its arguments.',
    {strong: 'The C here:', text: '`char *argv[] = {"echo", "hello", 0};` is a list of texts named `argv`. The first text is the program\u2019s name, the next ones are its arguments, and 0 ends the list. `exec("echo", argv)` gets the name of the program and that list.'},
  ],
  focus: [8],
  program: c(`  char *argv[] = {"echo", "hello", 0};
  exec("echo", argv);
  printf("after exec\\n");
`),
  output: true,
  question: {
    line: 8,
    text: 'What will Output show?',
    choices: [
      {value: 'A', output: 'hello\nafter exec',
        mistake: 'exec runs the other program, and then comes back, as a function does',
        head: 'You chose A, but `after exec` does not show.',
        text: 'A working `exec` does not come back. The program after line 8 is gone.'},
      {value: 'B', output: 'hello', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`echo` took the place of this program, so line 9 never ran.'},
      {value: 'C', output: 'after exec\nhello',
        mistake: 'exec starts the other program beside this one, as fork does',
        head: 'You chose C, but only `hello` shows.',
        text: '`exec` makes no new process. `echo` runs in this process, in place of this program.'},
    ],
    none: {head: 'Output shows only `hello`.',
      text: '`echo` took the place of this program, so line 9 never ran.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 8 asked the kernel to put `echo` in place of this program. The kernel loaded `echo` into the same process, and started it from its beginning.',
    '`echo` showed its argument, `hello`, and ended. The lines after line 8 were part of the old program, so line 9 never ran.',
    'The process stayed the same: its process ID did not change. Only the program that it runs did.',
  ],
  tries: ['Add a third text, `"world"`, before the 0 in line 7. Guess what Output shows now, and then run the program.'],
  takeaway: 'A working `exec` replaces the program in the process. It does not come back, and the process stays the same.',
  fix: {
    lang: 'c',
    focus: [7],
    goal: ['Output should show this line:', {code: 'hi there'}, '`echo` should show `hi there`, but its list of texts is wrong. Change the list.'],
    program: c(`  char *argv[] = {"hi", "there", 0};
  exec("echo", argv);
`),
    expect: {out: 'hi there'},
    without: [
      {source: String.raw`\{\s*"(?!echo")[^"]*"\s*,\s*"hi"`, out: '^hi there\\n?$', text: 'Output is right, because xv6\u2019s `echo` does not look at the first text. But by custom the first text is the program\u2019s name: make it `"echo"`.'},
      {source: String.raw`^(?<![^])(?![^]*\bexec\s*\(\s*"echo"\s*,\s*argv\s*\))`, text: 'Keep `exec("echo", argv)`: `echo` should show the line.'},
      {source: String.raw`\bprintf\s*\(\s*"[^"]*\b(?:hi|there)\b`, text: 'Let `echo` show the line, with the right list of texts. This lesson is about that list.'},
    ],
    hints: [
      {phase: 'output', out: '^there$', text: '`echo` showed only `there`. The first text in the list is the program\u2019s name, so `echo` does not show it. What should the first text be?',
        more: 'Make the list `{"echo", "hi", "there", 0}`.'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*\d+\s*\)\s*;[^]*\bexec\s*\(`, text: 'The program ends with `exit` before it comes to `exec`. Put the `exec` line first.'},
      {phase: 'output', source: String.raw`"0"\s*\}`, text: '`"0"` in quotation marks is a text, not the number 0. End the list with `0` without quotation marks.'},
      {phase: 'output', out: '^echo ', text: '`echo` showed its own name too: only the first text is the program\u2019s name. Put `"echo"` in the list once, first.'},
      {phase: 'output', source: String.raw`\{[^}]*"\s*\}`, text: 'The list does not end with 0, so `exec` does not know where it stops. Put `0` after the last text.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. Does the list start with the name `"echo"`, and end with 0?'},
      {phase: 'output', out: '[A-Za-z]', text: 'Look at the words in Output. It should show exactly `hi there`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['{"hi", "there", 0}', '{"echo", "hi", "there", 0}']],
      why: 'The first text is the program\u2019s name, and `echo` shows the texts after it.'},
    pass: 'The list starts with the program\u2019s name, and `echo` shows the arguments after it.',
  },
};
