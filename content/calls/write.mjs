// SPDX-License-Identifier: MIT
import {BYTES} from '../pictures.mjs';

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
  id: 'write',
  title: 'Ask the kernel to write bytes',
  objective: 'Say how many bytes `write` shows.',
  intro: [
    'A program cannot show text by itself. It asks the kernel, the part of xv6 that runs all programs, with a system call. Line 7 calls `write`, which asks the kernel to show bytes in Output.',
    {strong: 'The C here:', text: '`write(1, "hello\\n", 3)` has three parts. `1` says where the bytes go: to Output. `"hello\\n"` is the text, and `\\n` in it is the one byte that ends a line. `3` is how many bytes to write. Lines 1 and 2 give the program the names that xv6 has, such as `write`. On xv6 a program ends with `exit(0)`, as on line 8.'},
  ],
  focus: [7],
  program: c(`  write(1, "hello\\n", 3);
`),
  output: true,
  question: {
    line: 7,
    text: 'What will Output show?',
    choices: [
      {value: 'A', output: 'hello',
        mistake: 'write shows the whole text, and the number does not matter',
        head: 'You chose A, but only `hel` shows.',
        text: 'The kernel does not show the whole text. It shows as many bytes as the count says.'},
      {value: 'B', output: 'hel', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The kernel wrote 3 bytes: `h`, `e` and `l`.'},
      {value: 'C', label: 'An error, because the text is longer than 3',
        mistake: 'A count shorter than the text is a mistake that the kernel refuses',
        head: 'You chose C, but there is no error.',
        text: 'A count shorter than the text is fine. The kernel writes the first 3 bytes.'},
    ],
    none: {head: 'Output shows `hel`.',
      text: 'The kernel wrote the first 3 bytes of the text, and no more.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 7 asked for 3 bytes, and the kernel wrote exactly 3: `h`, `e` and `l`. `write` does not look for the end of a word or of a line. It counts bytes.',
    BYTES,
    'The byte `\\n` was not among the 3, so the line in Output did not end.',
  ],
  tries: ['Change `3` to `6`. Guess what Output shows now, and then run the program.'],
  takeaway: '`write` writes exactly the number of bytes that you ask for, and `\\n` is one of them.',
  fix: {
    lang: 'c',
    focus: [7],
    goal: ['Output should show these two lines:', {code: 'good morning\nbye'}, 'The first `write` stops too early. Change its count so that it writes the whole greeting.'],
    program: c(`  write(1, "good morning\\n", 5);
  write(1, "bye\\n", 4);
`),
    // Output to its last byte: a count that leaves out the last \n is wrong in this lesson.
    expect: {out: 'good morning\nbye\n', whole: true},
    without: [
      {source: String.raw`^(?<![^])(?![^]*\bwrite\s*\(\s*\d+\s*,\s*"good)`, text: 'Keep the `write` of the greeting. This lesson is about the count that `write` gets.'},
    ],
    hints: [
      {phase: 'output', source: String.raw`exit\s*\([^)]*\)\s*;[^]*\bwrite\b`, text: 'A `write` stands after `exit(0)`. Nothing after `exit(0)` runs, because the program ends there.'},
      {phase: 'output', source: String.raw`"bye\\n"\s*,(?!\s*4\s*\))`, text: 'The second `write` was right as it was. Put its count back to `4`.'},
      {phase: 'output', source: String.raw`"good morning"`, text: 'The text of the greeting has no `\\n` now, so its line does not end. Put `\\n` back at the end of the text, and count it too.'},
      {phase: 'output', out: '^good morningbye', text: 'Two lines stand on one line. The count of the greeting leaves out `\\n`, the byte that ends the line. Count it too.'},
      {phase: 'output', out: '^good morning\\n\u2400', text: 'Output shows \u2400 signs after the greeting. The count is larger than the text, so `write` sent the bytes that come after the text in memory, and \u2400 stands for a byte that is 0. Count the bytes of `"good morning\\n"`: each letter, the space and `\\n` are one byte each.'},
      {phase: 'output', out: '^(?!good morning)[a-z ]*bye\\n?$', text: 'The greeting is still cut short: the count is smaller than the text. Count the bytes of `"good morning\\n"`: each letter, the space and `\\n` are one byte each.',
        more: 'Count again: `good morning` is 12 bytes with its space, and `\\n` makes 13.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['"good morning\\n", 5', '"good morning\\n", 13']],
      why: 'The text `"good morning\\n"` has 13 bytes: 11 letters, the space, and `\\n`.'},
    pass: 'The count is the number of bytes in the text, with `\\n`.',
  },
};
