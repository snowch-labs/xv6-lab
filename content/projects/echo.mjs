// SPDX-License-Identifier: MIT
// The project of Part 6, a kernel project: write a UDP echo service, a program that serves in the
// background, and change the kernel so that it can answer whoever sent a datagram and count the
// datagrams that its port lost. Chapter 18's UDP and its calls are given ready-made, as its lessons
// get them. The host checks every answer on the wire. Our own task, not one of MIT's. README.md in
// content/ says what it holds.
import {ready} from '../udp/parts.mjs';

// Every program of this project starts with these lines.
const c = body => `#include "kernel/types.h"
#include "user/user.h"

${body}`;

// The learner's program, a new file: as given, and after each step.
const ECHOD = c(`// echod: the echo service. It
// answers each datagram to port
// 2000 with the same bytes.
int
main(void)
{
  exit(0);
}
`);
const MAIN = 'int\nmain(void)\n{\n  exit(0);\n}\n';
const MAIN1 = `int
main(void)
{
  char buf[64];

  if(bind(2000) < 0){
    printf("echod: no port\\n");
    exit(1);
  }
  for(;;){
    // one datagram, of n bytes
    int n = recv(2000, buf,
                 sizeof(buf));
    if(n < 0)
      break;
    // the same n bytes, back
    send(2000, 5000, buf, n);
  }
  exit(0);
}
`;
// Step 2 changes these lines of step 1's answer.
const BUF = '  char buf[64];\n';
const BUF2 = '  char buf[64];\n  int from;  // the sender\'s port\n';
const RECV1 = `    int n = recv(2000, buf,
                 sizeof(buf));
    if(n < 0)
      break;
    // the same n bytes, back
    send(2000, 5000, buf, n);
`;
const RECV2 = `    int n = recv(2000, buf,
      sizeof(buf), &from);
    if(n < 0)
      break;
    // not an echo service: it
    // would answer back for ever
    if(from == 7)
      continue;
    // the same n bytes, back to
    // the port they came from
    send(2000, from, buf, n);
`;

// The programs that the page runs. `sleep n` waits n ticks: the shell's prompt comes back before
// `echod &` has loaded and bound its port, and a datagram that comes before then is dropped.
const SLEEP = c(`int
main(int argc, char *argv[])
{
  sleep(atoi(argv[1]));
  exit(0);
}
`);
const WHO = c(`int
main(void)
{
  char buf[8];
  int from = 0;
  bind(2003);
  send(2003, 7, "hi", 2);
  int n = recv(2003, buf, 8,
               &from);
  printf("%d bytes from port",
         n);
  printf(" %d\\n", from);
  exit(0);
}
`);
// Two datagrams from two ports wait in one queue before keep takes them.
const KEEPER = c(`int
main(void)
{
  char buf[8];
  int from;
  bind(2001);
  sleep(30); // both come now
  for(int i = 0; i < 2; i++){
    int n = recv(2001, buf, 8,
                 &from);
    printf("%d from %d\\n",
           n, from);
  }
  exit(0);
}
`);
const HOLD = c(`int
main(void)
{
  bind(2001);
  sleep(100); // and never recv()
  exit(0);
}
`);
const DROPS = c(`int
main(int argc, char *argv[])
{
  int port = atoi(argv[1]);
  printf("%d\\n", drops(port));
  exit(0);
}
`);
const AGAIN = c(`int
main(void)
{
  bind(2001);
  printf("%d\\n", drops(2001));
  exit(0);
}
`);
const PROGRAMS = {
  echod: {name: 'echod', source: '#include "user/echod.c"\n'},
  sleep: {name: 'sleep', source: SLEEP},
  who: {name: 'who', source: WHO},
  keep: {name: 'keep', source: KEEPER},
  hold: {name: 'hold', source: HOLD},
  drops: {name: 'drops', source: DROPS},
  again: {name: 'again', source: AGAIN},
};

// The host's steps, and the lines that each shows on the wire.
const udp = (port, from, data, wait) => ({udp: {port, from, data, ...wait && {wait}}});
const said = (port, data) => `udp 10.0.2.15:${port} ${JSON.stringify(data)}`;
const ARP = 'host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n';
const IN = (from, data, port = 2000) => `host: UDP 10.0.2.2:${from} > 10.0.2.15:${port} "${data}"`;
const OUT = (to, data) => `xv6: UDP 10.0.2.15:2000 > 10.0.2.2:${to} "${data}"`;
const ASKED = (from, data) => `${IN(from, data)}\n${OUT(from, data)}`;
// The line that Output shows for a step of the host's, before the frames on the wire.
const HOST = (port, data) => `[host] ${said(port, data)}`;

// The lines that the project gives ready-made (lab.start): Chapter 18's UDP and its calls, and a
// system call drops(port), number 25, whose body gives back -1 until step 3.
const STUB = `// int drops(int port): how many datagrams came to the bound
// port and found its queue full, since it was bound.
// -1 when no program bound the port.
uint64
sys_drops(void)
{
  return -1;
}

`;
const DROPS_BODY = 'uint64\nsys_drops(void)\n{\n  return -1;\n}\n';
const R = ready();
const START = {...R,
  'kernel/net.c': [...R['kernel/net.c'], ['static void\nip_rx(', `${STUB}static void\nip_rx(`]],
  'kernel/syscall.h': [['#define SYS_close  21\n', '#define SYS_close  21\n#define SYS_bind   22\n#define SYS_send   23\n#define SYS_recv   24\n#define SYS_drops  25\n']],
  'kernel/syscall.c': [
    ['extern uint64 sys_close(void);\n', 'extern uint64 sys_close(void);\nextern uint64 sys_bind(void);\nextern uint64 sys_send(void);\nextern uint64 sys_recv(void);\nextern uint64 sys_drops(void);\n'],
    ['[SYS_close]   sys_close,\n', '[SYS_close]   sys_close,\n[SYS_bind]    sys_bind,\n[SYS_send]    sys_send,\n[SYS_recv]    sys_recv,\n[SYS_drops]   sys_drops,\n'],
  ],
  'user/user.h': [['int uptime(void);\n', 'int uptime(void);\nint bind(int);\nint send(int, int, char*, int);\nint recv(int, char*, int);\nint drops(int);\n']],
  'user/usys.pl': [['entry("uptime");\n', 'entry("uptime");\nentry("bind");\nentry("send");\nentry("recv");\nentry("drops");\n']],
};

// Step 2's kernel: the sender's port, kept with the datagram and given to recv().
const FIELD = '  int len;              // bytes of data\n';
const FIELD2 = '  int len;              // bytes of data\n  int sport;            // the sender\'s port\n';
const KEEP = '  d->len = len;\n';
const KEEP2 = '  d->len = len;\n  d->sport = ntohs(udp->sport);\n';
const ARGS = '  int port, n;\n  uint64 buf;\n\n  argint(0, &port);\n  argaddr(1, &buf);\n  argint(2, &n);\n';
const ARGS2 = '  int port, n;\n  uint64 buf, from;\n\n  argint(0, &port);\n  argaddr(1, &buf);\n  argint(2, &n);\n  argaddr(3, &from);\n';
const COPY = '             d->data, n) < 0)\n    n = -1;\n';
const COPY2 = `             d->data, n) < 0)
    n = -1;
  // the sender's port, to *from
  if(copyout(p->pagetable, from,
             (char *)&d->sport,
             sizeof(d->sport)) < 0)
    n = -1;
`;
const PROTO = 'int recv(int, char*, int);\n';
const PROTO2 = 'int recv(int, char*, int, int*);\n';
// Step 3's kernel: a count of drops in each port.
const QUEUE = '  struct dgram q[NQ];   // the queue: a ring, as uartputc()\'s\n';
const QUEUE3 = '  struct dgram q[NQ];   // the queue: a ring, as uartputc()\'s\n  int drops;            // datagrams that found it full\n';
const FULL = '    // its queue is full\n';
const FULL3 = '    // its queue is full\n    pt->drops += 1;\n';
const BIND = '  pt->r = pt->w = 0;\n';
const BIND3 = '  pt->r = pt->w = 0;\n  pt->drops = 0;\n';
const DROPS_BODY3 = `uint64
sys_drops(void)
{
  int port, n;

  argint(0, &port);
  acquire(&netlock);
  struct port *pt = findport(port);
  if(pt == 0)
    n = -1;  // not bound
  else
    n = pt->drops;
  release(&netlock);
  return n;
}
`;

// Patterns for hints and checks. A function, from its name to its own `{`, and its body, up to the
// `}` that starts a line.
const fn = name => String.raw`\n${name}\s*\([^)]*\)\s*\{`;
const BODY = String.raw`(?:(?!\n\})[^])*`;
// A loop with no end, for(;;) or while(1), or one that goes on while recv() takes datagrams.
const LOOP = String.raw`\bfor\s*\(\s*;\s*;\s*\)|\bwhile\s*\(\s*1\s*\)|\bwhile\s*\([^;{]*\brecv\s*\(`;
// No printf after the first recv(): in echod's loop.
const QUIET = String.raw`^(?<![^])(?![^]*\brecv\s*\([^]*\bprintf\s*\()`;
const BINDS = String.raw`\bbind\s*\(\s*2000\s*\)`;
// A line that the host shows for any UDP datagram that xv6 sent.
const ANSWER = String.raw`xv6: UDP 10\.0\.2\.15:\d+ > 10\.0\.2\.2:\d+ `;

export default {
  id: 'echo',
  part: 5,
  title: 'An echo service',
  objective: 'Write a program that answers each UDP datagram with the same bytes, and change the kernel so that it can answer whoever sent one and count what its port lost.',
  intro: [
    'A service is a program that waits for messages and answers them, such as the echo service that the host at the other end of the wire runs on its port 7. In this project you write one for xv6, `echod`, which answers each datagram that comes to port 2000 with the same bytes. It runs in the background, while the shell goes on. It uses what Part 6 showed: the card that carries the frames, the addresses on them, and Chapter 18\u2019s UDP with its calls `bind`, `send` and `recv`, which the project gives ready-made, as Chapter 18\u2019s lessons had them.',
    'You write `user/echod.c` and change xv6 in four steps. After each step the page builds your kernel and the programs, and runs them; the host at the other end of the wire sends datagrams, and Output shows each frame on the wire. The project is optional. You can stop at any time, because your files are kept in this browser.',
  ],
  finished: {
    text: 'In the end `echod` answers each datagram from the port that it came from, and the kernel counts the datagrams that a port could not take:',
    table: {head: ['What happens', 'What Output shows'], rows: [
      ['The host sends `hi` to port 2000, from its port 6000', '`xv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 "hi"`: `echod`\u2019s answer'],
      ['The host\u2019s echo service, port 7, sends `loop`', 'No answer: two echo services would answer each other for ever'],
      ['Six datagrams come to a port whose program does not read', '`drops 2001` shows `2`: its queue held 4'],
    ]},
  },
  lab: {
    files: ['user/echod.c', 'kernel/net.c', 'user/user.h', 'kernel/net.h', 'kernel/syscall.h', 'kernel/syscall.c', 'user/usys.pl'],
    create: {'user/echod.c': ECHOD},
    start: START,
    // A wait for ever is stopped sooner than by the page's own limit.
    limit: 100,
  },
  steps: [{
    id: 'answer',
    title: 'Answer each datagram',
    goal: [
      'Write `echod` in `user/echod.c`. It binds port 2000. Then, again and again for ever, it takes one datagram with `recv()` and sends the same bytes back with `send()`, from port 2000 to port 5000 of the host, where the host\u2019s program waits for the answer in this step.',
      'The calls are those of Chapter 18, in `user/user.h`:',
      {code: 'int bind(int port);\nint send(int sport, int dport,\n         char *buf, int n);\nint recv(int port, char *buf,\n         int n);'},
      {list: [
        'Each `recv()` takes one datagram, and gives back how many bytes it copied into `buf` (lesson {udp-datagram}). Send that many back, as one datagram.',
        '`echod` never ends, and it prints nothing: it runs in the background, and its words would land in the middle of other commands\u2019 output.',
      ]},
      'The page builds your kernel and `echod`, and types this:',
      {code: '$ echod &\n$ sleep 5'},
      'With `&` the shell starts `echod` and comes back at once, without waiting for it to end. `sleep 5` waits 5 ticks, so that `echod` has loaded and bound its port before anything comes to it. Then the host sends `hello` and `hi` to port 2000, from its port 5000. Output should show this. Each `[host]` line says what the host did, and the lines under it are the frames on the wire, one line each:',
      {code: `$ echod &\n$ sleep 5\n${HOST(2000, 'hello')}\n${ARP}${ASKED(5000, 'hello')}\n${HOST(2000, 'hi')}\n${ASKED(5000, 'hi')}`},
      'The host asks for xv6\u2019s hardware address first, with ARP, as in Chapter 17.',
      {strong: 'The C here:', text: '`for(;;){ ... }` is a loop with no test: it runs for ever, until a `break` leaves it, or the program ends.'},
    ],
    help: [
      'Keep `buf` for one datagram at a time: `char buf[64];` is as large as the kernel\u2019s `MAXDATA`. Each `recv()` overwrites the start of it, and the bytes after the n that it gives back are left from before.',
    ],
    outline: ['`char buf[64];`', '`bind(2000)`, once, before the loop', 'in a `for(;;)` loop: `int n = recv(2000, buf, sizeof(buf));`', 'then `send(2000, 5000, buf, n);`'],
    programs: [PROGRAMS.echod, PROGRAMS.sleep],
    commands: ['echod &', 'sleep 5', udp(2000, 5000, 'hello'), udp(2000, 5000, 'hi')],
    expect: ['', '', `${ARP}${ASKED(5000, 'hello')}`, ASKED(5000, 'hi')],
    require: [
      {file: 'user/echod.c', source: LOOP, text: 'Output is right, but `echod` answers only as many datagrams as its lines or its loop count. Take and answer them in a loop that never ends, `for(;;)`, so that it answers every one that comes.'},
      {file: 'user/echod.c', source: QUIET, text: 'Output is right, but `echod` prints as it works. It runs in the background, and what it prints lands in the middle of other commands\u2019 output. Take out the `printf` after `recv()`.'},
    ],
    hints: [
      {stage: 'program', message: 'too few arguments|too many arguments', text: '`echod` calls `bind`, `send` or `recv` with another number of arguments than `user/user.h` gives it: `bind(port)`, `send(sport, dport, buf, n)` and `recv(port, buf, n)`.'},
      {stage: 'program', message: '<eof>', text: '`echod` did not build: the compiler reached the end of `user/echod.c` inside a block. A `{` has no `}` that closes it. Count them: each `{` of `main`, of the `if` and of the loop needs its own `}`.'},
      {stage: 'program', text: '`echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.'},
      {stage: 'run', command: 'echod &', out: '\\S', text: '`echod` printed something. It runs in the background, and prints nothing: what it prints would land in the middle of other commands\u2019 output. Take out its `printf`s.'},
      {stage: 'run', command: 'sleep 5', out: '\\S', text: '`echod` printed something while `sleep 5` ran. It runs in the background, and prints nothing: what it prints would land in the middle of other commands\u2019 output. Take out its `printf`s.'},
      {stage: 'run', command: said(2000, 'hello'), out: String.raw`^(?![^]*${ANSWER})`, file: 'user/echod.c', source: String.raw`^(?<![^])(?![^]*${BINDS})`, text: 'No answer came: `echod` did not bind port 2000, so the kernel dropped `hello`, as lesson {udp-lost} showed. Call `bind(2000)` first, once.'},
      {stage: 'run', command: said(2000, 'hello'), out: String.raw`^(?![^]*${ANSWER})`, file: 'user/echod.c', source: String.raw`^(?<![^])(?![^]*\brecv\s*\()`, text: 'No answer came: `echod` never takes a datagram. In a loop, take one with `recv(2000, buf, sizeof(buf))`, and send it back.'},
      {stage: 'run', command: said(2000, 'hello'), out: String.raw`^(?![^]*${ANSWER})`, text: 'No answer came to `hello`. `echod` should bind port 2000, take the datagram with `recv()`, and send its n bytes back with `send(2000, 5000, buf, n)`. Does it reach the `send()`? A program that ends, or faults, before it answers sends nothing.'},
      {stage: 'run', out: String.raw`xv6: UDP 10\.0\.2\.15:(?!2000 )\d+ `, text: 'The answer came from another port than 2000. `send()`\u2019s first argument is the port that it is sent from: send from 2000, the port that the host sent to, so that the host knows which service answered.'},
      {stage: 'run', out: String.raw`xv6: UDP 10\.0\.2\.15:2000 > 10\.0\.2\.2:7 `, text: 'The answer went to the host\u2019s echo service, port 7. The echo service answered back with the same bytes, `echod` answered that, and so on, for as long as the host listened. In this step the host\u2019s program waits on port 5000: `send(2000, 5000, buf, n)`.'},
      {stage: 'run', out: String.raw`xv6: UDP 10\.0\.2\.15:2000 > 10\.0\.2\.2:(?!5000 |7 )\d+ `, text: 'The answer went to another port of the host than 5000, where no program waits for it. In this step the host\u2019s program waits on port 5000: `send(2000, 5000, buf, n)`.'},
      {stage: 'run', out: String.raw`xv6: UDP [^\n]*\nxv6: UDP `, text: 'Two datagrams went out for one that came. Send one answer for each datagram that `recv()` takes, with all its bytes.'},
      {stage: 'run', command: said(2000, 'hello'), out: String.raw`> 10\.0\.2\.2:5000 (?!"hello"\n)`, text: 'The answer is not `hello`, all 5 bytes of it, and nothing more. `recv(2000, buf, sizeof(buf))` takes up to 64 bytes of a datagram, and gives back how many it took, n. Send back those n bytes: `send(2000, 5000, buf, n)`.'},
      {stage: 'run', command: said(2000, 'hi'), out: String.raw`^(?![^]*${ANSWER})`, text: '`echod` answered `hello`, but not `hi`: it took one datagram, and then ended or stopped taking them. Take and answer them in a loop that never ends, `for(;;)`.'},
      {stage: 'run', command: said(2000, 'hi'), out: String.raw`> 10\.0\.2\.2:5000 (?!"hi"\n)`, text: 'The answer to `hi` is not `hi` alone. `buf` still holds the bytes of `hello` after the first 2: send only the n bytes that this `recv()` gave back.'},
    ],
    answer: {'user/echod.c': [[MAIN, MAIN1]]},
    why: '`echod` binds its port once, then takes one datagram at a time and sends its n bytes back, in a loop that never ends.',
    pass: '`echod` answers each datagram with the same bytes, while the shell goes on.',
  }, {
    id: 'sender',
    title: 'Say who sent it',
    goal: [
      'A real echo service answers each datagram to the port that it came from, since many programs may use it. The UDP header carries that port, `sport` (lesson {udp-header}), but `udp_rx()` keeps only the data. Change the kernel so that `recv()` also gives the sender\u2019s port, as the sockets\u2019 call `recvfrom()` does:',
      {code: 'int recv(int port, char *buf,\n         int n, int *from);'},
      {list: [
        'In `kernel/net.c`, give `struct dgram` an `int sport`, and keep the sender\u2019s port there in `udp_rx()`. The header holds it in the network\u2019s byte order (lesson {who-has}).',
        'In `sys_recv()`, read the fourth argument, the address `from`, with `argaddr(3, ...)`, and copy the datagram\u2019s `sport` there with `copyout()`, as `wait(&status)` copies a status out to the program. Copy it after the data, and before `pt->r += 1`.',
        'In `user/user.h`, give `recv` its fourth argument, `int*`.',
      ]},
      'The page builds your kernel and runs `who`, which sends `hi` to the host\u2019s echo service, port 7, and takes the echo:',
      {code: WHO},
      'Then it runs `keep` in the background. `keep` binds port 2001 and sleeps, while the host sends `a` from its port 5000 and `bb` from 6000, so that both wait in the queue. Then it takes them:',
      {code: KEEPER},
      'Output should show this:',
      {code: `$ who\n2 bytes from port 7\n$ keep &\n$ sleep 2\n${HOST(2001, 'a')}\n${ARP}${IN(5000, 'a', 2001)}\n${HOST(2001, 'bb')}\n${IN(6000, 'bb', 2001)}\n$ sleep 40\n1 from 5000\n2 from 6000`},
      '`keep` prints while `sleep 40` runs, as it wakes. This step builds only `who` and `keep`. `echod` still calls `recv()` with three arguments; the next step changes it.',
      {strong: 'The C here:', text: '`&from` is the address of the variable `from`: `recv()` writes the port there. `(char *)&d->sport` is the address of the field `sport`, as `copyout()` wants it.'},
    ],
    help: [
      '`copyout(pagetable, dst, src, len)` copies `len` bytes from the kernel\u2019s address `src` to the program\u2019s address `dst`. For an `int`, `len` is `sizeof(int)`, 4.',
    ],
    outline: ['in `struct dgram`: `int sport;`', 'in `udp_rx()`: `d->sport = ntohs(udp->sport);`', 'in `sys_recv()`: `uint64 from;` and `argaddr(3, &from);`', 'in `sys_recv()`, after the copy of the data: `copyout(p->pagetable, from, (char *)&d->sport, sizeof(d->sport))`', 'in `user/user.h`: `int recv(int, char*, int, int*);`'],
    programs: [PROGRAMS.who, PROGRAMS.keep, PROGRAMS.sleep],
    commands: ['who', 'keep &', 'sleep 2', udp(2001, 5000, 'a', 1), udp(2001, 6000, 'bb', 1), 'sleep 40'],
    expect: ['2 bytes from port 7', '', '', `${ARP}${IN(5000, 'a', 2001)}`, IN(6000, 'bb', 2001), '1 from 5000\n2 from 6000'],
    require: [
      {file: 'kernel/net.c', source: String.raw`${fn('udp_rx')}${BODY}\budp\s*->\s*sport\b`, text: 'Output is right, but `udp_rx()` does not read the sender\u2019s port from the header that came, `udp->sport`. Keep it with the datagram there: `d->sport = ntohs(udp->sport);`.'},
      {file: 'kernel/net.c', source: String.raw`\bntohs\s*\([^)]*\bsport\b`, text: 'Output is right, but turn the header\u2019s port into the machine\u2019s byte order with `ntohs()`, as lesson {who-has} did, and not by hand: `d->sport = ntohs(udp->sport);`.'},
    ],
    hints: [
      {stage: 'program', message: 'too many arguments', text: '`who` calls `recv` with four arguments, but `user/user.h` still says three. Give it the fourth there: `int recv(int, char*, int, int*);`.'},
      {stage: 'program', text: '`who` did not build. It is the page\u2019s program: it needs `recv` with four arguments, `int recv(int, char*, int, int*);`, in `user/user.h`, and the other calls as they were.'},
      {stage: 'kernel', message: 'field not found|has no member|no member named', text: 'The compiler does not know a field. Give `struct dgram` in `kernel/net.c` the field `int sport;`, and use it as `d->sport`.'},
      {stage: 'panic', where: '^sys_recv', text: 'The kernel stopped in `sys_recv()`. `from` is an address in the program\u2019s memory, which the kernel cannot write as its own. Copy the port there with `copyout(p->pagetable, from, (char *)&d->sport, sizeof(d->sport))`.'},
      {stage: 'run', command: 'who', out: '^2 bytes from port 0\\n', text: '`who` got port 0: either nothing was copied to `from`, which `who` set to 0, or the port that was copied is not this datagram\u2019s. `udp_rx()` keeps each datagram\u2019s port, `d->sport = ntohs(udp->sport);`, and `sys_recv()` reads `from` with `argaddr(3, &from)` and copies `d->sport` of the datagram that it takes, before `pt->r += 1`.'},
      {stage: 'run', command: 'who', out: '^-1 bytes ', text: '`recv()` gave back -1: a `copyout()` failed. Is `from` read with `argaddr(3, &from)` before the copy? Without it, `from` holds whatever was there, which is no address of the program\u2019s, and `copyout()` fails there.'},
      {stage: 'run', command: 'who', out: '^2 bytes from port 1792\\n', text: '`who` got 1792, which is 0x0700: the bytes of 7 the other way round. The header holds the port in the network\u2019s byte order, the high byte first. Turn it with `ntohs()`: `d->sport = ntohs(udp->sport);`.'},
      {stage: 'run', command: 'who', out: '^2 bytes from port 2003\\n', text: '`who` got 2003, its own port: the datagram\u2019s destination port, `dport`. The sender\u2019s port is `sport`: `d->sport = ntohs(udp->sport);`.'},
      {stage: 'run', command: 'who', out: '^2 bytes from port \\d{6,}\\n', text: '`who` got a large number. Were more bytes copied than `sport` has? Give `struct dgram` an `int sport`, and copy `sizeof(d->sport)` bytes of it.'},
      {stage: 'run', command: 'who', out: '^2 bytes from port -', text: '`who` got a negative number: the bytes copied to `from` are not a port. Copy from the field itself, `(char *)&d->sport`, the address of `sport` in the datagram\u2019s place, `sizeof(d->sport)` bytes.'},
      {stage: 'run', command: 'who', out: '^(?!2 bytes )', text: '`who` should get the 2 bytes of `hi`, as before: `recv()` gives back how many bytes of data it copied. Copy the port to `from` besides, and keep n as it was.'},
      {stage: 'run', command: 'who', text: '`who` should show `2 bytes from port 7`: the echo came from the host\u2019s port 7. Keep the sender\u2019s port with the datagram in `udp_rx()`, and copy it to `from` in `sys_recv()`.'},
      {stage: 'run', command: 'sleep 40', out: '^1 from (\\d+)\\n2 from \\1\\n', text: '`keep` got the same port for both datagrams, though they came from 5000 and 6000. The port is kept in one place for the whole port, not with each datagram, so the second overwrote the first while both waited. Keep it in the datagram\u2019s place in the queue: an `int sport` in `struct dgram`, set as `d->sport` in `udp_rx()`.'},
      {stage: 'run', command: 'sleep 40', text: '`keep` should show `1 from 5000` and `2 from 6000`: each datagram with its own length and the port that it came from. Keep `sport` with each datagram, in `struct dgram`, and copy that of the datagram that `recv()` takes.'},
    ],
    answer: {
      'kernel/net.c': [[FIELD, FIELD2], [KEEP, KEEP2], [ARGS, ARGS2], [COPY, COPY2]],
      'user/user.h': [[PROTO, PROTO2]],
    },
    why: '`udp_rx()` keeps each datagram\u2019s source port, turned into the machine\u2019s byte order, and `sys_recv()` copies it out to the program\u2019s `from`, as it copies the data.',
    pass: '`recv()` now says which port each datagram came from.',
  }, {
    id: 'reply',
    title: 'Answer whoever sent it',
    goal: [
      'Now change `echod`: take the sender\u2019s port with `recv()`, and answer that port. But never answer port 7: that is the host\u2019s echo service, and it would answer back, and so would `echod`, for ever.',
      'The page starts `echod` as before, and the host sends `hello` from port 5000, `hi` from port 6000, `loop` from port 7, and `more` from port 5000 again. Output should show this:',
      {code: `$ echod &\n$ sleep 5\n${HOST(2000, 'hello')}\n${ARP}${ASKED(5000, 'hello')}\n${HOST(2000, 'hi')}\n${ASKED(6000, 'hi')}\n${HOST(2000, 'loop')}\n${IN(7, 'loop')}\n${HOST(2000, 'more')}\n${ASKED(5000, 'more')}`},
      {strong: 'The C here:', text: '`continue` in a loop skips the rest of its body, and goes on with the next turn.'},
    ],
    help: [
      'Keep the port in an `int`, `from`, and give `recv()` its address, `&from`. Test it before you send.',
    ],
    outline: ['`int from;`', '`recv(2000, buf, sizeof(buf), &from)`', '`if(from == 7) continue;`', '`send(2000, from, buf, n);`'],
    programs: [PROGRAMS.echod, PROGRAMS.sleep],
    commands: ['echod &', 'sleep 5', udp(2000, 5000, 'hello'), udp(2000, 6000, 'hi'), udp(2000, 7, 'loop', 5), udp(2000, 5000, 'more')],
    expect: ['', '', `${ARP}${ASKED(5000, 'hello')}`, ASKED(6000, 'hi'), IN(7, 'loop'), ASKED(5000, 'more')],
    require: [
      {file: 'user/echod.c', source: QUIET, text: 'Output is right, but `echod` prints as it works. It runs in the background, and what it prints lands in the middle of other commands\u2019 output. Take out the `printf` after `recv()`.'},
    ],
    hints: [
      {stage: 'program', message: 'too few arguments', text: '`echod` calls `recv` with three arguments, but `user/user.h` now says four: `recv(2000, buf, sizeof(buf), &from)`.'},
      {stage: 'program', message: '<eof>', text: '`echod` did not build: the compiler reached the end of `user/echod.c` inside a block. A `{` has no `}` that closes it. Count them: each `{` of `main`, of the `if` and of the loop needs its own `}`.'},
      {stage: 'program', text: '`echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give.'},
      {stage: 'run', command: 'echod &', out: '\\S', text: '`echod` printed something. It runs in the background, and prints nothing: what it prints would land in the middle of other commands\u2019 output. Take out its `printf`s.'},
      {stage: 'run', command: 'sleep 5', out: '\\S', text: '`echod` printed something while `sleep 5` ran. It runs in the background, and prints nothing: what it prints would land in the middle of other commands\u2019 output. Take out its `printf`s.'},
      {stage: 'run', command: said(2000, 'hello'), out: '> 10\\.0\\.2\\.2:34835 ', text: 'The answer went to port 34835, which is 0x8813: 5000, 0x1388, with its two bytes the other way round. Turn the header\u2019s port into the machine\u2019s order in `udp_rx()`: `d->sport = ntohs(udp->sport);`.'},
      {stage: 'run', command: said(2000, 'hello'), out: String.raw`^(?![^]*${ANSWER})`, text: 'No answer came to `hello`. Does `echod` still answer each datagram, as in step 1? Answer the port that `recv()` wrote to `from`, unless it is 7.'},
      {stage: 'run', command: said(2000, 'hi'), out: '> 10\\.0\\.2\\.2:5000 ', file: 'user/echod.c', source: String.raw`\bsend\s*\(\s*2000\s*,\s*5000\b`, text: '`hi` came from port 6000, but `echod` answered port 5000, as in step 1. Answer the port that `recv()` gave: `send(2000, from, buf, n);`.'},
      {stage: 'run', command: said(2000, 'hi'), out: '> 10\\.0\\.2\\.2:5000 ', text: '`hi` came from port 6000, but the answer went to port 5000, the port of the datagram before. Is `d->sport` set for each datagram, in `udp_rx()`, and copied from the datagram that `recv()` takes?'},
      {stage: 'run', command: said(2000, 'hi'), out: String.raw`^(?![^]*${ANSWER})`, text: '`echod` answered `hello`, but not `hi`: it stopped taking datagrams. Keep the loop going for every port but 7: `continue` goes on with the next datagram, and `break` would leave the loop.'},
      {stage: 'run', out: '> 10\\.0\\.2\\.2:0 ', text: 'The answer went to port 0: `from` was never written. Give `recv()` the address of `from`, `&from`, as its fourth argument, so that the kernel can write the port there.'},
      {stage: 'run', out: String.raw`xv6: UDP [^\n]*\nxv6: UDP `, text: 'Two datagrams went out for one that came. Send one answer for each datagram that `recv()` takes.'},
      {stage: 'run', command: said(2000, 'more'), out: String.raw`^(?![^]*${ANSWER})`, file: 'user/echod.c', source: String.raw`\bfrom\s*==\s*7\s*\)\s*\{?\s*(?:break|exit|return)\b`, text: '`echod` did not answer `more`, which came after `loop`: it stopped at the datagram from port 7. `break` leaves the loop, and `echod` ends; `continue` skips only this datagram, and goes on with the next.'},
      {stage: 'run', command: said(2000, 'more'), out: String.raw`^(?![^]*${ANSWER})`, text: '`echod` did not answer `more`, which came after the others: it stopped taking datagrams. Its loop must go on for ever, `for(;;)`, and skip a datagram from port 7 with `continue`.'},
      {stage: 'run', command: said(2000, 'loop'), out: '\\nxv6: UDP ', text: '`echod` answered the host\u2019s echo service, port 7. The echo service answered back with the same bytes, `echod` answered that, and so on, for as long as the host listened. Do not answer a datagram from port 7: `if(from == 7) continue;`, before the `send()`.'},
      {stage: 'run', out: 'xv6: UDP ', text: 'The answer went to another port than the one that the datagram came from, or was not the same bytes. `echod` should answer `from`, the port that `recv()` wrote, with the n bytes that it took.'},
    ],
    answer: {'user/echod.c': [[BUF, BUF2], [RECV1, RECV2]]},
    why: '`echod` answers the port that `recv()` gives, so that each sender gets its own answer, and leaves another echo service alone.',
    pass: '`echod` answers each datagram to the port that it came from, and leaves the host\u2019s echo service alone.',
  }, {
    id: 'drops',
    title: 'Count what is lost',
    goal: [
      'A datagram that finds its port\u2019s queue full is dropped, and no one is told (lesson {udp-lost}). A service that is too slow cannot see that it lost anything. Make the kernel count them, for each port, and give the count to programs.',
      {list: [
        'In `kernel/net.c`, give `struct port` an `int drops`. `sys_bind()` sets it to 0, with the queue.',
        'In `udp_rx()`, where it finds the queue full, add 1 to `pt->drops`, before it lets go of `netlock`.',
        'The system call `drops(port)` is there, as number 25, with its stubs in `user/user.h` and `user/usys.pl`. Write the body of `sys_drops()`: read the port, take `netlock`, and give back the port\u2019s count, or -1 when no program bound the port.',
      ]},
      'The page starts `echod` as before, and `hold`, which binds port 2001 and then sleeps without taking anything:',
      {code: HOLD},
      'The host sends six datagrams, `1` to `6`, to port 2001, one to port 2002, which no program bound, and `hi` to `echod`. Then `drops` shows a port\u2019s count, and `again` binds port 2001 again and shows its count:',
      {code: DROPS},
      {code: AGAIN},
      'Output should show this, after `echod`\u2019s answer to `hi`:',
      {code: '$ drops 2001\n2\n$ drops 2001\n2\n$ drops 2000\n0\n$ drops 2002\n-1\n$ again\n0'},
      'Port 2001\u2019s queue holds 4, so `5` and `6` were lost. `echod` took each datagram as it came, and lost none.',
    ],
    help: [
      '`findport(port)` gives back the port\u2019s entry, or 0. Call it with `netlock` held, as `sys_recv()` does, and let go of `netlock` on every way out.',
    ],
    outline: ['in `struct port`: `int drops;`', 'in `sys_bind()`: `pt->drops = 0;`', 'in `udp_rx()`, in the test of a full queue: `pt->drops += 1;`', 'in `sys_drops()`: `argint(0, &port);`, `acquire(&netlock);`, `findport(port)`, the count or -1, `release(&netlock);`'],
    programs: [PROGRAMS.echod, PROGRAMS.sleep, PROGRAMS.hold, PROGRAMS.drops, PROGRAMS.again],
    commands: ['echod &', 'hold &', 'sleep 5', ...['1', '2', '3', '4', '5', '6'].map(n => udp(2001, 5000, n, 1)), udp(2002, 5000, 'x', 1), udp(2000, 5000, 'hi'), 'drops 2001', 'drops 2001', 'drops 2000', 'drops 2002', 'again'],
    expect: ['', '', '', `${ARP}${IN(5000, '1', 2001)}`, ...['2', '3', '4', '5', '6'].map(n => IN(5000, n, 2001)), IN(5000, 'x', 2002), ASKED(5000, 'hi'), '2', '2', '0', '-1', '0'],
    require: [
      {file: 'kernel/net.c', source: String.raw`\bpt\s*->\s*w\s*==\s*pt\s*->\s*r\s*\+\s*NQ\s*\)\s*\{(?:(?!\brelease\b|\n\s*\})[^])*\bdrops\b`, text: 'Output is right, but `udp_rx()` counts the drop after `release(&netlock)`. Then `sys_drops()` or `sys_bind()` may use the port\u2019s entry at the same moment, and a count can be lost. Add 1 to `pt->drops` before `release(&netlock)`, in the test of a full queue.'},
      {file: 'kernel/net.c', source: String.raw`${fn('sys_drops')}${BODY}\bacquire\s*\(\s*&\s*netlock\s*\)`, text: 'Output is right, but `sys_drops()` reads the ports without `netlock`. `udp_rx()` may change a port\u2019s entry at any moment, in the card\u2019s interrupt, and `sys_bind()` may give it to another port. Take `netlock` around `findport()` and the read of `pt->drops`.'},
    ],
    hints: [
      {stage: 'kernel', message: 'field not found|has no member|no member named', text: 'The compiler does not know a field. Give `struct port` in `kernel/net.c` the field `int drops;`, and use it as `pt->drops`.'},
      {stage: 'panic', where: '^udp_rx', text: 'The kernel stopped in `udp_rx()` when a datagram came to port 2002, which no program bound: there `pt` is 0. Count only in the test of a full queue, where `pt` is a port\u2019s entry, not in the test of `pt == 0`.'},
      {stage: 'panic', where: '^sys_drops', text: 'The kernel stopped in `sys_drops()` for port 2002, which no program bound: `findport()` gave back 0, and the code read a field at an address near 0. Test `pt == 0` first, and give back -1 then.'},
      {stage: 'panic', message: '^acquire', text: 'The kernel stopped in `acquire()`: a lock was taken while this processor held it already. `udp_rx()` holds `netlock` already where it counts, and `sys_drops()` takes it once. Or a `return` in `sys_drops()` left it held, and the next call that takes it stopped: let go of it on every way out.'},
      {stage: 'panic', message: '^release|sched locks', text: 'The kernel stopped: `netlock` was let go of when it was not held, or kept as the process went on. In `sys_drops()`, take it once, and let go of it once on each way out, also before `return -1`.'},
      {stage: 'endless', text: 'A command did not end. Does `sys_drops()` loop, or wait for something? It only reads a count: take `netlock`, find the port, read `pt->drops`, let go, and return.'},
      {stage: 'run', command: 'drops 2001', out: '^-1\\n', text: '`drops 2001` gave back -1, though `hold` bound port 2001. Write the body of `sys_drops()`: find the port\u2019s entry with `findport(port)`, and give back its `drops`; -1 only when there is none.'},
      {stage: 'run', command: 'drops 2001', out: '^0\\n', file: 'kernel/net.c', source: String.raw`${fn('sys_drops')}${BODY}\bdrops\s*=\s*0\b`, text: '`drops 2001` gave back 0: `sys_drops()` sets the count to 0. The count is of the datagrams lost since the port was bound; only `sys_bind()` sets it to 0.'},
      {stage: 'run', command: 'drops 2001', out: '^0\\n', text: '`drops 2001` gave back 0: no drop was counted. In `udp_rx()`, in the test of a full queue, add 1 to `pt->drops` before `return`.'},
      {stage: 'run', command: 'drops 2001', out: '^6\\n', text: '`drops 2001` gave back 6: every datagram that came was counted. Count only those that find the queue full, in its test in `udp_rx()`.'},
      {stage: 'run', command: 'drops 2001', out: '^4\\n', text: '`drops 2001` gave back 4: the datagrams that went into the queue were counted. Count those that find the queue full, in its test in `udp_rx()`.'},
      {stage: 'run', command: 'drops 2001', text: '`drops 2001` should give back 2: the queue holds 4 of the 6 datagrams. Add 1 to `pt->drops` once for each datagram that finds the queue full, and give back `pt->drops` for a port that a program bound.'},
      {stage: 'run', command: 'drops 2000', text: '`drops 2000` should give back 0: `echod` took each datagram as it came, so none found its queue full. Count only in the test of a full queue, for the port whose queue it is.'},
      {stage: 'run', command: 'drops 2002', out: '^0\\n', text: '`drops 2002` gave back 0, but no program bound port 2002. Give back -1 when `findport()` gives back 0, so that a program can tell the two apart.'},
      {stage: 'run', command: 'drops 2002', text: '`drops 2002` should give back -1: no program bound port 2002, and its datagram was dropped before any queue. Give back -1 when `findport()` gives back 0.'},
      {stage: 'run', command: 'again', text: '`again` should show 0: binding port 2001 again starts its queue afresh, and its count too. In `sys_bind()`, set `pt->drops` to 0 with `pt->r` and `pt->w`.'},
    ],
    answer: {'kernel/net.c': [[QUEUE, QUEUE3], [FULL, FULL3], [BIND, BIND3], [DROPS_BODY, DROPS_BODY3]]},
    why: '`udp_rx()` counts each datagram that finds its port\u2019s queue full, `bind()` starts the count at 0, and `sys_drops()` reads it under `netlock`, giving -1 for a port that no program bound.',
    pass: 'The kernel counts what each port lost, and a program can ask: a datagram that finds its queue full is no longer lost without a trace.',
  }],
};
