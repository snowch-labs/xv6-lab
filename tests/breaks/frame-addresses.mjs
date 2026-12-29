// SPDX-License-Identifier: MIT
// The breaks of lesson 17.1's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const TO = '  memmove(eth->dhost, eth->shost,\n          ETHADDR_LEN);\n';
const FROM = '  memmove(eth->shost, local_mac,\n          ETHADDR_LEN);\n';
export default answer => edited(answer, [
  ['as the example: no "to"', [TO, '']],
  ['"to" from local_mac', [TO, '  memmove(eth->dhost, local_mac,\n          ETHADDR_LEN);\n']],
  ['"to" set to every card', [TO, '  memset(eth->dhost, 0xff,\n         ETHADDR_LEN);\n']],
  ['"from" left as it came', [FROM, '']],
  ['the two memmoves swapped', [TO + '  // from: this card\n' + FROM, '  // from: this card\n' + FROM + TO]],
  ['"to" kept in a copy first', [TO + '  // from: this card\n' + FROM, '  uint8 to[ETHADDR_LEN];\n  memmove(to, eth->shost, 6);\n' + FROM + '  memmove(eth->dhost, to, 6);\n']],
  ['6 for ETHADDR_LEN', [TO, '  memmove(eth->dhost, eth->shost, 6);\n']],
  ['swapped, and no e1000_transmit', [TO + '  // from: this card\n' + FROM + '  e1000_transmit((char *)eth,\n                 len);\n', '  // from: this card\n' + FROM + TO]],
  ['no e1000_transmit', ['  e1000_transmit((char *)eth,\n                 len);\n', '']],
]);
