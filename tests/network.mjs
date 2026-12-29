// SPDX-License-Identifier: MIT
// Tests of the host at the other end of the network card's wire (runtime/network.mjs), without
// the emulator: what it answers, what it drops, and what `describe` says about a frame.
//   node tests/network.mjs
import assert from 'node:assert/strict';
import {Host, HOST, GUEST, describe, checksum, hex, fromHex} from '../runtime/network.mjs';

const tests = [];
const test = (name, run) => tests.push([name, run]);
const mac = text => text.split(':').map(h => parseInt(h, 16));
const ip = text => text.split('.').map(Number);
const put16 = (b, at, x) => { b[at] = x >> 8; b[at + 1] = x & 0xff; };

// Frames as xv6 would send them, built here by hand.
function frame(dst, type, payload) {
  const f = new Uint8Array(Math.max(60, 14 + payload.length));
  f.set(mac(dst), 0); f.set(mac(GUEST.mac), 6); put16(f, 12, type); f.set(payload, 14);
  return f;
}
function arp(op, tha, tip) {
  const a = new Uint8Array(28);
  put16(a, 0, 1); put16(a, 2, 0x0800); a[4] = 6; a[5] = 4; put16(a, 6, op);
  a.set(mac(GUEST.mac), 8); a.set(ip(GUEST.ip), 14); a.set(mac(tha), 18); a.set(ip(tip), 24);
  return a;
}
function ipv4(protocol, body, {sum = true} = {}) {
  const p = new Uint8Array(20 + body.length);
  p[0] = 0x45; put16(p, 2, p.length); p[8] = 64; p[9] = protocol;
  p.set(ip(GUEST.ip), 12); p.set(ip(HOST.ip), 16);
  if (sum) put16(p, 10, checksum(p.subarray(0, 20)));
  p.set(body, 20);
  return p;
}
function echo(type, seq, data = 'ping', {sum = true} = {}) {
  const m = new Uint8Array(8 + data.length);
  m[0] = type; put16(m, 4, 1); put16(m, 6, seq); m.set(new TextEncoder().encode(data), 8);
  if (sum) put16(m, 2, checksum(m));
  return m;
}
function udp(sport, dport, data) {
  const d = new Uint8Array(8 + data.length);
  put16(d, 0, sport); put16(d, 2, dport); put16(d, 4, d.length); d.set(new TextEncoder().encode(data), 8);
  return d;   // checksum 0: none, which IPv4 allows
}

test('the Internet checksum of RFC 1071', () => {
  // RFC 1071's example: 0001 f203 f4f5 f6f7 sums to ddf2, so the checksum is 220d.
  assert.equal(checksum(Uint8Array.from([0x00, 0x01, 0xf2, 0x03, 0xf4, 0xf5, 0xf6, 0xf7])), 0x220d);
  assert.equal(checksum(Uint8Array.from([0x00, 0x01, 0xf2, 0x03, 0xf4, 0xf5, 0xf6, 0xf7, 0x22, 0x0d])), 0);
  assert.equal(checksum(Uint8Array.from([0xff])), 0x00ff, 'an odd byte counts as its high half');
});

test('a first ping asks with ARP, and goes once xv6 says where it is', () => {
  const host = new Host();
  const [first, ...rest] = host.ping({seq: 1});
  assert.equal(rest.length, 0);
  const asked = describe(first);
  assert.equal(asked.kind, 'arp-request');
  assert.equal(asked.dmac, 'ff:ff:ff:ff:ff:ff');
  assert.equal(asked.text, 'ARP request: who has 10.0.2.15? tell 10.0.2.2');
  assert.equal(host.ping({seq: 2}).length, 0, 'it asks only once');
  const sent = host.receive(frame(HOST.mac, 0x0806, arp(2, HOST.mac, HOST.ip)));
  assert.deepEqual(sent.map(f => describe(f).text), ['ping 10.0.2.2 > 10.0.2.15, id 1 seq 1', 'ping 10.0.2.2 > 10.0.2.15, id 1 seq 2']);
  const ping = describe(sent[0]);
  assert.equal(ping.dmac, GUEST.mac);
  assert.deepEqual(ping.problems, []);
  assert.equal(ping.ttl, 128);
  assert.equal(describe(host.ping({seq: 3})[0]).kind, 'echo-request', 'then it pings at once');
});

test('the host answers ARP requests for its address, and only those', () => {
  const host = new Host();
  const [reply] = host.receive(frame('ff:ff:ff:ff:ff:ff', 0x0806, arp(1, '00:00:00:00:00:00', HOST.ip)));
  const d = describe(reply);
  assert.equal(d.text, 'ARP reply: 10.0.2.2 is at 52:55:0a:00:02:02');
  assert.equal(d.dmac, GUEST.mac);
  assert.equal(d.tip, GUEST.ip);
  assert.equal(host.receive(frame('ff:ff:ff:ff:ff:ff', 0x0806, arp(1, '00:00:00:00:00:00', '10.0.2.3'))).length, 0);
  assert.equal(host.neighbours.get(GUEST.ip), GUEST.mac, 'and learns who asked');
});

test('the host answers pings, with the same id, sequence number and data', () => {
  const host = new Host();
  const [reply] = host.receive(frame(HOST.mac, 0x0800, ipv4(1, echo(8, 5, 'hello'))));
  const d = describe(reply);
  assert.equal(d.text, 'ping reply 10.0.2.2 > 10.0.2.15, id 1 seq 5');
  assert.equal(new TextDecoder().decode(fromHex(d.data)), 'hello');
  assert.deepEqual(d.problems, []);
});

test('the host drops a ping with a wrong checksum, or for someone else', () => {
  const host = new Host();
  assert.equal(host.receive(frame(HOST.mac, 0x0800, ipv4(1, echo(8, 5, 'x', {sum: false})))).length, 0);
  assert.equal(host.receive(frame(HOST.mac, 0x0800, ipv4(1, echo(8, 5), {sum: false}))).length, 0);
  assert.equal(host.receive(frame('52:54:00:00:00:01', 0x0800, ipv4(1, echo(8, 5)))).length, 0);
  assert.equal(host.receive(frame('ff:ff:ff:ff:ff:ff', 0x0800, ipv4(1, echo(8, 5)))).length, 0);
});

test('describe says what is wrong', () => {
  assert.match(describe(frame(HOST.mac, 0x0800, ipv4(1, echo(0, 1, 'x', {sum: false})))).text, /\(the ICMP checksum is wrong\)$/);
  assert.match(describe(frame(HOST.mac, 0x0800, ipv4(1, echo(0, 1), {sum: false}))).text, /the IP header checksum is wrong/);
  const lies = frame(HOST.mac, 0x0806, arp(2, HOST.mac, HOST.ip));
  lies.set(mac(HOST.mac), 14 + 8);   // the reply names the host's own address as xv6's
  assert.match(describe(lies).text, /the reply says 52:55:0a:00:02:02, but the frame is from 52:54:00:12:34:56/);
  assert.equal(describe(new Uint8Array(10)).kind, 'short');
  const long = ipv4(1, echo(8, 1));
  put16(long, 2, 200);
  assert.match(describe(frame(HOST.mac, 0x0800, long)).text, /the IP length says 200 bytes/);
  assert.equal(describe(frame(HOST.mac, 0x86dd, new Uint8Array(40))).text, 'an Ethernet frame of type 0x86dd');
});

test('the echo service on port 7 sends a datagram back; other ports get nothing', () => {
  const host = new Host();
  const [back] = host.receive(frame(HOST.mac, 0x0800, ipv4(17, udp(2000, 7, 'hello'))));
  const d = describe(back);
  assert.equal(d.text, 'UDP 10.0.2.2:7 > 10.0.2.15:2000 "hello"');
  assert.equal(d.string, 'hello');
  assert.deepEqual(d.problems, [], 'its UDP checksum is right');
  assert.equal(host.receive(frame(HOST.mac, 0x0800, ipv4(17, udp(2000, 9, 'x')))).length, 0);
  const bad = udp(2000, 7, 'hello');
  put16(bad, 6, 0x1234);
  assert.equal(host.receive(frame(HOST.mac, 0x0800, ipv4(17, bad))).length, 0, 'a wrong UDP checksum is dropped');
});

test('the host sends xv6 a datagram, with a right checksum', () => {
  const host = new Host();
  host.neighbours.set(GUEST.ip, GUEST.mac);
  const d = describe(host.udp({port: 2000, data: 'hi'})[0]);
  assert.equal(d.text, 'UDP 10.0.2.2:7 > 10.0.2.15:2000 "hi"');
  assert.deepEqual(d.problems, []);
  assert.equal(describe(host.udp({port: 2000, data: Uint8Array.from([0, 1, 2])})[0]).text, 'UDP 10.0.2.2:7 > 10.0.2.15:2000 0x000102');
});

test('a frame from xv6 that is not for the host says so', () => {
  const host = new Host();
  assert.deepEqual(host.misdirected(frame(HOST.mac, 0x0800, ipv4(1, echo(0, 1)))), []);
  assert.deepEqual(host.misdirected(frame('ff:ff:ff:ff:ff:ff', 0x0806, arp(1, '00:00:00:00:00:00', HOST.ip))), [], 'an ARP request may be broadcast');
  assert.deepEqual(host.misdirected(frame(GUEST.mac, 0x0800, ipv4(1, echo(0, 1)))), ['it is for the hardware address 52:54:00:12:34:56, not the host\'s 52:55:0a:00:02:02']);
  assert.equal(host.misdirected(frame('ff:ff:ff:ff:ff:ff', 0x0800, ipv4(1, echo(0, 1)))).length, 1, 'a ping reply is not broadcast');
  const elsewhere = ipv4(1, echo(0, 1));
  elsewhere.set([10, 0, 2, 3], 16); elsewhere[10] = elsewhere[11] = 0; put16(elsewhere, 10, checksum(elsewhere.subarray(0, 20)));
  assert.deepEqual(host.misdirected(frame(HOST.mac, 0x0800, elsewhere)), ['it is for 10.0.2.3, not the host\'s 10.0.2.2']);
});

test('each ping has the next sequence number, unless it names one', () => {
  const host = new Host();
  host.neighbours.set(GUEST.ip, GUEST.mac);
  assert.deepEqual([host.ping(), host.ping(), host.ping({seq: 7}), host.ping()].map(([f]) => describe(f).seq), [1, 2, 7, 8]);
});

test('frames are padded to 60 bytes, and hex goes both ways', () => {
  const f = new Host().arp();
  assert.equal(f.length, 60);
  assert.deepEqual(fromHex(hex(f)), f);
});

let failed = 0;
for (const [name, run] of tests) {
  try { run(); console.log(`ok - ${name}`); } catch (error) { failed++; console.log(`not ok - ${name}\n${error.stack}`); }
}
if (failed) { console.log(`${failed} of ${tests.length} failed`); process.exit(1); }
console.log(`all ${tests.length} passed`);
