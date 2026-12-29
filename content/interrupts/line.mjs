// SPDX-License-Identifier: MIT
// Lesson 10.5: the console edits a line before a read gets it. consoleintr() keeps typed bytes in
// cons.buf between cons.w and cons.e, where a key can still be taken back; only at Enter does w move
// to e, and the reader wakes.
import {BACKSPACE, WAKE} from './parts.mjs';

// The fix: the end of a typed byte's path through consoleintr(), as given.
const given = `      // at Enter, ^D, or a full
      // ring: wake the reader
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(c == '\\n' || c == C('D')
         || full){
        wakeup(&cons.r);
      }
`;
// cons.w set to cons.e, once in the file, in the braces of an `if` that holds wakeup(&cons.r).
const W = String.raw`\bcons\s*\.\s*w\s*(?:=(?!=)\s*cons\s*\.\s*e|\+=\s*cons\s*\.\s*e\s*-\s*cons\s*\.\s*w)\s*;`;
const ONCE = String.raw`(?<![^])(?![^]*\bcons\s*\.\s*w\s*\+?=(?!=)[^]*\bcons\s*\.\s*w\s*\+?=(?!=))`;
const IN_IF = String.raw`${ONCE}[^]*\bif\s*\([^{};]*\)\s*\{[^{}]*(?:${W}[^{}]*\bwakeup\s*\(\s*&\s*cons\s*\.\s*r\s*\)|\bwakeup\s*\(\s*&\s*cons\s*\.\s*r\s*\)[^{}]*${W})`;

export default {
  id: 'line',
  title: 'A line, edited before it is read',
  objective: 'Say why a program\u2019s `read()` from the console gets a whole line, and when a key can still be taken back.',
  intro: [
    'Each key that you type comes in with an interrupt of the serial port: `devintr()` calls `uartintr()`, which takes the byte from RHR and gives it to `consoleintr()` in `kernel/console.c`. That keeps the typed bytes in a ring of its own, `cons.buf`, with three counters: `cons.r`, the next byte that a `read()` gets; `cons.w`, the end of what a `read()` may get; and `cons.e`, the end of what was typed.',
    'In xv6, Backspace takes back the last key of a line. These lines stand in for that part of `consoleintr()`, and make `#` do it instead, as the first versions of Unix did: `#` takes back the last key, and shows as `#`.',
    {strong: 'The C here:', text: '`case \'#\':` is the part of a `switch` that runs when the byte is `#`, up to `break`. `cons.e--` takes 1 from `cons.e`.'},
  ],
  focus: [1, 3],
  program: `  case '#': // take back a key
    if(cons.e != cons.w){
      cons.e--;
      consputc('#');
    }
    break;
`,
  kernel: {file: 'kernel/console.c', from: BACKSPACE, commands: ['echo hix#'], limit: 100},
  output: true,
  question: {
    text: 'The page types `echo hix#`, then Enter. The shell calls `read()` for one byte at a time. What will `echo` print?',
    choices: [
      {value: 'A', output: 'hix#',
        mistake: 'A program gets every key as it was typed',
        head: 'You chose A, but `echo` printed `hi`.',
        text: 'The console took `x` back when `#` came, and kept `#` out of the line. The shell never saw either.'},
      {value: 'B', output: 'hix',
        mistake: 'A program reads each key as soon as it is typed',
        head: 'You chose B, but `echo` printed `hi`.',
        text: 'The shell\u2019s `read()` got no byte until Enter. When `#` came, `x` was not read yet, so the console could still take it back.'},
      {value: 'C', output: 'hi', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'The shell\u2019s `read()` got no byte until Enter, and by then the console had taken back `x`.'},
    ],
    none: {head: '`echo` printed `hi`.',
      text: 'The shell\u2019s `read()` got no byte until Enter, and by then the console had taken back `x`.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and types `echo hix#` and Enter. Then read Output.',
  why: [
    'Each key went into `cons.buf` at `cons.e`, and `cons.e` grew by 1. The console showed it on the screen at once. But `cons.w` stayed where it was, so the shell\u2019s `read()` found nothing to get, and slept in `consoleread()`.',
    'When `#` came, `x` stood between `cons.w` and `cons.e`, where no `read()` can reach it. Line 3 took it back, and `#` itself was never put in.',
    'At Enter, the `\\n` went in, and `consoleintr()` moved `cons.w` up to `cons.e` and woke the reader. Only then could the shell read its line: `echo hi` and `\\n`, one byte at a time.',
    'So a program reads from the console a whole line at a time, edited. xv6\u2019s own Backspace works as line 3 does, but on a screen it shows by moving back: `consputc(BACKSPACE)`.',
  ],
  tries: ['Change line 3 to `cons.e -= 2;`, so that `#` takes back two keys. Guess first: what does `echo` print now?'],
  takeaway: 'The console keeps what is typed until Enter, where it can still be edited, and a `read()` waits. At Enter the whole line becomes readable at once.',
  fix: {
    lang: 'c',
    focus: [5, 6, 7],
    goal: ['These lines come at the end of `consoleintr()`, after a typed byte went into `cons.buf` at `cons.e`. At Enter they should make the line readable, and wake the reader. With them, xv6 starts, but `echo hi` never ends. Mend them, so that the page can type `echo hi`. Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`int full = cons.e == cons.r + INPUT_BUF;` keeps 1 in `full` when the ring holds `INPUT_BUF` bytes, 128, and 0 otherwise.'}],
    program: given,
    lab: {file: 'kernel/console.c', from: WAKE, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/console.c', source: IN_IF, text: 'Output is right. But `cons.w` must move up to `cons.e` only at Enter, ^D or a full ring, beside `wakeup(&cons.r)` in the braces of the `if`: a key before `cons.w` can no longer be taken back.'},
      ],
      hints: [
        {stage: 'endless', file: 'kernel/console.c', source: String.raw`(?<![^])(?![^]*(?:\bcons\s*\.\s*w\s*(?:\+?=(?!=)|\+\+)|\+\+\s*cons\s*\.\s*w\b))`, text: 'At Enter, the shell\u2019s `read()` woke, but `cons.w` had not moved, so it found nothing to get, and slept again.',
          more: 'Before `wakeup(&cons.r);`, move the end of what a read may get up to the end of what was typed: `cons.w = cons.e;`.'},
        {stage: 'endless', file: 'kernel/console.c', source: String.raw`\bcons\s*\.\s*buf\s*\[\s*cons\s*\.\s*e\s*\+\+[^\]]*\]\s*=\s*c\s*;(?![^}]*'\\n')`, text: 'The test of the `if` no longer looks for Enter, so Enter does not wake the reader. Keep `c == \'\\n\'` in it.'},
        {stage: 'endless', text: 'At Enter, set `cons.w = cons.e;` and then `wakeup(&cons.r);`, in the braces of the `if`.'},
        {stage: 'boot', text: 'It did not reach the shell. Keep the test as it was, and add only `cons.w = cons.e;` in its braces.'},
        {stage: 'panic', text: 'The kernel stopped. Keep the test as it was, and add only `cons.w = cons.e;` in its braces.'},
      ]},
    solution: {change: [['        wakeup(&cons.r);\n', '        cons.w = cons.e;\n        wakeup(&cons.r);\n']],
      why: 'A `read()` gets bytes only up to `cons.w`, so at Enter `cons.w` moves up to `cons.e` before the reader wakes.'},
    pass: 'At Enter, `cons.w` moves up to `cons.e`, and the shell\u2019s `read()` gets the whole line.',
  },
};
