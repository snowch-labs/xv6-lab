// SPDX-License-Identifier: MIT
// Lesson 16.4: the card interrupts for the causes that the driver put in IMS, and holds its line up
// until the driver clears them in ICR.
import {INTR, CAUSES, ARP, ping} from './parts.mjs';

// The fix: the end of e1000_init(), with the cause of a frame sent, not received.
const given = `  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_TXDW;
`;
// The mask as the learner writes it, without the cause of a frame received.
const NO_RXT0 = String.raw`\bregs\s*\[\s*E1000_IMS\s*\]\s*=(?![^;]*\bE1000_ICR_RXT0\b)[^;]*;`;

export default {
  id: 'card-interrupt',
  title: 'The card\u2019s interrupt',
  objective: 'Say when the card interrupts, and what the driver must do so that it stops.',
  intro: [
    'The card interrupts the kernel when a frame has come. It has two registers for this. The driver stores into IMS, "interrupt mask set", the causes that may interrupt: `e1000_init()` puts there RXT0, a frame was received. When a cause happens, the card sets its bit in ICR, "interrupt cause read", and raises its line to the interrupt controller, the PLIC, as IRQ 33.',
    'The PLIC passes it on, and `devintr()` calls `e1000_intr()`. These lines stand in for its body. xv6 first stores all ones into ICR. Here it does not: line 1 stands in for that store. Line 3 takes each frame that came in.',
  ],
  focus: [1, 3],
  program: `  // ICR is left as it is
  // take the frames
  e1000_recv();
`,
  kernel: {file: 'kernel/e1000.c', from: INTR, commands: [{arp: {wait: 5}}, 'echo hi'], limit: 40},
  output: true,
  question: {
    text: 'The page lets the host ask "who has 10.0.2.15?". Then it types `echo hi` at xv6\u2019s shell. What happens?',
    choices: [
      {value: 'A', label: 'The reply, then `hi`: `devintr()` told the PLIC that the interrupt was handled',
        mistake: 'Telling the interrupt controller is enough to end a device\u2019s interrupt',
        head: 'You chose A, but `echo hi` never ended.',
        text: 'The PLIC was told, but the card\u2019s line was still up, so the PLIC gave the kernel the same interrupt again, at once, and again.'},
      {value: 'B', output: ARP, right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The reply went out. But the cause stayed in ICR, so the card kept its line up, and the kernel took its interrupt again and again. The shell never ran.'},
      {value: 'C', label: 'The reply, then `hi`, but the card interrupts no more: its cause is still set',
        mistake: 'A device interrupts once, when a cause first appears',
        head: 'You chose C, but `echo hi` never ended.',
        text: 'The card does not interrupt once and wait. Its line stays up while a cause in ICR is set and in the mask.'},
    ],
    none: {head: 'The reply went out, and `echo hi` never ended.',
      text: 'The cause stayed in ICR, so the card kept its line up, and the kernel took its interrupt again and again. The shell never ran.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, lets the host ask, and types `echo hi`. Then read Output, and how the run ended.',
  why: [
    'The frame came, the card set RXT0 in ICR and raised its line. The kernel took the interrupt, line 3 took the frame, and `net_rx()` sent the reply. Then `devintr()` told the PLIC that the interrupt was handled (lesson {controller}).',
    'But the card\u2019s line was still up: RXT0 was still set in ICR. A line that stays up while its cause stays is called a level interrupt. So the PLIC gave the kernel IRQ 33 again at once, and again. The kernel did nothing else, and the shell never ran `echo hi`.',
    'xv6 stores all ones into ICR first: a store of 1s clears those bits, and so does a load of ICR. Then the line goes down. A frame that comes while the loop runs sets RXT0 again, so it makes a new interrupt, and is not missed.',
    'At an interrupt for a frame, ICR here holds 0x82: bit 7, RXT0, and bit 1, which says that the transmit ring is empty. Bit 1 is not in the mask, so it alone would not interrupt.',
  ],
  tries: ['Write `uint32 c = regs[E1000_ICR];` in line 1. Guess first: does a load of ICR clear it too?'],
  takeaway: 'A card interrupts for the causes that its driver put in the mask, and holds its line up until the driver clears them, here in ICR.',
  fix: {
    lang: 'c',
    focus: [5, 6],
    goal: ['These lines are the end of `e1000_init()`. `E1000_ICR_TXDW` is the cause "a frame was sent", and `E1000_ICR_RXT0` the cause "a frame was received". With these lines, the host asks "who has 10.0.2.15?", and no reply comes. Mend them. The page lets the host ask, then ping xv6 once; Output shows:', {code: `${ARP}\n${ping(1)}`}],
    program: given,
    lab: {file: 'kernel/e1000.c', from: CAUSES, commands: [{arp: {wait: 5}}, {ping: {wait: 5}}], limit: 100, expect: [ARP, ping(1)],
      require: [
        {file: 'kernel/e1000.c', source: String.raw`\bregs\s*\[\s*E1000_IMS\s*\]\s*=[^;]*(?:\bE1000_ICR_RXT0\b|\b0x80\b)`, text: 'Output is right here. But ask for the cause that the driver handles by its name: `regs[E1000_IMS] = E1000_ICR_RXT0;`. A cause that no code looks at would interrupt for nothing.'},
      ],
      hints: [
        {stage: 'run', command: 'arp 10.0.2.15', file: 'kernel/e1000.c', source: NO_RXT0, text: 'The host asked, and no reply came. The card put the question in the receive ring, but it interrupts only for the causes in IMS. xv6 sends nothing until it has received. Which cause should interrupt?',
          more: 'Put the cause of a frame received in IMS: `regs[E1000_IMS] = E1000_ICR_RXT0;`.'},
        {stage: 'run', text: 'Not every frame got a reply. The card must interrupt when a frame was received: `regs[E1000_IMS] = E1000_ICR_RXT0;`.'},
        {stage: 'endless', text: 'A step never ended. Store only the cause of a frame received in IMS: `regs[E1000_IMS] = E1000_ICR_RXT0;`.'},
        {stage: 'boot', text: 'It did not reach the shell. Store the cause of a frame received in IMS: `regs[E1000_IMS] = E1000_ICR_RXT0;`.'},
        {stage: 'panic', text: 'The kernel stopped. Store the cause of a frame received in IMS: `regs[E1000_IMS] = E1000_ICR_RXT0;`.'},
      ]},
    solution: {change: [['    E1000_ICR_TXDW;\n', '    E1000_ICR_RXT0;\n']],
      why: 'xv6 takes frames when the card interrupts, so the card must interrupt when a frame was received.'},
    pass: 'The card interrupts for each frame received, and the driver takes it.',
  },
};
