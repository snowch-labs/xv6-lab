// SPDX-License-Identifier: MIT
// Lesson 16.3: the card fills each receive descriptor up to the tail; the driver takes the frame
// from the descriptor after the tail, clears it, and gives it back by moving the tail to it.
import {RECV, ARP, ping, PINGED} from './parts.mjs';

// The fix: the loop looks at the descriptor at the tail.
const given = `  while(1){
    // the next the card fills
    int i = regs[E1000_RDT];
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
`;
// The descriptor that the loop takes, as the learner writes it.
const AT_TAIL = String.raw`\bint\s+i\s*=\s*\(?\s*regs\s*\[\s*E1000_RDT\s*\]\s*\)?\s*;`;
const NO_WRAP = String.raw`\bint\s+i\s*=\s*\(?\s*regs\s*\[\s*E1000_RDT\s*\]\s*\+\s*1\s*\)?\s*;`;
const commands = [{arp: {wait: 5}}, {ping: {wait: 5}}, {ping: {wait: 5}}];

export default {
  id: 'card-receive',
  title: 'Receiving a frame',
  objective: 'Say where the driver finds a frame that the card received, and how it gives the place back.',
  intro: [
    'Receiving works the other way round. `e1000_init()` made a second ring of 16 descriptors, `rx_ring`, each with an empty buffer, and gave them to the card. The card writes each frame that comes in into the buffer of the descriptor at its head, RDH, sets that descriptor\u2019s `length` and its DD bit, and moves its head on. It stops before the tail, RDT, which the driver moves.',
    'When a frame has come, the card interrupts, and `e1000_recv()` runs this loop. Line 3 chooses a descriptor by the tail, and line 7 hands its frame to the rest of the kernel, `net_rx()`, which makes any reply. In xv6, the loop then stores `i` in the tail. Here it does not: line 10 stands in for that store.',
    {strong: 'The C here:', text: '`x & E1000_RXD_STAT_DD` is the DD bit of `x`. `break` leaves the loop.'},
  ],
  focus: [3, 10],
  program: `  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    // the tail stays where it is
    rx_ring[i].status = 0;
  }
`,
  kernel: {file: 'kernel/e1000.c', from: RECV, commands, limit: 100},
  output: true,
  question: {
    text: 'The page lets the host ask "who has 10.0.2.15?", then ping xv6 twice. Each is one frame that the card receives. Which of them get a reply?',
    choices: [
      {value: 'A', label: 'All three: each frame comes in, and the loop takes it',
        mistake: 'The driver finds each new frame by itself, wherever the tail is',
        head: 'You chose A, but only the first got a reply.',
        text: 'The loop finds its descriptor from the tail. The tail stayed, so the loop looked at descriptor 0 each time, and the pings were in 1 and 2.'},
      {value: 'B', output: `${ARP}\n${PINGED(1)}\n${PINGED(2)}`, right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The first frame went into descriptor 0, the one after the tail, 15. The tail never moved, so the loop never looked past descriptor 0.'},
      {value: 'C', label: 'The first, and xv6 answers it again and again: it stays in descriptor 0',
        mistake: 'A descriptor that is not given back is read again',
        head: 'You chose C, but the first frame got one reply.',
        text: 'Line 11 cleared the DD bit of descriptor 0, so the loop stopped there the next time.'},
    ],
    none: {head: 'Only the first frame got a reply.',
      text: 'The first frame went into descriptor 0, the one after the tail, 15. The tail never moved, so the loop never looked past descriptor 0.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and lets the host send its three frames. Then read Output.',
  why: [
    'The card never fills the descriptor at the tail: that one, and the ones after it up to the head, are the driver\u2019s. So the next frame to take is in the descriptor after the tail. At the start the head is 0 and the tail 15: the card may fill 0 to 14.',
    'The host\u2019s question went into descriptor 0. Line 3 found it, after the tail, 15; `net_rx()` sent the reply, and line 11 cleared its DD bit. Then the loop looked at descriptor 0 again: DD was clear, and it stopped.',
    'The card put the two pings into descriptors 1 and 2, and interrupted for each. But the tail was still 15, so the loop looked at descriptor 0 each time, found DD clear, and stopped. The pings were never taken.',
    'xv6 stores `i` in the tail once the frame is taken. The descriptor goes back to the card, and the next one, `i + 1`, is where the loop looks. The DD bit is cleared first, so that when the card comes round the ring to this descriptor again, DD says whether it holds a new frame.',
    'The card takes only frames for its own hardware address, and frames for every machine, such as the host\u2019s question, only because `e1000_init()` sets BAM, "broadcast accept mode", in its receive control register.',
  ],
  tries: ['Put back xv6\u2019s store, `regs[E1000_RDT] = i;`, after line 11. Guess first: do both pings get a reply now?'],
  takeaway: 'The card fills the receive descriptors from its head up to, not including, the tail. The driver takes each frame from the descriptor after the tail, clears its DD bit, and gives it back by moving the tail to it.',
  fix: {
    lang: 'c',
    focus: [3],
    goal: ['These lines are the loop of `e1000_recv()`, with the store to the tail. With them, the host asks "who has 10.0.2.15?", and no reply comes. Mend them, so that xv6 answers all three frames. Output shows:', {code: `${ARP}\n${ping(1)}\n${ping(2)}`}],
    program: given,
    lab: {file: 'kernel/e1000.c', from: RECV, commands, limit: 100, expect: [ARP, ping(1), ping(2)],
      require: [
        {file: 'kernel/e1000.c', source: String.raw`\bE1000_RXD_STAT_DD\b`, text: 'Output is right here. Still, stop the loop at a descriptor whose DD bit is clear: the card has not written a frame there, and the loop would take one that is not there.'},
        {file: 'kernel/e1000.c', source: String.raw`\brx_ring\s*\[[^\]]*\]\s*\.\s*status\s*=\s*0\s*;`, text: 'Output is right, because here only three frames came, fewer than the 16 descriptors. Clear each descriptor\u2019s `status` before you give it back: when the card comes round the ring to it again, DD must say whether it holds a new frame.'},
        {file: 'kernel/e1000.c', source: String.raw`\bnet_rx\s*\([^;]*\.\s*length\b`, text: 'Output is right, because `net_rx()` finds each packet\u2019s length in its own header. Still, give it the length that the card wrote: `rx_ring[i].length`.'},
        {file: 'kernel/e1000.c', source: String.raw`\bnet_rx\s*\([^]*\bregs\s*\[\s*E1000_RDT\s*\]\s*=(?!=)`, text: 'Output is right, because here the card writes nothing more while `net_rx()` runs. But once the tail has moved, the descriptor is the card\u2019s, and it may write a new frame over this one: give it back after `net_rx()`.'},
      ],
      hints: [
        {stage: 'run', command: 'arp 10.0.2.15', file: 'kernel/e1000.c', source: AT_TAIL, text: 'The host asked, and no reply came. Line 3 looks at the descriptor at the tail. Does the card ever fill that one?',
          more: 'The card stops before the tail, so take the descriptor after it: `int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;`.'},
        {stage: 'run', command: 'arp 10.0.2.15', file: 'kernel/e1000.c', source: NO_WRAP, text: 'The host asked, and no reply came. The tail starts at 15, so `regs[E1000_RDT] + 1` is 16: there is no descriptor 16. The ring has 16 places, 0 to 15, and after 15 comes 0: `% RX_RING_SIZE`.'},
        {stage: 'run', text: 'Not every frame got a reply. Take the descriptor after the tail, `(regs[E1000_RDT] + 1) % RX_RING_SIZE`; after `net_rx()`, clear its `status`, and give it back: `regs[E1000_RDT] = i;`.'},
        {stage: 'endless', text: 'A step never ended: the loop may never stop. It stops at a descriptor whose DD bit is clear, so clear `status` of each descriptor that it took, and take the one after the tail.'},
        {stage: 'boot', text: 'It did not reach the shell. Take the descriptor after the tail, `(regs[E1000_RDT] + 1) % RX_RING_SIZE`, and stop when its DD bit is clear.'},
        {stage: 'panic', text: 'The kernel stopped. Take the descriptor after the tail, `(regs[E1000_RDT] + 1) % RX_RING_SIZE`, one of 0 to 15, and stop when its DD bit is clear.'},
      ]},
    solution: {change: [['    int i = regs[E1000_RDT];\n', '    int i = (regs[E1000_RDT] + 1)\n            % RX_RING_SIZE;\n']],
      why: 'The card never fills the descriptor at the tail. The next frame is in the one after it, and after 15 comes 0.'},
    pass: 'The loop takes each frame from the descriptor after the tail, and gives it back.',
  },
};
