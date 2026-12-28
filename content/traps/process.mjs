// SPDX-License-Identifier: MIT
// Lesson 7.3: the kernel finds the calling process with myproc().
import {c, GETPID} from './parts.mjs';

const g = c(`  printf("%d\\n", getpid());
  if (fork() == 0) {
    printf("%d\\n", getpid());
    exit(0);
  }
  wait(0);
`);
const FROM = '  struct proc *p = myproc();\n\n  num = p->trapframe->a7;\n';

export default {
  id: 'process',
  title: 'The kernel finds the caller',
  objective: 'Say how the kernel knows which process made a system call.',
  intro: [
    'Every process runs the same kernel code. So when `syscall()` runs, which process is it working for? It asks `myproc()`, which gives back the process that this processor runs at the moment, as a pointer to its `struct proc`.',
    'These are the first lines of `syscall()` in `kernel/syscall.c`. Lines 3 to 5 are new: for each `getpid` call, they print the name and the process ID of the process that `myproc()` found.',
    {strong: 'The C here:', text: '`struct proc *p` is a pointer to the kernel\u2019s record of a process. `p->name` is its name and `p->pid` its ID. In `printf`, `%s` shows a string.'},
  ],
  focus: [1, 4, 5],
  program: `  struct proc *p = myproc();
  num = p->trapframe->a7;
  if(num == SYS_getpid)
    printf("[%s %d]\\n",
           p->name, p->pid);
`,
  kernel: {file: 'kernel/syscall.c', from: FROM, programs: [{name: 'g', source: g}], commands: ['g'], limit: 100},
  output: true,
  question: {
    text: '`g` calls `getpid()`, then makes a child, which calls `getpid()` too. Both calls run these lines. What does the kernel print for the child\u2019s call?',
    choices: [
      {value: 'A', output: '[g 3]',
        mistake: 'The kernel has one current process, the program that the shell started',
        head: 'You chose A, but the kernel printed `[g 4]`.',
        text: 'For the child\u2019s call, `myproc()` found the child, process 4. Its name is `g`, because `fork` copies the name too.'},
      {value: 'B', output: '[g 4]', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'For the child\u2019s call, `myproc()` found the child, process 4. Its name is `g`, because `fork` copies the name too.'},
      {value: 'C', output: '[sh 4]',
        mistake: 'A child gets the name of the shell',
        head: 'You chose C, but the kernel printed `[g 4]`.',
        text: 'For the child\u2019s call, `myproc()` found the child, process 4. Its name is `g`, because `fork` copies the name of its parent, and `g` is the parent.'},
    ],
    none: {head: 'The kernel printed `[g 4]` for the child\u2019s call.',
      text: 'For the child\u2019s call, `myproc()` found the child, process 4. Its name is `g`, because `fork` copies the name too.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `g`. Then read Output.',
  why: [
    'The kernel printed a line before each number that `g` printed: `[g 3]` for the parent\u2019s call, and `[g 4]` for the child\u2019s.',
    'The kernel keeps, for the processor, which process it runs now. It notes that each time it switches to a process. `myproc()` reads that note. So the same line, `struct proc *p = myproc();`, found the parent at one call and the child at the next.',
    'Everything that a call does for a process starts from that pointer: `p->trapframe` holds this process\u2019s registers, and `p->pid` is its ID.',
  ],
  tries: ['Change line 3 to `if(num == SYS_fork)`. Which process does the kernel print now, and how often?'],
  takeaway: 'Each system call runs the same kernel code, and `myproc()` gives it the process that made this call. The kernel finds the caller anew at each call.',
  fix: {
    lang: 'c',
    focus: [4, 5, 6, 7],
    goal: ['`getpid()` should give back the ID of the process that calls it. The page runs `g` again. Its two processes should print their own IDs:', {code: '3\n4'},
      'Output shows the parent\u2019s ID twice.',
      {strong: 'The C here:', text: '`uint64` is xv6\u2019s name for a 64-bit number without a sign. A `static` variable in a function is made once, and keeps its value from one call to the next. It starts as 0, here a pointer to nothing.'}],
    program: `uint64
sys_getpid(void)
{
  static struct proc *p;
  if(p == 0)
    p = myproc();
  return p->pid;
}
`,
    lab: {file: 'kernel/sysproc.c', from: GETPID, programs: [{name: 'g', source: g}], commands: ['g'], limit: 100, expect: ['3\n4'],
      hints: [
        {stage: 'run', out: '^3\\n3\\n?$', file: 'kernel/sysproc.c', source: String.raw`\bstatic\b`, text: 'Both processes got 3. `p` is `static`, so it keeps the process that the first call found, and the child\u2019s call gives back the parent\u2019s ID. Each call has to ask which process called this time.',
          more: 'Call `myproc()` at each call: `return myproc()->pid;`.'},
        {stage: 'run', out: '^3\\n3\\n?$', text: 'Both processes got 3. Does each call find its own process with `myproc()`?'},
        {stage: 'run', text: 'Each process should get its own ID. `myproc()` gives the process of this call, and `->pid` is its ID.'},
      ]},
    solution: {change: [['  static struct proc *p;\n  if(p == 0)\n    p = myproc();\n  return p->pid;\n', '  return myproc()->pid;\n']],
      why: '`myproc()` gives the process that made this call, so it must be asked at each call.'},
    pass: 'Each call asks `myproc()` which process called, so parent and child each get their own ID.',
  },
};
