// SPDX-License-Identifier: MIT
// The breaks of the Chapter 16 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const E = 'kernel/e1000.c';
const LOCK = '  acquire(&e1000_lock);\n\n  // the next descriptor to fill\n';
const FULL = '  if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){\n    // the card has not sent it yet\n    release(&e1000_lock);\n    return -1;\n  }\n';
const COPY = '  memmove(tx_bufs[i], buf, len);\n', LEN = '  tx_ring[i].length = len;\n';
const CMD = '  tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;\n', TXSTATUS = '  tx_ring[i].status = 0;\n';
const TAIL = '  regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;\n', SYNC = '  __sync_synchronize();\n\n  // give it to the card\n';
const END = '  release(&e1000_lock);\n  return 0;\n';
const PICK = '    int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;\n';
const DD = '    if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)\n      break;\n';
const RX = '    net_rx(rx_bufs[i], rx_ring[i].length);\n';
const RXSTATUS = '    rx_ring[i].status = 0;\n', GIVE = '    regs[E1000_RDT] = i;\n';

export default (answer, given) => [
  ['only send written', edit(answer, E, answer[E].slice(answer[E].indexOf('  while(1){\n    // the next that the card fills'), answer[E].indexOf('    regs[E1000_RDT] = i;\n  }\n') + 28), given[E].slice(given[E].indexOf('  // Take each frame'), given[E].indexOf('the descriptor back.\n') + 21))],
  ['only receive written', edit(answer, E, answer[E].slice(answer[E].indexOf(LOCK), answer[E].indexOf(END) + END.length), given[E].slice(given[E].indexOf('  // Take e1000_lock.'), given[E].indexOf('and return 0.\n') + 14))],
  // Send.
  ['no lock', edit(edit(edit(answer, E, LOCK, '  // the next descriptor to fill\n'), E, END, '  return 0;\n'), E, '    release(&e1000_lock);\n    return -1;\n', '    return -1;\n')],
  ['no release before return -1', edit(answer, E, '    release(&e1000_lock);\n    return -1;\n', '    return -1;\n')],
  ['no release at the end', edit(answer, E, END, '  return 0;\n')],
  ['no ring-full test', edit(answer, E, FULL, '')],
  ['ring-full test turned round', edit(answer, E, '  if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){\n', '  if((tx_ring[i].status & E1000_TXD_STAT_DD) != 0){\n')],
  ['the descriptor after the tail', edit(answer, E, '  int i = regs[E1000_TDT];\n', '  int i = (regs[E1000_TDT] + 1) % TX_RING_SIZE;\n')],
  ['the descriptor at the head', edit(answer, E, '  int i = regs[E1000_TDT];\n', '  int i = regs[E1000_TDH];\n')],
  ['no copy', edit(answer, E, COPY, '')],
  ['no length', edit(answer, E, LEN, '')],
  ['length 60', edit(answer, E, LEN, '  tx_ring[i].length = 60;\n')],
  ['cmd without RS', edit(answer, E, CMD, '  tx_ring[i].cmd = E1000_TXD_CMD_EOP;\n')],
  ['cmd without EOP', edit(answer, E, CMD, '  tx_ring[i].cmd = E1000_TXD_CMD_RS;\n')],
  ['no status = 0 in send', edit(answer, E, TXSTATUS, '')],
  ['no sync in send', edit(answer, E, SYNC, '\n  // give it to the card\n')],
  ['no tail', edit(answer, E, TAIL, '')],
  ['tail without %', edit(answer, E, TAIL, '  regs[E1000_TDT] = i + 1;\n')],
  ['tail & (TX_RING_SIZE - 1)', edit(answer, E, TAIL, '  regs[E1000_TDT] = (i + 1) & (TX_RING_SIZE - 1);\n')],
  ['tail at i', edit(answer, E, TAIL, '  regs[E1000_TDT] = i;\n')],
  ['tail before the copy', edit(edit(answer, E, TAIL, ''), E, COPY, TAIL + COPY)],
  // Receive.
  ['if for while', edit(edit(answer, E, '  while(1){\n    // the next that the card fills\n', '  {\n    // the next that the card fills\n'), E, DD, '    if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)\n      return;\n')],
  ['the one at the tail', edit(answer, E, PICK, '    int i = regs[E1000_RDT];\n')],
  ['after the tail, without %', edit(answer, E, PICK, '    int i = regs[E1000_RDT] + 1;\n')],
  ['by the head', edit(answer, E, PICK, '    int i = regs[E1000_RDH];\n')],
  ['no DD test', edit(answer, E, DD, '')],
  ['net_rx of BUFSZ bytes', edit(answer, E, RX, '    net_rx(rx_bufs[i], BUFSZ);\n')],
  ['no net_rx', edit(answer, E, RX, '')],
  ['no status = 0 in receive', edit(answer, E, RXSTATUS, '')],
  ['no store to the receive tail', edit(answer, E, GIVE, '')],
  ['receive tail one past', edit(answer, E, GIVE, '    regs[E1000_RDT] = (i + 1) % RX_RING_SIZE;\n')],
  // From the first review.
  ['length BUFSZ', edit(answer, E, LEN, '  tx_ring[i].length = BUFSZ;\n')],
  ['no copy: the descriptor points at buf', edit(answer, E, COPY, '  tx_ring[i].addr = (uint64)buf;\n')],
  ['receive tail moved before net_rx', edit(edit(answer, E, RX, ''), E, GIVE, GIVE + RX)],
  ['status cleared after the tail', edit(edit(answer, E, TXSTATUS, ''), E, TAIL, TAIL + TXSTATUS)],
  ['i declared, then assigned', edit(answer, E, '  int i = regs[E1000_TDT];\n', '  int i;\n  i = regs[E1000_TDT];\n')],
  ['release without acquire', edit(answer, E, LOCK, '  // the next descriptor to fill\n')],
  ['acquire after the load of the tail', edit(edit(answer, E, LOCK, '  // the next descriptor to fill\n'), E, '  int i = regs[E1000_TDT];\n', '  int i = regs[E1000_TDT];\n  acquire(&e1000_lock);\n')],
  ['DD tested with & 1', edit(answer, E, '  if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){\n', '  if((tx_ring[i].status & 1) == 0){\n')],
  ['net_rx of 60 bytes', edit(answer, E, RX, '    net_rx(rx_bufs[i], 60);\n')],
];
