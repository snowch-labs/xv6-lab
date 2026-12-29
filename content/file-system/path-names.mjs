// SPDX-License-Identifier: MIT
// Lesson 13.4: namex() follows a path one name at a time, each in the directory before it. A path that
// starts with `/` starts at the root; any other starts at the process's current directory. The shell
// runs a program by its path, so after `cd a`, `echo` is looked up in a.
import {NAMEX_START, NAMEX_LOOP} from './parts.mjs';

// The start of namex() as the learner has it: from the function's own `{` to the `}` that starts a line.
const BODY = String.raw`\bnamex\s*\([^)]*\)\s*\{(?:(?!\n\})[^])*`;
// The current directory, as myproc()->cwd or through a variable such as p->cwd.
const CWD = String.raw`\b\w+(?:\s*\(\s*\))?\s*->\s*cwd\b`;

export default {
  id: 'path-names',
  title: 'A path, name by name',
  objective: 'Follow a path the way the kernel does: from the root or the current directory, one name at a time.',
  intro: [
    'A directory is a file of entries, each a name and an inode number. The root directory is inode 1. To find a file by its path, `namex()` in `kernel/fs.c` takes the names of the path one by one, and looks each one up in the directory before it. `dirlookup(ip, name, 0)` searches the entries of directory `ip`.',
    'These lines are the loop of `namex()`. `skipelem()` copies the next name of the path into `name`. Lines 13 and 14 are new: they print each name that the loop looks up, and the inode number of the directory where it looks.',
  ],
  focus: [13, 14],
  program: `  while((path = skipelem(
           path, name)) != 0){
    ilock(ip);
    if(ip->type != T_DIR){
      iunlockput(ip);
      return 0;
    }
    if(nameiparent &&
       *path == '\\0'){
      iunlock(ip); // stop early
      return ip;
    }
    printf("look up %s in %d\\n",
           name, ip->inum);
    next = dirlookup(ip, name,
                     0);
    if(next == 0){
      iunlockput(ip);
      return 0;
    }
    iunlockput(ip);
    ip = next;
  }
`,
  kernel: {file: 'kernel/fs.c', from: NAMEX_LOOP, commands: ['mkdir a', 'cd a', 'echo hi', '/echo hi'], limit: 100},
  output: true,
  question: {
    text: 'The page makes a directory `a`, goes into it with `cd a`, and types `echo hi`. The program `echo` is in the root directory. What does `echo hi` show?',
    choices: [
      {value: 'A', output: 'look up echo in 1\nhi',
        mistake: 'The shell finds a program wherever it is',
        head: 'You chose A, but `echo` was looked up in `a`, inode 23, and not found.',
        text: 'A path without `/` at its start begins at the current directory, `a`. The shell runs a program by its path, `echo`, and `a` has no `echo`.'},
      {value: 'B', output: 'look up a in 1\nlook up echo in 23\nexec echo failed',
        mistake: 'A path is followed again from the root, through the current directory',
        head: 'You chose B, but `a` was not looked up again.',
        text: 'The process keeps its current directory\u2019s inode, so a path without `/` begins right there, in `a`, with the name `echo`.'},
      {value: 'C', output: 'look up echo in 23\nexec echo failed', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'A path without `/` at its start begins at the current directory, `a`, inode 23. The shell runs a program by its path, `echo`, and `a` has no `echo`.'},
    ],
    none: {head: '`echo` was looked up in `a`, inode 23, and not found.',
      text: 'A path without `/` at its start begins at the current directory, `a`. The shell runs a program by its path, `echo`, and `a` has no `echo`.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and types `mkdir a`, `cd a`, `echo hi` and `/echo hi`. Then read Output.',
  why: [
    'Before the loop, `namex()` chooses where to start. A path that starts with `/` starts at the root, inode 1. Any other path starts at the process\u2019s current directory, which the process keeps as an inode in `p->cwd`. `cd a` changed the shell\u2019s `cwd` to `a`, inode 23, and each child of the shell starts with the same one.',
    'The shell of xv6 runs a program by its path, and does not search other directories for it. So `echo` was looked up in `a`, which has only `.` and `..`, and `exec` failed. `/echo` starts at the root: `look up echo in 1`, and it ran.',
    'Each turn of the loop locks one directory, looks up one name in it, and lets the lock go before it goes on to the next. `mkdir a` printed only `look up mkdir in 1`: to make `a`, `mkdir` needs the directory where `a` goes, so it stops one name early (line 8), and the shell found the program `mkdir` in the root.',
  ],
  tries: ['Delete lines 8 to 12, the test that stops one name early, and run it. Guess first: does `mkdir a` still make `a`?'],
  takeaway: 'A path is followed one name at a time, each looked up in the directory before it. It starts at the root when it begins with `/`, and at the process\u2019s current directory otherwise.',
  fix: {
    lang: 'c',
    focus: [1, 2],
    goal: ['These lines are the start of `namex(path, ...)`: they choose the directory where the path begins, `ip`. Now every path starts at the root. Mend the start, so that a path that begins with `/` starts at the root, and any other at the process\u2019s current directory. The page types these commands; the last two use the file `f` made in `a`. Output shows:', {code: '$ mkdir a\n$ cd a\n$ /echo hi > f\n$ /cat /a/f\nhi\n$ /cat f\nhi'},
      {strong: 'The C here:', text: '`*path` is the first character of the path. `iget(ROOTDEV, ROOTINO)` gives the slot of the root, inode 1. `myproc()->cwd` is the calling process\u2019s current directory, and `idup(ip)` adds a user to a slot and gives it back.'}],
    program: `  // start at the root
  ip = iget(ROOTDEV, ROOTINO);
`,
    lab: {file: 'kernel/fs.c', from: NAMEX_START, commands: ['mkdir a', 'cd a', '/echo hi > f', '/cat /a/f', '/cat f'], limit: 100, expect: ['', '', '', 'hi', 'hi'],
      require: [
        {file: 'kernel/fs.c', source: String.raw`${BODY}\bidup\s*\(\s*${CWD}\s*\)`, text: 'Output is right, but take the current directory with `idup(myproc()->cwd)`: `idup` adds a user to its slot, and `namex()` takes one away when it moves on.'},
      ],
      hints: [
        {stage: 'run', command: '/cat /a/f', out: 'cannot open', file: 'kernel/fs.c', source: String.raw`^(?<![^])(?![^]*${BODY}${CWD})`, text: '`/cat /a/f` found no `f` in `a`: `f` was made in the root. Every path starts at the root, also `f`, which should start at the current directory, `a`.',
          more: 'When `*path` is not `/`, start at `idup(myproc()->cwd)`.'},
        {stage: 'run', command: '/cat /a/f', out: 'cannot open', text: '`/cat /a/f` found no `f` in `a`. `/echo hi > f` should make `f` in the current directory: does a path without `/` start at `myproc()->cwd`?'},
        {stage: 'run', command: '/cat f', text: '`/cat f` did not show `hi`. A path without `/` should start at the current directory, `myproc()->cwd`.'},
        {stage: 'run', text: 'A path that starts with `/` should start at the root, `iget(ROOTDEV, ROOTINO)`, and any other at `idup(myproc()->cwd)`. Is the test `*path == \'/\'`?'},
        {stage: 'panic', message: '^ilock$', file: 'kernel/fs.c', source: String.raw`${BODY}(?<!idup\s*\(\s*)${CWD}(?!\s*\))`, text: 'It says `ilock`: `namex()` locked a slot whose users had all let go of it. It took the current directory without adding a user, and let go of it as it moved on. Take it with `idup(myproc()->cwd)`.'},
        {stage: 'panic', message: '^ilock$', text: 'It says `ilock`: `namex()` locked something that is not a slot in use. Does every path get a start: `iget(ROOTDEV, ROOTINO)` when `*path == \'/\'`, and `idup(myproc()->cwd)` otherwise, with `else` on the second?'},
        {stage: 'panic', file: 'kernel/fs.c', source: String.raw`^(?<![^])(?![^]*${BODY}\biget\s*\(\s*ROOTDEV\s*,\s*ROOTINO\s*\))`, text: 'The kernel stopped as it started. Before there is any process, xv6 looks up `/` for the first one, and `myproc()` is 0. A path that starts with `/` must start at the root, `iget(ROOTDEV, ROOTINO)`.'},
        {stage: 'panic', text: 'The kernel stopped. Is the test `*path == \'/\'`, so that `/` starts at the root? Before there is any process, xv6 looks up `/`, and `myproc()` is 0 then.'},
        {stage: 'boot', text: 'It did not reach the shell. A path that starts with `/` should start at `iget(ROOTDEV, ROOTINO)`, and any other at `idup(myproc()->cwd)`.'},
      ]},
    solution: {change: [['  // start at the root\n  ip = iget(ROOTDEV, ROOTINO);\n', '  if(*path == \'/\')\n    ip = iget(ROOTDEV, ROOTINO);\n  else\n    ip = idup(myproc()->cwd);\n']],
      why: 'A path that begins with `/` starts at the root; any other starts at the process\u2019s current directory.'},
    pass: 'Paths start at the root when they begin with `/`, and at the current directory otherwise.',
  },
};
