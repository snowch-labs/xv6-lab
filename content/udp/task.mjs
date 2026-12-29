// SPDX-License-Identifier: MIT
// The task of Chapter 18: deliver a datagram. The chapter's UDP is given with two pieces taken out:
// in udp_rx(), putting the datagram into its port's queue and waking recv(); and in sys_recv(), the
// wait and the taking of the oldest datagram. Our own task, not one of MIT's.
import {ready, QUEUE, RECV} from './parts.mjs';

const head = '#include "kernel/types.h"\n#include "user/user.h"\n\n';
const wake = `${head}int
main(void)
{
  char buf[8];
  bind(2000);
  if(fork() == 0){
    sleep(2);
    send(2000, 7, "late", 4);
    exit(0);
  }
  int n = recv(2000, buf, 8);
  if(n > 0)
    write(1, buf, n);
  printf("\\n");
  wait(0);
  exit(0);
}
`;
const order = `${head}void
show(int max)
{
  char buf[8];
  memset(buf, '.', 8);
  int n = recv(2001, buf, max);
  printf("%d ", n);
  if(n > 0)
    write(1, buf, n);
  if(max < 8 && buf[max] != '.')
    printf(" past n");
  printf("\\n");
}

int
main(void)
{
  bind(2001);
  send(2001, 7, "one", 3);
  send(2001, 7, "two", 3);
  send(2001, 7, "three", 5);
  sleep(1);
  show(8);
  show(8);
  show(2);
  send(2001, 7, "four", 4);
  send(2001, 7, "five", 4);
  sleep(1);
  show(8);
  show(8);
  exit(0);
}
`;
const stop = `${head}int
main(void)
{
  int pid = fork();
  if(pid == 0){
    char ch;
    bind(2002);
    recv(2002, &ch, 1);
    exit(0);
  }
  sleep(2);
  kill(pid);
  wait(0);
  printf("stopped\\n");
  exit(0);
}
`;
const pair = `${head}int
main(void)
{
  bind(2003);
  for(int i = 0; i < 2; i++){
    if(fork() == 0){
      char buf[8];
      int n = recv(2003, buf, 8);
      printf("got %d\\n", n);
      exit(0);
    }
  }
  sleep(2);
  send(2003, 7, "a", 1);
  sleep(2);
  send(2003, 7, "bb", 2);
  wait(0);
  wait(0);
  exit(0);
}
`;

const GIVEN_QUEUE = `  // Put the datagram into the port's
  // queue, and wake recv().
`;
const GIVEN_RECV = `  // Wait until a datagram waits on the
  // port. Then take the oldest: copy
  // at most n bytes of it to buf.
`;

// A function of kernel/net.c, from its name to its own `{`; then its body, up to the `}` that starts
// a line; and a function whose body lacks a pattern.
const fn = name => String.raw`\n${name}\s*\([^)]*\)\s*\{`;
const IN = String.raw`(?:(?!\n\})[^])*`;
const RX = fn('udp_rx') + IN, RV = fn('sys_recv') + IN;
const lacks = (name, pattern) => String.raw`${fn(name)}(?:(?!\n\})(?!${pattern})[^])*\n\}`;
const WAKEUP = String.raw`\bwakeup\s*\(`;
const SLEEP = String.raw`\bsleep\s*\(`;

export default {
  id: 'task',
  title: 'Deliver a datagram',
  objective: 'Finish the kernel\u2019s UDP: put each datagram that comes in into its port\u2019s queue, and let `recv()` wait for one and take it.',
  intro: [
    'In this chapter you read a UDP header, saw that each `send()` is one datagram and each `recv()` takes one, that the destination port picks the queue, and that a datagram that finds no room is lost. Here you write the part of the kernel that hands a datagram to the program that waits for it.',
    'The chapter\u2019s UDP is in the files, with two pieces taken out: the end of `udp_rx()`, which gets each datagram that comes in, and the middle of `sys_recv()`, the kernel\u2019s side of `recv(port, buf, n)`.',
  ],
  lab: {
    goal: [
      'Write the two pieces in `kernel/net.c`, where the comments say. Both run with `netlock` held, which keeps the table of ports.',
      {list: [
        'In `udp_rx()`: the port\u2019s entry `pt` is found, and its queue is not full. Put the datagram into the queue, a ring of `NQ` places as in lesson {udp-lost}, and wake a `recv()` that waits for it. Its data starts at `udp + 1`, and is `len` bytes long. `pt->w` counts the datagrams put in, and `pt->q[pt->w % NQ]` is the next free place, a `struct dgram` with `len` and `data`.',
        'In `sys_recv()`: the port\u2019s entry `pt` is found. While no datagram waits, `pt->r == pt->w`, sleep, as `piperead()` does: on a channel that `udp_rx()` wakes, giving up `netlock` while asleep. A process that is killed while it waits gives back -1, as `piperead()` does. Then take the oldest datagram, at `pt->r % NQ`: copy at most n bytes of it to `buf` with `copyout()`, as in lesson {udp-datagram}, set n to how many it copied, and count it as taken out.',
      ]},
      'The calls are added already, as numbers 22 to 24 in `kernel/syscall.h`, in the table of `kernel/syscall.c`, and as stubs in `user/user.h` and `user/usys.pl`. The page builds your kernel and runs four programs. `wake` calls `recv()` before anything came: a child sends to the host\u2019s echo two ticks later.',
      {code: wake},
      '`order` sends three datagrams, takes them, one of them into a buffer of 2 bytes, and then two more, so that the ring goes round. `show()` fills `buf` with dots first, and says `past n` if `recv()` wrote past `max` bytes:',
      {code: order},
      '`pair` has two children that wait on the same port. One datagram wakes both, and only one of them may take it; the other waits for the next:',
      {code: pair},
      '`stop` kills a child that waits in `recv()`:',
      {code: stop},
      'It should show this:',
      {code: '$ wake\nlate\n$ order\n3 one\n3 two\n2 th\n4 four\n4 five\n$ pair\ngot 1\ngot 2\n$ stop\nstopped'},
      {strong: 'The C here:', text: '`memmove(dst, src, n)` copies n bytes in the kernel. `struct dgram *d = &pt->q[i];` keeps the address of place i in `d`, and `d->len` is its field `len`.'},
    ],
    files: ['kernel/net.c', 'kernel/net.h', 'kernel/syscall.h', 'kernel/syscall.c', 'user/user.h', 'user/usys.pl'],
    start: ready({queue: GIVEN_QUEUE, recv: GIVEN_RECV}),
    programs: [{name: 'wake', source: wake}, {name: 'order', source: order}, {name: 'pair', source: pair}, {name: 'stop', source: stop}],
    commands: ['wake', 'order', 'pair', 'stop'],
    expect: ['late', '3 one\n3 two\n2 th\n4 four\n4 five', 'got 1\ngot 2', 'stopped'],
    limit: 100,
    require: [
      {file: 'kernel/net.c', source: `${RV}${SLEEP}`, text: 'Output is right, but `sys_recv()` never sleeps: it keeps the processor busy while it waits. Sleep while no datagram waits, as `piperead()` does: `sleep(pt, &netlock);`.'},
      {file: 'kernel/net.c', source: String.raw`${RX}\bwakeup\s*\(\s*([^)]*?)\s*\)(?:(?!\n\})[^])*\n\}[^]*?${RV}\bsleep\s*\(\s*\1\s*,`, text: 'Output is right, but `sys_recv()` sleeps on another channel than the one `udp_rx()` wakes: something else, such as the timer, woke it. Sleep on the channel that `udp_rx()` wakes: `sleep(pt, &netlock)` and `wakeup(pt)`.'},
      {file: 'kernel/net.c', source: `${RV}(?:->|\\.)\\s*len\\b${IN}\\bcopyout\\s*\\(`, text: 'Output is right, but the copy uses n before it is made no more than the datagram\u2019s length. With a large n, `recv()` would copy bytes past the datagram, even past `d->data`, out of the kernel\u2019s own memory. Make n no more than `d->len` before the copy.'},
    ],
    hints: [
      {stage: 'endless', command: 'wake', file: 'kernel/net.c', source: lacks('udp_rx', WAKEUP), text: '`wake` waits for ever: its `recv()` went to sleep before the echo came, and nothing woke it. After `udp_rx()` puts the datagram in, it must wake the channel that `sys_recv()` sleeps on.',
        more: 'Add `wakeup(pt);` in `udp_rx()`, and sleep on `pt` in `sys_recv()`.'},
      {stage: 'endless', command: 'wake', file: 'kernel/net.c', source: String.raw`${RX}\bwakeup\s*\(\s*([^)]*?)\s*\)(?:(?!\n\})[^])*\n\}(?:(?!\nsys_recv\b)[^])*${RV}\bsleep\s*\(\s*(?!\1\s*,)`, text: '`wake` waits for ever: its `recv()` sleeps on one channel, and `udp_rx()` wakes another. Use the same, such as the port\u2019s entry: `sleep(pt, &netlock)` and `wakeup(pt)`.'},
      {stage: 'endless', command: 'stop', text: '`stop` waits for ever: the child was killed while it slept in `recv()`. `kill` woke it, and it went back to sleep. In the loop, test `myproc()->killed` first, and give back -1 then, after `release(&netlock)`.'},
      {stage: 'endless', command: 'wake', text: '`wake` waits for ever: its `recv()` never came back. Does `udp_rx()` count the datagram in, `pt->w += 1`, and wake the channel that `sys_recv()` sleeps on? Does `sys_recv()` wait only while `pt->r == pt->w`?'},
      {stage: 'endless', text: 'A program waited for ever in `recv()`. Wait only while `pt->r == pt->w`, and count each datagram: `pt->w += 1` when it is put in, and `pt->r += 1` when it is taken out.'},
      {stage: 'run', command: 'wake', file: 'kernel/net.c', source: lacks('sys_recv', SLEEP), text: '`wake` did not print `late`: its `recv()` came back at once, before the echo came, without a datagram. In `sys_recv()`, while no datagram waits, `pt->r == pt->w`, sleep: `sleep(pt, &netlock)`. Then take the oldest.'},
      {stage: 'run', command: 'wake', out: '^\\n?$', file: 'kernel/net.c', source: lacks('udp_rx', String.raw`(?:->|\.)\s*len\s*=`), text: '`recv()` gave back 0: the datagram\u2019s place in the queue has no length. In `udp_rx()`, keep the length of the data in the place: `d->len = len;`.'},
      {stage: 'run', command: 'wake', out: '^late\\x00', file: 'kernel/net.c', source: lacks('sys_recv', String.raw`(?:->|\.)\s*len\b`), text: '`recv()` gave back 8 for `late`, which is 4 bytes: it copied n bytes, as many as the buffer holds. Copy the datagram\u2019s own length when that is less: `if(n > d->len)`, then `n = d->len`.'},
      {stage: 'run', command: 'pair', out: '^got 1\\ngot (?!2)', text: '`pair`\u2019s second child came back from `recv()` without a datagram. The first datagram woke both children; one took it, and the other went on as if one were there. Test again after `sleep()` returns: wait in a loop, `while(pt->r == pt->w)`, not with `if`.'},
      {stage: 'run', command: 'order', out: 'past n', text: '`recv()` wrote more than n bytes into `buf`: `show(2)` found the byte after the first 2 changed. Make n no more than the datagram\u2019s length, and copy n bytes: `copyout(p->pagetable, buf, d->data, n)`.'},
      {stage: 'run', command: 'order', out: '^5 three', text: '`recv()` gave the newest datagram first. Take the oldest: it is at `pt->r % NQ`. `pt->w % NQ` is where the next one goes in.'},
      {stage: 'run', command: 'order', out: '^\\d+ one\\n\\d+ one', text: '`recv()` gave `one` twice: it did not count it as taken out. Add 1 to `pt->r` after the copy.'},
      {stage: 'run', command: 'order', out: '\\n5 three', text: '`recv()` gave back 5, and copied all of `three` into a buffer of 2 bytes. Copy at most n bytes: `if(n > d->len)`, then `n = d->len`, and copy n.'},
            {stage: 'run', command: 'order', text: '`order` should get each datagram once, the oldest first, and no more than the buffer holds. In `udp_rx()`, put each at `pt->w % NQ` with its length and data, then add 1 to `pt->w`. In `sys_recv()`, take from `pt->r % NQ`, copy at most n bytes, and add 1 to `pt->r`.'},
      {stage: 'run', text: 'A program showed something else. In `udp_rx()`, copy `len` bytes from `udp + 1` into the place\u2019s `data`, and keep `len` in its `len`. In `sys_recv()`, copy to `buf` with `copyout(p->pagetable, buf, d->data, n)`.'},
      {stage: 'panic', message: '^acquire', text: 'The kernel stopped in `acquire()`: a lock was taken while it was held already. `udp_rx()` and `sys_recv()` hold `netlock` already when your lines run: do not take it again. Each path out of `sys_recv()` lets go of it once.'},
      {stage: 'panic', message: '^release', text: 'The kernel stopped in `release()`: a lock was let go that was not held. `sys_recv()` lets go of `netlock` once on each way out: at the `return -1` of a killed process, and at its end.'},
      {stage: 'panic', message: 'sched locks', text: 'The kernel stopped: a process ended or slept while it held a lock. `sleep(pt, &netlock)` gives up `netlock` while it sleeps; a process that gives back -1 lets go of it first.'},
      {stage: 'panic', file: 'kernel/net.c', source: lacks('sys_recv', String.raw`\bcopyout\s*\(`), text: 'The kernel stopped. `buf` is an address in the program\u2019s memory, which the kernel cannot use as its own. Copy to it with `copyout(p->pagetable, buf, d->data, n)`, where `p` is `myproc()`.'},
      {stage: 'panic', text: 'The kernel stopped. Read the function in Output. Use only the place `pt->q[pt->w % NQ]` or `pt->q[pt->r % NQ]`, and copy at most `MAXDATA` bytes into a place.'},
      {stage: 'kernel', message: 'undeclared|not declared|unknown', text: 'The compiler does not know a name. The queue is `pt->q`, its counters `pt->r` and `pt->w`, a place is a `struct dgram` with `len` and `data`, and the lock is `netlock`.'},
    ],
    solution: {
      why: '`udp_rx()` puts each datagram at the place that `w` counts to and wakes the port; `sys_recv()` sleeps on the port while the queue is empty, then copies the oldest, at most n bytes, and counts it as taken out.',
      changes: {'kernel/net.c': [[GIVEN_QUEUE, QUEUE], [GIVEN_RECV, RECV]]},
    },
    pass: 'Each datagram waits in its port\u2019s queue, and `recv()` sleeps until one comes, takes the oldest, and stops waiting when its process is killed.',
  },
};
