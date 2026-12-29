// SPDX-License-Identifier: MIT
// The question of a new learner, on the home page, and the page that answers it.
export const HOW = {
  folder: 'how-it-works',
  question: 'How can I run an operating system in a browser tab?',
  answer: 'Your browser runs a program that behaves like a RISC-V computer. The xv6 kernel runs on that computer, and your C program runs on xv6.',
  steps: [
    ['The compiler reads your C program', 'TCC, a small C compiler, runs in your browser. It turns your program into RISC-V instructions, and the page puts the program on the disk of xv6 as the file `workbench`.'],
  ],
  machines: {title: 'riscv-rust, the simulated computer, runs the instructions', list: [
    {name: 'With xv6', chapter: 'processes', boxes: [{yours: 'Your program'}, 'xv6', 'RISC-V processor', ['Memory', 'Disk', 'Serial port']],
      text: 'xv6 is a small teaching kernel, written at MIT. Its shell starts your program, and xv6 shows its text.'},
  ]},
  see: 'You see what your program shows',
  real: [
    ['The kernel.', 'It is xv6 itself, compiled from its source. A machine starts while you read the lesson, and waits just before your program starts. At Run, your program goes in and the machine goes on.'],
    ['The program.', 'Your C program is compiled in your browser and runs as a process of xv6, as any program there does.'],
  ],
  different: [
    ['One core.', 'This computer has one processor core, so processes take turns and never run at the same moment.'],
    ['Time.', 'Its clock counts the machine\u2019s own ticks, not real seconds.'],
    ['Speed.', 'The simulated computer is much slower than a real one. The page stops a program that still runs after 5 seconds.'],
  ],
  more: [
    {title: 'What is xv6?', text: 'xv6 is a small Unix-like kernel that MIT wrote for teaching. Its source is short enough to read in full. The makers of xv6 have no part in this course.',
      link: {name: 'The source of xv6', href: 'https://github.com/mit-pdos/xv6-riscv'}},
    {title: 'What makes this possible in a browser?', text: 'WebAssembly does. It is a form of program that every modern browser can run, so you have nothing to install.',
      link: {name: 'The web page of WebAssembly', href: 'https://webassembly.org/'}},
  ],
  work: 'Your programs run on your own device, and the course does not send them anywhere. Your work is kept in this browser. Save the course in Settings, and every lesson works without a connection, programs too.',
};
