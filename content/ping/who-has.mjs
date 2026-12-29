// SPDX-License-Identifier: MIT
// Lesson 17.2: ARP. A machine that knows only an IP address asks every card on the wire who has it,
// and only the machine with that address answers, with its hardware address. The fields of more
// than one byte travel with their high byte first.
import {ARP_TEST, ARP_REPLY, arpRequest, ASK, TELL} from './parts.mjs';

// The fix: the reply, with its operation not turned into the wire's byte order.
const given = `  // a reply, to the asker
  arp->op = ARP_OP_REPLY;
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
`;
const START = String.raw`\barp_rx\s*\([^)]*\)\s*\{`, IN = String.raw`(?:(?!\n\})[^])*`;
// The operation, as the reply sets it.
const OP = String.raw`\barp\s*->\s*op\s*=(?!=)`;

export default {
  id: 'who-has',
  title: 'Who has this address?',
  objective: 'Say which machine answers an ARP request, and with what.',
  intro: [
    'A program names another machine by its IP address, such as 10.0.2.15. A frame needs a hardware address. So a machine that knows only the IP address asks every card on the wire, with an ARP request: "who has 10.0.2.15? tell 10.0.2.2". `arp_rx()` in `kernel/net.c` gets each ARP message, and these lines stand in for its test of whether to answer.',
    {strong: 'The C here:', text: 'a field of more than one byte travels with its high byte first, and this processor keeps the low byte first. `ntohs()` turns a 2-byte field from the wire\u2019s order into the processor\u2019s, and `ntohl()` a 4-byte one. `htons()` and `htonl()` turn them back. `local_ip` is xv6\u2019s IP address, 10.0.2.15.'},
  ],
  focus: [7],
  program: `  int op = ntohs(arp->op);
  uint32 tip = ntohl(arp->tip);
  // a request?
  if(op != ARP_OP_REQUEST)
    return;
  // for this machine?
  if(tip != local_ip)
    return;
`,
  kernel: {file: 'kernel/net.c', from: ARP_TEST, commands: [{frame: arpRequest('10.0.2.16')}, {arp: {}}], limit: 100},
  output: true,
  question: {
    text: 'The page makes the host ask every card on the wire two things: who has 10.0.2.16, then who has 10.0.2.15. xv6\u2019s card gets both requests. What does xv6 answer?',
    choices: [
      {value: 'A', label: 'Both, with its own hardware address',
        mistake: 'Every card that hears an ARP request answers it',
        head: 'You chose A, but xv6 answered only the request for 10.0.2.15.',
        text: 'Line 7 returns, and ignores the request, unless it names xv6\u2019s own IP address. 10.0.2.16 is another machine\u2019s, so xv6 said nothing.'},
      {value: 'B', label: 'Only the request for 10.0.2.15', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Every card got both requests, but only the machine that has the IP address answers. Line 7 lets xv6 answer only a request for 10.0.2.15.'},
      {value: 'C', label: 'Both: 10.0.2.16 with "not here", 10.0.2.15 with its address',
        mistake: 'Every request gets an answer, as a call gives back a result',
        head: 'You chose C, but xv6 did not answer the request for 10.0.2.16.',
        text: 'ARP has no "not here". A request for an address that no machine has gets no answer at all, and the asker gives up after a while.'},
    ],
    none: {head: 'xv6 answered only the request for 10.0.2.15.',
      text: 'Every card got both requests, but only the machine that has the IP address answers. Line 7 lets xv6 answer only a request for 10.0.2.15.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and makes the host send both requests. Then read Output.',
  why: [
    'Both requests went to ff:ff:ff:ff:ff:ff, every card on the wire. On a real network, many machines get each one. Each machine asks itself the question of line 7, and only the one that has the IP address answers. The others say nothing.',
    'The answer, an ARP reply, goes to the asker alone, and says: 10.0.2.15 is at 52:54:00:12:34:56. The host keeps it, and sends its packets for 10.0.2.15 to that hardware address. That is why, in lesson {frame-addresses}, the host asked first, before its ping.',
    {table: {head: ['Field', 'In a request', 'In the reply'], rows: [
      ['`op`', '1, a request', '2, a reply'],
      ['`sha`, `sip`', 'the asker', 'the one that answers'],
      ['`tha`, `tip`', '?, the address asked for', 'the asker'],
    ]}},
    'Lines 1 and 2 turn the fields into the processor\u2019s byte order before they are compared. On the wire, 1 is the 2 bytes 0x00 0x01; read as they are by this processor, they would be 256.',
  ],
  tries: ['Change line 7 to `if(tip != local_ip + 1)`. Guess first: which request does xv6 answer now, and which IP address does its reply give?'],
  takeaway: 'ARP finds the hardware address of an IP address: the asker sends its request to every card on the wire, and only the machine that has the address answers, with its hardware address. Fields of more than one byte travel high byte first.',
  fix: {
    lang: 'c',
    focus: [2],
    goal: ['These lines are the rest of `arp_rx()`: they turn the request into the reply, and send it back. With them, the host never gets its answer. Mend them, so that the host\u2019s request gets this reply. Output shows:', {code: `${ASK}\n${TELL}`},
      {strong: 'The C here:', text: '`ARP_OP_REPLY` is 2.'}],
    program: given,
    lab: {file: 'kernel/net.c', from: ARP_REPLY, commands: [{arp: {}}], limit: 100, expect: [`${ASK}\n${TELL}`],
      hints: [
        {stage: 'kernel', message: 'undeclared|not declared|unknown|no member', text: 'The compiler does not know a name. The operation is `arp->op`, and `htons()` turns a 2-byte number into the wire\u2019s order.'},
        {stage: 'run', out: 'ARP operation 512', file: 'kernel/net.c', source: String.raw`${START}${IN}${OP}\s*ARP_OP_REPLY\s*;`, text: 'xv6 sent an ARP message with the operation 512, not a reply. 512 is 0x0200: the 2 bytes of 2, the other way round. Which line stores a 2-byte field without turning it into the wire\u2019s order?',
          more: 'Write `arp->op = htons(ARP_OP_REPLY);`, as the IP address goes out with `htonl(local_ip)`.'},
        {stage: 'run', out: 'ARP operation', text: 'xv6 sent an ARP message whose operation is not a reply. The reply\u2019s `op` is 2, `ARP_OP_REPLY`, in the wire\u2019s byte order: `htons(ARP_OP_REPLY)`.'},
        {stage: 'run', out: 'xv6: ARP request', text: 'xv6 sent a request, not a reply: its `op` is still 1. Set `arp->op = htons(ARP_OP_REPLY);`.'},
        {stage: 'run', out: 'is at 52:54:00:12:34:56\\nxv6: ARP reply[^\\n]*\\(it is for the hardware address 52:54', text: 'The host took the first reply, and then xv6 sent a second one, to its own address: `reply()` had already swapped the addresses. Call `reply(eth, len);` once.'},
        {stage: 'run', out: '15\\.2\\.0\\.10', text: 'xv6\u2019s reply says 15.2.0.10: its own address, 10.0.2.15, with the bytes the other way round. Store `htonl(local_ip)` in `arp->sip`, as it was given.'},
        {stage: 'run', out: 'the reply says', text: 'The host says that the reply names another hardware address than the frame\u2019s own. Copy `local_mac` into `arp->sha`, as it was given.'},
        {stage: 'run', file: 'kernel/net.c', source: String.raw`${START}(?!${IN}\breply\s*\()`, text: 'xv6 sent nothing back. Keep `reply(eth, len);` at the end: it sends the reply.'},
        {stage: 'run', text: 'The host did not get its reply. Keep the lines as they were given, but for the operation: the asker becomes the target, xv6 the sender, `reply(eth, len)` sends it, and `arp->op` is `htons(ARP_OP_REPLY)`.'},
        {stage: 'boot', text: 'It did not reach the shell. Put back the lines that you did not mean to change, and set `arp->op = htons(ARP_OP_REPLY);`.'},
        {stage: 'panic', text: 'The kernel stopped. Put back the lines that you did not mean to change, and set `arp->op = htons(ARP_OP_REPLY);`.'},
      ]},
    solution: {change: [['  arp->op = ARP_OP_REPLY;\n', '  arp->op = htons(ARP_OP_REPLY);\n']],
      why: 'The operation is a 2-byte field, so it must go out high byte first, as `htons()` turns it.'},
    pass: 'The reply now says "2" in the wire\u2019s order, and the host takes it.',
  },
};
