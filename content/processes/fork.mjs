// SPDX-License-Identifier: MIT
import {FORK} from '../pictures.mjs';

// Every program of this chapter starts with these lines, and ends with exit(0) and a brace.
const c = body => `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
${body}  exit(0);
}
`;

// The answer has one `fork`, just above the `printf` of `go`, and one `printf` of each word.
const FORKS = String.raw`fork\s*\(`;
const ONE_FORK = String.raw`^(?![^]*fork\s*\([^]*fork\s*\()`;

export default {
  id: 'fork',
  title: 'Make a second process with fork',
  objective: 'Say which lines run twice after `fork`.',
  intro: [
    'A running program is called a process. Line 8 calls `fork()`. It makes a new process, called the child. The process that called `fork` is called the parent.',
    {strong: 'The C here:', text: 'lines 1 and 2 give the program the names that xv6 has, such as `fork` and `printf`. On xv6 a program ends with `exit(0)`, as on line 10. You know the rest from C Foundry, chapter 1, Your first C program.'},
  ],
  focus: [8],
  program: c(`  printf("one\\n");
  fork();
  printf("two\\n");
`),
  action: 'run',
  noStep: true,
  output: true,
  registers: [],
  question: {
    line: 8,
    text: 'What will Output show?',
    choices: [
      {value: 'A', output: 'one\ntwo',
        mistake: 'fork is a call like any other, and the new process shows nothing',
        head: 'You chose A, but `two` shows twice.',
        text: 'The child is not idle. It runs the same program as the parent.'},
      {value: 'B', output: 'one\ntwo\ntwo', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The parent and the child both run line 9.'},
      {value: 'C', output: 'one\none\ntwo\ntwo',
        mistake: 'The child starts the program again from the top',
        head: 'You chose C, but `one` shows only once.',
        text: 'The child does not start from the top. It goes on from the same place as the parent: right after `fork`.'},
    ],
    none: {head: 'Output shows `one` once and `two` twice.',
      text: 'The parent and the child both go on right after `fork`, so both run line 9.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 7 ran before the fork. Only one process ran this program then, so `one` shows once.',
    'Line 8 made the child. The child has a copy of the parent\'s memory, and it goes on from the same place: right after the `fork` call.',
    FORK,
    'So both processes ran line 9, and `two` shows twice. Both ended at line 10.',
    'The simulated computer has one processor core, so the two processes take turns and never run at the same moment.',
  ],
  tries: ['Put a second `fork();` under line 8. Guess how often `two` shows now, and then run the program.'],
  takeaway: 'After `fork`, two processes run the same program, and both go on right after the `fork` call.',
  fix: {
    lang: 'c',
    focus: [7],
    goal: ['Output should show these four lines:', {code: 'ready\nset\ngo\ngo'}, 'This program shows every word twice. Change it so that only `go` shows twice.'],
    program: c(`  fork();
  printf("ready\\n");
  printf("set\\n");
  printf("go\\n");
`),
    // What the parent shows before fork, and then what the parent and the child each show.
    // After fork Output may mix the two, a byte at a time.
    expect: {out: 'ready\nset\ngo\ngo', before: 'ready\nset\n', turns: ['go\n', 'go\n']},
    // An answer with printf twice and no fork shows the right lines, but it is not about fork.
    without: [
      {source: String.raw`\bfork\s*;`, text: '`fork;` only names the function, and does not call it. A call needs brackets: `fork();`.'},
      {source: String.raw`^(?<![^])(?![^]*fork\s*\(\s*\))`, text: 'There is no `fork();` in the program now, so only one process runs, and this lesson is about `fork`. Keep `fork();`, and let two processes show `go`.'},
      // With no printf after fork, the child shows nothing, however the parent shows go twice.
      // (Where go has no printf, or fork stands after exit, a hint below says so.)
      {source: String.raw`(?<![^])(?=[^]*[Gg]o(?:\\n|"))(?![^]*exit\s*\([^)]*\)\s*;[^]*fork\s*\()[^]*fork\s*\(\s*\)(?![^]*printf)`, text: 'Nothing is shown after `fork()`, so the child shows nothing. Move `fork();` up, so that it stands just above the `printf` of `go`.'},
      // Two printf of one word show it twice from one process, also with a fork below them.
      {source: String.raw`"(ready|set|go)\\n"[^]*"\1\\n"`, text: 'Keep one `printf` for each word. The goal is that two processes run the `printf` of `go`.'},
    ],
    hints: [
      {phase: 'output', source: String.raw`exit\s*\([^)]*\)\s*;[^]*\b(printf|fork)\b`, text: 'A line stands after `exit(0)`. Nothing after `exit` runs, because the process ends there.'},
      {phase: 'output', source: String.raw`"(ready|set|go)\\n"[^]*"\1\\n"`, text: 'Keep one `printf` for each word. The goal is that two processes run the `printf` of `go`.'},
      {phase: 'output', out: '^ready\\nset\\ngo\\nready\\nset\\ngo$', text: 'Output is as before. All three `printf` lines still come after `fork`, so both processes run them. Which lines should run before the child exists?',
        more: 'Move `fork();` down, so that it stands just above the `printf` of `go`.'},
      {phase: 'output', out: '^ready\\nset\\ngo\\nset\\ngo$', text: '`set` shows twice too. The child was made before the `printf` of `set`, so it ran that line as well. Which lines should run before the child exists?',
        more: 'Move `fork();` down one line, so that it stands just above the `printf` of `go`.'},
      {phase: 'output', source: ONE_FORK, out: '^ready\\nset\\ngo$', text: 'Now each word shows once. The child is made after all the `printf` lines have run, so it shows nothing. Which line should the child run too?',
        more: 'Move `fork();` up one line, so that it stands just above the `printf` of `go`.'},
      {phase: 'output', source: FORKS + '[^]*' + FORKS, text: 'Each `fork` doubles the processes that run the lines after it. One `fork` is enough here.'},
      {phase: 'output', source: String.raw`\b(for|while)\s*\(`, text: 'A loop runs its `printf` again and again, in each process. Keep one `printf` for each word, with no loop.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. Are the `printf` lines still there?'},
      {phase: 'output', source: String.raw`^(?![^]*"[Rr]eady)(?![^]*printf[^]*printf[^]*printf)`, out: '^(?![^]*[Rr]eady)', text: '`ready` is missing. Put its `printf` back, above `fork();`.'},
      {phase: 'output', source: String.raw`^(?![^]*"[Ss]et)(?![^]*printf[^]*printf[^]*printf)`, out: '^(?![^]*[Ss]et)', text: '`set` is missing. Put its `printf` back, above `fork();`.'},
      {phase: 'output', source: String.raw`^(?![^]*"[Gg]o)(?![^]*printf[^]*printf[^]*printf)`, out: '^(?![^]*[Gg]o)', text: '`go` is missing. Put its `printf` back, below `fork();`.'},
      // Only where a text has no \n: two processes that take turns in the middle of a line mix their letters too.
      {phase: 'output', source: String.raw`printf\s*\(\s*"(?:[^"\\]|\\[^n])*"`, out: '(ready|set|go)(ready|set|go)', text: 'Two words stand on one line. The text of each `printf` needs a `\\n` at its end.'},
      {phase: 'output', out: '^(ready|set|go)(\\n(ready|set|go))*$', text: 'Each line is one of the right words, but the order or the count is wrong. The lines above `fork();` run once, and the lines below it run twice, in the order they stand.'},
      {phase: 'output', out: '[A-Za-z]', text: 'Look at the words in Output. Each line should be exactly `ready`, `set` or `go`, in small letters and with nothing else.'},
    ],
    general: 'Only `go` should show twice. Output should show exactly this:',
    solution: {change: [['  fork();\n  printf("ready\\n");\n  printf("set\\n");', '  printf("ready\\n");\n  printf("set\\n");\n  fork();']],
      why: 'Now `ready` and `set` are shown before the child exists, by the parent only. Both processes run the `printf` of `go`.'},
    pass: 'The lines before `fork` run in one process, and the lines after it run in two.',
  },
};
