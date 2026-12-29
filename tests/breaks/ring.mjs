// SPDX-License-Identifier: MIT
// The breaks of lesson 10.4's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const TEST = '    if(uart_tx_w == uart_tx_r +\n       UART_TX_BUF_SIZE){\n';
export default answer => edited(answer, [
  ['32 for the size', [TEST, '    if(uart_tx_w == uart_tx_r + 32){\n']],
  ['w - r', [TEST, '    if(uart_tx_w - uart_tx_r ==\n       UART_TX_BUF_SIZE){\n']],
  ['>=', [TEST, '    if(uart_tx_w >= uart_tx_r +\n       UART_TX_BUF_SIZE){\n']],
  ['one less', [TEST, '    if(uart_tx_w == uart_tx_r +\n       UART_TX_BUF_SIZE - 1){\n']],
  ['r and w the other way', [TEST, '    if(uart_tx_r == uart_tx_w +\n       UART_TX_BUF_SIZE){\n']],
  ['never full', [TEST, '    if(0){\n']],
  ['% for the place left out', ['      uart_tx_buf[uart_tx_w %\n        UART_TX_BUF_SIZE] = c;\n', '      uart_tx_buf[uart_tx_w] = c;\n']],
  ['w not counted', ['      uart_tx_w += 1;\n', '']],
  ['no uartstart', ['      uartstart();\n', '']],
  ['no release', ['      release(&uart_tx_lock);\n', '']],
]);
