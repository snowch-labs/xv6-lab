// SPDX-License-Identifier: MIT
// The breaks of lesson 16.2's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const TAIL = '  regs[E1000_TDT] =\n    (i + 1) % TX_RING_SIZE;\n';
export default answer => edited(answer, [
  ['tail without % TX_RING_SIZE', [TAIL, '  regs[E1000_TDT] = i + 1;\n']],
  ['tail & 15', [TAIL, '  regs[E1000_TDT] = (i + 1) & 15;\n']],
  ['tail at i', [TAIL, '  regs[E1000_TDT] = i;\n']],
  ['tail two ahead', [TAIL, '  regs[E1000_TDT] =\n    (i + 2) % TX_RING_SIZE;\n']],
  ['tail into the head, TDH', [TAIL, '  regs[E1000_TDH] =\n    (i + 1) % TX_RING_SIZE;\n']],
  ['tail before the sync', ['  __sync_synchronize();\n  // then give it to the card\n' + TAIL, '  // then give it to the card\n' + TAIL + '  __sync_synchronize();\n']],
  ['tail after the length', ['  tx_ring[i].length = len;\n', '  tx_ring[i].length = len;\n' + TAIL]],
  ['no sync', ['  __sync_synchronize();\n', '']],
  ['no copy', ['  memmove(tx_bufs[i], buf, len);\n', '']],
  ['length 60', ['  tx_ring[i].length = len;\n', '  tx_ring[i].length = 60;\n']],
  ['no length', ['  tx_ring[i].length = len;\n', '']],
  ['cmd without EOP', ['    E1000_TXD_CMD_EOP |\n    E1000_TXD_CMD_RS;\n', '    E1000_TXD_CMD_RS;\n']],
  ['cmd without RS', ['    E1000_TXD_CMD_EOP |\n    E1000_TXD_CMD_RS;\n', '    E1000_TXD_CMD_EOP;\n']],
  ['length BUFSZ', ['  tx_ring[i].length = len;\n', '  tx_ring[i].length = BUFSZ;\n']],
  ['status cleared after the tail', ['  tx_ring[i].status = 0;\n  __sync_synchronize();\n  // then give it to the card\n' + TAIL, '  __sync_synchronize();\n  // then give it to the card\n' + TAIL + '  tx_ring[i].status = 0;\n']],
  ['status = DD', ['  tx_ring[i].status = 0;\n', '  tx_ring[i].status =\n    E1000_TXD_STAT_DD;\n']],
]);
