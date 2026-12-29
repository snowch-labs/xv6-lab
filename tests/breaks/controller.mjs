// SPDX-License-Identifier: MIT
// The breaks of lesson 10.2's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const BITS = '    (1 << UART0_IRQ) |\n    (1 << VIRTIO0_IRQ);\n';
export default answer => edited(answer, [
  ['only the serial port', [BITS, '    (1 << UART0_IRQ);\n']],
  ['only the disk', [BITS, '    (1 << VIRTIO0_IRQ);\n']],
  ['numbers', [BITS, '    (1 << 10) | (1 << 1);\n']],
  ['hex', [BITS, '    0x402;\n']],
  ['every bit', [BITS, '    0xffffffff;\n']],
  ['+ for |', [BITS, '    (1 << UART0_IRQ) +\n    (1 << VIRTIO0_IRQ);\n']],
  ['shift by one too many', [BITS, '    (1 << (UART0_IRQ + 1)) |\n    (1 << VIRTIO0_IRQ);\n']],
  ['without brackets', [BITS, '    1 << UART0_IRQ | 1 << VIRTIO0_IRQ;\n']],
  ['the disk shift left out', [BITS, '    (1 << UART0_IRQ) |\n    VIRTIO0_IRQ;\n']],
  ['the serial port shift left out', [BITS, '    UART0_IRQ |\n    (1 << VIRTIO0_IRQ);\n']],
]);
