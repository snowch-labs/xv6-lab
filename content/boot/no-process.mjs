// SPDX-License-Identifier: MIT
// Lesson 9.1: the kernel runs before any program. main() in kernel/main.c starts the kernel with no
// process of its own: myproc() is 0 there, also after userinit() has made the first process.
import {LAST} from './parts.mjs';

export default {
  id: 'no-process',
  title: 'Before any program',
  objective: 'Say what runs before the first program, and why it has no process.',
  intro: [
    'Every program so far ran in a process, and came into the kernel with a system call. But the kernel runs first. When the machine starts, `main()` in `kernel/main.c` calls one function after another to set up each part of the kernel. The last of them, `userinit()`, makes the first process. Then `main()` calls `scheduler()`, which picks a process to run, and never returns.',
    'These are the last lines before `scheduler()`. Lines 4 and 5 are new: they print what `myproc()` gives, the process that the processor runs now, as in lesson {process}.',
  ],
  focus: [4, 5],
  program: `    virtio_disk_init(); // disk
    pci_init(); // network card
    userinit(); // first process
    printf("main: process %p\\n",
           myproc());
`,
  kernel: {file: 'kernel/main.c', from: LAST, commands: [], limit: 100, boot: true},
  output: true,
  question: {
    text: 'xv6 starts with these lines. The first process runs `/init`, which prints `init: starting sh`. What will Output show?',
    choices: [
      {value: 'A', label: '`init: starting sh` first, and then main\u2019s line, with the address of the new process',
        mistake: 'userinit() runs the first process at once',
        head: 'You chose A, but main\u2019s line came first, with 0.',
        text: '`userinit()` made the first process, but did not run it. `main()` went on, with no process.'},
      {value: 'B', output: 'main: process 0x0000000000000000\ninit: starting sh', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`main()` runs with no process, so `myproc()` gives 0. The first process ran only after that, from `scheduler()`.'},
      {value: 'C', label: 'Only `main: process 0x0000000000000000`: programs run only once `main()` returns, and it never does',
        mistake: 'The kernel must finish starting, and return, before a program can run',
        head: 'You chose C, but the first process ran.',
        text: '`main()` never returns, but it does not need to: `scheduler()`, which it calls last, is what runs the processes.'},
    ],
    none: {head: 'Output showed `main: process 0x0000000000000000`, and then `init: starting sh`.',
      text: '`main()` runs with no process, so `myproc()` gives 0. The first process ran only after that, from `scheduler()`.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output: it shows what the kernel printed as it started.',
  why: [
    '`main()` runs on the processor straight after the machine starts, through two short steps that the next lessons show. No process exists yet. `myproc()` gives the process that the processor runs, and it runs none, so `myproc()` gives 0: a pointer to nothing.',
    '`userinit()` on line 3 made the first process: an entry in the table of processes, with its memory. It did not run it. So `myproc()` still gave 0 on line 5.',
    'After these lines, `main()` called `scheduler()`. It picks a process that can run, and runs it until the process gives up the processor; then it picks again, for ever. Its first pick was the first process, which ran `/init`, and `/init` printed `init: starting sh`.',
    'So the kernel sets itself up before any program runs, and on its own. What needs a process, such as waiting for the disk, cannot happen in `main()`.',
  ],
  tries: ['Move lines 4 and 5 above line 1, and run it. Guess first: does the line change?'],
  takeaway: 'The kernel sets itself up in `main()`, before any process exists, so `myproc()` is 0 there. `main()` makes the first process, but programs run only once `scheduler()` picks it.',
  fix: {
    lang: 'c',
    focus: [2, 3, 4],
    goal: ['To have the file system ready before any program runs, someone added `fsinit(ROOTDEV)` to `main()`, on line 4. It reads the first blocks of the disk. Now xv6 stops with a panic as it starts. Mend these lines, so that xv6 starts and the page can type `echo hi` at its shell. Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`ROOTDEV` is the number of the disk that holds the file system.'}],
    program: `    virtio_disk_init(); // disk
    // read the file system's
    // first blocks now
    fsinit(ROOTDEV);
    pci_init(); // network card
    userinit(); // first process
`,
    lab: {file: 'kernel/main.c', from: LAST, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/main.c', source: String.raw`(?<![^])(?![^]*\bfsinit\s*\()`, text: 'Output is right, but `main()` still calls `fsinit()`. Take that line out: xv6 reads its file system later, when the first process runs.'},
        {file: 'kernel/main.c', source: String.raw`\bpci_init\s*\(\s*\)\s*;`, text: 'Output is right, but keep `pci_init();`: it sets up the network card, which `echo hi` does not need, but later chapters do.'},
      ],
      hints: [
        {stage: 'panic', where: '^acquiresleep', file: 'kernel/main.c', source: String.raw`\bfsinit\s*\(`, text: 'The kernel stopped in `acquiresleep()`, on its way to read the disk for `fsinit()`. A block of the disk is locked with a sleep lock, which notes the process that holds it: `myproc()->pid`. In `main()`, `myproc()` is 0, and `stval` 0x38 is where `pid` lies in a process\u2019s entry, counted from 0. What else could read the disk, if not `main()`?',
          more: 'Reading the disk needs a process: it may have to sleep. xv6 calls `fsinit()` in `forkret()`, where the first process starts. Delete line 4, `fsinit(ROOTDEV);`, from `main()`.'},
        {stage: 'panic', file: 'kernel/main.c', source: String.raw`\bfsinit\s*\(`, text: 'The kernel stopped as it started. `fsinit()` is still in `main()`, which has no process; reading the disk needs one. Delete `fsinit(ROOTDEV);`.'},
        {stage: 'panic', text: 'The kernel stopped as it started. Keep the other lines as they were: `virtio_disk_init()`, `pci_init()` and `userinit()`.'},
        {stage: 'boot', file: 'kernel/main.c', source: String.raw`(?<![^])(?![^]*\buserinit\s*\(\s*\)\s*;)`, text: 'It did not reach the shell: no process ran. Keep `userinit();`, which makes the first process.'},
        {stage: 'boot', text: 'It did not reach the shell. Keep `virtio_disk_init()`, which sets up the disk, `pci_init()` and `userinit()`.'},
      ]},
    solution: {change: [["    // read the file system's\n    // first blocks now\n    fsinit(ROOTDEV);\n", '']],
      why: 'Reading the disk needs a process, and `main()` has none, so xv6 reads its file system in `forkret()`, when the first process runs.'},
    pass: 'The kernel sets itself up with no process, and leaves the disk to the first one.',
  },
};
