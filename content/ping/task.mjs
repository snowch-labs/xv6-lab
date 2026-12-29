// SPDX-License-Identifier: MIT
// The task of Chapter 17: answer the other machine. Lines are taken out of kernel/net.c in two
// places, for the learner to write: in arp_rx(), the lines that make the request a reply and send it;
// in icmp_rx(), the whole echo reply, with its IP header sent back. Our own task, not one of MIT's.
import {ARP_REPLY, ASK, TELL, PING, PONG} from './parts.mjs';

// In arp_rx(): the asker becomes the target, as given. The rest is the learner's.
const ARP_GIVEN = `  // The reply goes to the sender: the request's sender becomes its target.
  memmove(arp->tha, arp->sha, ETHADDR_LEN);
  arp->tip = arp->sip;
  // Make it a reply that says: local_ip is at local_mac. Then send it back.
`;
const ARP_ANSWER = `${ARP_GIVEN}  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->sha, local_mac, ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
`;
// In icmp_rx(), after its tests: the whole answer.
const ICMP = `  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
  icmp->sum = in_cksum((uint8 *)icmp, n);

  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  ip->ip_ttl = 64;
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum((uint8 *)ip, hlen);

  reply(eth, len);
`;
const ICMP_GIVEN = `  // Make the request an echo reply, in a packet back to its sender. Then send it back.
`;
const ICMP_ANSWER = `  // the message: an echo reply, with a new checksum
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
  icmp->sum = in_cksum((uint8 *)icmp, n);

  // the packet: back to its sender, a new TTL, a new checksum
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  ip->ip_ttl = 64;
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum((uint8 *)ip, hlen);

  reply(eth, len);
`;

// The body of a function, from its own `{` to the `}` that starts a line.
const IN = String.raw`(?:(?!\n\})[^])*`;
const ARP = String.raw`\barp_rx\s*\([^)]*\)\s*\{`, ECHO = String.raw`\bicmp_rx\s*\([^)]*\)\s*\{`;
// A body without `code`, a pattern.
const lacks = (start, code) => String.raw`${start}(?!${IN}${code})`;
// A body with `a` before `b`.
const before = (start, a, b) => String.raw`${start}${IN}${a}${IN}${b}`;
const SEND = String.raw`\breply\s*\(`;
const TYPE = String.raw`\bicmp\s*->\s*type\s*=(?!=)`, ICMP_ZERO = String.raw`\bicmp\s*->\s*sum\s*=\s*0\s*;`;
// A new checksum stored in its field, made there or through a variable: anything but 0.
const ICMP_STORE = String.raw`\bicmp\s*->\s*sum\s*=(?!=)(?!\s*0\s*;)`, IP_STORE = String.raw`\bip\s*->\s*ip_sum\s*=(?!=)(?!\s*0\s*;)`;
const TTL = String.raw`\bip\s*->\s*ip_ttl\s*=(?!=)`, IP_ZERO = String.raw`\bip\s*->\s*ip_sum\s*=\s*0\s*;`;
const SRC = String.raw`\bip\s*->\s*ip_src\s*=(?!=)`, DST = String.raw`\bip\s*->\s*ip_dst\s*=(?!=)`;
const ARP_STEP = 'arp 10.0.2.15', PING_STEP = 'ping 10.0.2.15';

export default {
  id: 'task',
  title: 'Answer the other machine',
  objective: 'Write the kernel code that answers the host: its ARP request with xv6\u2019s hardware address, and its ping with an echo reply.',
  intro: [
    'In this chapter you followed the host\u2019s questions into `kernel/net.c`: the addresses of a frame, an ARP request that only one machine answers, the checksum of an IP header, and the echo request of a ping. Here you write xv6\u2019s answers.',
    '`arp_rx()` and `icmp_rx()` still test each message, and `reply()` still sends a frame back to where it came from (lesson {frame-addresses}), but the lines that make each answer are gone. Without them, xv6 answers nothing.',
  ],
  lab: {
    goal: [
      'In `arp_rx()`, after the lines that make the asker the target, turn the request into the reply, and send it (lesson {who-has}):',
      {list: [
        'its operation, `arp->op`, is `ARP_OP_REPLY`, in the wire\u2019s byte order: `htons()`;',
        'its sender is xv6: the hardware address `local_mac`, 6 bytes, into `arp->sha`, and the IP address `local_ip`, in the wire\u2019s order, `htonl()`, into `arp->sip`;',
        'then `reply(eth, len);` sends it.',
      ]},
      'In `icmp_rx()`, after its tests, turn the ping into its answer, and send it:',
      {list: [
        'the message becomes an echo reply, `icmp->type = ICMP_ECHOREPLY;`, with a new checksum of all its `n` bytes: `icmp->sum` at 0, then `in_cksum((uint8 *)icmp, n)` into it (lesson {echo-reply});',
        'the packet goes back to its sender: swap `ip->ip_src` and `ip->ip_dst`. It is a new packet, so it gets a TTL of 64, `ip->ip_ttl`, and then a new header checksum: `ip->ip_sum` at 0, then `in_cksum((uint8 *)ip, hlen)` into it (lesson {header-checksum});',
        'then `reply(eth, len);` sends it.',
      ]},
      'The page builds your kernel and starts it. Then the host asks who has 10.0.2.15, pings xv6, and pings it again with id 7, seq 3 and the data `hello, xv6`. It should show this:',
      {code: [ASK, TELL, PING(), PONG(), PING(7, 3), PONG(7, 3)].join('\n')},
    ],
    files: ['kernel/net.c'],
    start: {'kernel/net.c': [[ARP_REPLY, ARP_GIVEN], [ICMP, ICMP_GIVEN]]},
    commands: [{arp: {}}, {ping: {}}, {ping: {id: 7, seq: 3, data: 'hello, xv6'}}],
    expect: [`${ASK}\n${TELL}`, `${PING()}\n${PONG()}`, `${PING(7, 3)}\n${PONG(7, 3)}`],
    limit: 100,
    require: [
      {file: 'kernel/net.c', source: String.raw`${ECHO}${IN}${TTL}\s*(?:64|0x40)\s*;`, text: 'Output is right, because the host does not check the TTL. But the reply is a new packet, and starts with hops of its own: set `ip->ip_ttl = 64;` before the header checksum is made.'},
    ],
    hints: [
      {stage: 'kernel', message: 'undeclared|not declared|unknown|no member', text: 'The compiler does not know a name. ARP\u2019s fields are `arp->op`, `arp->sha` and `arp->sip`; ICMP\u2019s `icmp->type` and `icmp->sum`; IP\u2019s `ip->ip_src`, `ip->ip_dst`, `ip->ip_ttl` and `ip->ip_sum`. xv6\u2019s own addresses are `local_mac` and `local_ip`.'},
      {stage: 'run', out: 'xv6: (?:ARP reply|ping reply)[^\\n(]*\\nxv6: [^\\n]*\\(it is for the hardware address 52:54', text: 'The host took xv6\u2019s first answer, and then xv6 sent a second one, to its own address: `reply()` had already swapped the addresses. Call `reply(eth, len);` once in each function.'},
      // ARP
      {stage: 'run', command: ARP_STEP, file: 'kernel/net.c', source: lacks(ARP, SEND), text: 'The host asked who has 10.0.2.15, and xv6 sent nothing back. Make the reply in `arp_rx()`, then send it with `reply(eth, len);`.'},
      {stage: 'run', command: ARP_STEP, out: 'ARP operation 512', text: 'xv6 sent an ARP message with the operation 512, 0x0200: the 2 bytes of 2, the other way round. Store `htons(ARP_OP_REPLY)` in `arp->op`.'},
      {stage: 'run', command: ARP_STEP, out: 'xv6: ARP request', text: 'xv6 sent a request, not a reply: `arp->op` is still 1. Store `htons(ARP_OP_REPLY)` in it.'},
      {stage: 'run', command: ARP_STEP, out: 'ARP operation', text: 'xv6 sent an ARP message whose operation is not a reply. Store `htons(ARP_OP_REPLY)` in `arp->op`.'},
      {stage: 'run', command: ARP_STEP, out: '15\\.2\\.0\\.10', text: 'xv6\u2019s reply says 15.2.0.10, its own address with the bytes the other way round. Store `htonl(local_ip)` in `arp->sip`.'},
      {stage: 'run', command: ARP_STEP, out: 'the reply says', text: 'The host says that the reply names another hardware address than the frame\u2019s own. Copy `local_mac` into `arp->sha`: `memmove(arp->sha, local_mac, ETHADDR_LEN);`.'},
      {stage: 'run', command: ARP_STEP, out: 'xv6: ARP reply: (?!10\\.0\\.2\\.15 )', text: 'xv6\u2019s reply gives another IP address than its own. The sender of the reply is xv6: store `htonl(local_ip)` in `arp->sip`.'},
      {stage: 'run', command: ARP_STEP, text: 'The host did not get xv6\u2019s ARP reply. Set `arp->op` to `htons(ARP_OP_REPLY)`, copy `local_mac` into `arp->sha`, store `htonl(local_ip)` in `arp->sip`, and call `reply(eth, len);`.'},
      // The echo reply
      {stage: 'run', command: PING_STEP, file: 'kernel/net.c', source: lacks(ECHO, SEND), text: 'The host pinged xv6, and xv6 sent nothing back. Make the answer in `icmp_rx()`, then send it with `reply(eth, len);`.'},
      {stage: 'run', command: PING_STEP, out: 'xv6: ping 10[^\\n(]*\\nhost: ping reply', text: 'xv6 sent the host a ping of its own, and the host answered it: the message went back as a request, type 8. Set `icmp->type = ICMP_ECHOREPLY;` before its checksum is made.'},
      {stage: 'run', command: PING_STEP, out: 'xv6: ping 10', text: 'xv6 sent the host a ping of its own: the message went back as a request, type 8. Set `icmp->type = ICMP_ECHOREPLY;` before its checksum is made.'},
      {stage: 'run', command: PING_STEP, out: 'ICMP checksum is wrong', file: 'kernel/net.c', source: before(ECHO, ICMP_STORE, TYPE), text: 'The host says that the ICMP checksum is wrong. The type changes after the checksum is made, and the type is in the sum. Set the type first.'},
      {stage: 'run', command: PING_STEP, out: 'ICMP checksum is wrong', file: 'kernel/net.c', source: lacks(ECHO, ICMP_STORE), text: 'The host says that the ICMP checksum is wrong. The type changed, and nothing makes a new checksum: set `icmp->sum = 0;`, then store `in_cksum((uint8 *)icmp, n)` in `icmp->sum`.'},
      {stage: 'run', command: PING_STEP, out: 'ICMP checksum is wrong', file: 'kernel/net.c', source: lacks(ECHO, ICMP_ZERO), text: 'The host says that the ICMP checksum is wrong. `in_cksum()` sums the whole message, and `icmp->sum` still holds the ping\u2019s checksum. Set `icmp->sum = 0;` before the new one is made.'},
      {stage: 'run', command: PING_STEP, out: 'ICMP checksum is wrong', file: 'kernel/net.c', source: String.raw`${ECHO}${IN}\bin_cksum\s*\(\s*\(\s*uint8\s*\*\s*\)\s*icmp\s*,\s*sizeof\b`, text: 'The host says that the ICMP checksum is wrong. The checksum covers the whole message, data too, not only its header: sum all `n` bytes, `in_cksum((uint8 *)icmp, n)`.'},
      {stage: 'run', command: PING_STEP, out: 'ICMP checksum is wrong', text: 'The host says that the ICMP checksum is wrong. Set the type, then `icmp->sum = 0;`, then store `in_cksum((uint8 *)icmp, n)` in `icmp->sum`, before anything else in the message changes.'},
      {stage: 'run', command: PING_STEP, out: 'IP header checksum is wrong', file: 'kernel/net.c', source: lacks(ECHO, IP_STORE), text: 'The host says that the IP header checksum is wrong. The TTL changed, so the header needs a new checksum: `ip->ip_sum = 0;`, then `ip->ip_sum = in_cksum((uint8 *)ip, hlen);`.'},
      {stage: 'run', command: PING_STEP, out: 'IP header checksum is wrong', file: 'kernel/net.c', source: lacks(ECHO, IP_ZERO), text: 'The host says that the IP header checksum is wrong. `ip->ip_sum` still holds the host\u2019s old checksum while the new one is made. Set `ip->ip_sum = 0;` first.'},
      {stage: 'run', command: PING_STEP, out: 'IP header checksum is wrong', text: 'The host says that the IP header checksum is wrong. Make the checksum last, after the addresses and the TTL: `ip->ip_sum = 0;`, then `ip->ip_sum = in_cksum((uint8 *)ip, hlen);`.'},
      {stage: 'run', command: PING_STEP, out: 'it is for 10\\.0\\.2\\.15', file: 'kernel/net.c', source: lacks(ECHO, String.raw`(?:${SRC}|${DST})`), text: 'The reply is for 10.0.2.15, xv6 itself: the packet still goes where the ping went. Swap `ip->ip_src` and `ip->ip_dst`, with `from` to keep one of them.'},
      {stage: 'run', command: PING_STEP, out: 'it is for 10\\.0\\.2\\.15', text: 'The reply is for 10.0.2.15, xv6 itself. Keep the old `ip->ip_src` in `from` before it changes: `uint32 from = ip->ip_src;`, then `ip->ip_src = ip->ip_dst;` and `ip->ip_dst = from;`.'},
      {stage: 'run', command: PING_STEP, out: 'xv6: ping reply 10\\.0\\.2\\.2 ', text: 'xv6\u2019s reply says that it comes from 10.0.2.2, the host itself: its source must be xv6, 10.0.2.15. Swap `ip->ip_src` and `ip->ip_dst`, with `from` to keep the old source.'},
      {stage: 'run', command: PING_STEP, text: 'The host did not take xv6\u2019s answer to its ping. Compare xv6\u2019s line with the one that it should show: words in brackets say what the host found wrong. The message needs type 0 and a new checksum, and the packet its addresses swapped, TTL 64 and a new checksum.'},
      {stage: 'boot', text: 'It did not reach the shell. Put back the lines that you did not mean to change: only the answers in `arp_rx()` and `icmp_rx()` are yours to write.'},
      {stage: 'panic', text: 'The kernel stopped. Read the function and the line in Output. Each answer changes only the message that came in, through `arp`, `icmp` and `ip`, and sends it with `reply(eth, len);`.'},
    ],
    solution: {
      why: 'Each answer is the question changed in place: the ARP reply names xv6 as its sender, and the echo reply goes back with type 0, its addresses swapped, a new TTL, and checksums made again with their fields at 0.',
      changes: {'kernel/net.c': [[ARP_GIVEN, ARP_ANSWER], [ICMP_GIVEN, ICMP_ANSWER]]},
    },
    pass: 'xv6 now answers the other machine: its ARP request with xv6\u2019s hardware address, and each ping with an echo reply that the host takes.',
  },
};
