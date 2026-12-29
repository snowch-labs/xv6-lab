// SPDX-License-Identifier: MIT
// The breaks of lesson 17.3's answer beyond the ones that every lesson gets.
// Each break is [name, ...[old text, new text]], applied in order; one whose old texts are not all there is left out.
const edited = (answer, list) => list.filter(([, ...pairs]) => pairs.every(([from]) => answer.includes(from)))
  .map(([name, ...pairs]) => [name, pairs.reduce((text, [from, to]) => text.replace(from, to), answer)]);

const ZERO = '  ip->ip_sum = 0;\n', SUM = '  ip->ip_sum = in_cksum(\n    (uint8 *)ip, hlen);\n', TTL = '  ip->ip_ttl = 64;\n';
export default answer => edited(answer, [
  ['as given: no ip_sum = 0', [ZERO, '']],
  ['ip_sum = 0 after the sum', [ZERO + SUM, SUM + ZERO]],
  ['TTL after the sum', [TTL, ''], [SUM, SUM + TTL]],
  ['no TTL', [TTL, '']],
  ['TTL 128', [TTL, '  ip->ip_ttl = 128;\n']],
  ['no new checksum', [SUM, '']],
  ['TTL 0x40', [TTL, '  ip->ip_ttl = 0x40;\n']],
  ['through a variable', [SUM, '  uint16 c = in_cksum(\n    (uint8 *)ip, hlen);\n  ip->ip_sum = c;\n']],
  ['through a variable, no ip_sum = 0', [ZERO, ''], [SUM, '  uint16 c = in_cksum(\n    (uint8 *)ip, hlen);\n  ip->ip_sum = c;\n']],
  ['through a variable, TTL after it', [TTL, ''], [SUM, '  uint16 c = in_cksum(\n    (uint8 *)ip, hlen);\n  ip->ip_sum = c;\n' + TTL]],
  ['no checksum lines at all', [ZERO, ''], [SUM, '']],
  ['the sum over sizeof(struct ip)', [SUM, '  ip->ip_sum = in_cksum(\n    (uint8 *)ip, sizeof(struct ip));\n']],
  ['the sum over 10 bytes', [SUM, '  ip->ip_sum = in_cksum(\n    (uint8 *)ip, 10);\n']],
  ['ip_sum = 0 first of all', [ZERO, ''], ['  uint32 from = ip->ip_src;\n', ZERO + '  uint32 from = ip->ip_src;\n']],
  ['addresses not swapped', ['  ip->ip_dst = from;\n', '']],
  ['the swap without from', ['  ip->ip_dst = from;\n', '  ip->ip_dst = ip->ip_src;\n']],
]);
