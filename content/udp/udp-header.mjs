// SPDX-License-Identifier: MIT
// Lesson 18.1: a UDP header names two ports, and its length counts the header too. The kernel prints
// the header of the host's echo; the fix is udp_send() with its two ports the wrong way round.
import {c, READY, LOOKUP, HEADER} from './parts.mjs';

const ask = c(`  char buf[65];
  bind(2000);
  send(2000, 7, "hi", 2);
  int n = recv(2000, buf, 64);
  buf[n] = 0;
  printf("got %s\\n", buf);
`);
const programs = [{name: 'ask', source: ask}];
// What the fix's answer is: udp_send()'s header, as the chapter gives it.
const given = HEADER.replace('htons(sport);\n  udp->dport = htons(dport);', 'htons(dport);\n  udp->dport = htons(sport);');

export default {
  id: 'udp-header',
  title: 'A datagram names two ports',
  objective: 'Read a UDP header: the two ports, and the length.',
  intro: [
    'This chapter\u2019s kernels have a small UDP, which the page adds to xv6 ready-made. A program sends a short message, a datagram, with `send(sport, dport, buf, n)`: n bytes from `buf`, from port `sport` of this machine to port `dport` of the host at the other end of the wire. With `bind(port)` it asks for the datagrams that come to its port, and `recv(port, buf, n)` waits for one. The host\u2019s echo service at port 7 sends each datagram back to the port it came from. `ask` is the program below.',
    'In front of the data, each datagram has an 8-byte UDP header: `struct udp` in `kernel/net.h`, with `sport`, `dport`, `ulen` and `sum`. These lines are in `udp_rx()` in `kernel/net.c`, which gets each datagram that comes in. Lines 1 to 5 are new: they print its header.',
    {strong: 'The C here:', text: 'The header\u2019s numbers are in the network\u2019s byte order, big end first. `ntohs()` turns 16 bits of it into a number that this machine can print.'},
  ],
  focus: [1, 2, 3, 4, 5],
  program: `  printf("udp %d > %d,",
    ntohs(udp->sport),
    ntohs(udp->dport));
  printf(" %d bytes\\n",
    ntohs(udp->ulen));
  struct port *pt =
    findport(ntohs(udp->dport));
`,
  kernel: {file: 'kernel/net.c', from: LOOKUP, ready: READY, programs, commands: ['ask'], limit: 100},
  output: true,
  question: {
    text: '`ask` sends `hi` from its port 2000 to the host\u2019s port 7, and the echo comes back. What will lines 1 to 5 print for it?',
    choices: [
      {value: 'A', output: 'udp 2000 > 7, 2 bytes',
        mistake: 'A reply keeps the ports of the datagram that it answers, and the length counts only the data',
        head: 'You chose A, but the ports are the other way round, and the length is 10.',
        text: 'The echo comes from the host\u2019s port 7 to `ask`\u2019s port 2000. Its length counts the 8 bytes of the header and the 2 of `hi`.'},
      {value: 'B', output: 'udp 7 > 2000, 2 bytes',
        mistake: 'The length counts only the data',
        head: 'You chose B. The ports are right, but the length is 10.',
        text: '`ulen` counts the whole datagram: the 8 bytes of the header, and the 2 of `hi`.'},
      {value: 'C', output: 'udp 7 > 2000, 10 bytes', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'The echo comes from the host\u2019s port 7 to port 2000, and its length counts the 8 bytes of the header and the 2 of `hi`.'},
    ],
    none: {head: 'Lines 1 to 5 printed `udp 7 > 2000, 10 bytes`.',
      text: 'The echo comes from the host\u2019s port 7 to `ask`\u2019s port 2000, and its length counts the 8 bytes of the header and the 2 of `hi`.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and the chapter\u2019s UDP, starts it, and runs `ask`. Then read Output.',
  why: [
    'The echo is a datagram of its own, from the host. Its source port, `sport`, is where it comes from: the host\u2019s port 7. Its destination port, `dport`, is where it goes: port 2000, the one that `ask` sent from. So the echo service needs no list of who asked: the answer goes back to the source port of the question.',
    '`ulen` is the length of the whole datagram, header and data: 8 + 2 = 10. The kernel takes 8 away to know how much data came. The last field, `sum`, is a checksum. A sender may leave it 0, which means "none": this chapter\u2019s `udp_send()` does, and its `udp_rx()` does not check one.',
    {table: {head: ['Field', 'Bytes', 'In the echo'], rows: [['`sport`', '2', '7'], ['`dport`', '2', '2000'], ['`ulen`', '2', '10'], ['`sum`', '2', 'the host\u2019s checksum']]}},
    'A port is only a 16-bit number; `bind()` here takes 1 to 65535. The IP header in front of the UDP header names the two machines; the ports name a program on each. Line 7 looks for the program by `dport`, as the next lessons show.',
  ],
  tries: ['Change line 2 to `udp->sport,` without `ntohs`. Guess first: what does a port of 7 look like, read with its bytes the other way round?'],
  takeaway: 'A UDP datagram starts with an 8-byte header: the port it comes from, the port it goes to, its length with the header, and a checksum. An answer goes back to the port that the question came from.',
  fix: {
    lang: 'c',
    focus: [1, 2],
    goal: ['These lines are in `udp_send()` in `kernel/net.c`. They fill the UDP header of a datagram that goes out: `send(sport, dport, buf, n)` passes its ports on to them. With them, `ask` never prints `got hi`: it waits for ever, and the page stops it. Mend them, so that the page can run `ask`, and Output shows:', {code: 'got hi'}],
    program: given,
    lab: {file: 'kernel/net.c', from: HEADER, ready: READY, programs, commands: ['ask'], limit: 100, expect: ['got hi'],
      hints: [
        {stage: 'endless', file: 'kernel/net.c', source: String.raw`udp->sport\s*=\s*htons\(\s*dport\s*\)[^]*udp->dport\s*=\s*htons\(\s*sport\s*\)`, text: '`ask` waits for ever: the echo never came. Look at the two ports. The datagram went from this machine\u2019s port 7 to the host\u2019s port 2000, where no echo service is. Which field is the port that the datagram comes from?',
          more: '`udp->sport` is the port that the datagram comes from, and `udp->dport` the port that it goes to: `udp->sport = htons(sport);` and `udp->dport = htons(dport);`.'},
        {stage: 'endless', file: 'kernel/net.c', source: String.raw`udp->dport\s*=\s*htons\(\s*sport\s*\)`, text: '`ask` waits for ever: the datagram went to the host\u2019s port 2000, the port that it came from, where no echo service is. `udp->dport` is the port that it goes to: `htons(dport)`.'},
        {stage: 'endless', file: 'kernel/net.c', source: String.raw`udp->sport\s*=\s*htons\(\s*dport\s*\)`, text: '`ask` waits for ever: the datagram came from this machine\u2019s port 7, so the echo went back to port 7, which no program bound. `udp->sport` is the port that it comes from: `htons(sport)`.'},
        {stage: 'endless', file: 'kernel/net.c', source: String.raw`udp->(?:s|d)port\s*=\s*(?:s|d)port\s*;`, text: '`ask` waits for ever: the echo never came. A port in the header is in the network\u2019s byte order: keep `htons()` around `sport` and `dport`.'},
        {stage: 'endless', file: 'kernel/net.c', source: String.raw`udp->ulen(?!\s*=\s*htons\s*\(\s*(?:(?:sizeof\s*\(\s*\*\s*udp\s*\)|sizeof\s*\(\s*struct\s+udp\s*\)|8)\s*\+\s*n|n\s*\+\s*(?:sizeof\s*\(\s*\*\s*udp\s*\)|sizeof\s*\(\s*struct\s+udp\s*\)|8))\s*\)\s*;)\s*=`, text: '`ask` waits for ever: the host dropped the datagram, because its length is wrong. `udp->ulen` counts the 8 bytes of the header and the n bytes of data, in the network\u2019s byte order: `htons(sizeof(*udp) + n)`.'},
        {stage: 'endless', file: 'kernel/net.c', source: String.raw`udp->sum(?!\s*=\s*0\s*;)\s*=`, text: '`ask` waits for ever: the host dropped the datagram, because its checksum is wrong. A checksum of 0 means "none": keep `udp->sum = 0;`.'},
        {stage: 'endless', text: '`ask` waits for ever: the host\u2019s echo service never answered. Put `htons(sport)` into `udp->sport` and `htons(dport)` into `udp->dport`. `udp->ulen` counts the header too, `htons(sizeof(*udp) + n)`, and `udp->sum` stays 0.'},
        {stage: 'run', text: 'The echo came back, but not as it went. Keep the length as it was: `udp->ulen` is the 8 bytes of the header plus n.'},
      ]},
    solution: {change: [['  udp->sport = htons(dport);\n  udp->dport = htons(sport);\n', '  udp->sport = htons(sport);\n  udp->dport = htons(dport);\n']],
      why: 'The datagram comes from this machine\u2019s port `sport` and goes to the host\u2019s port `dport`, so each goes into the field of its own name.'},
    pass: 'The datagram goes from port 2000 to the host\u2019s port 7, and the echo comes back to port 2000.',
  },
};
