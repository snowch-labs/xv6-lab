// SPDX-License-Identifier: MIT
// The breaks of the Chapter 17 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (files[file].split(from).length !== 2) throw Error(`${file}: not once: ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const N = 'kernel/net.c';
const OP = '  arp->op = htons(ARP_OP_REPLY);\n', SHA = '  memmove(arp->sha, local_mac, ETHADDR_LEN);\n', SIP = '  arp->sip = htonl(local_ip);\n';
const ARP_SEND = SIP + '  reply(eth, len);\n';
const TYPE = '  icmp->type = ICMP_ECHOREPLY;\n', ICMP_ZERO = '  icmp->sum = 0;\n', ICMP_SUM = '  icmp->sum = in_cksum((uint8 *)icmp, n);\n';
const FROM = '  uint32 from = ip->ip_src;\n', SRC = '  ip->ip_src = ip->ip_dst;\n', DST = '  ip->ip_dst = from;\n';
const TTL = '  ip->ip_ttl = 64;\n', IP_ZERO = '  ip->ip_sum = 0;\n', IP_SUM = '  ip->ip_sum = in_cksum((uint8 *)ip, hlen);\n';
const ICMP_SEND = IP_SUM + '\n  reply(eth, len);\n';
// The answer's lines of icmp_rx(), from the comment of the message to the call of reply().
const ICMP_LINES = /  \/\/ the message: [^]*?\n  reply\(eth, len\);\n/;

export default (answer, given) => {
  return [
    ['only the ARP reply written', {...answer, [N]: answer[N].replace(ICMP_LINES, '  // Make the request an echo reply, in a packet back to its sender. Then send it back.\n')}],
    ['only the echo reply written', edit(answer, N, OP + SHA + ARP_SEND, '')],
    // ARP
    ['op without htons', edit(answer, N, OP, '  arp->op = ARP_OP_REPLY;\n')],
    ['op with htonl', edit(answer, N, OP, '  arp->op = htonl(ARP_OP_REPLY);\n')],
    ['op left as the request\u2019s', edit(answer, N, OP, '')],
    ['sip without htonl', edit(answer, N, SIP, '  arp->sip = local_ip;\n')],
    ['sip left as the asker\u2019s', edit(answer, N, SIP, '')],
    ['sha not set', edit(answer, N, SHA, '')],
    ['sha from tha, the asker', edit(answer, N, SHA, '  memmove(arp->sha, arp->tha, ETHADDR_LEN);\n')],
    ['no reply() in arp_rx()', edit(answer, N, ARP_SEND, SIP)],
    ['sha set with a loop', edit(answer, N, SHA, '  for(int i = 0; i < ETHADDR_LEN; i++)\n    arp->sha[i] = local_mac[i];\n')],
    // The echo reply
    ['no type', edit(answer, N, TYPE, '')],
    ['type after the ICMP checksum', edit(edit(answer, N, TYPE, ''), N, ICMP_SUM, ICMP_SUM + TYPE)],
    ['type left a request', edit(answer, N, TYPE, '  icmp->type = ICMP_ECHOREQUEST;\n')],
    ['no icmp->sum = 0', edit(answer, N, ICMP_ZERO, '')],
    ['no new ICMP checksum', edit(answer, N, ICMP_SUM, '')],
    ['the ICMP checksum over its header alone', edit(answer, N, ICMP_SUM, '  icmp->sum = in_cksum((uint8 *)icmp, sizeof(struct icmp));\n')],
    ['the ICMP checksum over 8 bytes', edit(answer, N, ICMP_SUM, '  icmp->sum = in_cksum((uint8 *)icmp, 8);\n')],
    ['addresses not swapped', edit(edit(edit(answer, N, FROM, ''), N, SRC, ''), N, DST, '')],
    ['the swap without from', edit(edit(answer, N, FROM, ''), N, DST, '  ip->ip_dst = ip->ip_src;\n')],
    ['only the destination changed', edit(edit(answer, N, FROM, ''), N, SRC + DST, '  ip->ip_dst = ip->ip_src;\n')],
    ['src from local_ip', edit(edit(answer, N, FROM, ''), N, SRC + DST, '  ip->ip_dst = ip->ip_src;\n  ip->ip_src = htonl(local_ip);\n')],
    ['no TTL', edit(answer, N, TTL, '')],
    ['TTL 128', edit(answer, N, TTL, '  ip->ip_ttl = 128;\n')],
    ['TTL after the IP checksum', edit(edit(answer, N, TTL, ''), N, IP_SUM, IP_SUM + TTL)],
    ['no ip->ip_sum = 0', edit(answer, N, IP_ZERO, '')],
    ['no new IP checksum', edit(answer, N, IP_SUM, '')],
    ['the IP checksum before the swap', edit(edit(edit(answer, N, IP_ZERO, ''), N, IP_SUM, ''), N, FROM, TTL + IP_ZERO + IP_SUM + FROM)],
    ['the IP lines before the ICMP lines', edit(edit(answer, N, TYPE + ICMP_ZERO + ICMP_SUM, ''), N, '\n  reply(eth, len);\n}\n\nstatic void\nip_rx', '\n' + TYPE + ICMP_ZERO + ICMP_SUM + '\n  reply(eth, len);\n}\n\nstatic void\nip_rx')],
    ['no reply() in icmp_rx()', edit(answer, N, ICMP_SEND, IP_SUM)],
    // From the first review
    ['no ICMP checksum lines at all', edit(edit(answer, N, ICMP_ZERO, ''), N, ICMP_SUM, '')],
    ['the TTL, and no IP checksum lines', edit(edit(answer, N, IP_ZERO, ''), N, IP_SUM, '')],
    ['no type, and no icmp->sum = 0', edit(edit(answer, N, TYPE, ''), N, ICMP_ZERO, '')],
    ['no type, and no ip->ip_sum = 0', edit(edit(answer, N, TYPE, ''), N, IP_ZERO, '')],
    ['reply() twice in arp_rx()', edit(answer, N, ARP_SEND, ARP_SEND + '  reply(eth, len);\n')],
    ['reply() twice in icmp_rx()', edit(answer, N, ICMP_SEND, ICMP_SEND + '  reply(eth, len);\n')],
    ['TTL 0x40', edit(answer, N, TTL, '  ip->ip_ttl = 0x40;\n')],
    // From the second review
    ['reply() twice, the first with a wrong sha', edit(edit(answer, N, SHA, ''), N, ARP_SEND, ARP_SEND + '  reply(eth, len);\n')],
    ['the ICMP checksum through a variable', edit(answer, N, ICMP_SUM, '  uint16 s = in_cksum((uint8 *)icmp, n);\n  icmp->sum = s;\n')],
    ['the ICMP checksum through a variable, the type after it', edit(edit(answer, N, TYPE, ''), N, ICMP_SUM, '  uint16 s = in_cksum((uint8 *)icmp, n);\n  icmp->sum = s;\n' + TYPE)],
    ['the IP checksum through a variable', edit(answer, N, IP_SUM, '  uint16 c = in_cksum((uint8 *)ip, hlen);\n  ip->ip_sum = c;\n')],
    ['the IP checksum through a variable, no ip->ip_sum = 0', edit(edit(answer, N, IP_ZERO, ''), N, IP_SUM, '  uint16 c = in_cksum((uint8 *)ip, hlen);\n  ip->ip_sum = c;\n')],
  ];
};
