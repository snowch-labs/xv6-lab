// SPDX-License-Identifier: MIT
// Lesson 18.4: a datagram that no program can take is dropped, and no one is told. The example is
// udp_rx()'s test of a full queue, with a print; the fix is udp_rx() without its test of a port that
// no program bound, which then uses a null pointer.
import {c, READY, UNBOUND, FULL} from './parts.mjs';

const six = c(`  char ch;
  bind(2000);
  for(ch = 1; ch <= 6; ch++)
    send(2000, 7, &ch, 1);
  sleep(1); // all echoes are in
  for(int i = 0; i < 4; i++){
    recv(2000, &ch, 1);
    printf("%d ", ch);
  }
  printf("\\n");
`);
const late = c(`  char ch;
  bind(2000);
  send(2001, 7, "x", 1);
  send(2000, 7, "y", 1);
  recv(2000, &ch, 1);
  printf("got %c\\n", ch);
`);
const full = c(`  char ch;
  bind(2000);
  for(ch = 1; ch <= 6; ch++)
    send(2000, 7, &ch, 1);
  sleep(1);
  for(int i = 0; i < 4; i++){
    recv(2000, &ch, 1);
    printf("%d", ch);
  }
  printf("\\n");
`);
const example = FULL.replace('    // its queue is full\n', '    // its queue is full\n    printf("drop %d\\n",\n      *(char *)(udp + 1));\n');
const PART = UNBOUND + FULL;

export default {
  id: 'udp-lost',
  title: 'What no one takes is lost',
  objective: 'Say what happens to a datagram that no program can take.',
  intro: [
    'A port\u2019s queue holds `NQ` datagrams, 4 here. It is a ring, as the ring of `uartputc()` in lesson {ring}: `w` counts the datagrams put in, `r` those taken out, and the queue is full when `w` is 4 ahead of `r`. These lines are in `udp_rx()` in `kernel/net.c`, after it found the port\u2019s entry `pt`. Lines 3 and 4 are new: they print the first byte of a datagram that the test of line 1 stops.',
    'The program `six` sends the numbers 1 to 6 to the host\u2019s echo, each as a datagram of one byte, and then takes four.',
    {strong: 'The C here:', text: '`udp + 1` is the address just after the UDP header, where the data starts. `*(char *)(udp + 1)` is the first byte there.'},
  ],
  focus: [1, 3, 4],
  program: example,
  kernel: {file: 'kernel/net.c', from: FULL, ready: READY, programs: [{name: 'six', source: six}], commands: ['six'], limit: 100},
  output: true,
  question: {
    text: 'All six echoes come back before `six` calls `recv()`. What will Output show?',
    choices: [
      {value: 'A', output: '1 2 3 4 ',
        mistake: 'The kernel keeps every datagram until a program takes it, or makes the sender wait',
        head: 'You chose A. `six` printed that, but the kernel also printed two lines before it.',
        text: 'The queue was full after 4. Line 1 stopped the echoes of 5 and 6, and lines 3 and 4 printed them as they were dropped.'},
      {value: 'B', output: 'drop 5\ndrop 6\n1 2 3 4 ', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The queue was full after 4, so the echoes of 5 and 6 were dropped as they came. `six` took the four that waited.'},
      {value: 'C', output: 'drop 1\ndrop 2\n3 4 5 6 ',
        mistake: 'A full queue makes room for the newest, by dropping the oldest',
        head: 'You chose C, but the kernel dropped 5 and 6.',
        text: 'Line 1 tests what comes in: a full queue keeps what it has, and the newest datagram is dropped.'},
    ],
    none: {head: 'Output shows `drop 5`, `drop 6`, and then `1 2 3 4`.',
      text: 'The queue was full after 4, so the echoes of 5 and 6 were dropped as they came. `six` took the four that waited.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and the chapter\u2019s UDP, starts it, and runs `six`. Then read Output.',
  why: [
    'The echoes came back one by one, while `six` was still sending. The first four went into the queue of port 2000. Then `w` was 4 ahead of `r`, so line 1 dropped the echo of 5, and then that of 6. They are lost: `six` cannot get them back.',
    'Just before these lines, `udp_rx()` drops a datagram in the same way when no program bound its port: there is no queue for it to wait in. And the kernel cannot wait for room: `udp_rx()` runs in the card\u2019s interrupt, which must empty the card\u2019s ring for the frames that come next.',
    'No one is told. The host\u2019s echo sent each datagram and went on, and UDP sends no answer when it drops one. (A real kernel may send an ICMP message, "port unreachable", for a port that no program bound. It sends none for a full queue.) A program that must not lose a message counts what comes, and asks again for what is missing. TCP does that for it, and it is not in this course.',
  ],
  tries: ['Change `i < 4` to `i < 5`. Guess first: what does the fifth `recv()` do?'],
  takeaway: 'UDP drops a datagram that no program can take: one for a port that no program bound, or one that finds its port\u2019s queue full. UDP does not send it again, and the receiving program never learns of it.',
  fix: {
    lang: 'c',
    focus: [1],
    goal: ['These lines are in `udp_rx()` in `kernel/net.c`, after `pt = findport(...)`. `findport()` gives back 0 when no program bound the port. The program `late` sends `x` from port 2001, which it did not bind, and `y` from port 2000, which it bound:', {code: late}, 'With these lines, the kernel stops with a panic. Mend them, so that the echo of `x` is dropped. The page then runs `full` too, which sends 1 to 6 to port 2000 before it takes four, as `six` did. Output shows:', {code: '$ late\ngot y\n$ full\n1234'}],
    program: FULL,
    lab: {file: 'kernel/net.c', from: PART, ready: READY, programs: [{name: 'late', source: late}, {name: 'full', source: full}], commands: ['late', 'full'], limit: 100, expect: ['got y', '1234'],
      hints: [
        {stage: 'panic', message: '^acquire|sched locks', text: 'The kernel stopped: a `return` in `udp_rx()` left without `release(&netlock)`, so the lock stayed held. Let go of it before each `return`: with braces, `if(pt == 0){` holds both `release(&netlock);` and `return;`.'},
        {stage: 'run', command: 'full', out: '^56', text: '`full` got 5 and 6 in place of 1 and 2: the full queue took them in, over the oldest. Keep the test of a full queue, `if(pt->w == pt->r + NQ)`, after the test of `pt == 0`, and drop the datagram there.'},
        {stage: 'run', command: 'full', text: '`full` should get the first four, 1 to 4: the queue holds 4, and 5 and 6 are dropped. Keep the test of a full queue as it was, after the test of `pt == 0`.'},
        {stage: 'panic', file: 'kernel/net.c', source: String.raw`\bpanic\s*\(`, text: 'The kernel stopped with a panic of your own. A datagram for a port that no program bound is no fault of the kernel: drop it, as a full queue\u2019s is dropped. Let go of `netlock`, and return.'},
        {stage: 'panic', message: '^kerneltrap', text: 'The kernel stopped in `udp_rx()` when the echo of `x` came in: no program bound port 2001, so `pt` is 0, and the code read a field of `pt`, at an address near 0, where the kernel has no memory. Before the test of a full queue, test `pt == 0`, and drop the datagram there: let go of `netlock`, and return.',
          more: 'Add `if(pt == 0){`, `release(&netlock);`, `return;` and `}` before `if(pt->w == pt->r + NQ){`.'},
        {stage: 'endless', file: 'kernel/net.c', source: String.raw`if\s*\(\s*(?:pt\s*==\s*0|!\s*pt)\s*\)\s*release\s*\(`, text: '`late` waits for ever: `if(pt == 0)` without braces holds only `release(&netlock);`, so the `return` after it runs for every datagram, and none gets into a queue. Put both lines in braces: `if(pt == 0){`, `release(&netlock);`, `return;`, `}`.'},
        {stage: 'endless', text: '`late` waits for ever: the echo of `y` did not get into port 2000\u2019s queue. Drop a datagram only when `pt` is 0 or its queue is full, and let go of `netlock` each time.'},
        {stage: 'run', text: '`late` should get `y`, the echo that came to the port it bound. Drop only when `pt == 0`, or when the queue is full.'},
      ]},
    solution: {change: [['  if(pt->w == pt->r + NQ){\n', '  if(pt == 0){\n    // no program bound the port\n    release(&netlock);\n    return;\n  }\n  if(pt->w == pt->r + NQ){\n']],
      why: 'A datagram for a port that no program bound has no queue to wait in, so it is dropped before anything uses `pt`.'},
    pass: 'The echo of `x` is dropped, because no program bound port 2001, and `late` gets `y`.',
  },
};
