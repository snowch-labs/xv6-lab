// SPDX-License-Identifier: MIT
// Lesson 10.4: output waits in a ring. uartputc() puts each byte of a write() into uart_tx_buf, and
// uartstart() sends from it while the serial port can take a byte. Both counters only grow: the ring
// is empty when they are equal, and full when w is 32 ahead.
import {PUT, PUTC} from './parts.mjs';

// The fix: uartputc()'s loop, with the test for a full ring as given.
const given = `  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
`;
// The test of the `if` in uartputc()'s loop, from `if(` to `){`. (uartstart() has a loop of the same
// shape, whose test is for an empty ring.)
const TEST = String.raw`\buartputc\s*\(\s*int\s+c\s*\)\s*\{(?:(?!\n\})[^])*?\bwhile\s*\(\s*1\s*\)\s*\{\s*if\s*\(([^{]*)\)\s*\{`;
// A test that is true just when the ring holds UART_TX_BUF_SIZE bytes, or more.
const SIZE = String.raw`(?:UART_TX_BUF_SIZE|32)`;
const FULL = String.raw`\s*\(?\s*(?:uart_tx_w\s*(?:==|>=)\s*uart_tx_r\s*\+\s*${SIZE}|uart_tx_w\s*-\s*uart_tx_r\s*(?:==|>=)\s*${SIZE}|uart_tx_r\s*\+\s*${SIZE}\s*(?:==|<=)\s*uart_tx_w|${SIZE}\s*\+\s*uart_tx_r\s*(?:==|<=)\s*uart_tx_w)\s*\)?\s*`;
// A test that is true when w and r are equal: it names neither the size nor 32.
const EMPTY = TEST.replace('([^{]*)', String.raw`(?![^{]*(?:UART_TX_BUF_SIZE|\b32\b))([^{]*)`);

export default {
  id: 'ring',
  title: 'Output waits in a ring',
  objective: 'Say how bytes wait between a program\u2019s `write()` and the serial port, and when the ring is full.',
  intro: [
    'A program\u2019s `write()` to the console ends in `uartputc()` in `kernel/uart.c`, once for each byte. It does not wait for the serial port. It puts the byte into a ring of 32 bytes, `uart_tx_buf`, and calls `uartstart()`, which sends bytes from the ring while LSR says that the serial port can take one (lesson {register}).',
    'Two counters keep the ring: `uart_tx_w`, the bytes put in, and `uart_tx_r`, the bytes taken out and sent. These lines are the end of `uartputc()`. The new lines 6 to 8 print both counters after each `\\n`.',
    {strong: 'The C here:', text: '`a % b` is what is left of `a` after dividing by `b`: `40 % 32` is 8. So `uart_tx_w % UART_TX_BUF_SIZE` is always one of the 32 places of the ring.'},
  ],
  focus: [6, 7, 8],
  program: `      // into the ring
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart(); // send
      if(c == '\\n')
        printf("w %d r %d\\n",
          uart_tx_w, uart_tx_r);
      release(&uart_tx_lock);
      return;
`,
  kernel: {file: 'kernel/uart.c', from: PUT, commands: ['echo hi'], limit: 100},
  output: true,
  question: {
    text: 'The page types `echo hi`. `echo` writes `hi` and `\\n`. Before it, the console showed `init: starting sh` and its `\\n`, and the prompt `$ `. What will line 7 print after `hi`?',
    choices: [
      {value: 'A', label: 'Two numbers below 32: the places in the ring where `w` and `r` stand',
        mistake: 'The counters go back to 0 at the end of the ring',
        head: 'You chose A, but both are 23.',
        text: 'The counters never go back. They count every byte since xv6 started, and `%` turns a count into a place in the ring.'},
      {value: 'B', label: '`w` 3 ahead of `r`: `hi` and `\\n` wait in the ring until `echo` ends',
        mistake: 'Output is sent when the program is done writing',
        head: 'You chose B, but `w` and `r` are the same.',
        text: '`uartstart()` sent each byte as soon as it was in the ring: the serial port could take it.'},
      {value: 'C', output: 'hi\nw 23 r 23', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'Both counted every byte since xv6 started, and both are the same: the ring was empty again.'},
    ],
    none: {head: 'Line 7 printed `w 23 r 23`.',
      text: 'Both counted every byte since xv6 started, and both are the same: the ring was empty again.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and types `echo hi`. Then read Output.',
  why: [
    'The two counters only grow. 23 bytes went through the ring since xv6 started: 18 of `init: starting sh` and its `\\n`, 2 of the prompt, and 3 of `hi` and `\\n`. The keys that you type are echoed another way, straight to the serial port, so they do not count. Counting from 0, byte n goes into place `n % 32`: byte 40 will go into place 8.',
    '`w` and `r` are the same, so the ring is empty: `uartstart()` sent each byte at once. The ring is full when `w` is 32 ahead of `r`: `uart_tx_w == uart_tx_r + UART_TX_BUF_SIZE`. Then `uartputc()` sleeps, until `uartstart()` has sent a byte and wakes it.',
    'When the serial port is busy, `uartstart()` leaves the bytes in the ring and returns. The serial port interrupts when it has sent its byte, and `uartintr()` calls `uartstart()` again. So the writer does not wait for each byte, and the serial port gets the next one when it is ready.',
    'This machine is not a real one here: its serial port sends a byte within 16 of its cycles, faster than the kernel puts the next one in, so its ring seldom holds a byte for long. A real serial port at 38,400 bits a second needs about a quarter of a millisecond for each byte, many thousands of the processor\u2019s cycles, and there the ring fills.',
  ],
  tries: ['Change line 6 to `if(c == \'h\')`. Guess first: what do the counters show after `h` now?'],
  takeaway: 'Output to the serial port waits in a ring between the writer and the device. In xv6\u2019s ring of `uartputc()`, the writer adds at `w`, `uartstart()` takes out at `r`, and both only count up: the ring is empty when they are equal, and full when `w` is the size of the ring ahead.',
  fix: {
    lang: 'c',
    focus: [3],
    goal: ['These lines are the loop of `uartputc()`. It waits while the ring is full, and then puts the byte in. With them, xv6 never reaches the shell: not even `init: starting sh` shows. Mend them, so that the page can type `echo hi`. Output shows:', {code: 'hi'}],
    program: given,
    lab: {file: 'kernel/uart.c', from: PUTC, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/uart.c', source: TEST.replace('([^{]*)', FULL), text: 'Output is right, because here the ring never fills. But it is full exactly when `w` is the size of the ring ahead of `r`: test `uart_tx_w == uart_tx_r + UART_TX_BUF_SIZE`.'},
        {file: 'kernel/uart.c', source: String.raw`\buart_tx_buf\s*\[\s*uart_tx_w\s*%\s*${SIZE}\s*\]\s*=`, text: 'Output is right, but keep the place of the byte as it was: `uart_tx_buf[uart_tx_w % UART_TX_BUF_SIZE]`. `uart_tx_w` counts every byte, and the ring has 32 places.'},
      ],
      hints: [
        {stage: 'boot', file: 'kernel/uart.c', source: EMPTY, text: 'It did not reach the shell: the first process\u2019s first byte never got out. When `w` and `r` are equal, the ring is empty, and the test of the `if` takes that for full: `uartputc()` sleeps, and nothing wakes it, because the ring has no byte for `uartstart()` to send.',
          more: 'The ring is full when `w` is 32 ahead of `r`: `if(uart_tx_w == uart_tx_r + UART_TX_BUF_SIZE)`.'},
        {stage: 'boot', text: 'It did not reach the shell: the first process\u2019s first byte never got out. Keep the lines after `else` as they were: they put the byte in, count it, and send it. Change only the test of the `if`, which must be true only when the ring is full.'},
        {stage: 'run', text: 'Bytes went missing or came out wrong. Keep the lines after `else` as they were, and change only the test of the `if`.'},
        {stage: 'endless', text: 'Change only the test of the `if`: `uart_tx_w == uart_tx_r + UART_TX_BUF_SIZE`.'},
        {stage: 'panic', message: '^acquire', text: 'The kernel stopped in `acquire()`: the lock of the ring was taken while it was still held. Keep `release(&uart_tx_lock);` before `return`.'},
        {stage: 'panic', text: 'The kernel stopped. Keep the lines after `else` as they were, and change only the test of the `if`: `uart_tx_w == uart_tx_r + UART_TX_BUF_SIZE`.'},
      ]},
    solution: {change: [['    if(uart_tx_w == uart_tx_r){\n', '    if(uart_tx_w == uart_tx_r +\n       UART_TX_BUF_SIZE){\n']],
      why: 'The ring is empty when `w` equals `r`, and full when `w` is `UART_TX_BUF_SIZE` ahead.'},
    pass: '`uartputc()` waits only when the ring is full, 32 bytes ahead, and puts the byte in otherwise.',
  },
};
