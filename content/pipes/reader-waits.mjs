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
  id: 'reader-waits',
  title: 'A reader waits for bytes',
  objective: 'Say what a `read` from an empty pipe does while a write end is open.',
  intro: [
    'Here the child waits a while before it writes. The parent closes its own write end on line 15, and reads.',
    {strong: 'The C here:', text: '`sleep(5)` waits 5 ticks of the machine\u2019s clock. Time here is counted in the machine\u2019s own ticks, not in real seconds.'},
  ],
  focus: [16],
  program: c(`  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    sleep(5);
    write(fds[1], "hi", 2);
    exit(0);
  }
  close(fds[1]);
  int n = read(fds[0], buf, 10);
  printf("read %d\\n", n);
`),
  output: true,
  question: {
    line: 16,
    text: 'The child writes only after `sleep(5)`. What does the parent show?',
    choices: [
      {value: 'A', output: 'read 0',
        mistake: 'An empty pipe is the end of the pipe',
        head: 'You chose A, but Output shows `read 2`.',
        text: 'The pipe was empty, but the child\u2019s write end was open. So the `read` waited, and got the 2 bytes when the child wrote them.'},
      {value: 'B', output: 'read -1',
        mistake: 'A read from an empty pipe fails',
        head: 'You chose B, but Output shows `read 2`.',
        text: 'A `read` from an empty pipe does not fail: it waited, and got the 2 bytes when the child wrote them.'},
      {value: 'C', output: 'read 2', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'The `read` waited until the child wrote, and then got the 2 bytes.'},
    ],
    none: {head: 'Output shows `read 2`.',
      text: 'The `read` waited until the child wrote, and then got the 2 bytes.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'The parent reached line 16 while the child was still in `sleep(5)`. The pipe was empty, but the child\u2019s write end was open, so more bytes could still come. The `read` waited: the kernel put the parent to sleep.',
    'This machine has one processor, so two processes take turns but never run at the same moment. While the parent waited, the child could run.',
    'Line 12 wrote 2 bytes. The kernel woke the parent, and its `read` took them and gave back 2.',
    'Only when the pipe is empty and every write end is closed does a `read` give back 0.',
  ],
  tries: ['Change `sleep(5)` to `sleep(50)`. Guess what Output shows now, and then run the program.'],
  takeaway: 'A `read` from an empty pipe waits until a `write` puts bytes in, or until every write end is closed. (A process that is killed while it waits stops waiting too.)',
  fix: {
    lang: 'c',
    focus: [19],
    goal: ['Output should show this line:', {code: '6 bytes'},
      'The child writes 2 bytes three times, with a short wait between. The parent should count all 6 bytes. But it reads once, and gets only what was in the pipe then. Let it read again and again, until `read` gives back 0, and add up what each `read` gives back.',
      {strong: 'The C here:', text: '`for (int i = 0; i < 3; i++) { ... }` runs the lines in its braces 3 times. `while (n > 0) { ... }` runs the lines in its braces again and again, as long as `n` is more than 0. `total = total + n;` adds `n` to `total`.'}],
    program: c(`  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  total = total + n;
  printf("%d bytes\\n", total);
`),
    expect: {out: '6 bytes'},
    // The child writes another number of times: a fixed number of reads does not fit both.
    // The old text is the child's loop only, with its write: a parent loop that copies `i < 3` keeps its count.
    also: [{change: ['\n    for (int i = 0; i < 3; i++)', '\n    for (int i = 0; i < 5; i++)'], expect: {out: '10 bytes'},
      general: 'Output is right here, but when the child writes 5 times, with `i < 5`, the parent should count 10 bytes, and it does not. Read until `read` gives back 0, and add up what each `read` gives back.'},
      // Writes of another size: a loop that stops when a read gets other than 2 bytes does not fit both.
      {change: ['"ab", 2', '"abc", 3'], expect: {out: '9 bytes'},
        general: 'Output is right here, but when the child writes 3 bytes each time, with `"abc", 3`, the parent should count 9 bytes, and it does not. Let the loop stop only when `read` gives back 0, whatever the size of each piece.'}],
    without: [
      {source: String.raw`^(?<![^])(?![^]*\n    for \(int i = 0; i < 3; i\+\+\))`, text: 'Keep the child\u2019s loop as it is, `for (int i = 0; i < 3; i++)`, indented by 4 spaces: the check also runs your program with another number there.'},
      {source: String.raw`^(?<![^])(?![^]*\bwrite\s*\(\s*fds\s*\[\s*1\s*\]\s*,\s*"ab", 2\s*\))`, text: 'Keep `write(fds[1], "ab", 2);` in the child: the check also runs your program with other bytes there.'},
      {source: String.raw`\bexit\s*\(\s*0\s*\)\s*;\s*\}[^]*\bfor\s*\([^;]*;\s*\w+\s*<`, text: 'The parent reads a fixed number of times, with a `for` loop that counts. It should read until `read` gives back 0, however many pieces come: use `while (n > 0) { ... }`.'},
      {source: String.raw`\b6 bytes`, text: 'Let the program count the bytes that `read` gives back, and not show a number that you typed.'},
    ],
    hints: [
      {phase: 'output', source: String.raw`^(?<![^])(?![^]*\bpipe\s*\(\s*fds\s*\)[^]*\bfork\s*\()`, text: 'The program does not call `pipe(fds);` before `fork()`, so parent and child do not share one pipe. Call `pipe(fds);` first: `fork` copies its two ends into the child.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?![^]*\bpipe\s*\(\s*fds\s*\)[^]*\bfork\s*\()`, text: 'The program did not end. It does not call `pipe(fds);` before `fork()`, so parent and child do not share one pipe. Call `pipe(fds);` first: `fork` copies its two ends into the child.'},
      {phase: 'endless', source: String.raw`^(?<![^])(?![^]*\bexit\s*\(\s*0\s*\)\s*;\s*\}(?:(?!\bread\s*\()[^])*\bclose\s*\(\s*fds\s*\[\s*1\s*\]\s*\))`, text: 'The program did not end. The parent no longer closes its own write end before it reads, so its last `read` waits for ever. Keep `close(fds[1]);` above the parent\u2019s first `read`.'},
      {phase: 'endless', source: String.raw`\bwhile\b`, text: 'The program did not end: the loop goes round for ever. Does it read again in each round, `n = read(fds[0], buf, 10);`, and does its test stop it when `read` gives back 0, as `n > 0` does?'},
      {phase: 'output', out: '^2 bytes$', source: String.raw`^(?<![^])(?![^]*\bwhile\b)(?![^]*\bread\s*\([^]*\bread\s*\()`, text: 'Output shows 2 bytes: the parent read once, and got only the 2 bytes that were in the pipe then. The child writes the rest later. Read again, until `read` gives back 0.',
        more: 'Put line 20 in a loop that reads again: `while (n > 0) {`, then `total = total + n;` and `n = read(fds[0], buf, 10);`, then `}`.'},
      {phase: 'output', out: '^0 bytes$', text: 'Output shows 0 bytes. Does `total = total + n;` stand inside the braces of the loop, so that each round adds what `read` gave back?'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;\s*\}[^]*\bexit\s*\(\s*0\s*\)\s*;[^]*\bprintf\s*\(`, text: 'The `printf` stands after the parent\u2019s `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.'},
      {phase: 'output', out: '^-?\\d+ bytes$', text: 'The count is not 6. Add what each `read` gives back to `total` once, read again until `read` gives back 0, and then show `total`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  total = total + n;\n', '  while (n > 0) {\n    total = total + n;\n    n = read(fds[0], buf, 10);\n  }\n']],
      why: 'Each `read` waits until there are bytes, so the loop gets each piece as the child writes it, and stops at 0, when the child has ended.'},
    pass: 'The loop read on, waiting each time for the child\u2019s next bytes, until `read` gave back 0.',
  },
};
