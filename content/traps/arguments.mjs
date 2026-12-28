// SPDX-License-Identifier: MIT
// Lesson 7.5: a call's arguments come from the saved registers a0 to a5.
import {c} from './parts.mjs';

const w = c(`  int n = write(1, "hello\\n", 6);
  printf("\\n%d\\n", n);
`);
const l = c(`  int r = link("README", "copy");
  printf("%d\\n", r);
  int fd = open("copy", 0);
  printf("%d\\n", fd);
`);
const FROM = '  num = p->trapframe->a7;\n';
const LINK = '  if(argstr(0, old, MAXPATH) < 0 || argstr(1, new, MAXPATH) < 0)\n    return -1;\n';

export default {
  id: 'arguments',
  title: 'Arguments come from the registers',
  objective: 'Say where the kernel finds the arguments of a system call.',
  intro: [
    'A C function gets its first arguments in the registers `a0` to `a7`: the first in `a0`, the second in `a1`, and so on. xv6\u2019s system calls read at most six, from `a0` to `a5`, and `a7` holds the call\u2019s number. A stub such as `write()` leaves them there and runs `ecall`, so they are saved in the trapframe. A function of the kernel such as `sys_write` takes no C arguments. It reads them from the trapframe: `argint(2, &n)` reads the saved `a2` into `n`.',
    'These lines are in `syscall()` in `kernel/syscall.c`. Lines 2 to 4 are new: before process 3 writes, they set its saved `a2` to 1. The program `w` is process 3, the first program that the shell runs here.',
    {strong: 'The C here:', text: '`&&` is "and": line 3 only runs when both tests hold. `SYS_write` is the number of `write`.'},
  ],
  focus: [2, 3, 4],
  program: `  num = p->trapframe->a7;
  if(p->pid == 3 &&
     num == SYS_write)
    p->trapframe->a2 = 1;
`,
  kernel: {file: 'kernel/syscall.c', from: FROM, programs: [{name: 'w', source: w}], commands: ['w'], limit: 100},
  output: true,
  question: {
    text: '`w` calls `write(1, "hello\\n", 6)` and then prints what it gave back. What will Output show?',
    choices: [
      {value: 'A', output: 'hello\n\n6',
        mistake: 'The arguments go to the kernel\u2019s function directly, as in a C call, so the saved registers do not matter',
        head: 'You chose A, but `write` wrote one byte.',
        text: '`sys_write` read the count from the saved `a2`, which was 1 when it ran. So it wrote `h` and gave back 1.'},
      {value: 'B', output: 'h\n1', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`sys_write` read the count from the saved `a2`, which was 1 when it ran. So it wrote `h` and gave back 1.'},
      {value: 'C', output: 'hello\n\n1',
        mistake: 'The kernel writes what the program asked for, and only the result changes',
        head: 'You chose C, but `write` wrote one byte.',
        text: 'The count that `sys_write` used came from the saved `a2`, which was 1. So it wrote only `h`, and gave back 1.'},
    ],
    none: {head: 'Output shows `h`, then `1`.',
      text: '`sys_write` read the count from the saved `a2`, which was 1 when it ran. So it wrote `h` and gave back 1.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `w`. Then read Output.',
  why: [
    'The stub of `write` left 1 in `a0`, the address of `"hello\\n"` in `a1`, and 6 in `a2`. `uservec`, the first lines of the kernel, saved them in the trapframe, and line 4 changed the saved `a2` to 1.',
    '`sys_write` then read its three arguments from the trapframe: `argfd(0, ...)` the descriptor from `a0`, `argaddr(1, &p)` the address from `a1`, and `argint(2, &n)` the count from `a2`. It wrote 1 byte, `h`, and gave back 1. The `printf` began with `\\n`, so `1` stands on a line of its own.',
    '`argint`, `argaddr` and `argstr` all read through `argraw(n)` in `kernel/syscall.c`, which gives back the saved `a0` for 0, `a1` for 1, and so on to `a5`. An address that comes this way is an address in the program\u2019s memory: `argstr` copies the string from there.',
  ],
  tries: ['Change line 4 to `p->trapframe->a0 = 2;`, the descriptor of the error output, and guess what Output shows. On this page it is the same screen.'],
  takeaway: 'A system call\u2019s arguments are in the registers `a0` to `a5`, saved in the trapframe. The kernel\u2019s function reads its n-th argument from there, with helpers such as `argint`, `argaddr` and `argstr`.',
  fix: {
    lang: 'c',
    focus: [1, 3],
    goal: ['These lines are in `sys_link` in `kernel/sysfile.c`. `link(old, new)` gives the file `old` a second name, `new`. The page runs a program `l`, which links `README` to `copy` and then opens `copy`. Output should show what the two calls give back:', {code: '0\n3'},
      'Output shows -1 twice.',
      {strong: 'The C here:', text: '`argstr(n, buf, MAXPATH)` copies the string whose address is in argument `n` into `buf`. It gives back -1 when it cannot.'}],
    program: `  if(argstr(1, old,
            MAXPATH) < 0 ||
     argstr(0, new,
            MAXPATH) < 0)
    return -1;
`,
    lab: {file: 'kernel/sysfile.c', from: LINK, programs: [{name: 'l', source: l}], commands: ['l'], limit: 100, expect: ['0\n3'],
      hints: [
        {stage: 'run', out: '^-1\\n-1', file: 'kernel/sysfile.c', source: String.raw`argstr\(\s*1\s*,\s*old\b`, text: '`link` gave back -1. `old` was read from argument 1, which is `"copy"`, a file that does not exist. Which argument of `link(old, new)` is the old name?',
          more: 'The first argument, 0, is `old`, and the second, 1, is `new`.'},
        {stage: 'run', out: '^-1\\n', text: '`link` gave back -1. Does `old` come from argument 0, and `new` from argument 1?'},
        {stage: 'run', text: '`link("README", "copy")` should give back 0, and then `open("copy", 0)` gives back descriptor 3. `old` comes from argument 0, `new` from argument 1.'},
      ]},
    solution: {change: [['argstr(1, old,', 'argstr(0, old,'], ['argstr(0, new,', 'argstr(1, new,']],
      why: 'The first argument of `link(old, new)` is saved in `a0` and the second in `a1`, so `old` is argument 0 and `new` argument 1.'},
    pass: '`sys_link` reads the old name from argument 0 and the new one from argument 1, as the program put them.',
  },
};
