// SPDX-License-Identifier: MIT
// Checks the network card and the host at the other end of its wire on the real runtime, in a
// browser, as a kernel lab uses them: the lab's commands are the host's steps (ping, arp, udp)
// and lines for xv6's shell. It writes what was on the wire, and what src/lab-check.mjs says.
//   node tests/network-lab.mjs http://127.0.0.1:8347/xv6-lab/ > tests/network-lab.md
// Cases:
// - xv6 as built: it answers ARP and pings, and the shell still runs; and a ping with the frame
//   command `send`, after the lab;
// - a kernel that adds UDP: a program sends a datagram, the host's echo service sends it back,
//   and the kernel prints what came; then the host sends xv6 a datagram of its own;
// - broken drivers and replies, which a lab must be able to tell apart by what is on the wire.
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');

const site = process.argv[2] ?? 'http://127.0.0.1:8347/xv6-lab/';

// The UDP case: a system call udpsend(text) that sends text from port 2000 to the host's port 7,
// and udp_rx(), which prints each datagram that comes to xv6. The host's hardware address is
// learned from its ARP request. (Chapter 18 of the course will have its own design.)
const UDP_C = `
struct udp {
  uint16 sport, dport, ulen, sum;
} __attribute__((packed));

uint64
sys_udpsend(void)
{
  char msg[64], frame[128];
  if(argstr(0, msg, sizeof(msg)) < 0)
    return -1;
  int n = strlen(msg);
  memset(frame, 0, sizeof(frame));
  struct eth *eth = (struct eth *)frame;
  struct ip *ip = (struct ip *)(eth + 1);
  struct udp *udp = (struct udp *)(ip + 1);
  memmove(eth->dhost, host_mac, ETHADDR_LEN);
  memmove(eth->shost, local_mac, ETHADDR_LEN);
  eth->type = htons(ETHTYPE_IP);
  ip->ip_vhl = 0x45;
  ip->ip_len = htons(sizeof(*ip) + sizeof(*udp) + n);
  ip->ip_ttl = 64;
  ip->ip_p = IPPROTO_UDP;
  ip->ip_src = htonl(local_ip);
  ip->ip_dst = htonl(MAKE_IP_ADDR(10, 0, 2, 2));
  ip->ip_sum = in_cksum((uint8 *)ip, sizeof(*ip));
  udp->sport = htons(2000);
  udp->dport = htons(7);
  udp->ulen = htons(sizeof(*udp) + n);
  memmove(udp + 1, msg, n);
  int len = sizeof(*eth) + sizeof(*ip) + sizeof(*udp) + n;
  return e1000_transmit(frame, len < 60 ? 60 : len);
}

static void
udp_rx(struct ip *ip)
{
  struct udp *udp = (struct udp *)(ip + 1);
  char text[64];
  int n = ntohs(udp->ulen) - sizeof(*udp);
  if(n < 0 || n >= sizeof(text))
    return;
  memmove(text, udp + 1, n);
  text[n] = 0;
  printf("udp from port %d: %s\\n", ntohs(udp->sport), text);
}
`;
const PROGRAM = `#include "kernel/types.h"
#include "user/user.h"
int
main(int argc, char **argv)
{
  if(udpsend(argv[1]) < 0)
    printf("udpsend failed\\n");
  sleep(5);
  exit(0);
}
`;

// Each case: the changes to xv6's files, and the lab's commands.
const CASES = [
  {name: 'xv6 as built: ARP, two pings, then the shell', changes: {},
    commands: [{arp: {}}, {ping: {}}, {ping: {seq: 7, data: 'xv6 lab'}}, 'echo hi'],
    // Then, on the machine that the lab booted, as a page would after the check: frame command send.
    then: [{ping: {seq: 9}}],
    expect: ['host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56', 'host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1', 'host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7', 'hi']},
  {name: 'xv6 as built: a first ping asks with ARP first', changes: {}, commands: [{ping: {}}],
    expect: ['host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1']},
  {name: 'UDP: a program sends, the host echoes, the kernel prints; then the host sends', programs: [{name: 'udpsend', source: PROGRAM}],
    changes: {
      'kernel/net.c': [
        ['  if(ntohs(arp->op) != ARP_OP_REQUEST || ntohl(arp->tip) != local_ip)\n    return;\n', '  if(ntohs(arp->op) != ARP_OP_REQUEST || ntohl(arp->tip) != local_ip)\n    return;\n  memmove(host_mac, arp->sha, ETHADDR_LEN);\n'],
        ['static void\nip_rx(', 'static void udp_rx(struct ip *);\n\nstatic void\nip_rx('],
        ['    icmp_rx(eth, ip, sizeof(struct eth) + ntohs(ip->ip_len));\n', '    icmp_rx(eth, ip, sizeof(struct eth) + ntohs(ip->ip_len));\n  else if(ip->ip_p == IPPROTO_UDP)\n    udp_rx(ip);\n'],
        ['// The card received a frame of len bytes.', `${UDP_C}\n// The card received a frame of len bytes.`],
        ['static uint8 local_mac[ETHADDR_LEN];', 'static uint8 host_mac[ETHADDR_LEN];  // learned from its ARP request\nstatic uint8 local_mac[ETHADDR_LEN];'],
      ],
      'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_udpsend 22\n']],
      'kernel/syscall.c': [['extern uint64 sys_close(void);\n', 'extern uint64 sys_close(void);\nextern uint64 sys_udpsend(void);\n'], ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_udpsend] sys_udpsend,\n']],
      'user/user.h': [['int close(int);\n', 'int close(int);\nint udpsend(char*);\n']],
      'user/usys.pl': [['entry("close");\n', 'entry("close");\nentry("udpsend");\n']],
    },
    commands: [{arp: {}}, 'udpsend hello', {udp: {port: 2000, data: 'from the host'}}],
    expect: [null, 'udp from port 7: hello', 'host: UDP 10.0.2.2:7 > 10.0.2.15:2000 "from the host"']},
  {name: 'a driver without BAM: the card drops the broadcast ARP request', changes: {'kernel/e1000.c': [[' | E1000_RCTL_BAM', '']]}, commands: [{arp: {wait: 5}}, {ping: {wait: 5}}],
    expect: ['host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56']},
  {name: 'a driver that never gives a receive descriptor back: one frame, then nothing', changes: {'kernel/e1000.c': [['    regs[E1000_RDT] = i;\n', '']]},
    commands: [{arp: {wait: 5}}, {ping: {wait: 5}}, {ping: {wait: 5}}]},
  {name: 'a driver that does not move TDT: nothing is sent', changes: {'kernel/e1000.c': [['  regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;\n', '']]}, commands: [{arp: {wait: 5}}]},
  {name: 'a ping reply without a new ICMP checksum: the host drops it', changes: {'kernel/net.c': [['  icmp->sum = 0;\n  icmp->sum = in_cksum((uint8 *)icmp, n);\n', '']]}, commands: [{ping: {wait: 5}}]},
  {name: 'a ping reply without a new IP checksum', changes: {'kernel/net.c': [['  ip->ip_sum = 0;\n  ip->ip_sum = in_cksum((uint8 *)ip, hlen);\n', '']]}, commands: [{ping: {wait: 5}}]},
  {name: 'a ping reply to xv6\u2019s own hardware address: the host never gets it', changes: {'kernel/net.c': [['  memmove(eth->dhost, eth->shost, ETHADDR_LEN);\n  memmove(eth->shost, local_mac, ETHADDR_LEN);\n', '  memmove(eth->shost, local_mac, ETHADDR_LEN);\n  memmove(eth->dhost, eth->shost, ETHADDR_LEN);\n']]}, commands: [{ping: {wait: 5}}],
    expect: ['host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1']},
  {name: 'an ARP reply that keeps the request\u2019s sender address', changes: {'kernel/net.c': [['  memmove(arp->sha, local_mac, ETHADDR_LEN);\n', '']]}, commands: [{arp: {wait: 5}}]},
  {name: 'e1000_intr() that does not clear ICR: the interrupt comes again and again', changes: {'kernel/e1000.c': [['  regs[E1000_ICR] = 0xffffffff;\n', '']]}, commands: [{ping: {wait: 5}}, 'echo hi'], limit: 40},
];

const browser = await chromium.launch(), page = await browser.newPage();
await page.goto(new URL('calls/task/', site).href);
await page.waitForSelector('article[data-ready]');
const report = await page.evaluate(async cases => {
  const root = new URL('../../app/', location.href), runtime = new URL('runtime/v0.0.10/', new URL('../../', location.href)).href;
  const {openRuntimeFrame} = await import(new URL('shell/runtime-frame.mjs', root));
  const {labVerdict} = await import(new URL('lab-check.mjs', root));
  const sources = {...await (await fetch(runtime + 'headers.json')).json(), ...await (await fetch(runtime + 'kernel-sources.json')).json()};
  const frame = openRuntimeFrame(runtime, {title: 'runtime'});
  await frame.ready;
  const hello = await frame.call('hello');
  await frame.call('start');
  const out = [];
  for (const c of cases) {
    const files = {};
    for (const [file, pairs] of Object.entries(c.changes)) {
      let text = sources[file];
      for (const [a, b] of pairs) { if (!text.includes(a)) throw Error(`${c.name}: ${file} has no ${JSON.stringify(a)}`); text = text.replace(a, b); }
      files[file] = text;
    }
    try {
      const reply = await frame.call('lab', {files, programs: c.programs ?? [], commands: c.commands, limit: c.limit ?? 100});
      const lab = {commands: c.commands, expect: (c.expect ?? []).map((e, i) => e ?? reply.transcript?.[i]?.out?.replace(/\n$/, '')), pass: 'Every step showed what it should.'};
      const verdict = c.expect ? labVerdict(lab, reply, files) : null, after = [];
      for (const step of c.then ?? []) after.push(await frame.call('send', {step}));
      out.push({name: c.name, ok: reply.ok, error: reply.ok ? null : reply.out, transcript: [...reply.transcript ?? [], ...after], boot: reply.boot?.end, verdict});
    } catch (error) { out.push({name: c.name, error: `${error.code}: ${error.message}`}); await frame.call('start').catch(() => {}); }
  }
  return {hello, out};
}, CASES);
await browser.close();
console.log(`# The network card and the host, on the real runtime\n\nRuntime ${report.hello.version}, features: ${report.hello.features.join(', ')}. Written by \`tests/network-lab.mjs\`.\n`);
for (const c of report.out) {
  console.log(`## ${c.name}\n`);
  if (c.error) { console.log(`- Error: \`${c.error.slice(0, 500)}\`\n`); continue; }
  for (const [i, run] of c.transcript.entries()) {
    const step = typeof run.command === 'string' && !run.step, sent = i >= (CASES.find(k => k.name === c.name).commands.length);
    console.log(`- ${sent ? 'Then, with `send`: ' : ''}${step ? `\`$ ${run.command}\`` : `Host: \`${run.command}\``} · end: \`${JSON.stringify(run.end)}\``);
    if (run.out) console.log(`\n  \`\`\`\n${run.out.replace(/\n$/, '').split('\n').map(l => `  ${l}`).join('\n')}\n  \`\`\``);
    if (run.console) console.log(`\n  xv6 printed: \`${JSON.stringify(run.console)}\``);
    if (step && run.frames?.length) console.log(`\n  On the wire meanwhile:\n\n  \`\`\`\n${run.frames.map(f => `  ${f.from}: ${f.text}`).join('\n')}\n  \`\`\``);
    console.log('');
  }
  if (c.verdict) console.log(`- Lab check: ${c.verdict.pass ? 'PASS' : `${c.verdict.stage}: ${c.verdict.head} ${c.verdict.text}${c.verdict.expect ? ` [expects ${JSON.stringify(c.verdict.expect)}]` : ''}`}\n`);
}
