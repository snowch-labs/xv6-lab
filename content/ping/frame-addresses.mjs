// SPDX-License-Identifier: MIT
// Lesson 17.1: an Ethernet frame starts with the hardware address that it goes to and the one that it
// comes from. reply() in kernel/net.c sends each answer back to the asker's address.
import {REPLY, ASK, TELL, PING, PONG} from './parts.mjs';

// The fix: reply() with its two memmoves in the wrong order.
const given = `  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
`;
// The body of reply(), from its own `{` to the `}` that starts a line.
const START = String.raw`\breply\s*\([^)]*\)\s*\{`, IN = String.raw`(?:(?!\n\})[^])*`;
const TO = String.raw`\bmemmove\s*\(\s*eth\s*->\s*dhost\s*,\s*eth\s*->\s*shost\b`;
const FROM = String.raw`\bmemmove\s*\(\s*eth\s*->\s*shost\s*,\s*local_mac\b`;
const WHOLE = [ASK, TELL, PING(), PONG()].join('\n');

export default {
  id: 'frame-addresses',
  title: 'To and from',
  objective: 'Say where a frame goes, from the addresses in its header.',
  intro: [
    'The machine\u2019s network card is joined by a wire to one other machine, the host. The card\u2019s driver, `kernel/e1000.c`, gives the kernel each frame that arrives, by calling `net_rx()` in `kernel/net.c`, and sends a frame when the kernel calls `e1000_transmit()`. This chapter is about `net.c`: what xv6 answers, and how.',
    'A frame starts with a header: 6 bytes for the hardware address that it goes to, `dhost`, and 6 for the one that it comes from, `shost`. Each card has its own: xv6\u2019s is 52:54:00:12:34:56, the host\u2019s 52:55:0a:00:02:02. These lines stand in for the body of `reply()`, which sends each answer of `net.c` back in the frame of the question.',
    {strong: 'The C here:', text: '`memmove(a, b, n)` copies `n` bytes from `b` to `a`. `ETHADDR_LEN` is 6, and `local_mac` holds the card\u2019s own address.'},
  ],
  focus: [2, 3, 4],
  program: `  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  // to: left as it came
  e1000_transmit((char *)eth,
                 len);
`,
  kernel: {file: 'kernel/net.c', from: REPLY, commands: [{ping: {}}], limit: 100},
  output: true,
  question: {
    text: 'The page makes the host ping xv6. The host does not know xv6\u2019s hardware address yet, so it asks first, and xv6 sends two answers through `reply()`: an ARP reply, then a ping reply. Which does the host take?',
    choices: [
      {value: 'A', label: 'Both: an answer goes back to where its question came from',
        mistake: 'A frame finds its way back by itself',
        head: 'You chose A, but the host took only the ARP reply.',
        text: 'Nothing sends a frame back by itself: it goes to the address in its header. The ping reply kept the ping\u2019s "to", xv6\u2019s own address.'},
      {value: 'B', label: 'Only the ARP reply', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The ARP request came to every card on the wire, so its reply went to every card too, the host\u2019s among them. The ping came to xv6\u2019s own address, and its reply went there again.'},
      {value: 'C', label: 'Neither: an answer without a new "to" goes nowhere',
        mistake: 'A field that the code does not set is empty',
        head: 'You chose C, but the host took the ARP reply.',
        text: '"To" was not empty: it was still what the question had. For the ARP request, that was every card on the wire.'},
    ],
    none: {head: 'The host took only the ARP reply.',
      text: 'The ARP request came to every card on the wire, so its reply went to every card too. The ping came to xv6\u2019s own address, and its reply went there again.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and makes the host ping it. Then read Output.',
  why: [
    'Each line of Output is one frame on the wire, and says who sent it, `host:` or `xv6:`. In brackets, the host says why it did not take a frame.',
    {table: {head: ['Bytes', 'Field', 'What it holds'], rows: [
      ['0 to 5', '`dhost`', 'the address that it goes to'],
      ['6 to 11', '`shost`', 'the address that it comes from'],
      ['12 and 13', '`type`', 'what follows: 0x0806 ARP, 0x0800 IP'],
      ['14 on', '', 'the message'],
    ]}},
    'Line 2 writes the card\u2019s own address into "from". "To" stays as the question had it. The host did not know xv6\u2019s address yet, so it sent its ARP request to ff:ff:ff:ff:ff:ff, the address of every card on the wire. The ARP reply went there too, and the host took it.',
    'The ping came later, to 52:54:00:12:34:56, xv6\u2019s own address. Its reply went to that address again: to xv6 itself. The host takes only frames to its own address or to every card, so it dropped the reply, and its ping is still waiting.',
    'xv6\u2019s `reply()` first copies the question\u2019s "from" into "to", and then writes its own address into "from". So each answer goes back to the card that asked.',
  ],
  tries: ['Add `eth->type = 0;` before line 5, so that the header no longer says what the frame holds. Guess first: does the host take either answer now?'],
  takeaway: 'An Ethernet frame starts with the hardware address that it goes to and the one that it comes from. An answer goes back to the question\u2019s "from".',
  fix: {
    lang: 'c',
    focus: [2, 5],
    goal: ['These lines are a whole `reply()`, which sets both addresses, but the host takes neither answer. Mend them, so that the host\u2019s ping gets its two answers. Output shows:', {code: WHOLE}],
    program: given,
    lab: {file: 'kernel/net.c', from: REPLY, commands: [{ping: {}}], limit: 100, expect: [WHOLE],
      hints: [
        {stage: 'kernel', message: 'undeclared|not declared|unknown|no member', text: 'The compiler does not know a name. The header\u2019s addresses are `eth->dhost` ("to") and `eth->shost` ("from"), and the card\u2019s own is `local_mac`.'},
        {stage: 'run', file: 'kernel/net.c', source: String.raw`${START}${IN}${FROM}${IN}${TO}`, out: 'not the host', text: 'The ARP reply went to 52:54:00:12:34:56, xv6\u2019s own address. The first `memmove` writes the card\u2019s address into "from", so the second copies that into "to". Which must be copied first?',
          more: 'Copy the question\u2019s "from" into "to" first, then write `local_mac` into "from": swap the two `memmove` calls.'},
        {stage: 'run', file: 'kernel/net.c', source: String.raw`${START}(?!${IN}\bdhost\b)`, out: 'not the host', text: 'The ARP reply arrived, but the ping reply went to xv6\u2019s own address: nothing sets "to", so it is still the ping\u2019s own "to". Set `eth->dhost` from the question\u2019s "from", before "from" changes.'},
        {stage: 'run', out: 'not the host', text: 'The host did not take an answer: the brackets say which address it went to. "To" must be the question\u2019s "from", copied before `local_mac` is written into "from".'},
        {stage: 'run', text: 'The host did not get both answers. Copy `eth->shost` into `eth->dhost`, then `local_mac` into `eth->shost`, and send the frame with `e1000_transmit()`.'},
        {stage: 'boot', text: 'It did not reach the shell. Put back the lines that you did not mean to change: two `memmove` calls and `e1000_transmit((char *)eth, len);`.'},
        {stage: 'panic', text: 'The kernel stopped. Put back the lines that you did not mean to change: two `memmove` calls and `e1000_transmit((char *)eth, len);`.'},
      ]},
    solution: {change: [[given, `  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
`]],
      why: 'The question\u2019s "from" must be copied into "to" before the card\u2019s own address takes its place.'},
    pass: 'Each answer now goes back to the card that asked, from this card.',
  },
};
