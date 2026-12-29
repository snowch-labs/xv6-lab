// SPDX-License-Identifier: MIT
// Lesson 16.1: the card's registers are where the kernel puts them, once it lets the card answer.
// pci_init() stores the address in BAR0; the card answers there only once bit 1 (memory) of its
// command register is on, and it may use RAM itself only with bit 2 (bus master).
import {BAR, ARP} from './parts.mjs';

// The fix: the command register with the memory bit alone.
const given = `    // registers at E1000_REGS
    config[4] = E1000_REGS;
    __sync_synchronize();
    // the command register
    config[1] = (1 << 1);
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
`;
// The store to the command register, with the memory bit alone.
// ... with BAR0 still stored.
const MEMORY_ONLY = String.raw`(?<![^])(?=[^]*\bconfig\s*\[\s*4\s*\]\s*=\s*E1000_REGS\s*;)[^]*\bconfig\s*\[\s*1\s*\]\s*=\s*\(?\s*(?:1\s*<<\s*1|2|0x2)\s*\)?\s*;`;

export default {
  id: 'card-bus',
  title: 'The card on the bus',
  objective: 'Say where a network card\u2019s registers are, and when it answers there.',
  intro: [
    'The machine\u2019s network card sends and receives frames: runs of bytes on a wire, here to one other machine, the host. The card sits on a PCI bus, which is where a computer\u2019s cards plug in. Each card on the bus has a few registers at a fixed address, its configuration: `pci_init()` in `kernel/pci.c` reads the first one, finds the card\u2019s number, 0x100e8086 (Intel\u2019s 82540EM, often called the E1000), and calls them `config`.',
    'The registers that a driver uses have no address yet: software chooses one. On most computers the firmware does it before the kernel starts; on this machine `pci_init()` does it. These lines stand in for the end of `pci_init()`. Line 2 stores that address, `E1000_REGS` (0x40000000), in the card\u2019s BAR0. Lines 5 and 8 load the same register of the card before and after line 7 stores into its command register.',
    {strong: 'The C here:', text: '`r[0x5400/4]` is the card\u2019s register at byte 0x5400: `r` points to registers of 4 bytes, so the index is the byte offset divided by 4. `%x` prints a number in hex. `1<<1` is bit 1, 2, and `1<<2` is bit 2, 4.'},
  ],
  focus: [5, 7, 8],
  program: `    // registers at E1000_REGS
    config[4] = E1000_REGS;
    volatile uint32 *r =
      (uint32 *)E1000_REGS;
    printf("%x\\n", r[0x5400/4]);
    // memory, bus master
    config[1] = (1<<1) | (1<<2);
    printf("%x\\n", r[0x5400/4]);
    e1000_init((uint32 *)r);
`,
  kernel: {file: 'kernel/pci.c', from: BAR, commands: [], limit: 100, boot: true},
  output: true,
  question: {
    text: 'xv6 starts with these lines. The register at 0x5400 holds part of the card\u2019s own hardware address. What do lines 5 and 8 print?',
    choices: [
      {value: 'A', label: 'The same number twice: line 2 already put the registers at 0x40000000',
        mistake: 'Telling a card where its registers go is enough',
        head: 'You chose A, but line 5 printed 0.',
        text: 'Line 2 said where the registers go, but the card did not answer there until line 7 turned on its memory bit.'},
      {value: 'B', output: '0\n12005452', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'Before line 7 the card did not answer at 0x40000000, and the load gave 0. After it, the card answered with its register.'},
      {value: 'C', label: '0 twice: the register is empty until `e1000_init()` sets the card up',
        mistake: 'A card\u2019s registers hold nothing until its driver sets it up',
        head: 'You chose C, but line 8 printed 12005452.',
        text: 'The card fills that register itself as it starts, before any driver runs. Line 7 only let it answer.'},
    ],
    none: {head: 'Line 5 printed 0, and line 8 printed 12005452.',
      text: 'Before line 7 the card did not answer at 0x40000000, and the load gave 0. After it, the card answered with its register.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output.',
  why: [
    'Line 2 told the card where its registers go, but a PCI card answers at those addresses only while bit 1 of its command register, memory, is on. At line 5 it was off. No device answered the load, and on this machine such a load gives 0 (a real PCI bus gives all ones, 0xffffffff).',
    'Line 7 turned memory on, and line 8 found the register at 0x40000000 + 0x5400. The card filled it itself as it started, from a small memory chip of its own, before any driver ran.',
    '0x12005452 holds the first four bytes of the card\u2019s hardware address, from the low byte up: 52, 54, 00 and 12. The register after it holds the last two, 34 and 56. So the card is 52:54:00:12:34:56, and `e1000_init()` reads both registers to tell the rest of the kernel.',
    'Line 7 also set bit 2, bus master. It lets the card load and store in RAM by itself, as the disk does in lesson {disk}. The frames that the card sends and receives are in RAM, so without bus master it sends and receives nothing.',
    {table: {head: ['Register', 'What it holds'], rows: [
      ['`config[0]`', 'the card\u2019s number, and its maker\u2019s'],
      ['`config[1]`', 'command: bit 1 memory, bit 2 bus master'],
      ['`config[4]`', 'BAR0: where the card\u2019s registers go'],
      ['`r[0x5400/4]`', 'its hardware address, first 4 bytes'],
    ]}},
  ],
  tries: ['Add `printf("%x\\n", config[4]);` after line 2. Guess first: does BAR0 give back 0x40000000?'],
  takeaway: 'A PCI card\u2019s registers are where software puts them, in BAR0 (here the kernel), and the card answers there only once its command register lets it. Bus master lets the card use RAM by itself.',
  fix: {
    lang: 'c',
    focus: [5],
    goal: ['These lines are the end of `pci_init()`. With them, xv6 starts, and `e1000_init()` reads the card\u2019s hardware address. But when the host asks "who has 10.0.2.15?", the address of xv6, no reply comes. Mend them, so that xv6 answers. The page lets the host ask; Output shows:', {code: ARP}],
    program: given,
    lab: {file: 'kernel/pci.c', from: BAR, commands: [{arp: {}}], limit: 100, expect: [ARP],
      hints: [
        {stage: 'run', file: 'kernel/pci.c', source: MEMORY_ONLY, text: 'The host asked, and no reply came. The card answers at its registers now. But the question and the reply both pass through RAM: the card must store the question in the receive ring, and load the reply from the transmit ring, by itself. Which bit of the command register lets it?',
          more: 'Bit 2, bus master, lets the card use RAM: store `(1 << 1) | (1 << 2)` in `config[1]`.'},
        {stage: 'run', text: 'The host asked, and no reply came. Store where the registers go in BAR0, `config[4] = E1000_REGS;`, and both bits in the command register: memory, `1 << 1`, so that the card answers at its registers, and bus master, `1 << 2`, so that it can use RAM: `config[1] = (1 << 1) | (1 << 2);`.'},
        {stage: 'boot', text: 'It did not reach the shell. Store `E1000_REGS` in `config[4]`, then `(1 << 1) | (1 << 2)` in `config[1]`, then call `e1000_init()`.'},
        {stage: 'panic', text: 'The kernel stopped. Store `E1000_REGS` in `config[4]`, then `(1 << 1) | (1 << 2)` in `config[1]`, then call `e1000_init()`.'},
      ]},
    solution: {change: [['    config[1] = (1 << 1);\n', '    config[1] =\n      (1 << 1) | (1 << 2);\n']],
      why: 'Bus master lets the card load the frame to send from RAM, and store the frames that it receives there.'},
    pass: 'The card answers at its registers, and it can use RAM: the reply went out.',
  },
};
