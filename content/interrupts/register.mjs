// SPDX-License-Identifier: MIT
// Lesson 10.3: a device register has an address. A store at 0x10000000 sends a byte out of the serial
// port; a load from the same address reads another register, the byte that has come in.
import {UPTIME, GETC, up} from './parts.mjs';

// The fix: uartgetc(), with the test on the wrong register.
const given = `  // has a byte come in?
  if(ReadReg(RHR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
`;
// The test of uartgetc(): the register that its `if` reads.
const TEST = reg => String.raw`\bif\s*\(\s*\(?\s*ReadReg\s*\(\s*${reg}\s*\)`;

export default {
  id: 'register',
  title: 'A register at an address',
  objective: 'Say what a load or a store at a device\u2019s address does.',
  intro: [
    'The kernel drives a device through its registers. Each has an address, as memory has, and the kernel\u2019s page table maps them (lesson {kernel-map}). The serial port\u2019s registers start at 0x10000000, which xv6 calls `UART0`.',
    'These lines stand in for the body of `sys_uptime()`. Line 5 stores the byte `\'A\'`, 65, at 0x10000000, and line 6 loads a byte from the same address.',
    {strong: 'The C here:', text: '`volatile char *r` points to a byte that may change, or do something, each time it is used: the compiler must load and store it exactly as the lines say. `%d` prints the byte as a number.'},
  ],
  focus: [5, 6],
  program: `  // the serial port's first
  // register, at 0x10000000
  volatile char *r =
    (volatile char *)0x10000000;
  *r = 'A';
  char x = *r;
  printf(" %d\\n", x);
  xticks = ticks;
`,
  kernel: {file: 'kernel/sysproc.c', from: UPTIME, programs: [{name: 'up', source: up}], commands: ['up'], limit: 100},
  output: true,
  question: {
    text: 'The page runs `up`, which calls `uptime()`, and types nothing more. What will Output show?',
    choices: [
      {value: 'A', label: '` 65`: the address keeps the byte, as memory does',
        mistake: 'A device\u2019s address holds a byte, as memory does',
        head: 'You chose A, but Output shows `A 0`.',
        text: 'The store did not stay at 0x10000000: it went out of the serial port, as the `A`. The load read another register, which held 0.'},
      {value: 'B', output: 'A 0', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The store sent `A` out of the serial port. The load from the same address read the byte that had come in, and none had: 0.'},
      {value: 'C', label: 'A panic: there is no memory at 0x10000000',
        mistake: 'Only memory has addresses',
        head: 'You chose C, but there was no panic.',
        text: 'There is no memory at 0x10000000, but there is a device. The kernel maps its registers, and a load or a store there goes to it.'},
    ],
    none: {head: 'Output shows `A 0`.',
      text: 'The store sent `A` out of the serial port. The load from the same address read the byte that had come in, and none had: 0.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `up`. Then read Output.',
  why: [
    'At 0x10000000 there is no memory. The processor sends a load or a store at that address to the serial port, and the serial port decides what it means.',
    'A store there goes into THR, the transmit register: the serial port sends the byte on its wire. So `A` showed, before line 7 printed.',
    'A load from there reads RHR, the receive register: the last byte that came in on the wire. Nothing was typed, so it was 0. A load from RHR also takes the byte: a second load would not give it again. One address, two registers, and neither is memory.',
    {table: {head: ['Address', 'Register', 'What it holds'], rows: [
      ['0x10000000', 'RHR (load)', 'the byte that came in'],
      ['0x10000000', 'THR (store)', 'the byte to send'],
      ['0x10000005', 'LSR', 'bit 0: a byte came in; bit 5: THR can take a byte'],
    ]}},
    '`kernel/uart.c` names each register by its distance from `UART0`: `ReadReg(LSR)` loads from 0x10000005. The line status register, LSR, says what the others hold, so the kernel reads it first.',
  ],
  tries: ['Add `char s = r[5];` after line 5, which loads LSR, and `printf("%d\\n", s);` at the end. Guess first: right after the store, is bit 5 set, which says that THR can take a byte?'],
  takeaway: 'A device\u2019s registers have addresses, but they are not memory: a load or a store there goes to the device. A store can send a byte, a load can take one, and a status register says what the others hold.',
  fix: {
    lang: 'c',
    focus: [2],
    goal: ['These lines are the body of `uartgetc()` in `kernel/uart.c`. It gives back the byte that has come in to the serial port, or -1 if none has; `uartintr()` calls it for each key. With these lines, xv6 starts, but `echo hi` never ends: the keys get lost. Mend them, so that the page can type `echo hi`. Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`ReadReg(RHR)` loads the register RHR, and `ReadReg(LSR)` the register LSR. `x & 0x01` is bit 0 of `x`.'}],
    program: given,
    lab: {file: 'kernel/uart.c', from: GETC, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/uart.c', source: String.raw`(?<![^])(?![^]*\bReadReg\s*\(\s*RHR\s*\)[^]*\bReadReg\s*\(\s*RHR\s*\))`, text: 'Output is right here. But each load of RHR takes a byte, so load it only once, in the `return`, after the test of LSR.'},
      ],
      hints: [
        {stage: 'endless', file: 'kernel/uart.c', source: TEST('RHR'), text: '`echo hi` never arrived. The test of the `if` loads RHR, and that load takes the key: the `return` then loads 0, or the test finds bit 0 clear and gives back -1. Either way the key is gone. Which register says whether a byte has come in, without taking it?',
          more: 'Bit 0 of LSR says that a byte has come in: test `ReadReg(LSR) & 0x01` in the `if`, and load RHR only in the `return`.'},
        {stage: 'endless', text: '`echo hi` never arrived. Test bit 0 of LSR, `ReadReg(LSR) & 0x01`, and only then load RHR, once.'},
        {stage: 'boot', text: 'It did not reach the shell. Test `ReadReg(LSR) & 0x01`, give back `ReadReg(RHR)` when it is set, and -1 when it is not.'},
        {stage: 'panic', text: 'The kernel stopped. Test `ReadReg(LSR) & 0x01`, give back `ReadReg(RHR)` when it is set, and -1 when it is not.'},
      ]},
    solution: {change: [['  if(ReadReg(RHR) & 0x01){\n', '  if(ReadReg(LSR) & 0x01){\n']],
      why: 'LSR says whether a byte has come in, and only then does the load from RHR take it.'},
    pass: 'LSR says when a byte has come in, and RHR gives it, once.',
  },
};
