// SPDX-License-Identifier: MIT
// Lesson 7.7: the way back. Without epc += 4 the ecall runs again; usertrapret() sets the mode that
// sret returns to.

const EPC = '    // sepc points to the ecall instruction,\n    // but we want to return to the next instruction.\n    p->trapframe->epc += 4;\n';
const MODE = '  unsigned long x = r_sstatus();\n  x &= ~SSTATUS_SPP; // clear SPP to 0 for user mode\n  x |= SSTATUS_SPIE; // enable interrupts in user mode\n  w_sstatus(x);\n';

export default {
  id: 'return',
  title: 'The way back to the program',
  objective: 'Say where a program goes on after a system call, and in which mode.',
  intro: [
    'When a program comes in, the processor notes where it was in the register `sepc`, and `usertrap()` saves it as `p->trapframe->epc`. On the way back, `usertrapret()` puts it into `sepc` again, and the instruction `sret` jumps there. For a system call, `sepc` is the address of the `ecall` itself.',
    'These lines are in `usertrap()` in `kernel/trap.c`, in the branch for a system call. They stand where xv6 has `p->trapframe->epc += 4;`, which is gone now. Instead, they print the number of each call.',
  ],
  focus: [3, 4],
  program: `    // sepc is the address
    // of the ecall itself
    printf("call %d\\n",
           p->trapframe->a7);
`,
  kernel: {file: 'kernel/trap.c', from: EPC, commands: [], limit: 20},
  output: true,
  question: {
    text: 'xv6 starts, and its first process makes system calls. What happens without `epc += 4`?',
    choices: [
      {value: 'A', label: 'xv6 starts as before, and prints the number of each call once',
        mistake: 'After the kernel, the processor goes on after the instruction that entered it by itself',
        head: 'You chose A, but xv6 did not reach the shell.',
        text: 'The way back went to the `ecall` itself, so the same call ran again and again.'},
      {value: 'B', label: 'The same call runs again and again', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The way back went to the `ecall` itself, so the same call ran again and again, and xv6 never reached the shell.'},
      {value: 'C', label: 'The kernel panics at the first call',
        mistake: 'A missing step on the way back is an error that the kernel notices',
        head: 'You chose C, but the kernel did not stop.',
        text: 'Nothing was wrong as far as the kernel could see: it went back to an `ecall`, which made the same call again, and again.'},
    ],
    none: {head: 'xv6 printed `call 15` again and again, and never reached the shell.',
      text: 'The way back went to the `ecall` itself, so the same call ran again and again.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. It stops the machine after a short time. Then read Output.',
  why: [
    'The first line is `call 7`: the very first program runs `exec` to start `/init`. A successful `exec` sets `epc` to the start of the new program, so that call did not repeat.',
    'Then `init` called `open` (15), to open the console. On a fresh disk there is no file `console` yet, so `open` gave back -1, in `a0`. The way back went to `epc`, the `ecall` itself. So `init` made the call again, now with -1 in `a0`, where the address of the name should be. That failed too, and again: `call 15` for ever, and never a shell.',
    'The instruction `ecall` is 4 bytes long. So `epc += 4` makes the program go on at the instruction after the `ecall`, as after any other instruction.',
    'The way back also sets the mode: `sret` returns to the mode that the bit SPP of the register `sstatus` names, 0 for the program\u2019s user mode. In user mode, the program cannot use the kernel\u2019s memory, nor the registers that steer the processor.',
  ],
  tries: ['Put `p->trapframe->epc += 4;` back below the comments. Now each call prints once: guess which numbers you will see before the shell starts.'],
  takeaway: 'On the way back, `sret` goes to the saved `epc`, in the mode that SPP names. For a system call, `usertrap()` adds 4 to `epc`, so that the program goes on after its `ecall`, and `usertrapret()` sets SPP to 0, user mode.',
  fix: {
    lang: 'c',
    focus: [2],
    goal: ['These lines are in `usertrapret()` in `kernel/trap.c`. They set the bits of `sstatus` that `sret` reads. This kernel stops as it starts. Mend the line about SPP, so that each program runs in user mode. The page then types `echo hi`, which should show:', {code: 'hi'},
      {strong: 'The C here:', text: '`unsigned long` is a 64-bit number without a sign. `x |= B` sets the bits of `B` in `x`. `~B` has every bit that `B` does not have, so `x &= ~B` clears the bits of `B` in `x`.'}],
    program: `  unsigned long x = r_sstatus();
  x |= SSTATUS_SPP;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
`,
    lab: {file: 'kernel/trap.c', from: MODE, commands: ['echo hi'], limit: 100, expect: ['hi'],
      // A kernel that does not write sstatus back, or sets every other bit too, can still pass, so the check asks for both lines.
      require: [
        {file: 'kernel/trap.c', source: String.raw`&[^;\n]*~\s*\(?\s*SSTATUS_SPP\b|~\s*\(?\s*SSTATUS_SPP\b[^;\n]*&`, text: 'Output is right, but line 2 should clear only the bit SPP, as `x &= ~SSTATUS_SPP;` does, and keep every other bit of `sstatus` as it was.'},
        {file: 'kernel/trap.c', source: String.raw`\bw_sstatus\s*\([^;]*\)\s*;\s*w_sepc\s*\(`, text: 'Output is right, but `x` is not written back to `sstatus`, so what lines 2 and 3 set does not count. Keep `w_sstatus(x);` as the last line.'},
      ],
      hints: [
        {stage: 'panic', file: 'kernel/trap.c', source: String.raw`x\s*\|=\s*SSTATUS_SPP\b`, text: 'It says `usertrap: not from user mode`. Line 2 sets SPP, so `sret` went back in the kernel\u2019s own mode, and the next trap came from there. SPP must be 0 for user mode.',
          more: 'Clear the bit: `x &= ~SSTATUS_SPP;`.'},
        {stage: 'panic', text: 'It happened as xv6 started. Does line 2 clear SPP (`x &= ~SSTATUS_SPP;`), and do the other lines still stand?'},
        {stage: 'boot', text: 'It did not reach the shell. Does `w_sstatus(x);` still write the bits back?'},
      ]},
    solution: {change: [['  x |= SSTATUS_SPP;\n', '  x &= ~SSTATUS_SPP;\n']],
      why: '`sret` returns to the mode that SPP names. Cleared, it is 0: user mode, where a program belongs.'},
    pass: 'SPP is 0 on the way back, so `sret` returns to user mode.',
  },
};
