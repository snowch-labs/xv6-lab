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
  id: 'byte-stream',
  title: 'A pipe carries bytes',
  objective: 'Say how many bytes a `read` gets from a pipe after two writes.',
  intro: [
    'Here the program writes into a pipe twice, 3 bytes each time. Then it reads once, and asks for up to 10 bytes.',
  ],
  focus: [12],
  program: c(`  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "abc", 3);
  write(fds[1], "def", 3);
  int n = read(fds[0], buf, 10);
  printf("%d\\n", n);
`),
  output: true,
  question: {
    line: 12,
    text: 'How many bytes does the `read` on line 12 get?',
    choices: [
      {value: 'A', output: '3',
        mistake: 'Each read gets what one write put in, as a message',
        head: 'You chose A, but Output shows 6.',
        text: 'The `read` got the bytes of both writes: the pipe does not keep where one `write` ended.'},
      {value: 'B', output: '6', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The pipe held the 6 bytes of both writes in a row, and the `read` took them all.'},
      {value: 'C', output: '10',
        mistake: 'A read always gets as many bytes as it asks for',
        head: 'You chose C, but Output shows 6.',
        text: 'The pipe held only 6 bytes. A `read` gets the bytes that are there, up to its count.'},
    ],
    none: {head: 'Output shows 6.',
      text: 'The pipe held the 6 bytes of both writes in a row, and the `read` took them all.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Lines 10 and 11 put 6 bytes into the pipe, one after the other: `abcdef`. The pipe keeps the bytes in a row. It does not keep where one `write` ended and the next began.',
    'Line 12 asked for up to 10 bytes. The pipe held 6, and the `read` took them all, so it gave back 6. A `read` gets the bytes that are there, up to the count that it asks for.',
    'So a reader cannot tell from the pipe where one `write` ended. The writer and the reader must agree on that themselves: for example on a size, or on a line end.',
  ],
  tries: ['Change the 10 on line 12 to 4. Guess what Output shows now, and then run the program.'],
  takeaway: 'A pipe carries bytes in a row, not messages. When the pipe holds bytes, a `read` gets them, up to the count that it asks for, wherever one `write` ended.',
  fix: {
    lang: 'c',
    focus: [12],
    goal: ['Output should show these lines:', {code: 'ab\ncd'},
      'Each `write` puts a word of 2 bytes into the pipe. The program should show each word on a line of its own. But the first `read` takes both words, and the program never ends.'],
    program: c(`  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  write(1, "\\n", 1);
  n = read(fds[0], buf, 10);
  write(1, buf, n);
  write(1, "\\n", 1);
`),
    expect: {out: 'ab\ncd'},
    // Other words go through the pipe: the program must show what came out of it, not typed texts.
    also: [
      {change: ['"ab", 2', '"xy", 2'], expect: {out: 'xy\ncd'},
        general: 'Output is right here, but with `"xy", 2` in the first `write` the program should show `xy` and `cd`, and it does not. Show what each `read` got from the pipe.'},
      {change: ['"cd", 2', '"zw", 2'], expect: {out: 'ab\nzw'},
        general: 'Output is right here, but with `"zw", 2` in the second `write` the program should show `ab` and `zw`, and it does not. Show what each `read` got from the pipe.'},
    ],
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bwrite\s*\(\s*fds\s*\[\s*1\s*\]\s*,\s*"ab", 2\s*\))`, text: 'Keep `write(fds[1], "ab", 2);`: the check also runs your program with other words there.'},
      {source: String.raw`^(?<![^])(?![^]*\bwrite\s*\(\s*fds\s*\[\s*1\s*\]\s*,\s*"cd", 2\s*\))`, text: 'Keep `write(fds[1], "cd", 2);`: the check also runs your program with other words there.'},
      {source: String.raw`\bwrite\s*\(\s*1\s*,\s*"(?!\\n")|\bprintf\s*\(\s*"(?:\\.|[^"%\\])*?[a-z]`, text: 'Let the words come out of the pipe: write `buf`, what a `read` got, and not a text that you typed.'},
    ],
    hints: [
      {phase: 'endless', source: String.raw`^(?<![^])(?=(?:(?!\bpipe\s*\(\s*fds\s*\))[^])*\b(?:write|read)\s*\(\s*fds)`, text: 'The program did not end. It uses `fds` before `pipe(fds)` has put the two ends there, and a call on `fds` before `pipe(fds)` goes to another descriptor, not to the pipe. So the bytes that the `read` waits for never come. Call `pipe(fds);` before the program uses `fds`.'},
      {phase: 'endless', out: '^abcd$', text: 'The program did not end. The first `read` took both words, `abcd`, because it asks for more than the 2 bytes of one word. Then the pipe was empty, and the second `read` waits for more.',
        more: 'Each word is 2 bytes. Let the first `read` ask for 2: `read(fds[0], buf, 2)`.'},
      {phase: 'endless', text: 'The program did not end: a `read` waits, because the pipe is empty and its write end is open. The two writes put 4 bytes in, so two `read`s of 2 bytes take them all. Is there a `read` too many, or does one ask for more than 2?'},
      {phase: 'output', out: '^a\\nb$|^a\\nb\\n', text: 'Each `read` got 1 byte. A word is 2 bytes: let each `read` ask for 2.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  int n = read(fds[0], buf, 10);\n', '  int n = read(fds[0], buf, 2);\n'], ['  n = read(fds[0], buf, 10);\n', '  n = read(fds[0], buf, 2);\n']],
      why: 'The pipe does not keep where a word ends, so each `read` asks for exactly one word, 2 bytes.'},
    pass: 'Each `read` asked for one word, 2 bytes, so each line shows one word.',
  },
};
