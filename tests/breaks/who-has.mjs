// SPDX-License-Identifier: MIT
// The breaks of lesson 17.2's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const OP = '  arp->op = htons(ARP_OP_REPLY);\n';
export default answer => edited(answer, [
  ['htonl for htons', [OP, '  arp->op = htonl(ARP_OP_REPLY);\n']],
  ['ntohs for htons', [OP, '  arp->op = ntohs(ARP_OP_REPLY);\n']],
  ['2 in the wire\u2019s order by hand', [OP, '  arp->op = 0x0200;\n']],
  ['htons(2)', [OP, '  arp->op = htons(2);\n']],
  ['op left as the request\u2019s', [OP, '']],
  ['op set to a request', [OP, '  arp->op = htons(ARP_OP_REQUEST);\n']],
  ['sip without htonl', ['  arp->sip = htonl(local_ip);\n', '  arp->sip = local_ip;\n']],
  ['sha not set to local_mac', ['  memmove(arp->sha, local_mac,\n          ETHADDR_LEN);\n', '']],
  ['no reply()', ['  reply(eth, len);\n', '']],
]);
