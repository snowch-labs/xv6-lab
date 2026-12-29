// SPDX-License-Identifier: MIT
// The breaks of the Chapter 18 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
import {QUEUE, RECV} from '../../content/udp/parts.mjs';

const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const F = 'kernel/net.c';
const KILLED = '    if(myproc()->killed){\n      release(&netlock);\n      return -1;\n    }\n';
const MIN = '  if(n > d->len)\n    n = d->len;\n';
const PIPE = `  while(pt->r == pt->w){
    if(myproc()->killed){
      release(&netlock);
      return -1;
    }
    sleep(pt, &netlock);
  }
`;
export default answer => [
  ['no wakeup', edit(answer, F, '  wakeup(pt);\n', '')],
  ['wakeup before the datagram is in (right: netlock is held)', edit(edit(answer, F, '  wakeup(pt);\n', ''), F, '  struct dgram *d =\n    &pt->q[pt->w % NQ];\n', '  wakeup(pt);\n  struct dgram *d =\n    &pt->q[pt->w % NQ];\n')],
  ['wakeup of another channel', edit(answer, F, '  wakeup(pt);\n', '  wakeup(&pt->w);\n')],
  ['sleep on another channel', edit(answer, F, '    sleep(pt, &netlock);\n', '    sleep(&pt->r, &netlock);\n')],
  ['w not counted', edit(answer, F, '  pt->w += 1;\n', '')],
  ['the length after the copy', edit(answer, F, MIN + '  struct proc *p = myproc();\n  if(copyout(p->pagetable, buf,\n             d->data, n) < 0)\n    n = -1;\n', '  struct proc *p = myproc();\n  if(copyout(p->pagetable, buf,\n             d->data, n) < 0)\n    n = -1;\n' + MIN)],
  ['copies d->len bytes', edit(answer, F, '             d->data, n) < 0)\n', '             d->data, d->len) < 0)\n')],
  ['sleeps on ticks', edit(answer, F, '    sleep(pt, &netlock);\n', '    sleep(&ticks, &netlock);\n')],
  ['other names (right)', edit(edit(answer, F, RECV, RECV.replace(/\bd\b/g, 'dg')), F, QUEUE, `  pt->q[pt->w % NQ].len = len;\n  memmove(pt->q[pt->w % NQ].data, udp + 1, len);\n  pt->w += 1;\n  wakeup(pt);\n`)],
  ['r not counted', edit(answer, F, '  pt->r += 1;\n', '')],
  ['no killed test', edit(answer, F, KILLED, '')],
  ['killed without release', edit(answer, F, KILLED, '    if(myproc()->killed)\n      return -1;\n')],
  ['if for while', edit(answer, F, '  while(pt->r == pt->w){\n', '  if(pt->r == pt->w){\n')],
  ['no wait at all', edit(answer, F, PIPE, '')],
  ['a busy wait', edit(answer, F, '    sleep(pt, &netlock);\n', '    release(&netlock);\n    acquire(&netlock);\n')],
  ['the newest', edit(answer, F, '    &pt->q[pt->r % NQ];\n  if(n > d->len)', '    &pt->q[(pt->w - 1) % NQ];\n  if(n > d->len)')],
  ['no % in udp_rx', edit(answer, F, '    &pt->q[pt->w % NQ];\n  d->len = len;', '    &pt->q[pt->w];\n  d->len = len;')],
  ['no % in recv', edit(answer, F, '    &pt->q[pt->r % NQ];\n  if(n > d->len)', '    &pt->q[pt->r];\n  if(n > d->len)')],
  ['always the whole datagram', edit(answer, F, MIN, '  n = d->len;\n')],
  ['never the datagram\u2019s length', edit(answer, F, MIN, '')],
  ['no length kept', edit(answer, F, '  d->len = len;\n', '')],
  ['the data not copied', edit(answer, F, '  memmove(d->data, udp + 1, len);\n', '')],
  ['the header copied too', edit(answer, F, '  memmove(d->data, udp + 1, len);\n', '  memmove(d->data, udp, len);\n')],
  ['acquire again in udp_rx', edit(answer, F, QUEUE, `  acquire(&netlock);\n${QUEUE}`)],
  ['acquire again in recv', edit(answer, F, PIPE, `  acquire(&netlock);\n${PIPE}`)],
  ['release in recv too', edit(answer, F, '  pt->r += 1;\n', '  pt->r += 1;\n  release(&netlock);\n')],
  ['copyout with the kernel address', edit(answer, F, '  if(copyout(p->pagetable, buf,\n             d->data, n) < 0)\n', '  if(copyout(p->pagetable, (uint64)d->data,\n             buf, n) < 0)\n')],
  ['with memmove to buf', edit(answer, F, '  struct proc *p = myproc();\n  if(copyout(p->pagetable, buf,\n             d->data, n) < 0)\n    n = -1;\n', '  memmove((char *)buf, d->data, n);\n')],
  ['a loop of its own (right)', edit(answer, F, RECV, `  for(;;){
    if(pt->w != pt->r)
      break;
    if(myproc()->killed){
      release(&netlock);
      return -1;
    }
    sleep(pt, &netlock);
  }
  struct dgram *d = &pt->q[pt->r % NQ];
  int len = d->len < n ? d->len : n;
  if(copyout(myproc()->pagetable, buf, d->data, len) < 0)
    len = -1;
  pt->r++;
  n = len;
`)],
  ['killed() tested after sleep (right)', edit(answer, F, PIPE, `  while(pt->r == pt->w){
    sleep(pt, &netlock);
    if(myproc()->killed){
      release(&netlock);
      return -1;
    }
  }
`)],
];
