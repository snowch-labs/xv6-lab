// SPDX-License-Identifier: MIT
// Lesson 17.4: a ping is an ICMP echo request, type 8. Its answer is the same message as an echo
// reply, type 0, with the same id, seq and data, and a new checksum. xv6 answers only requests.
import {ICMP_TEST, ICMP_REPLY, echo, ASK, TELL, PING, PONG} from './parts.mjs';

// The fix: the answer, made without its new type.
const given = `  // the same message comes back
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
`;
const START = String.raw`\bicmp_rx\s*\([^)]*\)\s*\{`, IN = String.raw`(?:(?!\n\})[^])*`;
const TYPE = String.raw`\bicmp\s*->\s*type\s*=(?!=)`;
const SUM = String.raw`\bicmp\s*->\s*sum\s*=\s*in_cksum\b`;
const WHOLE = [ASK, TELL, PING(), PONG()].join('\n');

export default {
  id: 'echo-reply',
  title: 'An echo comes back',
  objective: 'Say which ICMP messages xv6 answers, and what its answer holds.',
  intro: [
    'A ping is an ICMP message in an IP packet, called an echo request, of type 8. Its answer is an echo reply, of type 0. Both have a checksum of the whole message, `sum`, and two numbers that the asker chose, `id` and `seq`, then any data. `icmp_rx()` in `kernel/net.c` gets each ICMP message, and these lines stand in for its tests of whether to answer.',
    {strong: 'The C here:', text: '`n` is the message\u2019s length in bytes. `ICMP_ECHOREQUEST` is 8. `in_cksum()` gives 0 for a message that fits its checksum, as for a header in lesson {header-checksum}.'},
  ],
  focus: [5, 6],
  program: `  // too short for an echo?
  if(n < sizeof(struct icmp))
    return;
  // a ping?
  int type = icmp->type;
  if(type != ICMP_ECHOREQUEST)
    return;
  // damaged on the way?
  if(in_cksum((uint8 *)icmp, n))
    return;
`,
  kernel: {file: 'kernel/net.c', from: ICMP_TEST, commands: [{frame: echo(0, 1, 9, 'ping')}, {ping: {}}], limit: 100},
  output: true,
  question: {
    text: 'The page makes the host send xv6 an echo reply that xv6 never asked for, then a ping. What does xv6 answer?',
    choices: [
      {value: 'A', label: 'Both: an echo sends back what it gets',
        mistake: 'xv6 echoes every ICMP message',
        head: 'You chose A, but xv6 answered only the ping.',
        text: 'Line 6 returns, and ignores the message, unless it is an echo request, type 8. The host\u2019s reply had type 0.'},
      {value: 'B', label: 'Only the ping', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Line 6 lets only an echo request, type 8, through. The host\u2019s reply had type 0, and got no answer.'},
      {value: 'C', label: 'The reply with an error, as it never asked for one, then the ping',
        mistake: 'A message that was not expected gets an error back',
        head: 'You chose C, but xv6 sent no error.',
        text: 'Line 6 drops the reply without a word. An error for it would be one more message that nobody asked for.'},
    ],
    none: {head: 'xv6 answered only the ping.',
      text: 'Line 6 lets only an echo request, type 8, through. The host\u2019s reply had type 0, and got no answer.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and makes the host send both messages. Then read Output.',
  why: [
    'The host\u2019s echo reply, `id 1 seq 9`, was dropped by line 6, in silence. A machine that answered replies would be wrong: two of them would send frames back and forth for ever.',
    'The ping passed the three tests: long enough, a request, and undamaged. Its answer is the request itself, changed in two places:',
    {table: {head: ['Field', 'Bytes', 'Request', 'Reply'], rows: [
      ['`type`', '1', '8', '0'],
      ['`code`', '1', '0', '0'],
      ['`sum`', '2', 'its checksum', 'made again'],
      ['`id`, `seq`', '2 each', '1, 1', 'the same'],
      ['data', 'the rest', '`ping`', 'the same'],
    ]}},
    'The checksum is made again because the type is in the sum. `id`, `seq` and the data come back as they went, so the host can tell which of its pings each reply answers: `id 1 seq 1`. Then the packet goes back with its addresses swapped and a new header checksum (lesson {header-checksum}), in a frame to the host (lesson {frame-addresses}).',
  ],
  tries: ['Change line 6 to `if(type != ICMP_ECHOREPLY)`. Guess first: which message does xv6 answer now, and does the host answer back?'],
  takeaway: 'A ping is an ICMP echo request, type 8. The answer is the same message as an echo reply, type 0, with the same id, sequence number and data, and a new checksum. Only a request gets an answer.',
  fix: {
    lang: 'c',
    focus: [2, 3],
    goal: ['These lines make the answer to a ping, from the ping itself, but the host\u2019s ping gets none. Mend them, so that it does. Output shows:', {code: WHOLE},
      {strong: 'The C here:', text: '`ICMP_ECHOREPLY` is 0.'}],
    program: given,
    lab: {file: 'kernel/net.c', from: ICMP_REPLY, commands: [{ping: {}}], limit: 100, expect: [WHOLE],
      hints: [
        {stage: 'kernel', message: 'undeclared|not declared|unknown|no member', text: 'The compiler does not know a name. The message\u2019s fields are `icmp->type` and `icmp->sum`, and an answer\u2019s type is `ICMP_ECHOREPLY`.'},
        {stage: 'run', file: 'kernel/net.c', source: String.raw`${START}${IN}\breply\s*\(${IN}\breply\s*\(`, text: 'xv6 sent two answers: one from these lines, before the IP header was turned around, and then the one at the end of `icmp_rx()`, after `reply()` had already swapped the hardware addresses. These lines only make the message: take out your `reply()`.'},
        {stage: 'run', out: 'xv6: ping 10[^\\n(]*\\nhost: ping reply', file: 'kernel/net.c', source: String.raw`${START}(?!${IN}${TYPE})`, text: 'xv6 sent the host a ping of its own, and the host answered it. The message went back with type 8, a request, as it came. What type does an answer have?',
          more: 'Set `icmp->type = ICMP_ECHOREPLY;` before the new checksum is made.'},
        {stage: 'run', out: 'xv6: ping 10', text: 'xv6 sent the host a ping of its own: the message still has type 8, a request. An answer has type 0, `ICMP_ECHOREPLY`.'},
        {stage: 'run', out: 'ICMP checksum is wrong', file: 'kernel/net.c', source: String.raw`${START}${IN}${SUM}${IN}${TYPE}`, text: 'The host says that the ICMP checksum is wrong. The type changes after the checksum is made, and the type is in the sum. Set the type first.'},
        {stage: 'run', out: 'ICMP checksum is wrong', text: 'The host says that the ICMP checksum is wrong. Set the type first, then `icmp->sum = 0;`, then store `in_cksum((uint8 *)icmp, n)`, the sum of all `n` bytes, data too.'},
        {stage: 'run', text: 'The host did not take an answer. Set `icmp->type = ICMP_ECHOREPLY;`, then `icmp->sum = 0;`, then store `in_cksum((uint8 *)icmp, n)` in `icmp->sum`.'},
        {stage: 'boot', text: 'It did not reach the shell. Put back the lines that you did not mean to change, and set `icmp->type = ICMP_ECHOREPLY;` first.'},
        {stage: 'panic', text: 'The kernel stopped. Put back the lines that you did not mean to change, and set `icmp->type = ICMP_ECHOREPLY;` first.'},
      ]},
    solution: {change: [['  // the same message comes back\n', '  // the same message comes back\n  icmp->type = ICMP_ECHOREPLY;\n']],
      why: 'An answer is an echo reply, type 0, and the type must change before the checksum is made.'},
    pass: 'The ping now comes back as an echo reply, with its own id, seq and data, and a checksum that fits.',
  },
};
