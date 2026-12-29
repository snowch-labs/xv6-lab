// SPDX-License-Identifier: MIT
// The breaks of lesson 18.1's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['sport without htons', ['  udp->sport = htons(sport);\n', '  udp->sport = sport;\n']],
  ['dport without htons', ['  udp->dport = htons(dport);\n', '  udp->dport = dport;\n']],
  ['both without htons', ['  udp->sport = htons(sport);\n  udp->dport = htons(dport);\n', '  udp->sport = sport;\n  udp->dport = dport;\n']],
  ['ntohs for htons', ['  udp->sport = htons(sport);\n  udp->dport = htons(dport);\n', '  udp->sport = ntohs(sport);\n  udp->dport = ntohs(dport);\n']],
  ['the length of the data only', ['    htons(sizeof(*udp) + n);\n', '    htons(n);\n']],
  ['the length without htons', ['  udp->ulen =\n    htons(sizeof(*udp) + n);\n', '  udp->ulen = sizeof(*udp) + n;\n']],
  ['both ports 7', ['  udp->sport = htons(sport);\n', '  udp->sport = htons(7);\n']],
  ['the port to 2000', ['  udp->dport = htons(dport);\n', '  udp->dport = htons(2000);\n']],
  ['a checksum of 1', ['  udp->sum = 0;', '  udp->sum = 1;']],
  ['only sport fixed', ['  udp->sport = htons(sport);\n  udp->dport = htons(dport);\n', '  udp->sport = htons(sport);\n  udp->dport = htons(sport);\n']],
  ['only dport fixed', ['  udp->sport = htons(sport);\n  udp->dport = htons(dport);\n', '  udp->sport = htons(dport);\n  udp->dport = htons(dport);\n']],
  ['on one line', ['  udp->sport = htons(sport);\n  udp->dport = htons(dport);\n', '  udp->sport = htons(sport); udp->dport = htons(dport);\n']],
]);
