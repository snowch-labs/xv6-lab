// SPDX-License-Identifier: MIT
// Lesson 17.3: an IP header carries a checksum of itself. It is the ones' complement sum of the
// header's 16-bit words, made with the checksum field at 0, so a receiver that sums the whole header
// gets 0. Swapping two words keeps the sum; changing one, such as the TTL, does not.
import {IP_BACK, ASK, TELL, PING, PONG} from './parts.mjs';

// The fix: a new TTL and a new checksum, but made over the old checksum.
const given = `  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
`;
const START = String.raw`\bicmp_rx\s*\([^)]*\)\s*\{`, IN = String.raw`(?:(?!\n\})[^])*`;
const TTL = String.raw`\bip\s*->\s*ip_ttl\s*=(?!=)`;
const ZERO = String.raw`\bip\s*->\s*ip_sum\s*=\s*0\s*;`;
// A new checksum stored in the field, made there or through a variable: anything but 0.
const STORE = String.raw`\bip\s*->\s*ip_sum\s*=(?!=)(?!\s*0\s*;)`;
const WHOLE = [ASK, TELL, PING(), PONG()].join('\n');

export default {
  id: 'header-checksum',
  title: 'The header\u2019s checksum',
  objective: 'Say when an IP header needs a new checksum, and how it is made.',
  intro: [
    'A ping travels in an IP packet. Its header names the IP address that it comes from, `ip_src`, and the one that it goes to, `ip_dst`, and holds a checksum of itself, `ip_sum`: a sum of its 2-byte words, so that a receiver can tell whether the header was damaged on the way. A receiver drops a packet whose header does not fit its checksum.',
    '`icmp_rx()` in `kernel/net.c` answers a ping in the packet that brought it. These lines stand in for its lines that send that packet back: they swap the two addresses, and leave the checksum as it came from the host.',
  ],
  focus: [2, 3, 4, 5],
  program: `  // back where it came from
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // ip->ip_sum: as it came
`,
  kernel: {file: 'kernel/net.c', from: IP_BACK, commands: [{ping: {}}], limit: 100},
  output: true,
  question: {
    text: 'The page makes the host ping xv6. Does the host take xv6\u2019s ping reply, with the old checksum?',
    choices: [
      {value: 'A', label: 'No: the addresses moved, so the old checksum no longer fits',
        mistake: 'A checksum depends on where each word stands',
        head: 'You chose A, but the host took the reply.',
        text: 'The checksum is a sum. The header holds the same words as before, two of them swapped, and a sum does not change when its numbers change places.'},
      {value: 'B', label: 'Yes: the header holds the same words', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The checksum is a sum of the header\u2019s words. The two addresses changed places, and a sum does not change when its numbers do.'},
      {value: 'C', label: 'No: the host made that checksum, and the reply comes from xv6',
        mistake: 'A checksum shows who sent the packet, as a signature does',
        head: 'You chose C, but the host took the reply.',
        text: 'A checksum says nothing about who made it: anyone can compute it. The host summed the header, and it fit.'},
    ],
    none: {head: 'The host took the reply.',
      text: 'The checksum is a sum of the header\u2019s words. The two addresses changed places, and a sum does not change when its numbers do.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and makes the host ping it. Then read Output.',
  why: [
    'The checksum is the ones\u2019 complement of the sum of the header\u2019s 2-byte words, with a carry out of the top added back in. Lines 2 to 4 swap the two addresses, of two words each, and the sum stays the same. So the old checksum still fits.',
    {table: {head: ['Field', 'Bytes', 'In the host\u2019s ping'], rows: [
      ['`ip_vhl`', '1', '0x45: version 4, a header of 5 \u00d7 4 bytes'],
      ['`ip_len`', '2', 'the whole packet\u2019s length'],
      ['`ip_ttl`', '1', '128: hops that it may still make'],
      ['`ip_p`', '1', '1: an ICMP message follows'],
      ['`ip_sum`', '2', 'the header\u2019s checksum'],
      ['`ip_src`, `ip_dst`', '4 each', '10.0.2.2, 10.0.2.15'],
    ]}},
    'xv6 does not stop there. A reply is a new packet, so it gets a new TTL, 64, and that changes a word of the header. Then the old checksum no longer fits, and xv6 makes a new one: it sets `ip->ip_sum = 0`, and stores `in_cksum()` of the header. So the checksum is made with its own field at 0.',
    'A receiver sums the whole header, the checksum too, and `in_cksum()` gives 0 when it fits. `ip_rx()` drops a packet for which it does not, before it looks at the rest.',
  ],
  tries: ['Add `ip->ip_ttl = 64;` after line 4. Guess first: does the host take the reply now?'],
  takeaway: 'An IP header carries a checksum of itself, made with the checksum field at 0. A change to the header that changes its sum needs a new checksum, or the receiver drops the packet.',
  fix: {
    lang: 'c',
    focus: [7, 8],
    goal: ['These lines send the packet back with a new TTL and a new checksum, as xv6 does, but the host drops every reply. Mend them, so that the host takes the reply. Output shows:', {code: WHOLE}],
    program: given,
    lab: {file: 'kernel/net.c', from: IP_BACK, commands: [{ping: {}}], limit: 100, expect: [WHOLE],
      require: [
        {file: 'kernel/net.c', source: String.raw`${START}${IN}${TTL}\s*(?:64|0x40)\s*;`, text: 'Output is right, because the host does not check the TTL. But keep `ip->ip_ttl = 64;`: a reply is a new packet, and starts with hops of its own.'},
      ],
      hints: [
        {stage: 'kernel', message: 'undeclared|not declared|unknown|no member', text: 'The compiler does not know a name: its words below say which. `uint32 from = ip->ip_src;` makes `from`, the checksum field is `ip->ip_sum`, and `in_cksum((uint8 *)ip, hlen)` sums the header.'},
        {stage: 'run', out: 'IP header checksum is wrong', file: 'kernel/net.c', source: String.raw`${START}(?!${IN}${STORE})`, text: 'The host says that the reply\u2019s IP header checksum is wrong. The TTL changed, and nothing makes a new checksum: store `in_cksum((uint8 *)ip, hlen)` in `ip->ip_sum`, after `ip->ip_sum = 0;`.'},
        {stage: 'run', out: 'IP header checksum is wrong', file: 'kernel/net.c', source: String.raw`${START}(?!${IN}${ZERO}${IN}${STORE})`, text: 'The host says that the reply\u2019s IP header checksum is wrong. `in_cksum()` sums the whole header, and `ip_sum` still holds the host\u2019s old checksum. What must that field hold while the new one is made?',
          more: 'Set `ip->ip_sum = 0;` just before `ip->ip_sum = in_cksum((uint8 *)ip, hlen);`, as xv6 does.'},
        {stage: 'run', out: 'IP header checksum is wrong', file: 'kernel/net.c', source: String.raw`${START}${IN}${STORE}${IN}${TTL}`, text: 'The host says that the reply\u2019s IP header checksum is wrong. The TTL changes after the checksum is made, so the checksum is the old header\u2019s. Make the checksum last.'},
        {stage: 'run', out: 'IP header checksum is wrong', text: 'The host says that the reply\u2019s IP header checksum is wrong. Change every field first, then set `ip->ip_sum = 0;`, and store `in_cksum((uint8 *)ip, hlen)` in `ip->ip_sum` last.'},
        {stage: 'run', out: 'xv6: ping reply 10\\.0\\.2\\.2 ', text: 'xv6\u2019s reply says that it comes from 10.0.2.2, the host itself: its source must be xv6, 10.0.2.15. Keep the three lines that swap `ip_src` and `ip_dst` as they were given.'},
        {stage: 'run', out: 'not the host', text: 'The reply went to the wrong address: the brackets say which. Keep the three lines that swap `ip_src` and `ip_dst`.'},
        {stage: 'run', text: 'The host did not take the reply. Swap the addresses, set the TTL, then set `ip->ip_sum = 0;` and store `in_cksum((uint8 *)ip, hlen)` in it.'},
        {stage: 'boot', text: 'It did not reach the shell. Put back the lines that you did not mean to change, and set `ip->ip_sum = 0;` before the new checksum is made.'},
        {stage: 'panic', text: 'The kernel stopped. Put back the lines that you did not mean to change, and set `ip->ip_sum = 0;` before the new checksum is made.'},
      ]},
    solution: {change: [['  // its new checksum\n', '  // its new checksum\n  ip->ip_sum = 0;\n']],
      why: 'The checksum is made with its own field at 0, so the old checksum must not be in the sum.'},
    pass: 'The checksum is now made over the new header, with its own field at 0, and the host takes the reply.',
  },
};
