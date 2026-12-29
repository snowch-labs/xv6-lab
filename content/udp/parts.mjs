// SPDX-License-Identifier: MIT
// What the lessons and the task of Chapter 18 share: a small UDP for xv6, written for this course.
// The course's xv6 has no system call for the network, so each kernel of this chapter gets these
// lines ready-made (`ready`, as a lab's `start` gives lines): a UDP header in kernel/net.h; in
// kernel/net.c a table of ports, the delivery of a datagram that came, the sending of one, and the
// system calls bind, send and recv; and their numbers 22 to 24, as Chapter 1's task adds a call.
// The design is the course's own; the calls are named as sockets name them. The UDP header is the
// one of RFC 768.

export const c = body => `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
${body}  exit(0);
}
`;

// The UDP header, after the IP header of struct ip in kernel/net.h.
const UDP_H = `
// A UDP header (RFC 768). Then the data.
struct udp {
  uint16 sport;  // the sender's port
  uint16 dport;  // the receiver's port
  uint16 ulen;   // header and data, in bytes
  uint16 sum;    // checksum; 0: none
} __attribute__((packed));
`;

// The lines of kernel/net.c that the lessons stand in for. Each is in the file once.
// findport(): the entry of a bound port.
export const FIND = `  if(port == 0)
    return 0;  // never bound
  for(int i = 0; i < NPORT; i++)
    if(ports[i].port == port)
      return &ports[i];
  return 0;
`;
// udp_rx(): the datagram's port, and the tests that drop it.
export const LOOKUP = `  struct port *pt =
    findport(ntohs(udp->dport));
`;
export const UNBOUND = `  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
`;
export const FULL = `  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
`;
// udp_rx(): the datagram goes into the port's queue, and recv() is woken.
export const QUEUE = `  struct dgram *d =
    &pt->q[pt->w % NQ];
  d->len = len;
  memmove(d->data, udp + 1, len);
  pt->w += 1;
  wakeup(pt);
`;
// udp_send(): the UDP header of a datagram that goes out.
export const HEADER = `  udp->sport = htons(sport);
  udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
`;
// sys_send(): its arguments, and the one datagram that it sends.
export const SEND = `  int sport, dport, n;
  uint64 buf;
  char data[MAXDATA];

  argint(0, &sport);
  argint(1, &dport);
  argaddr(2, &buf);
  argint(3, &n);
  if(n < 0 || n > MAXDATA)
    return -1;
  struct proc *p = myproc();
  if(copyin(p->pagetable, data,
            buf, n) < 0)
    return -1;
  // one datagram, of n bytes
  return udp_send(sport, dport,
                  data, n);
`;
// sys_recv(): wait for a datagram on the port, and take the oldest.
export const RECV = `  while(pt->r == pt->w){
    if(myproc()->killed){
      release(&netlock);
      return -1;
    }
    sleep(pt, &netlock);
  }
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
`;

const udpC = ({queue = QUEUE, recv = RECV} = {}) => `// UDP: a program binds a port, sends datagrams to the host,
// and receives the datagrams that come to its port.

// The host's hardware address. A real kernel asks for it with ARP;
// here it is known, as it is in QEMU's user network.
static uint8 host_mac[ETHADDR_LEN] = { 0x52, 0x55, 0x0a, 0x00, 0x02, 0x02 };
static uint32 host_ip = MAKE_IP_ADDR(10, 0, 2, 2);

#define NPORT   4   // ports that programs can bind
#define NQ      4   // datagrams that can wait on one port
#define MAXDATA 64  // the most bytes of data in one datagram

struct dgram {
  int len;              // bytes of data
  char data[MAXDATA];
};

struct port {
  int port;             // its number; 0: the entry is free
  uint r, w;            // datagrams taken out, and put in
  struct dgram q[NQ];   // the queue: a ring, as uartputc()'s
};

static struct port ports[NPORT];  // netlock keeps them

// The entry of a bound port, or 0. The caller holds netlock.
static struct port *
findport(int port)
{
${FIND}}

// A datagram came to this machine: it waits on its port for recv().
// A datagram that no program can take is dropped.
static void
udp_rx(struct ip *ip)
{
  int hlen = (ip->ip_vhl & 0xf) * 4;
  struct udp *udp = (struct udp *)((uint8 *)ip + hlen);

  if(ntohs(ip->ip_len) - hlen < sizeof(struct udp))
    return;
  int len = ntohs(udp->ulen) - sizeof(struct udp);  // its data
  if(len < 0 || hlen + ntohs(udp->ulen) > ntohs(ip->ip_len) || len > MAXDATA)
    return;

  acquire(&netlock);
${LOOKUP}${UNBOUND}${FULL}${queue}  release(&netlock);
}

// Sends n bytes of data from this machine's port sport to the host's port dport.
static int
udp_send(int sport, int dport, char *data, int n)
{
  char frame[sizeof(struct eth) + sizeof(struct ip) + sizeof(struct udp) + MAXDATA];
  struct eth *eth = (struct eth *)frame;
  struct ip *ip = (struct ip *)(eth + 1);
  struct udp *udp = (struct udp *)(ip + 1);

  memset(frame, 0, sizeof(frame));
  memmove(eth->dhost, host_mac, ETHADDR_LEN);
  memmove(eth->shost, local_mac, ETHADDR_LEN);
  eth->type = htons(ETHTYPE_IP);

  ip->ip_vhl = 0x45;  // IPv4, a header of 5 words
  ip->ip_len = htons(sizeof(struct ip) + sizeof(struct udp) + n);
  ip->ip_ttl = 64;
  ip->ip_p = IPPROTO_UDP;
  ip->ip_src = htonl(local_ip);
  ip->ip_dst = htonl(host_ip);
  ip->ip_sum = in_cksum((uint8 *)ip, sizeof(struct ip));

${HEADER}  memmove(udp + 1, data, n);

  return e1000_transmit(frame, sizeof(struct eth) + sizeof(struct ip) + sizeof(struct udp) + n);
}

// int bind(int port): datagrams that come to port wait for recv().
// Any datagrams that waited on it before are dropped.
uint64
sys_bind(void)
{
  int port;

  argint(0, &port);
  if(port <= 0 || port > 0xffff)
    return -1;
  acquire(&netlock);
  struct port *pt = findport(port);
  for(int i = 0; pt == 0 && i < NPORT; i++)
    if(ports[i].port == 0)
      pt = &ports[i];
  if(pt == 0){
    // every entry is taken
    release(&netlock);
    return -1;
  }
  pt->port = port;
  pt->r = pt->w = 0;
  release(&netlock);
  return 0;
}

// int send(int sport, int dport, char *buf, int n): sends n bytes from buf
// as one datagram, from port sport to the host's port dport.
uint64
sys_send(void)
{
${SEND}}

// int recv(int port, char *buf, int n): waits for a datagram on a bound port,
// and copies its first n bytes, at most, to buf. Returns how many it copied.
uint64
sys_recv(void)
{
  int port, n;
  uint64 buf;

  argint(0, &port);
  argaddr(1, &buf);
  argint(2, &n);
  if(n < 0)
    return -1;
  acquire(&netlock);
  struct port *pt = findport(port);
  if(pt == 0){
    release(&netlock);
    return -1;
  }
${recv}  release(&netlock);
  return n;
}

`;

// The lines that each kernel of this chapter gets ready-made. The task's lack two pieces.
export const ready = parts => ({
  'kernel/net.h': [['#define ICMP_ECHOREPLY   0\n#define ICMP_ECHOREQUEST 8\n', `#define ICMP_ECHOREPLY   0\n#define ICMP_ECHOREQUEST 8\n${UDP_H}`]],
  'kernel/net.c': [
    ['  memmove(local_mac, mac, ETHADDR_LEN);\n', '  memmove(local_mac, mac, ETHADDR_LEN);\n  initlock(&netlock, "net");\n'],
    ['// e1000_init() gives', 'static struct spinlock netlock;  // keeps UDP\'s ports\n\n// e1000_init() gives'],
    ['static void\nip_rx(', `${udpC(parts)}static void\nip_rx(`],
    ['    icmp_rx(eth, ip, sizeof(struct eth) + ntohs(ip->ip_len));\n', '    icmp_rx(eth, ip, sizeof(struct eth) + ntohs(ip->ip_len));\n  else if(ip->ip_p == IPPROTO_UDP)\n    udp_rx(ip);\n'],
  ],
  'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_bind   22\n#define SYS_send   23\n#define SYS_recv   24\n']],
  'kernel/syscall.c': [
    ['extern uint64 sys_close(void);\n', 'extern uint64 sys_close(void);\nextern uint64 sys_bind(void);\nextern uint64 sys_send(void);\nextern uint64 sys_recv(void);\n'],
    ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_bind]    sys_bind,\n[SYS_send]    sys_send,\n[SYS_recv]    sys_recv,\n'],
  ],
  'user/user.h': [['int uptime(void);\n', 'int uptime(void);\nint bind(int);\nint send(int, int, char*, int);\nint recv(int, char*, int);\n']],
  'user/usys.pl': [['entry("uptime");\n', 'entry("uptime");\nentry("bind");\nentry("send");\nentry("recv");\n']],
});
export const READY = ready();
