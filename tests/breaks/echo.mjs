// SPDX-License-Identifier: MIT
// The breaks of each step of the kernel project "An echo service", beyond the lines that the step
// adds, which tests/break-project.mjs deletes, doubles and swaps by itself. Each is [name, files]:
// the step's answer with one or more changes.
const edit = (files, file, ...pairs) => ({...files, [file]: pairs.reduce((text, [from, to]) => {
  if (!text.includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return text.replace(from, () => to);
}, files[file])});
const ECHOD = 'user/echod.c', NET = 'kernel/net.c', USER = 'user/user.h';
const BIND = '  if(bind(2000) < 0){\n    printf("echod: no port\\n");\n    exit(1);\n  }\n';
const SEND1 = '    send(2000, 5000, buf, n);\n';
const SEND2 = '    send(2000, from, buf, n);\n';
const LOOP = '  for(;;){\n';
const SEVEN = '    if(from == 7)\n      continue;\n';
const KEEP = '  d->sport = ntohs(udp->sport);\n';
const COPY = '  // the sender\'s port, to *from\n  if(copyout(p->pagetable, from,\n             (char *)&d->sport,\n             sizeof(d->sport)) < 0)\n    n = -1;\n';
const COUNT = '    pt->drops += 1;\n';
const ZERO = '  pt->drops = 0;\n';
const LOOKUP = '  acquire(&netlock);\n  struct port *pt = findport(port);\n  if(pt == 0)\n    n = -1;  // not bound\n  else\n    n = pt->drops;\n  release(&netlock);\n  return n;\n';

export default {
  answer: answer => [
    ['no bind()', edit(answer, ECHOD, [BIND, ''])],
    ['one answer, no loop', edit(answer, ECHOD, [LOOP, '  {\n'])],
    ['the loop ends after one answer', edit(answer, ECHOD, [SEND1, `${SEND1}    break;\n`])],
    ['the whole buffer sent back', edit(answer, ECHOD, [SEND1, '    send(2000, 5000, buf, sizeof(buf));\n'])],
    ['strlen(buf) sent back', edit(answer, ECHOD, [SEND1, '    send(2000, 5000, buf, strlen(buf));\n'])],
    ['sent from port 2001', edit(answer, ECHOD, [SEND1, '    send(2001, 5000, buf, n);\n'])],
    ['sent to the host\'s port 2000', edit(answer, ECHOD, [SEND1, '    send(2000, 2000, buf, n);\n'])],
    ['sent to the echo service, port 7', edit(answer, ECHOD, [SEND1, '    send(2000, 7, buf, n);\n'])],
    ['the ports the other way round', edit(answer, ECHOD, [SEND1, '    send(5000, 2000, buf, n);\n'])],
    ['each answer sent twice', edit(answer, ECHOD, [SEND1, SEND1 + SEND1])],
    ['a printf for each datagram', edit(answer, ECHOD, [SEND1, `${SEND1}    printf("echod: %d bytes\\n", n);\n`])],
    ['a printf as it starts', edit(answer, ECHOD, [LOOP, `  printf("echod: ready\\n");\n${LOOP}`])],
    ['recv() of 1 byte', edit(answer, ECHOD, ['    int n = recv(2000, buf,\n                 sizeof(buf));\n', '    int n = recv(2000, buf, 1);\n'])],
    ['recv() of the wrong port', edit(answer, ECHOD, ['    int n = recv(2000, buf,\n', '    int n = recv(5000, buf,\n'])],
    ['a call with too few arguments', edit(answer, ECHOD, [SEND1, '    send(2000, buf, n);\n'])],
    ['a loop of two turns', edit(answer, ECHOD, [LOOP, '  for(int i = 0; i < 2; i++){\n'])],
    ['while(1)', edit(answer, ECHOD, [LOOP, '  while(1){\n'])],
    ['a while loop on recv()', edit(answer, ECHOD, ['  for(;;){\n    // one datagram, of n bytes\n    int n = recv(2000, buf,\n                 sizeof(buf));\n    if(n < 0)\n      break;\n    // the same n bytes, back\n    send(2000, 5000, buf, n);\n  }\n', '  int n;\n  while((n = recv(2000, buf,\n                  sizeof(buf))) >= 0)\n    send(2000, 5000, buf, n);\n'])],
    ['the port in a variable, and the whole buffer sent', edit(answer, ECHOD, ['  if(bind(2000) < 0){\n', '  int port = 2000;\n  if(bind(port) < 0){\n'], [SEND1, '    send(port, 5000, buf, sizeof(buf));\n'])],
    ['the last } missing', edit(answer, ECHOD, ['  exit(0);\n}\n', '  exit(0);\n'])],
    ['a syntax error', edit(answer, ECHOD, [SEND1, '    send(2000, 5000, buf, n)\n'])],
  ],
  sender: answer => [
    ['no ntohs()', edit(answer, NET, [KEEP, '  d->sport = udp->sport;\n'])],
    ['the destination port kept', edit(answer, NET, [KEEP, '  d->sport = ntohs(udp->dport);\n'])],
    ['the port never kept', edit(answer, NET, [KEEP, ''])],
    ['no copyout() of the port', edit(answer, NET, [COPY, ''])],
    ['the port written as if from were the kernel\'s', edit(answer, NET, [COPY, '  *(int *)from = d->sport;\n'])],
    ['a uint16 sport, copied as an int', edit(answer, NET, ['  int sport;            // the sender\'s port\n', '  uint16 sport;         // the sender\'s port\n'], ['             sizeof(d->sport)) < 0)\n', '             sizeof(int)) < 0)\n'])],
    ['the port of the next datagram copied', edit(answer, NET, [COPY, ''], ['  pt->r += 1;\n', `  pt->r += 1;\n  d = &pt->q[pt->r % NQ];\n${COPY}`])],
    ['n set to the copy\'s result', edit(answer, NET, ['             sizeof(d->sport)) < 0)\n    n = -1;\n', '             sizeof(d->sport)) < 0)\n    n = -1;\n  n = sizeof(d->sport);\n'])],
    ['the port kept per port, not per datagram', edit(answer, NET, ['  int sport;            // the sender\'s port\n', ''], ['  uint r, w;            // datagrams taken out, and put in\n', '  uint r, w;            // datagrams taken out, and put in\n  int sport;\n'], [KEEP, '  pt->sport = ntohs(udp->sport);\n'], ['             (char *)&d->sport,\n             sizeof(d->sport)) < 0)\n', '             (char *)&pt->sport,\n             sizeof(pt->sport)) < 0)\n'])],
    ['the address of d copied', edit(answer, NET, ['             (char *)&d->sport,\n', '             (char *)&d,\n'])],
    ['the port turned in sys_recv(), not in udp_rx()', edit(answer, NET, [KEEP, '  d->sport = udp->sport;\n'], [COPY, '  int s = ntohs(d->sport);\n  if(copyout(p->pagetable, from,\n             (char *)&s, sizeof(s)) < 0)\n    n = -1;\n'])],
    ['user.h not changed', edit(answer, USER, ['int recv(int, char*, int, int*);\n', 'int recv(int, char*, int);\n'])],
  ],
  reply: answer => [
    ['echod still calls recv() with three arguments', edit(answer, ECHOD, ['      sizeof(buf), &from);\n', '                 sizeof(buf));\n'])],
    ['echod still answers port 5000', edit(answer, ECHOD, [SEND2, '    send(2000, 5000, buf, n);\n'])],
    ['echod answers port 7 too', edit(answer, ECHOD, [SEVEN, ''])],
    ['echod skips port 7 with break', edit(answer, ECHOD, [SEVEN, '    if(from == 7)\n      break;\n'])],
    ['the test of port 7 after the send', edit(answer, ECHOD, [SEVEN, ''], [SEND2, `${SEND2}${SEVEN}`])],
    ['a loop of three turns', edit(answer, ECHOD, [LOOP, '  for(int i = 0; i < 3; i++){\n'])],
    ['a printf for each datagram', edit(answer, ECHOD, [SEND2, `${SEND2}    printf("echod: %d\\n", from);\n`])],
    ['the last } missing', edit(answer, ECHOD, ['  exit(0);\n}\n', '  exit(0);\n'])],
    ['recv() given 0 for from', edit(answer, ECHOD, ['      sizeof(buf), &from);\n', '                 sizeof(buf), 0);\n'])],
  ],
  drops: answer => [
    ['no count', edit(answer, NET, [COUNT, ''])],
    ['the count set to 1, not added', edit(answer, NET, [COUNT, '    pt->drops = 1;\n'])],
    ['the count where no program bound the port', edit(answer, NET, [COUNT, ''], ['    // no program bound the port\n', '    // no program bound the port\n    pt->drops += 1;\n'])],
    ['every datagram counted', edit(answer, NET, [COUNT, ''], ['  if(pt->w == pt->r + NQ){\n', '  pt->drops += 1;\n  if(pt->w == pt->r + NQ){\n'])],
    ['the datagrams that went in counted', edit(answer, NET, [COUNT, ''], ['  pt->w += 1;\n', '  pt->w += 1;\n  pt->drops += 1;\n'])],
    ['the count after release()', edit(answer, NET, [COUNT, ''], ['    // its queue is full\n    release(&netlock);\n', '    // its queue is full\n    release(&netlock);\n    pt->drops += 1;\n'])],
    ['read and clear, no 0 in bind()', edit(answer, NET, [ZERO, ''], ['    n = pt->drops;\n', '    n = pt->drops;\n  if(pt)\n    pt->drops = 0;\n'])],
    ['no 0 in bind()', edit(answer, NET, [ZERO, ''])],
    ['sys_drops() without netlock', edit(answer, NET, [LOOKUP, '  struct port *pt = findport(port);\n  if(pt == 0)\n    n = -1;  // not bound\n  else\n    n = pt->drops;\n  return n;\n'])],
    ['sys_drops() without a test of pt', edit(answer, NET, [LOOKUP, '  acquire(&netlock);\n  struct port *pt = findport(port);\n  n = pt->drops;\n  release(&netlock);\n  return n;\n'])],
    ['sys_drops() gives 0 for a port that no program bound', edit(answer, NET, ['    n = -1;  // not bound\n', '    n = 0;  // not bound\n'])],
    ['sys_drops() returns -1 with netlock held', edit(answer, NET, ['  if(pt == 0)\n    n = -1;  // not bound\n  else\n    n = pt->drops;\n', '  if(pt == 0)\n    return -1;  // not bound\n  n = pt->drops;\n'])],
    ['sys_drops() takes netlock twice', edit(answer, NET, ['  acquire(&netlock);\n  struct port *pt = findport(port);\n  if(pt == 0)\n', '  acquire(&netlock);\n  acquire(&netlock);\n  struct port *pt = findport(port);\n  if(pt == 0)\n'])],
    ['the count in another field', edit(answer, NET, [COUNT, '    pt->r += 0;\n'])],
  ],
};
