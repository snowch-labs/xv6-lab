// SPDX-License-Identifier: MIT
// Lesson 7.6: the result goes back to the program in the saved a0.
import {c, GETPID, SYSCALL, syscall} from './parts.mjs';

const g = c(`  printf("%d\\n", getpid());
`);

export default {
  id: 'result',
  title: 'The result goes back in a0',
  objective: 'Say where a program finds what its system call gave back.',
  intro: [
    'A C function gives back its value in the register `a0`. A system call does the same: lines 5 and 6 call the kernel\u2019s function for the call, and store what it gives back in the saved `a0`. On the way back, `a0` is loaded from the trapframe, and the stub returns with it.',
    'These lines are in `syscall()` in `kernel/syscall.c`. Lines 7 to 11 are new: after a `getpid` call, they add 100 to the saved `a0`, and print the process ID that the kernel keeps for the process.',
  ],
  focus: [8, 9, 10],
  program: syscall(`    if(num == SYS_getpid){
      p->trapframe->a0 += 100;
      printf("[pid %d]\\n",
             p->pid);
    }
`),
  kernel: {file: 'kernel/syscall.c', from: SYSCALL, programs: [{name: 'g', source: g}], commands: ['g'], limit: 100},
  output: true,
  question: {
    text: '`g` is process 3, and prints what `getpid()` gives back. What will Output show?',
    choices: [
      {value: 'A', output: '[pid 3]\n3',
        mistake: 'What the kernel\u2019s function gives back goes to the program directly',
        head: 'You chose A, but `g` printed 103.',
        text: 'The program gets what is in the saved `a0` on the way back, and line 8 had made that 103. The kernel\u2019s own record still says 3.'},
      {value: 'B', output: '[pid 3]\n103', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The program gets what is in the saved `a0` on the way back, and line 8 had made that 103. The kernel\u2019s own record still says 3.'},
      {value: 'C', output: '[pid 103]\n103',
        mistake: 'The saved `a0` is where the kernel keeps the process ID',
        head: 'You chose C, but the kernel still printed `[pid 3]`.',
        text: 'Line 8 changed only the saved `a0`, the value that goes back to the program. The process ID that the kernel keeps is `p->pid`, and it is still 3.'},
    ],
    none: {head: 'Output shows `[pid 3]`, then `103`.',
      text: 'The program gets what is in the saved `a0` on the way back, and line 8 had made that 103. The kernel\u2019s own record still says 3.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `g`. Then read Output.',
  why: [
    '`sys_getpid` gave back `p->pid`, 3, and lines 5 and 6 put it in the saved `a0`. Line 8 then made it 103. On the way back, the kernel loaded `a0` from the trapframe, and the stub of `getpid()` returned with it. So `g` printed 103.',
    'The kernel\u2019s line came first, `[pid 3]`: the process ID itself never changed. What the program gets is a copy, made when lines 5 and 6 ran. Changing it does not change the record it came from.',
    'For an unknown call, line 16 puts -1 there instead. So -1 is what a program sees when a call fails.',
  ],
  tries: ['Change line 8 to `p->pid += 100;`. Which of the two lines changes now?'],
  takeaway: 'What a system call gives back is stored in the saved `a0`, and the program gets it from there. It is a copy: changing it does not change the kernel\u2019s own record.',
  fix: {
    lang: 'c',
    focus: [5, 6],
    goal: ['This is `sys_getpid` in `kernel/sysproc.c`. The page runs `g`, which prints what `getpid()` gives back. It is process 3, so Output should show:', {code: '3'},
      'Output shows 0.'],
    program: `uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  p->trapframe->a1 = p->pid;
  return 0;
}
`,
    lab: {file: 'kernel/sysproc.c', from: GETPID, programs: [{name: 'g', source: g}], commands: ['g'], limit: 100, expect: ['3'],
      hints: [
        {stage: 'run', out: '^0\\n?$', file: 'kernel/sysproc.c', source: String.raw`sys_getpid\s*\(\s*void\s*\)\s*\{[^}]*\breturn\s+0\s*;`, text: 'Output shows 0: `sys_getpid` gives back 0. `syscall()` puts what it gives back into the saved `a0`, over anything that `sys_getpid` put in a register itself, and the program gets that. What should the function give back?',
          more: 'Give back the ID: `return p->pid;`.'},
        {stage: 'run', text: 'The program gets what `sys_getpid` gives back, through the saved `a0`. Give back `p->pid`.'},
      ]},
    solution: {change: [['  p->trapframe->a1 = p->pid;\n  return 0;\n', '  return p->pid;\n']],
      why: '`syscall()` stores what the function gives back in the saved `a0`, and the program gets the result from there.'},
    pass: '`sys_getpid` gives back the ID, and `syscall()` puts it into the saved `a0` for the program.',
  },
};
