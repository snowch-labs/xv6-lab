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

// The program to fix reads the facts about a file, so it needs kernel/stat.h.
const cs = body => `#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
${body}  exit(0);
}
`;

export default {
  id: 'link',
  title: 'A file and its names',
  objective: 'Say whether a program can still read a file after `unlink` has taken its name away.',
  intro: [
    'A file has a name, and the name points to the file. `unlink("README")` takes the name README away. Here the program opens README first, and then takes its name away.',
  ],
  focus: [9],
  program: c(`  char buf[4];
  int fd = open("README", 0);
  unlink("README");
  int n = read(fd, buf, 4);
  printf("%d\\n", n);
`),
  output: true,
  question: {
    line: 10,
    text: 'What does `read` give back? What will Output show?',
    choices: [
      {value: 'A', output: '-1',
        mistake: 'unlink deletes the file at once, also for a descriptor that is open on it',
        head: 'You chose A, but Output shows 4.',
        text: 'The file was still there for `fd`, and `read` got 4 bytes.'},
      {value: 'B', output: '4', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`unlink` took the name away, but the file stays while a descriptor is open on it.'},
      {value: 'C', output: '0',
        mistake: 'unlink empties the file',
        head: 'You chose C, but Output shows 4.',
        text: 'The file still had its bytes, and `read` got 4 of them.'},
    ],
    none: {head: 'Output shows 4.',
      text: '`unlink` took the name away, but the file stays while a descriptor is open on it.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 9 took the name README away, so an `open("README", 0)` after it fails. But the file itself was still there, because `fd` was open on it. So line 10 read 4 bytes.',
    'A file can have more than one name. `link("README", "about")` gives the file README a second name, `about`, and both names point to the same file. The kernel counts the names of each file.',
    'The kernel frees a file only when it has no name left, and no descriptor is open on it.',
  ],
  tries: ['Add `printf("%d\\n", open("README", 0));` under line 11. Guess what it shows, and then run the program.'],
  takeaway: 'A name points to a file, and a file can have more than one name. `unlink` takes one name away. The file stays while it has a name or an open descriptor.',
  fix: {
    lang: 'c',
    focus: [8],
    goal: ['Output should show this line:', {code: '2 names'},
      'The program should give the file README a second name, `about`, and then count the names of the file. But `link` fails, and README still has one name. Mend the `link`.',
      {strong: 'The C here:', text: '`link(old, new)` gives the file named `old` a second name, `new`. It gives back 0, or -1 when it fails. `struct stat st;` is room for facts about a file, and `fstat(fd, &st)` fills it in for the file of `fd`. `st.nlink` is one of those facts: how many names the file has.'}],
    program: cs(`  link("about", "README");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\\n", st.nlink);
`),
    expect: {out: '2 names'},
    without: [
      {source: String.raw`\bnlink\s*[-+*/]|[-+*/]\s*st\s*\.\s*nlink\b`, text: 'Show `st.nlink` as `fstat` gives it, without adding to it: the program should show how many names the file really has.'},
      {source: String.raw`"2 names`, text: 'Keep `printf("%d names\\n", st.nlink);`: the program should show the number that `fstat` gives.'},
      {source: String.raw`\bnlink\s*(?:=(?!=)|\+\+|--|[-+*/]=)|(?:\+\+|--)\s*st\s*\.\s*nlink\b`, text: 'Show `st.nlink` as `fstat` gives it, without changing it: the program should show how many names the file really has.'},
      {source: String.raw`^(?<![^])(?![^]*\bprintf\s*\(\s*"%d names\\n"\s*,\s*st\s*\.\s*nlink\s*\)\s*;)`, text: 'Keep `printf("%d names\\n", st.nlink);` as it is: the program should show the number that `fstat` gives, straight from `st.nlink`.'},
      {source: String.raw`^(?<![^])(?![^]*\bfstat\s*\()`, text: 'Keep `fstat(fd, &st);`: it fills in the facts about the file.'},
      {source: String.raw`^(?<![^])(?![^]*\blink\s*\()`, text: 'Keep the `link`: it should give README its second name.'},
    ],
    hints: [
      {phase: 'build', message: 'unsupported header', text: 'This page has only the headers of xv6. Use the three `#include` lines of the program as it was.'},
      {phase: 'build', message: 'incomplete type', text: '`struct stat` is described in `kernel/stat.h`, and without it the compiler does not know what it holds. Keep `#include "kernel/stat.h"` above `#include "user/user.h"`.'},
      {phase: 'output', out: '^1 names$', source: String.raw`\blink\s*\(\s*"about"\s*,\s*"README"\s*\)`, text: 'Output shows `1 names`: `link` failed, and gave back -1. Its first name should be a name that a file has already. Which of the two names does xv6 have?',
        more: 'Swap the two names: `link("README", "about");`.'},
      {phase: 'output', out: '^1 names$', source: String.raw`\bfstat\s*\([^]*\blink\s*\(`, text: 'Output shows `1 names`: the program counts the names with `fstat` before `link` gives the second one. Keep the `link` above the `fstat`.'},
      {phase: 'output', out: '^1 names$', source: String.raw`\blink\s*\(\s*"README"\s*,`, text: 'Output shows `1 names`: `link` failed, and gave back -1. README comes first, as it should, so look at the new name: `link` fails when a file has that name already. Use a name that xv6 does not have, such as `about`.'},
      {phase: 'output', out: '^1 names$', text: 'Output shows `1 names`: README still has only one name. `link` gets the name that the file has first, and then the new name: `link("README", "about")`.'},
      {phase: 'output', out: '^3 names$', text: 'README has 3 names now. Give it one new name, `about`, with one `link`.'},
      {phase: 'output', out: '^$', source: String.raw`\bexit\s*\(\s*0\s*\)\s*;[^]*\bprintf\s*\(`, text: 'The `printf` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.'},
      {phase: 'output', out: '^-?\\d+ names$', text: 'That number is not what `fstat` says about README. Open README, then call `fstat(fd, &st);`, and show `st.nlink`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['link("about", "README")', 'link("README", "about")']],
      why: '`link` gets the name that the file has first, and the new name second. Then the file has two names, and `st.nlink` is 2.'},
    pass: 'README has a second name now, `about`, and `fstat` counted both.',
  },
};
