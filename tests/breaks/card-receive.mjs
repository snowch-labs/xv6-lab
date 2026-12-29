// SPDX-License-Identifier: MIT
// The breaks of lesson 16.3's answer beyond the ones that every lesson gets: the lines inside the loop.
import {edited} from './common.mjs';

const PICK = '    int i = (regs[E1000_RDT] + 1)\n            % RX_RING_SIZE;\n';
export default answer => edited(answer, [
  ['the one at the tail', [PICK, '    int i = regs[E1000_RDT];\n']],
  ['after the tail, without %', [PICK, '    int i = regs[E1000_RDT] + 1;\n']],
  ['after the tail, & 15', [PICK, '    int i = (regs[E1000_RDT] + 1)\n            & 15;\n']],
  ['by the head, RDH', [PICK, '    int i = regs[E1000_RDH];\n']],
  ['two after the tail', [PICK, '    int i = (regs[E1000_RDT] + 2)\n            % RX_RING_SIZE;\n']],
  ['no store to the tail', ['    regs[E1000_RDT] = i;\n', '']],
  ['tail moved one past', ['    regs[E1000_RDT] = i;\n', '    regs[E1000_RDT] =\n      (i + 1) % RX_RING_SIZE;\n']],
  ['no status = 0', ['    rx_ring[i].status = 0;\n', '']],
  ['no DD test', ['    if((rx_ring[i].status &\n        E1000_RXD_STAT_DD) == 0)\n      break;\n', '']],
  ['DD test turned round', ['        E1000_RXD_STAT_DD) == 0)\n', '        E1000_RXD_STAT_DD) != 0)\n']],
  ['no net_rx', ['    net_rx(rx_bufs[i],\n           rx_ring[i].length);\n', '']],
  ['net_rx of BUFSZ bytes', ['           rx_ring[i].length);\n', '           BUFSZ);\n']],
  ['tail moved before net_rx', ['    net_rx(rx_bufs[i],\n           rx_ring[i].length);\n    rx_ring[i].status = 0;\n    __sync_synchronize();\n    regs[E1000_RDT] = i;\n', '    rx_ring[i].status = 0;\n    __sync_synchronize();\n    regs[E1000_RDT] = i;\n    net_rx(rx_bufs[i],\n           rx_ring[i].length);\n']],
]);
