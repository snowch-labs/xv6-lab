// SPDX-License-Identifier: MIT
// What the kernel lessons of Chapter 17 share: the lines of kernel/net.c that a lesson's part stands
// in for, and the frames that the host sends as they are. The course's copy of a part is the same
// code in lines of at most 33 characters, with shorter comments.

// The body of reply() in kernel/net.c: a frame goes back to where it came from, from this card.
export const REPLY = `  memmove(eth->dhost, eth->shost, ETHADDR_LEN);
  memmove(eth->shost, local_mac, ETHADDR_LEN);
  e1000_transmit((char *)eth, len);
`;

// In arp_rx(): only a request for this machine's IP address gets an answer.
export const ARP_TEST = `  if(ntohs(arp->op) != ARP_OP_REQUEST || ntohl(arp->tip) != local_ip)
    return;
`;
// In arp_rx(): the request becomes the reply, and goes back.
export const ARP_REPLY = `  // The reply goes to the sender, and says: local_ip is at local_mac.
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha, ETHADDR_LEN);
  arp->tip = arp->sip;
  memmove(arp->sha, local_mac, ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
`;

// In icmp_rx(): only a whole, undamaged echo request gets an answer.
export const ICMP_TEST = `  if(n < sizeof(struct icmp) || icmp->type != ICMP_ECHOREQUEST)
    return;
  if(in_cksum((uint8 *)icmp, n) != 0)
    return;
`;
// In icmp_rx(): the request becomes an echo reply.
export const ICMP_REPLY = `  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
  icmp->sum = in_cksum((uint8 *)icmp, n);
`;
// In icmp_rx(): the IP header goes back to where it came from, with a new TTL and checksum.
export const IP_BACK = `  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  ip->ip_ttl = 64;
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum((uint8 *)ip, hlen);
`;

// Frames that the host sends as they are (a `frame` step), as hex. Each is built here from its
// fields, as runtime/network.mjs builds the host's own frames, so that a reader can check them.
const HOST = '52:55:0a:00:02:02', XV6 = '52:54:00:12:34:56', EVERYONE = 'ff:ff:ff:ff:ff:ff';
const mac = text => text.split(':').map(h => parseInt(h, 16));
const ip = text => text.split('.').map(Number);
const u16 = x => [x >> 8 & 0xff, x & 0xff];
// The Internet checksum (RFC 1071), as two bytes.
const sum = bytes => {
  let s = 0;
  for (let i = 0; i < bytes.length; i += 2) s += bytes[i] << 8 | (bytes[i + 1] ?? 0);
  while (s >> 16) s = (s & 0xffff) + (s >>> 16);
  return u16(~s & 0xffff);
};
// An Ethernet frame, padded to 60 bytes as a sender pads it.
const frame = (to, type, payload) => {
  const bytes = [...mac(to), ...mac(HOST), ...u16(type), ...payload];
  while (bytes.length < 60) bytes.push(0);
  return bytes.map(b => b.toString(16).padStart(2, '0')).join('');
};

// The host asks everyone: who has `target`? tell 10.0.2.2.
export const arpRequest = target => frame(EVERYONE, 0x0806, [...u16(1), ...u16(0x0800), 6, 4, ...u16(1),
  ...mac(HOST), ...ip('10.0.2.2'), 0, 0, 0, 0, 0, 0, ...ip(target)]);

// An ICMP echo message of `type` (8 a request, 0 a reply) from the host to xv6, in an IP packet
// with TTL 128, as the host sends its own.
export const echo = (type, id, seq, data) => {
  const message = [type, 0, 0, 0, ...u16(id), ...u16(seq), ...new TextEncoder().encode(data)];
  message.splice(2, 2, ...sum(message));
  const header = [0x45, 0, ...u16(20 + message.length), 0, 1, 0, 0, 128, 1, 0, 0, ...ip('10.0.2.2'), ...ip('10.0.2.15')];
  header.splice(10, 2, ...sum(header));
  return frame(XV6, 0x0800, [...header, ...message]);
};

// What the host's lines say, as the lessons expect them.
export const ASK = 'host: ARP request: who has 10.0.2.15? tell 10.0.2.2';
export const TELL = 'xv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56';
export const PING = (id = 1, seq = 1) => `host: ping 10.0.2.2 > 10.0.2.15, id ${id} seq ${seq}`;
export const PONG = (id = 1, seq = 1) => `xv6: ping reply 10.0.2.15 > 10.0.2.2, id ${id} seq ${seq}`;
