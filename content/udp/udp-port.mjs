// SPDX-License-Identifier: MIT
// Lesson 18.3: the kernel hands a datagram to the program bound to its destination port. Each port
// has a queue of its own. The example is findport(); the fix is udp_rx()'s lookup, which must go by
// the port that the datagram goes to, not the one that it comes from.
import {c, READY, FIND, LOOKUP, UNBOUND} from './parts.mjs';

const ports = c(`  char ch;
  bind(2000);
  bind(2001);
  send(2001, 7, "a", 1);
  send(2000, 7, "b", 1);
  recv(2000, &ch, 1);
  printf("%c\\n", ch);
`);
const who = c(`  char ch;
  bind(3000);
  send(3001, 7, "y", 1);
  send(3000, 7, "x", 1);
  recv(3000, &ch, 1);
  printf("got %c\\n", ch);
`);
const PART = LOOKUP + UNBOUND;
const given = PART.replace('findport(ntohs(udp->dport));', 'findport(ntohs(udp->sport));');

export default {
  id: 'udp-port',
  title: 'The port picks the program',
  objective: 'Say which program gets a datagram that comes in.',
  intro: [
    '`bind(port)` puts the port into a table of the kernel, `ports` in `kernel/net.c`. Each entry has the port\u2019s number and a queue of its own, where datagrams wait for `recv()`. For each datagram that comes in, `udp_rx()` asks `findport()` for the entry of its port. These lines are the body of `findport()`.',
    'The program `ports` binds two ports, 2000 and 2001. It sends `a` from port 2001 to the host\u2019s echo, then `b` from port 2000, and then asks for one byte on port 2000.',
    {strong: 'The C here:', text: '`&ports[i]` is the address of entry i of the table. `recv(2000, &ch, 1)` puts one byte into `ch`.'},
  ],
  focus: [4],
  program: FIND,
  kernel: {file: 'kernel/net.c', from: FIND, ready: READY, programs: [{name: 'ports', source: ports}], commands: ['ports'], limit: 100},
  output: true,
  question: {
    text: 'The echo of `a` comes in first, and then the echo of `b`. What will `ports` print?',
    choices: [
      {value: 'A', output: 'a',
        mistake: 'Datagrams wait in the order they came, and `recv()` takes the first of them all',
        head: 'You chose A, but `ports` printed `b`.',
        text: 'The echo of `a` went to port 2001, so it waits in the queue of port 2001. Port 2000\u2019s queue had only `b`.'},
      {value: 'B', output: 'b', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Each datagram waits in the queue of the port it goes to. `a` waits on port 2001, and `recv()` on port 2000 took `b`.'},
      {value: 'C', label: 'Nothing: `b` waits behind `a`, which no one takes, and the page stops `ports`',
        mistake: 'The kernel has one queue for everything that comes in, as the card has one ring',
        head: 'You chose C, but `ports` printed `b`.',
        text: 'Each port has a queue of its own. `a` waits on port 2001, and is not in the way of port 2000.'},
    ],
    none: {head: '`ports` printed `b`.',
      text: 'Each datagram waits in the queue of the port it goes to. `a` waits on port 2001, and `recv()` on port 2000 took `b`.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and the chapter\u2019s UDP, starts it, and runs `ports`. Then read Output.',
  why: [
    'Both echoes came in, one after the other, through the card\u2019s one ring. `udp_rx()` looked up each by its destination port, `dport`: the echo of `a` went to 2001, and the echo of `b` to 2000. Line 4 found each its own entry, and each went into the queue of that entry.',
    'So `recv()` on port 2000 found `b`. `a` still waits on port 2001, for a `recv()` there. Nothing is in front of `b`: a datagram that no one takes keeps only its own port\u2019s queue busy.',
    'Two numbers name where a datagram goes: the IP address names the machine, and the port names the program on it. A program that serves others, such as the host\u2019s echo, binds a port that everyone knows, such as 7. A program that only asks, such as `ports`, may take any free port: the answer comes back to it.',
    'Here a port is not kept for the program that bound it: any program may `recv()` on it, and a second `bind()` of the same port takes it over. A real kernel gives each socket its own port.',
  ],
  tries: ['Change `recv(2000, &ch, 1)` to `recv(2001, &ch, 1)`. Guess first: what does `ports` print now?'],
  takeaway: 'The kernel hands each datagram that comes in to the queue of its destination port, where the program that bound the port takes it with `recv()`. Each port has its own queue.',
  fix: {
    lang: 'c',
    focus: [1, 2],
    goal: ['These lines are in `udp_rx()` in `kernel/net.c`. They find the entry of the port that a datagram is for, and drop the datagram when no program bound it. The program `who` binds port 3000, sends `y` from port 3001, which it did not bind, and `x` from port 3000. With these lines, `who` waits for ever, and the page stops it:', {code: who}, 'Mend them, so that Output shows:', {code: 'got x'}],
    program: given,
    lab: {file: 'kernel/net.c', from: PART, ready: READY, programs: [{name: 'who', source: who}], commands: ['who'], limit: 100, expect: ['got x'],
      hints: [
        {stage: 'endless', file: 'kernel/net.c', source: String.raw`findport\s*\(\s*ntohs\s*\(\s*udp->sport\s*\)\s*\)`, text: '`who` waits for ever: the echo of `x` never got into port 3000\u2019s queue. `findport(ntohs(udp->sport))` looks up the port that the echo comes from, 7, which no program bound, so the lines after it drop it. Which port is the datagram for?',
          more: 'Look up the destination port: `findport(ntohs(udp->dport))`.'},
        {stage: 'endless', file: 'kernel/net.c', source: String.raw`findport\s*\(\s*udp->dport\s*\)`, text: '`who` waits for ever. `udp->dport` is in the network\u2019s byte order: 3000 read that way is another number. Keep `ntohs()` around it.'},
        {stage: 'endless', file: 'kernel/net.c', source: String.raw`if\s*\(\s*(?:pt\s*==\s*0|!\s*pt)\s*\)\s*release\s*\(`, text: '`who` waits for ever: `if(pt == 0)` without braces holds only `release(&netlock);`, so the `return` after it runs for every datagram, and none gets into a queue. Put both lines in braces: `if(pt == 0){`, `release(&netlock);`, `return;`, `}`.'},
        {stage: 'endless', text: '`who` waits for ever: the echo never got into port 3000\u2019s queue. Look up the port that the datagram goes to, `ntohs(udp->dport)`, and drop it only when there is no such entry, `pt == 0`.'},
        {stage: 'run', out: '^got y', text: '`who` got `y`, the echo that went to port 3001, which it did not bind. Look up the port that each datagram itself goes to: `findport(ntohs(udp->dport))`.'},
        {stage: 'panic', message: '^acquire|sched locks', text: 'The kernel stopped: a `return` in `udp_rx()` left without `release(&netlock)`, so the lock stayed held. Let go of it before each `return`: with braces, `if(pt == 0){` holds both `release(&netlock);` and `return;`.'},
        {stage: 'panic', text: 'The kernel stopped. Keep the test `if(pt == 0)` and its lines: when `findport()` gives back 0, they let go of the lock and drop the datagram, before anything uses `pt`.'},
      ]},
    solution: {change: [['findport(ntohs(udp->sport));', 'findport(ntohs(udp->dport));']],
      why: 'A datagram goes to the program bound to its destination port, `dport`. Its source port names the sender.'},
    pass: '`udp_rx()` looks up the port that the datagram goes to, and the echo waits there for `who`.',
  },
};
