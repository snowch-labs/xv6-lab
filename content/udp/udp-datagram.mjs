// SPDX-License-Identifier: MIT
// Lesson 18.2: each send() is one datagram, and each recv() takes one. A pipe is a stream of bytes
// (lesson 5.3); UDP keeps the edges of each message. The example is the end of sys_send(); the fix
// is the copy of sys_recv(), which must give no more than the datagram's own bytes.
import {c, READY, SEND, RECV} from './parts.mjs';

// The end of sys_send(), from its test of n.
const SENT = SEND.slice(SEND.indexOf('  if(n < 0 || n > MAXDATA)'));
// The part of sys_recv() that takes the oldest datagram.
const TAKE = RECV.slice(RECV.indexOf('  struct dgram *d ='));

const two = c(`  char buf[64];
  bind(2000);
  send(2000, 7, "ab", 2);
  send(2000, 7, "cd", 2);
  int n = recv(2000, buf, 64);
  write(1, buf, n);
  printf("\\n");
`);
const sizes = c(`  char buf[64];
  bind(2000);
  send(2000, 7, "ab", 2);
  send(2000, 7, "cde", 3);
  int n = recv(2000, buf, 64);
  printf("%d ", n);
  write(1, buf, n);
  memset(buf, '.', 64);
  n = recv(2000, buf, 1);
  printf("\\n%d ", n);
  write(1, buf, n);
  if(buf[1] != '.')
    printf(" past n");
  printf("\\n");
`);
// In sys_recv(): the datagram's length is used before the copy.
const BEFORE = String.raw`\nsys_recv\s*\([^)]*\)\s*\{(?:(?!\n\})[^])*\bd\s*->\s*len\b(?:(?!\n\})[^])*\bcopyout\s*\(`;
const given = TAKE.replace('  if(n > d->len)\n    n = d->len;\n', '');

export default {
  id: 'udp-datagram',
  title: 'One send, one datagram',
  objective: 'Say what one `recv()` gets when two datagrams wait.',
  intro: [
    'These lines are the end of `sys_send()` in `kernel/net.c`, the kernel\u2019s side of `send(sport, dport, buf, n)`. Before them, it read its four arguments as a system call does: `buf` is an address in the program\u2019s memory. Lines 4 and 5 copy n bytes from there into `data`, in the kernel. Line 8 builds one frame with the UDP header, the IP header and the Ethernet header in front of them, and gives it to the card.',
    'The program `two` sends two datagrams to the host\u2019s echo, `ab` and then `cd`, and then calls `recv()` once, with room for 64 bytes.',
    {strong: 'The C here:', text: '`copyin(pagetable, dst, va, n)` copies n bytes from the address `va` of the program whose page table it is, to `dst` in the kernel. It gives back -1 when the program has no such memory.'},
  ],
  focus: [7, 8, 9],
  program: SENT,
  kernel: {file: 'kernel/net.c', from: SENT, ready: READY, programs: [{name: 'two', source: two}], commands: ['two'], limit: 100},
  output: true,
  question: {
    text: 'Both echoes have come back before `recv()` runs. What will `two` print?',
    choices: [
      {value: 'A', output: 'abcd',
        mistake: 'A read takes all the bytes that wait, as from a pipe',
        head: 'You chose A, but `recv()` gave only `ab`.',
        text: 'Each `send()` made one datagram, and each `recv()` takes one: the oldest. `cd` waits for the next `recv()`.'},
      {value: 'B', output: 'ab', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Each `send()` made one datagram, and each `recv()` takes one: the oldest. `cd` waits for the next `recv()`.'},
      {value: 'C', label: 'Nothing: `recv()` waits until 64 bytes have come, and the page stops it',
        mistake: 'A read waits until the buffer is full',
        head: 'You chose C, but `recv()` came back with `ab`.',
        text: '`recv()` waits only while no datagram waits. It gave back the oldest, `ab`, though there was room for 64 bytes.'},
    ],
    none: {head: '`two` printed `ab`.',
      text: 'Each `send()` made one datagram, and each `recv()` takes one: the oldest. `cd` waits for the next `recv()`.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and the chapter\u2019s UDP, starts it, and runs `two`. Then read Output.',
  why: [
    'Line 8 runs once for each `send()`: n bytes become one datagram, with a header of their own. The echo sent back two datagrams, and both waited in the queue of port 2000. `recv()` took the oldest whole, `ab`, and gave back 2.',
    'A pipe is different: it is a stream of bytes, and a `read()` takes what waits, however many `write()` calls put it there (lesson {byte-stream}). UDP keeps the edges of each message. A program that reads a datagram knows where the message starts and where it ends.',
    'One datagram fits in one frame here: `MAXDATA` is 64, and `sys_send()` gives back -1 for more. A real kernel allows up to 65,507 bytes of data and cuts a larger datagram into several frames, which the receiver joins again.',
  ],
  tries: ['Add a second `recv()` and its `write()` at the end of `two`. Guess first: what does it print?'],
  takeaway: 'Each `send()` of UDP is one datagram, and each `recv()` takes one whole datagram, the oldest that waits. Unlike a pipe, UDP keeps the edges of each message.',
  fix: {
    lang: 'c',
    focus: [4, 5],
    goal: ['These lines are in `sys_recv()` in `kernel/net.c`, the kernel\u2019s side of `recv(port, buf, n)`. They take the oldest datagram of the port, `d`, and copy it to the program\u2019s `buf`. `recv()` should copy the datagram\u2019s own bytes, but at most n, and give back how many it copied. The page runs `sizes`, which sends `ab` and `cde`, and then asks for 64 bytes and for 1 byte:', {code: sizes}, 'Output should show each count, and the bytes. `sizes` fills `buf` with dots before the second `recv()`, and says `past n` if a byte after the first one changed:', {code: '2 ab\n1 c'},
      {strong: 'The C here:', text: '`copyout(pagetable, va, src, n)` copies the other way: n bytes from `src` in the kernel to the address `va` of the program. In `sizes`, `memset(buf, \'.\', 64)` fills `buf` with dots.'}],
    program: given,
    lab: {file: 'kernel/net.c', from: TAKE, ready: READY, programs: [{name: 'sizes', source: sizes}], commands: ['sizes'], limit: 100, expect: ['2 ab\n1 c'],
      require: [
        {file: 'kernel/net.c', source: BEFORE, text: 'Output is right, but the copy uses n before it is made smaller. With a large n, `recv()` would copy bytes past the datagram, even past `d->data`, out of the kernel\u2019s own memory. Make n no more than `d->len` before the copy.'},
      ],
      hints: [
        {stage: 'run', out: '^64 ', text: '`recv()` gave back 64 for a datagram of 2 bytes: n stayed as many bytes as the program has room for. Before the copy, make n no more than the datagram\u2019s length, `d->len`, and copy n bytes.',
          more: 'Add `if(n > d->len)` and `n = d->len;` before the copy.'},
        {stage: 'run', out: '\\n3 ', text: '`recv()` gave back 3 when the program asked for 1 byte. It copied the whole datagram, though `buf` had room for only n bytes. Copy `d->len` bytes only when that is fewer than n.',
          more: 'Make n smaller only when the datagram is shorter: `if(n > d->len)` and `n = d->len;`.'},
        {stage: 'run', out: 'past n', text: '`recv()` wrote more than n bytes into `buf`: the program asked for 1, and the byte after it changed. Copy n bytes, after n is made no more than `d->len`.'},
        {stage: 'run', out: '\\n1 a', text: 'The second `recv()` got the first byte of `ab` again: the datagram was not counted as taken out. Keep `pt->r += 1;` after the copy.'},
        {stage: 'run', text: '`recv()` should give back 2 for `ab` with room for 64, and 1 for `cde` with room for 1. Before the copy, make n no more than `d->len`, and keep the rest as it was.'},
        {stage: 'endless', text: 'A `recv()` waited for ever: it found no datagram to take. Count each datagram as taken out once, with `pt->r += 1;` at the end.'},
      ]},
    solution: {change: [['    &pt->q[pt->r % NQ];\n', '    &pt->q[pt->r % NQ];\n  if(n > d->len)\n    n = d->len;\n']],
      why: 'A datagram is copied whole when it fits, and its first n bytes when the program has room for only n.'},
    pass: '`recv()` copies the datagram\u2019s own bytes, at most n, and gives back how many it copied.',
  },
};
