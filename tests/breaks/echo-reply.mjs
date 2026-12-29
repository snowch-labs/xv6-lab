// SPDX-License-Identifier: MIT
// The breaks of lesson 17.4's answer beyond the ones that every lesson gets.
// Each break is [name, ...[old text, new text]], applied in order; one whose old texts are not all there is left out.
const edited = (answer, list) => list.filter(([, ...pairs]) => pairs.every(([from]) => answer.includes(from)))
  .map(([name, ...pairs]) => [name, pairs.reduce((text, [from, to]) => text.replace(from, to), answer)]);

const TYPE = '  icmp->type = ICMP_ECHOREPLY;\n', ZERO = '  icmp->sum = 0;\n', SUM = '  icmp->sum = in_cksum(\n    (uint8 *)icmp, n);\n';
export default answer => edited(answer, [
  ['as given: no type', [TYPE, '']],
  ['type after the checksum', [TYPE, ''], [SUM, SUM + TYPE]],
  ['type 0', [TYPE, '  icmp->type = 0;\n']],
  ['type left a request', [TYPE, '  icmp->type = ICMP_ECHOREQUEST;\n']],
  ['type 8 - 8', [TYPE, '  icmp->type -= 8;\n']],
  ['the sum over the header alone', [SUM, '  icmp->sum = in_cksum(\n    (uint8 *)icmp, sizeof(struct icmp));\n']],
  ['no sum = 0', [ZERO, '']],
  ['no new checksum', [SUM, '']],
  ['no type, and no sum = 0', [TYPE, ''], [ZERO, '']],
  ['reply() added', [SUM, SUM + '  reply(eth, len);\n']],
]);
