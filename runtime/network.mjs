// SPDX-License-Identifier: MIT
// The other end of the network card's wire: a host, at the addresses that QEMU's user network
// gives its host (10.0.2.2) and its guest (10.0.2.15). worker.mjs gives the host every frame that
// xv6's card sends, and gives the card every frame that the host sends back.
//
// The host does what a machine on a small network does:
// - it answers ARP requests for its address, and learns who sent them;
// - it answers pings (ICMP echo requests), and the UDP echo service on port 7;
// - it pings xv6 (`ping`), asks for xv6's hardware address (`arp`), or sends xv6 a UDP
//   datagram (`udp`), first asking with ARP when it does not know xv6's hardware address.
// It drops what a real host drops: frames for another hardware address, and packets with a
// wrong checksum. `describe` says what a frame is, and what is wrong in it, for a lab to check;
// `misdirected` says when a frame from xv6 is not for this host.

export const HOST = {mac: '52:55:0a:00:02:02', ip: '10.0.2.2'};
export const GUEST = {mac: '52:54:00:12:34:56', ip: '10.0.2.15'};
export const ECHO_PORT = 7;

const ETH_IP = 0x0800, ETH_ARP = 0x0806, ICMP = 1, UDP = 17;
const BROADCAST = 'ff:ff:ff:ff:ff:ff';

const macBytes = text => text.split(':').map(h => parseInt(h, 16));
const ipBytes = text => text.split('.').map(Number);
const macText = (b, at) => Array.from(b.subarray(at, at + 6), x => x.toString(16).padStart(2, '0')).join(':');
const ipText = (b, at) => Array.from(b.subarray(at, at + 4)).join('.');
const u16 = (b, at) => b[at] << 8 | b[at + 1];
const put16 = (b, at, x) => { b[at] = x >> 8 & 0xff; b[at + 1] = x & 0xff; };
export const hex = bytes => Array.from(bytes, x => x.toString(16).padStart(2, '0')).join('');
export const fromHex = text => Uint8Array.from(String(text).replace(/[^0-9a-f]/gi, '').match(/../g) ?? [], h => parseInt(h, 16));

// The Internet checksum (RFC 1071) of bytes, plus a sum to start from. A packet whose checksum
// field is right sums to 0.
export function checksum(bytes, start = 0) {
  let sum = start;
  for (let i = 0; i + 1 < bytes.length; i += 2) sum += bytes[i] << 8 | bytes[i + 1];
  if (bytes.length % 2) sum += bytes[bytes.length - 1] << 8;
  while (sum >> 16) sum = (sum & 0xffff) + (sum >>> 16);
  return ~sum & 0xffff;
}
// The sum of UDP's pseudo-header: source, destination, protocol, length.
const pseudo = (src, dst, length) => {
  let sum = UDP + length;
  for (const b of [src, dst]) for (let i = 0; i < 4; i += 2) sum += b[i] << 8 | b[i + 1];
  return sum;
};

function ethernet(dst, src, type, payload) {
  // A frame is at least 60 bytes without its CRC: a sender pads it, as xv6's card does.
  const f = new Uint8Array(Math.max(60, 14 + payload.length));
  f.set(macBytes(dst), 0); f.set(macBytes(src), 6); put16(f, 12, type); f.set(payload, 14);
  return f;
}
function arpMessage(op, sha, sip, tha, tip) {
  const a = new Uint8Array(28);
  put16(a, 0, 1); put16(a, 2, ETH_IP); a[4] = 6; a[5] = 4; put16(a, 6, op);
  a.set(macBytes(sha), 8); a.set(ipBytes(sip), 14); a.set(macBytes(tha), 18); a.set(ipBytes(tip), 24);
  return a;
}
// The host's packets live for 128 hops. xv6 writes 64 into a reply, so a reply whose header
// checksum was not computed again is wrong, and the host drops it. (With the same TTL both ways
// the old checksum would still fit.)
const TTL = 128;
function ipPacket(src, dst, protocol, payload, id) {
  const p = new Uint8Array(20 + payload.length);
  p[0] = 0x45; put16(p, 2, p.length); put16(p, 4, id & 0xffff); p[8] = TTL; p[9] = protocol;
  p.set(ipBytes(src), 12); p.set(ipBytes(dst), 16);
  put16(p, 10, checksum(p.subarray(0, 20)));
  p.set(payload, 20);
  return p;
}
function icmpEcho(type, id, seq, data) {
  const m = new Uint8Array(8 + data.length);
  m[0] = type; put16(m, 4, id); put16(m, 6, seq); m.set(data, 8);
  put16(m, 2, checksum(m));
  return m;
}
function udpDatagram(src, dst, sport, dport, data) {
  const d = new Uint8Array(8 + data.length);
  put16(d, 0, sport); put16(d, 2, dport); put16(d, 4, d.length); d.set(data, 8);
  put16(d, 6, checksum(d, pseudo(ipBytes(src), ipBytes(dst), d.length)) || 0xffff);
  return d;
}
const bytesOf = data => data instanceof Uint8Array ? data : new TextEncoder().encode(String(data ?? ''));
// Shows data as text when it is text, else as hex.
const shown = data => /^[\x20-\x7e\n\t]*$/.test(new TextDecoder().decode(data)) ? JSON.stringify(new TextDecoder().decode(data)) : `0x${hex(data)}`;

// What a frame is: {kind, text, problems, ...fields}. kind is 'arp-request', 'arp-reply',
// 'echo-request', 'echo-reply', 'icmp', 'udp', 'ip', 'ethernet' or 'short'. problems lists what a
// receiver would drop the frame for, in words; text says it in one line, as a lab shows it.
export function describe(frame) {
  const f = frame instanceof Uint8Array ? frame : Uint8Array.from(frame);
  if (f.length < 14) return {kind: 'short', length: f.length, problems: [`the frame has ${f.length} bytes: an Ethernet header alone has 14`], text: `a frame of ${f.length} bytes`};
  const eth = {dmac: macText(f, 0), smac: macText(f, 6), type: u16(f, 12), length: f.length};
  const problems = [];
  const done = (kind, text, more = {}) => ({kind, ...eth, ...more, problems, text: problems.length ? `${text} (${problems.join('; ')})` : text});
  if (eth.type === ETH_ARP) {
    if (f.length < 42) { problems.push('the ARP message is cut short'); return done('ethernet', 'ARP'); }
    const a = f.subarray(14);
    const arp = {op: u16(a, 6), sha: macText(a, 8), sip: ipText(a, 14), tha: macText(a, 18), tip: ipText(a, 24)};
    if (u16(a, 0) !== 1 || u16(a, 2) !== ETH_IP || a[4] !== 6 || a[5] !== 4) problems.push('the ARP message is not for IPv4 over Ethernet');
    if (arp.op === 1) return done('arp-request', `ARP request: who has ${arp.tip}? tell ${arp.sip}`, arp);
    if (arp.op === 2) {
      if (arp.sha !== eth.smac) problems.push(`the reply says ${arp.sha}, but the frame is from ${eth.smac}`);
      return done('arp-reply', `ARP reply: ${arp.sip} is at ${arp.sha}`, arp);
    }
    return done('ethernet', `ARP operation ${arp.op}`, arp);
  }
  if (eth.type !== ETH_IP) return done('ethernet', `an Ethernet frame of type 0x${eth.type.toString(16).padStart(4, '0')}`);
  const p = f.subarray(14), ihl = (p[0] & 15) * 4;
  if (p.length < 20 || p[0] >> 4 !== 4 || ihl < 20 || p.length < ihl) { problems.push('the IP header is not a whole IPv4 header'); return done('ip', 'an IP packet'); }
  const total = u16(p, 2), ip = {src: ipText(p, 12), dst: ipText(p, 16), protocol: p[9], ttl: p[8]};
  if (total < ihl || total > p.length) { problems.push(`the IP length says ${total} bytes, but the frame holds ${p.length}`); return done('ip', `IP ${ip.src} > ${ip.dst}`, ip); }
  if (checksum(p.subarray(0, ihl))) problems.push('the IP header checksum is wrong');
  if (u16(p, 6) & 0x3fff) problems.push('the packet is a fragment');
  const body = p.subarray(ihl, total);
  if (ip.protocol === ICMP) {
    if (body.length < 8) { problems.push('the ICMP message is cut short'); return done('icmp', `ICMP ${ip.src} > ${ip.dst}`, ip); }
    const icmp = {type: body[0], code: body[1], id: u16(body, 4), seq: u16(body, 6), data: body.slice(8)};
    if (checksum(body)) problems.push('the ICMP checksum is wrong');
    const names = {0: 'echo-reply', 8: 'echo-request'};
    const kind = names[icmp.type] ?? 'icmp', words = {0: 'ping reply', 8: 'ping'}[icmp.type] ?? `ICMP type ${icmp.type}`;
    return done(kind, `${words} ${ip.src} > ${ip.dst}${names[icmp.type] ? `, id ${icmp.id} seq ${icmp.seq}` : ''}`, {...ip, ...icmp, data: hex(icmp.data)});
  }
  if (ip.protocol === UDP) {
    if (body.length < 8 || u16(body, 4) < 8 || u16(body, 4) > body.length) { problems.push('the UDP length is wrong'); return done('udp', `UDP ${ip.src} > ${ip.dst}`, ip); }
    const d = body.subarray(0, u16(body, 4)), udp = {sport: u16(d, 0), dport: u16(d, 2), data: d.slice(8)};
    // A checksum of 0 means that the sender did not compute one, which IPv4 allows.
    if (u16(d, 6) && checksum(d, pseudo(p.subarray(12, 16), p.subarray(16, 20), d.length))) problems.push('the UDP checksum is wrong');
    return done('udp', `UDP ${ip.src}:${udp.sport} > ${ip.dst}:${udp.dport} ${shown(udp.data)}`, {...ip, ...udp, data: hex(udp.data), string: new TextDecoder().decode(udp.data)});
  }
  return done('ip', `IP ${ip.src} > ${ip.dst}, protocol ${ip.protocol}`, ip);
}

export class Host {
  constructor({mac = HOST.mac, ip = HOST.ip, guest = GUEST.ip} = {}) {
    Object.assign(this, {mac, ip, guest});
    this.neighbours = new Map();   // IP -> hardware address, learned from ARP
    this.waiting = [];             // [{ip, frame: (mac) => Uint8Array}]: packets that wait for ARP
    this.seq = 0;   // the sequence number of the last ping
    this.ids = 0;   // the identification of the last IP packet: each Host counts from 1, so a lab's frames are the same each time
  }
  #ip(dst, protocol, payload) { return ipPacket(this.ip, dst, protocol, payload, ++this.ids); }

  // Where a frame from xv6 should go, and does not: [] when it is for this host. What a real host
  // drops says why; a lab must not take it as an answer.
  misdirected(frame) {
    const d = describe(frame), out = [];
    if (d.kind === 'short') return out;
    const ip = 'protocol' in d;
    if (d.dmac !== this.mac && !(d.dmac === BROADCAST && !ip)) out.push(`it is for the hardware address ${d.dmac}, not the host's ${this.mac}`);
    if (ip && d.dst !== this.ip) out.push(`it is for ${d.dst}, not the host's ${this.ip}`);
    if ((d.kind === 'arp-reply') && d.tip !== this.ip) out.push(`it answers ${d.tip}, not the host's ${this.ip}`);
    return out;
  }

  // Packets for xv6: sent at once when its hardware address is known, else after ARP.
  #toGuest(build) {
    const mac = this.neighbours.get(this.guest);
    if (mac) return [build(mac)];
    const asked = this.waiting.length > 0;
    this.waiting.push(build);
    return asked ? [] : [this.arp()];
  }

  // An ARP request: who has xv6's address?
  arp() { return ethernet(BROADCAST, this.mac, ETH_ARP, arpMessage(1, this.mac, this.ip, '00:00:00:00:00:00', this.guest)); }

  // A ping to xv6. Returns the frames to send now.
  // Its sequence number is `seq`, or the last one plus 1; this.seq keeps it.
  ping({id = 1, seq = this.seq + 1, data = 'ping'} = {}) {
    this.seq = seq;
    return this.#toGuest(mac => ethernet(mac, this.mac, ETH_IP, this.#ip(this.guest, ICMP, icmpEcho(8, id, seq, bytesOf(data)))));
  }

  // A UDP datagram to xv6's port.
  udp({port, from = ECHO_PORT, data = ''}) {
    return this.#toGuest(mac => ethernet(mac, this.mac, ETH_IP, this.#ip(this.guest, UDP, udpDatagram(this.ip, this.guest, from, port, bytesOf(data)))));
  }

  // A frame from xv6. Returns the frames that the host sends back.
  receive(frame) {
    const d = describe(frame), out = [];
    if (d.dmac !== this.mac && d.dmac !== BROADCAST) return out;
    if (d.problems.length) return out;
    if (d.kind === 'arp-request' || d.kind === 'arp-reply') {
      this.neighbours.set(d.sip, d.sha);
      if (d.kind === 'arp-request' && d.tip === this.ip) out.push(ethernet(d.sha, this.mac, ETH_ARP, arpMessage(2, this.mac, this.ip, d.sha, d.sip)));
      if (d.sip === this.guest) { for (const build of this.waiting) out.push(build(d.sha)); this.waiting = []; }
      return out;
    }
    // IP: only what is for this host's own hardware and IP address.
    if (d.dmac !== this.mac || d.dst !== this.ip) return out;
    if (d.kind === 'echo-request') out.push(ethernet(d.smac, this.mac, ETH_IP, this.#ip(d.src, ICMP, icmpEcho(0, d.id, d.seq, fromHex(d.data)))));
    if (d.kind === 'udp' && d.dport === ECHO_PORT) out.push(ethernet(d.smac, this.mac, ETH_IP, this.#ip(d.src, UDP, udpDatagram(this.ip, d.src, ECHO_PORT, d.sport, fromHex(d.data)))));
    return out;
  }
}
