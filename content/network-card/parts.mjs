// SPDX-License-Identifier: MIT
// What the kernel lessons of Chapter 16 share: xv6's lines in kernel/pci.c and kernel/e1000.c that a
// lesson's part stands in for, and the host's steps that drive the card. The course's copy is the
// same code in lines of at most 33 characters, with shorter comments.

// In pci_init() in kernel/pci.c: where the card's registers go, and the command register.
export const BAR = `    // BAR0 says where the card's registers are in physical memory.
    config[4] = E1000_REGS;
    __sync_synchronize();

    // Command register: answer at those addresses (memory), and use memory (bus master).
    config[1] = (1 << 1) | (1 << 2);
    __sync_synchronize();

    e1000_init((uint32 *)E1000_REGS);
`;

// In e1000_transmit() in kernel/e1000.c: fill the next descriptor, and give it to the card.
export const SEND = `  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();

  // Moving the tail gives the descriptor to the card.
  regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
`;

// The loop of e1000_recv() in kernel/e1000.c: take each frame that the card wrote, and give its
// descriptor back.
export const RECV = `  while(1){
    // The descriptor after the tail is the next that the card fills.
    int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
    if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
      break;

    net_rx(rx_bufs[i], rx_ring[i].length);

    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
`;

// The body of e1000_intr() in kernel/e1000.c.
export const INTR = `  // Clear the causes, so that the card can interrupt again.
  regs[E1000_ICR] = 0xffffffff;

  e1000_recv();
`;

// The end of e1000_init() in kernel/e1000.c: which causes interrupt.
export const CAUSES = `  // An interrupt for each frame received, at once.
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  regs[E1000_IMS] = E1000_ICR_RXT0;
`;

// What the host's steps show on the wire when xv6 answers.
export const ARP = 'host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56';
export const ASKED = 'host: ARP request: who has 10.0.2.15? tell 10.0.2.2';
export const ping = seq => `host: ping 10.0.2.2 > 10.0.2.15, id 1 seq ${seq}\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq ${seq}`;
export const PINGED = seq => `host: ping 10.0.2.2 > 10.0.2.15, id 1 seq ${seq}`;
