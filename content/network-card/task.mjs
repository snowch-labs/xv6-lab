// SPDX-License-Identifier: MIT
// The task of Chapter 16: finish the network card driver. The body of e1000_transmit() after its
// length check, and the loop of e1000_recv(), in kernel/e1000.c, are taken out for the learner to
// write, as MIT's net lab asks; the text and the checks are our own. The host asks for xv6's address
// and pings it 20 times: 21 frames each way go once round both rings of 16.
import {RECV, ARP, ping} from './parts.mjs';

// e1000_transmit() in kernel/e1000.c, after its length check.
const SEND = `  acquire(&e1000_lock);

  // The card has not yet sent the frame of the next descriptor: the ring is full.
  int i = regs[E1000_TDT];
  if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
    release(&e1000_lock);
    return -1;
  }

  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();

  // Moving the tail gives the descriptor to the card.
  regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;

  release(&e1000_lock);
  return 0;
`;
const SEND_GIVEN = `  // Take e1000_lock. The descriptor at the tail is the next to fill.
  // If the card has not sent its frame yet, the ring is full: return -1.
  // Otherwise copy the frame into its buffer, fill in the descriptor,
  // give it to the card, and return 0.
`;
const RECV_GIVEN = `  // Take each frame that the card has written, from the descriptor
  // after the tail; give it to net_rx(), and give the descriptor back.
`;
const SEND_ANSWER = `  acquire(&e1000_lock);

  // the next descriptor to fill
  int i = regs[E1000_TDT];
  if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
    // the card has not sent it yet
    release(&e1000_lock);
    return -1;
  }

  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();

  // give it to the card
  regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;

  release(&e1000_lock);
  return 0;
`;
const RECV_ANSWER = `  while(1){
    // the next that the card fills
    int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
    if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
      break;

    net_rx(rx_bufs[i], rx_ring[i].length);

    // give it back
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
`;

// A function's body as the learner has it: from its own `{` to the `}` that starts a line.
const IN = String.raw`(?:(?!\n\})[^])*`;
const TX = String.raw`\be1000_transmit\s*\([^)]*\)\s*\{`, RX = String.raw`\be1000_recv\s*\(\s*(?:void\s*)?\)\s*\{`;
// A body without `code`, a pattern: it is nowhere between the function's `{` and its `}`.
const lacks = (start, code) => String.raw`${start}(?!${IN}${code})`;
const TDT = String.raw`\bregs\s*\[\s*E1000_TDT\s*\]\s*=(?!=)`, RDT = String.raw`\bregs\s*\[\s*E1000_RDT\s*\]\s*=(?!=)`;
const WRAP = size => String.raw`(?:%\s*(?:${size}|16)|&\s*(?:\(\s*${size}\s*-\s*1\s*\)|15))`;
const LOCK = String.raw`\bacquire\s*\(\s*&\s*e1000_lock\s*\)`, UNLOCK = String.raw`\brelease\s*\(\s*&\s*e1000_lock\s*\)`;

// The host's steps: it asks for xv6's address, then pings it 20 times; the second ping carries
// 1,000 bytes, so that a frame's length counts. Then the shell runs `echo hi`.
const PINGS = 20, BIG = 'x'.repeat(1000);
const commands = [{arp: {wait: 5}}, ...Array.from({length: PINGS}, (_, k) => ({ping: k === 1 ? {wait: 5, data: BIG} : {wait: 5}})), 'echo hi'];
const expect = [ARP, ...Array.from({length: PINGS}, (_, k) => ping(k + 1)), 'hi'];

export default {
  id: 'task',
  title: 'Finish the network card driver',
  objective: 'Write the two halves of the driver that move frames: give the card a frame to send, and take each frame that it received.',
  intro: [
    'In this chapter you followed the network card: where its registers are, how the driver gives it a frame to send, where the driver finds a frame that came in, and how the card\u2019s interrupt starts and ends. Here you write the two functions that move the frames.',
    '`e1000_transmit()` in `kernel/e1000.c` sends a frame for the rest of the kernel, and `e1000_recv()` takes each frame that the card received, when it interrupts. Both have lost their lines. Without them, xv6 starts, but it never answers the host.',
  ],
  lab: {
    goal: [
      'Write the rest of `e1000_transmit()`, after its length check, and the body of `e1000_recv()`.',
      {strong: 'Send (lesson {card-send}):', text: 'take `e1000_lock`. The descriptor at the tail, `i = regs[E1000_TDT]`, is the next to fill. If its DD bit is clear, `(tx_ring[i].status & E1000_TXD_STAT_DD) == 0`, the card has not sent its frame yet: the ring is full, so let go of the lock and return -1. Otherwise copy the `len` bytes at `buf` into `tx_bufs[i]`, set `length`, set `cmd` to `E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS`, clear `status`, then `__sync_synchronize();`, move the tail past `i`, let go of the lock, and return 0.'},
      {strong: 'Receive (lesson {card-receive}):', text: 'in a loop, look at the descriptor after the tail. If its DD bit, `E1000_RXD_STAT_DD`, is clear, stop. Otherwise give its frame to `net_rx(rx_bufs[i], rx_ring[i].length)`, clear its `status`, `__sync_synchronize();`, and give it back: store `i` in `regs[E1000_RDT]`.'},
      'Each ring has 16 places, 0 to 15: after 15 comes 0. The page builds your kernel and starts it. The host asks "who has 10.0.2.15?", then pings xv6 20 times, so that the frames go once round both rings; the second ping carries 1,000 bytes. Then the shell runs `echo hi`. It should show this, with every ping from 1 to 20:',
      {code: `${ARP}\n${ping(1)}\n${ping(2)}\n\u2026\n${ping(20)}\n$ echo hi\nhi`},
    ],
    files: ['kernel/e1000.c'],
    start: {'kernel/e1000.c': [[SEND, SEND_GIVEN], [RECV, RECV_GIVEN]]},
    commands,
    expect,
    limit: 100,
    require: [
      {file: 'kernel/e1000.c', source: String.raw`${TX}${IN}${LOCK}${IN}${UNLOCK}`, text: 'Output is right, because here nothing else sends while a frame is sent. But two parts of the kernel may call `e1000_transmit()` at once: take `e1000_lock` before you load the tail, and let it go after you move it.'},
      {file: 'kernel/e1000.c', source: String.raw`${TX}${IN}\b(?:int|uint|uint32)\s+\w+\s*=\s*\(?\s*regs\s*\[\s*E1000_TDT\s*\]\s*\)?\s*(?:%\s*(?:TX_RING_SIZE|16)\s*)?;`, text: 'Output is right, because this card sends each frame the moment the tail moves. But the descriptor to fill is the one at the tail, `int i = regs[E1000_TDT];`: the card has sent each one before it, and it stops at the tail.'},
      {file: 'kernel/e1000.c', source: String.raw`${TX}${IN}\bE1000_TXD_STAT_DD\b`, text: 'Output is right, because this card sends each frame the moment the tail moves, so the ring is never full. A real card sends later: test the DD bit of the descriptor at the tail, and return -1 if it is clear.'},
      {file: 'kernel/e1000.c', source: String.raw`${TX}(?=${IN}${UNLOCK}${IN}${UNLOCK})`, text: 'Output is right, because here the ring is never full. But when it is, `e1000_transmit()` returns -1, and the lock must be let go on that way out too: `release(&e1000_lock);` before `return -1;`.'},
      {file: 'kernel/e1000.c', source: String.raw`${TX}${IN}\.\s*status\s*=\s*0\s*;`, text: 'Output is right, because this card sets DD again for each frame it sends. Still, clear the descriptor\u2019s `status` before you give it to the card, so that DD says again when the card has sent this frame.'},
      {file: 'kernel/e1000.c', source: String.raw`${TX}${IN}__sync_synchronize\s*\(\s*\)\s*;\s*${TDT}`, text: 'Output is right, because this machine\u2019s processor does each store in order. Still, put `__sync_synchronize();` just before the store to the tail, so that the descriptor is whole before the card can see it.'},
      {file: 'kernel/e1000.c', source: String.raw`${RX}${IN}\b(?:while|for)\s*\(`, text: 'Output is right, because this card interrupts for each frame at once. A real card may have written more than one frame by the time it interrupts: take them in a loop, until a descriptor\u2019s DD bit is clear.'},
      {file: 'kernel/e1000.c', source: String.raw`${RX}${IN}\bnet_rx\s*\([^;]*\.\s*length\b`, text: 'Output is right, because `net_rx()` reads the frame\u2019s length from its own headers. Still, give it the length that the card wrote: `rx_ring[i].length`.'},
    ],
    hints: [
      {stage: 'kernel', message: 'undeclared|not declared|unknown', text: 'The compiler does not know a name. The rings are `tx_ring` and `rx_ring`, their buffers `tx_bufs` and `rx_bufs`, the registers `regs[E1000_TDT]` and `regs[E1000_RDT]`, and the bits `E1000_TXD_STAT_DD`, `E1000_TXD_CMD_EOP`, `E1000_TXD_CMD_RS` and `E1000_RXD_STAT_DD`.'},
      {stage: 'run', command: 'arp 10.0.2.15', file: 'kernel/e1000.c', source: lacks(RX, String.raw`\bnet_rx\s*\(`), text: 'The host asked, and no reply came: no frame reached the rest of the kernel. The card wrote the question into the receive ring, but `e1000_recv()` does not take it yet. Write its loop.'},
      {stage: 'run', command: 'arp 10.0.2.15', file: 'kernel/e1000.c', source: lacks(TX, TDT), text: 'The host asked, and no reply came: xv6 made the reply, but it never left. `e1000_transmit()` must give the descriptor to the card by moving the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`.'},
      {stage: 'run', command: 'arp 10.0.2.15', file: 'kernel/e1000.c', source: String.raw`${RX}${IN}\bint\s+\w+\s*=\s*\(?\s*regs\s*\[\s*E1000_RDT\s*\]\s*\)?\s*;`, text: 'The host asked, and no reply came. `e1000_recv()` looks at the descriptor at the tail, and the card never fills that one. Take the one after it: `(regs[E1000_RDT] + 1) % RX_RING_SIZE`.'},
      {stage: 'run', command: 'arp 10.0.2.15', file: 'kernel/e1000.c', source: String.raw`${TX}${IN}${TDT}[^;]*;${IN}\bmemmove\s*\(`, text: 'The host asked, and no reply came. `e1000_transmit()` moves the tail before it fills the descriptor, and the card sends that descriptor at that moment, as it was. Fill it first, and move the tail last.'},
      {stage: 'run', command: 'arp 10.0.2.15', file: 'kernel/e1000.c', source: String.raw`${RX}${IN}\bint\s+\w+\s*=\s*\(?\s*regs\s*\[\s*E1000_RDT\s*\]\s*\+\s*1\s*\)?\s*;`, text: 'The host asked, and no reply came. The receive tail starts at 15, so `regs[E1000_RDT] + 1` is 16: there is no descriptor 16. After 15 comes 0: `% RX_RING_SIZE`.'},
      {stage: 'run', command: 'ping 10.0.2.15', file: 'kernel/e1000.c', source: lacks(RX, RDT), text: 'The question got a reply, and a ping did not. `e1000_recv()` never gives a descriptor back, so it looks at the first one again and again. Store `i` in `regs[E1000_RDT]` once the frame is taken.'},
      {stage: 'run', command: 'ping 10.0.2.15', out: 'seq 16\\n$', file: 'kernel/e1000.c', source: String.raw`${TX}${IN}\.\s*cmd\s*=(?![^;]*\bE1000_TXD_CMD_RS\b)[^;]*;`, text: 'Sixteen frames went out, then no more: the 17th send found the ring full. The card sets DD in a descriptor that it has sent only when `cmd` asks it to report: add `E1000_TXD_CMD_RS` to `cmd`.'},
      {stage: 'run', command: 'ping 10.0.2.15', out: 'seq 16\\n$', file: 'kernel/e1000.c', source: String.raw`${TX}(?!${IN}${TDT}[^;]*${WRAP('TX_RING_SIZE')})`, text: 'Sixteen frames went out, then no more. After descriptor 15, the tail went to 16, and the ring has no place 16. After 15 comes 0: `(i + 1) % TX_RING_SIZE`.'},
      {stage: 'run', command: 'ping 10.0.2.15', out: 'seq 16\\n$', text: 'Sixteen frames went out, then no more: after once round the ring, `e1000_transmit()` found no descriptor that it could use. Set `cmd` to `E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS`, so that the card sets DD, and move the tail with `% TX_RING_SIZE`.'},
      {stage: 'run', command: 'ping 10.0.2.15', out: 'seq 2\\n', text: 'The ping with 1,000 bytes got no reply, or a cut one. Copy all `len` bytes, and set the descriptor\u2019s `length` to `len`.'},
      {stage: 'endless', command: 'echo hi', file: 'kernel/e1000.c', source: lacks(RX, String.raw`\bE1000_RXD_STAT_DD\b`), text: 'Every ping got a reply, then `echo hi` never ended: the kernel is stuck in the loop of `e1000_recv()`, in the interrupt. Nothing stops it: stop at a descriptor whose DD bit, `E1000_RXD_STAT_DD`, is clear, as the card has not written a frame there.'},
      {stage: 'endless', command: 'echo hi', file: 'kernel/e1000.c', source: lacks(RX, String.raw`\.\s*status\s*=\s*0\s*;`), text: 'Every ping got a reply, then `echo hi` never ended. After 16 frames the loop came round to descriptors whose DD bit was still set from the time before, and took them again and again, in the interrupt. Clear each descriptor\u2019s `status` before you give it back.'},
      {stage: 'endless', command: 'echo hi', text: '`echo hi` never ended: the kernel may be stuck in `e1000_recv()`. The loop must stop at a descriptor whose DD bit is clear, and clear `status` of each one that it takes.'},
      {stage: 'run', text: 'A frame got no reply. Send: fill the descriptor at the tail, then move the tail past it, `% TX_RING_SIZE`. Receive: take the descriptor after the tail, clear its `status`, and store `i` in the tail.'},
      {stage: 'boot', text: 'It did not reach the shell. Look at the loop of `e1000_recv()`: it must stop at a descriptor whose DD bit is clear. And `e1000_transmit()` must let go of `e1000_lock` on each way out.'},
      {stage: 'panic', message: '^acquire', text: 'The kernel stopped in `acquire`: `e1000_lock` was taken while it was held. Let it go on each way out of `e1000_transmit()`, also before `return -1;`.'},
      {stage: 'panic', text: 'The kernel stopped. Read the function and the line in Output. The index of a descriptor must be one of 0 to 15: `% TX_RING_SIZE` and `% RX_RING_SIZE`.'},
    ],
    solution: {
      why: 'To send, the driver fills the descriptor at the tail and moves the tail past it; to receive, it takes the descriptor after the tail and gives it back by moving the tail to it. DD says on both rings that the card is done.',
      changes: {'kernel/e1000.c': [[SEND_GIVEN, SEND_ANSWER], [RECV_GIVEN, RECV_ANSWER]]},
    },
    pass: 'The driver and the card take turns along both rings: every frame went out, and every frame that came in was taken.',
  },
};
