// SPDX-License-Identifier: MIT
// Lesson 16.2: the driver fills a descriptor in memory, then gives it to the card by moving the
// tail. The card sends the descriptors from its head up to the tail, and sets DD in each one done.
import {SEND, ARP, ASKED, ping} from './parts.mjs';

// The fix: the tail moved before the descriptor is filled.
const given = `  // give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
`;
// e1000_transmit() as the learner has it: from its own `{` to the `}` that starts a line.
const BODY = String.raw`\be1000_transmit\s*\([^)]*\)\s*\{(?:(?!\n\})[^])*`;
const TAIL = String.raw`\bregs\s*\[\s*E1000_TDT\s*\]\s*=(?!=)`;

export default {
  id: 'card-send',
  title: 'Sending a frame',
  objective: 'Say how a driver gives the card a frame to send.',
  intro: [
    'The driver does not hand the card a frame\u2019s bytes through a register. It leaves them in RAM, with a note for the card, a descriptor, which says where they are. `e1000_init()` made a ring of 16 descriptors, `tx_ring`, each with a buffer of its own. Two registers of the card go round it: the head, TDH, which the card moves, and the tail, TDT, which the driver moves.',
    'These lines stand in for the middle of `e1000_transmit()`. It has taken the lock, and `i` is the descriptor at the tail, which the card has done with. Lines 1 to 7 copy the frame into its buffer and fill in the descriptor. Line 9 stores into the tail.',
    {strong: 'The C here:', text: '`memmove(d, s, n)` copies `n` bytes from `s` to `d`. `regs[E1000_TDT]` is the card\u2019s register TDT. `__sync_synchronize()` makes every store before it happen before any store after it.'},
  ],
  focus: [9],
  program: `  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // the tail stays at i
  regs[E1000_TDT] = i;
`,
  kernel: {file: 'kernel/e1000.c', from: SEND, commands: [{arp: {wait: 5}}], limit: 100},
  output: true,
  question: {
    text: 'The page lets the host ask "who has 10.0.2.15?", the address of xv6. xv6 makes the reply and calls `e1000_transmit()`. What will the host see?',
    choices: [
      {value: 'A', label: 'The reply: the card finds the filled descriptor in RAM',
        mistake: 'A card watches memory for work',
        head: 'You chose A, but no reply came.',
        text: 'The card does not look at a descriptor because it was filled. It sends only the descriptors before the tail, and the tail did not move.'},
      {value: 'B', output: ASKED, right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The card sends the descriptors from its head up to, not including, the tail. Head and tail were both at `i`: nothing to send.'},
      {value: 'C', label: 'The reply: the tail now points at the descriptor to send',
        mistake: 'The tail points at the descriptor to send',
        head: 'You chose C, but no reply came.',
        text: 'The tail is where the driver will put the next frame, so the card stops before it. A tail equal to the head says that there is nothing to send.'},
    ],
    none: {head: 'The host asked, and no reply came.',
      text: 'The card sends the descriptors from its head up to, not including, the tail. Head and tail were both at `i`: nothing to send.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and lets the host ask. Then read Output: each line is a frame on the wire, and says who sent it.',
  why: [
    'The card and the driver take turns along the ring, as the two counters of the serial port\u2019s ring do (lesson {ring}). The card sends the frame of each descriptor from its head, TDH, up to the tail, TDT, and moves its head past each one. The driver gives it a descriptor by moving the tail past it.',
    'Here the tail stayed at `i`, where the head was too: head and tail equal says that there is nothing to send. The reply sat in RAM, filled in, and the card never looked at it.',
    'xv6 stores `(i + 1) % TX_RING_SIZE`, the place after the new descriptor, and the card sends it. `% TX_RING_SIZE` takes the tail from 15 back to 0. Line 7 comes first, so that the descriptor is whole before the card can see it.',
    {head: 'When the card is done'},
    'A descriptor\u2019s `cmd` says what to do: EOP, the frame ends in this descriptor, and RS, report status. Because of RS, the card sets the bit DD, "descriptor done", in `status` once it has sent the frame. Line 6 cleared it.',
    '`e1000_transmit()` fills the descriptor at the tail only when its DD is set. If it is clear, the card has not sent that frame yet: the ring is full, and it returns -1. It holds `e1000_lock` from the load of the tail to the store, so that two senders never fill one descriptor (lesson {lock-whole}).',
    {table: {head: ['Field', 'Who writes it', 'What it says'], rows: [
      ['`addr`', 'the driver, once', 'where the bytes are'],
      ['`length`', 'the driver', 'how many'],
      ['`cmd`', 'the driver', 'EOP, RS'],
      ['`status`', 'the card', 'DD: sent'],
    ]}},
    'This machine\u2019s card sends a frame the moment the tail moves. A real card sends it a little later, while the processor goes on.',
  ],
  tries: ['Store `i + 1` in the tail, without `% TX_RING_SIZE`. Guess first: the first frame is the reply to the host\u2019s question, in descriptor 0. Does it go out?'],
  takeaway: 'A driver gives the card a frame through memory: it fills the descriptor at the tail, then moves the tail past it. The card sends the descriptors before the tail, and sets DD in each one done that asked for it with RS.',
  fix: {
    lang: 'c',
    focus: [1, 2, 3],
    goal: ['These lines are the middle of `e1000_transmit()`, as above. With them, the host asks "who has 10.0.2.15?" and no reply comes. Mend them, so that xv6 answers. The page lets the host ask, then ping xv6 twice, the second time with 100 bytes of data; Output shows:', {code: `${ARP}\n${ping(1)}\n${ping(2)}`}],
    program: given,
    lab: {file: 'kernel/e1000.c', from: SEND, commands: [{arp: {wait: 5}}, {ping: {wait: 5}}, {ping: {wait: 5, data: 'x'.repeat(100)}}], limit: 100, expect: [ARP, ping(1), ping(2)],
      require: [
        {file: 'kernel/e1000.c', source: String.raw`${BODY}\.\s*length\s*=\s*len\s*;`, text: 'Output is right, because the host takes a frame of any length up to the buffer\u2019s. But the card sends `length` bytes: set it to the frame\u2019s own length, `len`.'},
        {file: 'kernel/e1000.c', source: String.raw`${BODY}\.\s*cmd\s*=[^;]*\bE1000_TXD_CMD_RS\b`, text: 'Output is right, because here only three frames went out. Without RS in `cmd`, the card does not set DD in a descriptor that it has sent, and once round the ring `e1000_transmit()` finds every descriptor busy: keep `E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS`.'},
        {file: 'kernel/e1000.c', source: String.raw`${BODY}\btx_ring\s*\[\s*i\s*\]\s*\.\s*status\s*=\s*0\s*;(?:(?!\n\})[^])*${TAIL}`, text: 'Output is right, because this card sets DD again for each frame that it sends. Still, clear the status, `tx_ring[i].status = 0;`, before the tail moves: once the tail has passed, the card may already have sent the frame and set DD, and a later store of 0 would wipe it out. Clear it first, so that DD says again when the card has sent this frame.'},
        {file: 'kernel/e1000.c', source: String.raw`${BODY}${TAIL}\s*\(\s*i\s*\+\s*1\s*\)\s*(?:%\s*(?:TX_RING_SIZE|16)|&\s*(?:\(\s*TX_RING_SIZE\s*-\s*1\s*\)|15))\s*;`, text: 'Output is right, because here only three frames went out. The tail must go just past the new descriptor, and the ring has 16 places, 0 to 15: after 15 comes 0. Store `(i + 1) % TX_RING_SIZE` in the tail.'},
        {file: 'kernel/e1000.c', source: String.raw`${BODY}__sync_synchronize\s*\(\s*\)\s*;\s*${TAIL}`, text: 'Output is right, because this machine\u2019s processor does each store in order. Still, put `__sync_synchronize();` just before the store to the tail, so that every store to the descriptor is done before the card can see it.'},
      ],
      hints: [
        {stage: 'run', command: 'arp 10.0.2.15', file: 'kernel/e1000.c', source: String.raw`${BODY}${TAIL}[^;]*;(?:(?!\n\})[^])*\bmemmove\s*\(\s*tx_bufs`, text: 'The host asked, and no reply came. The first lines move the tail, and the card sends that descriptor at that moment, as it was: the reply is not in it yet. Which must come first?',
          more: 'Fill the descriptor first, and move the tail last: put `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;` after `__sync_synchronize();`.'},
        {stage: 'run', command: 'arp 10.0.2.15', file: 'kernel/e1000.c', source: String.raw`${BODY}${TAIL}\s*i\s*;`, text: 'The host asked, and no reply came. A tail at `i`, where the head is, says that there is nothing to send. Move it past the new descriptor: `(i + 1) % TX_RING_SIZE`.'},
        {stage: 'run', command: 'ping 10.0.2.15', out: 'seq 2\\n', file: 'kernel/e1000.c', source: String.raw`${BODY}\btx_ring\s*\[\s*i\s*\]\s*\.\s*length\s*=(?!\s*len\s*;)`, text: 'The second ping carries 100 bytes, and its reply went out cut: the host says that the frame holds fewer bytes than the packet in it. The card sends `length` bytes: set it to the frame\u2019s own length, `len`.'},
        {stage: 'run', text: 'A frame got no reply, or a wrong one. Copy the frame and fill in the descriptor: `length`, `cmd` and `status = 0`. Then `__sync_synchronize();`, and last, move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`.'},
        {stage: 'boot', text: 'It did not reach the shell. Fill the descriptor, then move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`.'},
        {stage: 'panic', text: 'The kernel stopped. Fill the descriptor `i`, then move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`.'},
      ]},
    solution: {change: [['  // give it to the card\n  regs[E1000_TDT] =\n    (i + 1) % TX_RING_SIZE;\n  // fill it\n', '  // fill it\n'], ['  __sync_synchronize();\n', '  __sync_synchronize();\n  // then give it to the card\n  regs[E1000_TDT] =\n    (i + 1) % TX_RING_SIZE;\n']],
      why: 'The card sends a descriptor as soon as the tail passes it, so the descriptor must be whole first.'},
    pass: 'The descriptor is whole before the tail moves, and the card sends it.',
  },
};
