<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\n8 ........\n8 ........\n2 ..\n8 ........\n8 ........\ngot 8\ngot 8\nstopped\n"`
- Hint (run): Not right yet. `wake` did not print `late`: its `recv()` came back at once, before the echo came, without a datagram. In `sys_recv()`, while no datagram waits, `pt->r == pt->w`, sleep: `sleep(pt, &netlock)`. Then take the oldest. [expects "late"]

### the answer

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 1\ngot 2\nstopped\n"`
- PASS: Done. Each datagram waits in its port’s queue, and `recv()` sleeps until one comes, takes the oldest, and stops waiting when its process is killed.

### no wakeup

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `wake` did not end. `wake` waits for ever: its `recv()` went to sleep before the echo came, and nothing woke it. After `udp_rx()` puts the datagram in, it must wake the channel that `sys_recv()` sleeps on.

### wakeup before the datagram is in (right: netlock is held)

`kernel/net.c`:

```diff
+   wakeup(pt);
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 1\ngot 2\nstopped\n"`
- PASS: Done. Each datagram waits in its port’s queue, and `recv()` sleeps until one comes, takes the oldest, and stops waiting when its process is killed.

### wakeup of another channel

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(&pt->w);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `wake` did not end. `wake` waits for ever: its `recv()` sleeps on one channel, and `udp_rx()` wakes another. Use the same, such as the port’s entry: `sleep(pt, &netlock)` and `wakeup(pt)`.

### sleep on another channel

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(&pt->r, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `wake` did not end. `wake` waits for ever: its `recv()` sleeps on one channel, and `udp_rx()` wakes another. Use the same, such as the port’s entry: `sleep(pt, &netlock)` and `wakeup(pt)`.

### w not counted

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `wake` did not end. `wake` waits for ever: its `recv()` never came back. Does `udp_rx()` count the datagram in, `pt->w += 1`, and wake the channel that `sys_recv()` sleeps on? Does `sys_recv()` wait only while `pt->r == pt->w`?

### the length after the copy

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   if(n > d->len)
+     n = d->len;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 1\ngot 2\nstopped\n"`
- Hint (require, general): Almost. Output is right, but the copy uses n before it is made no more than the datagram’s length. With a large n, `recv()` would copy bytes past the datagram, even past `d->data`, out of the kernel’s own memory. Make n no more than `d->len` before the copy. (goes to kernel/net.c)

### copies d->len bytes

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, d->len) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th past n\n4 four\n4 five\ngot 1\ngot 2\nstopped\n"`
- Hint (run): Not right yet. `recv()` wrote more than n bytes into `buf`: `show(2)` found the byte after the first 2 changed. Make n no more than the datagram’s length, and copy n bytes: `copyout(p->pagetable, buf, d->data, n)`. [expects "3 one\n3 two\n2 th\n4 four\n4 five"]

### sleeps on ticks

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(&ticks, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 1\ngot 2\nstopped\n"`
- Hint (require, general): Almost. Output is right, but `sys_recv()` sleeps on another channel than the one `udp_rx()` wakes: something else, such as the timer, woke it. Sleep on the channel that `udp_rx()` wakes: `sleep(pt, &netlock)` and `wakeup(pt)`. (goes to kernel/net.c)

### other names (right)

`kernel/net.c`:

```diff
+   pt->q[pt->w % NQ].len = len;
+   memmove(pt->q[pt->w % NQ].data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *dg =
+     &pt->q[pt->r % NQ];
+   if(n > dg->len)
+     n = dg->len;
+   if(copyout(p->pagetable, buf,
+              dg->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 1\ngot 2\nstopped\n"`
- PASS: Done. Each datagram waits in its port’s queue, and `recv()` sleeps until one comes, takes the oldest, and stops waiting when its process is killed.

### r not counted

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 one\n2 on\n3 one\n3 one\ngot 1\ngot 1\nstopped\n"`
- Hint (run): Not right yet. `recv()` gave `one` twice: it did not count it as taken out. Add 1 to `pt->r` after the copy. [expects "3 one\n3 two\n2 th\n4 four\n4 five"]

### no killed test

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 1\ngot 2\n"`
- Hint (run): `stop` did not end. `stop` waits for ever: the child was killed while it slept in `recv()`. `kill` woke it, and it went back to sleep. In the loop, test `myproc()->killed` first, and give back -1 then, after `release(&netlock)`.

### killed without release

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed)
+       return -1;
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 1\ngot 2\npanic: sched locks\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped: a process ended or slept while it held a lock. `sleep(pt, &netlock)` gives up `netlock` while it sleeps; a process that gives back -1 lets go of it first.

### if for while

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   if(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 1\ngot 0\nstopped\n"`
- Hint (run): Not right yet. `pair`’s second child came back from `recv()` without a datagram. The first datagram woke both children; one took it, and the other went on as if one were there. Test again after `sleep()` returns: wait in a loop, `while(pt->r == pt->w)`, not with `if`. [expects "got 1\ngot 2"]

### no wait at all

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 0\ngot 0\nstopped\n"`
- Hint (run): Not right yet. `wake` did not print `late`: its `recv()` came back at once, before the echo came, without a datagram. In `sys_recv()`, while no datagram waits, `pt->r == pt->w`, sleep: `sleep(pt, &netlock)`. Then take the oldest. [expects "late"]

### a busy wait

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     acquire(&netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 1\ngot 2\nstopped\n"`
- Hint (require, general): Almost. Output is right, but `sys_recv()` never sleeps: it keeps the processor busy while it waits. Sleep while no datagram waits, as `piperead()` does: `sleep(pt, &netlock);`. (goes to kernel/net.c)

### the newest

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[(pt->w - 1) % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n5 three\n5 three\n2 th\n4 five\n4 five\ngot 1\ngot 2\nstopped\n"`
- Hint (run): Not right yet. `recv()` gave the newest datagram first. Take the oldest: it is at `pt->r % NQ`. `pt->w % NQ` is where the next one goes in. [expects "3 one\n3 two\n2 th\n4 four\n4 five"]

### no % in udp_rx

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n3 one\ngot 1\ngot 2\nstopped\n"`
- Hint (run): Not right yet. `order` should get each datagram once, the oldest first, and no more than the buffer holds. In `udp_rx()`, put each at `pt->w % NQ` with its length and data, then add 1 to `pt->w`. In `sys_recv()`, take from `pt->r % NQ`, copy at most n bytes, and add 1 to `pt->r`. [expects "3 one\n3 two\n2 th\n4 four\n4 five"]

### no % in recv

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n0 \ngot 1\ngot 2\nstopped\n"`
- Hint (run): Not right yet. `order` should get each datagram once, the oldest first, and no more than the buffer holds. In `udp_rx()`, put each at `pt->w % NQ` with its length and data, then add 1 to `pt->w`. In `sys_recv()`, take from `pt->r % NQ`, copy at most n bytes, and add 1 to `pt->r`. [expects "3 one\n3 two\n2 th\n4 four\n4 five"]

### always the whole datagram

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n5 three past n\n4 four\n4 five\ngot 1\ngot 2\nstopped\n"`
- Hint (run): Not right yet. `recv()` wrote more than n bytes into `buf`: `show(2)` found the byte after the first 2 changed. Make n no more than the datagram’s length, and copy n bytes: `copyout(p->pagetable, buf, d->data, n)`. [expects "3 one\n3 two\n2 th\n4 four\n4 five"]

### never the datagram’s length

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\u0000\u0000\u0000\u0000\n8 one\u0000\u0000\u0000\u0000\u0000\n8 two\u0000\u0000\u0000\u0000\u0000\n2 th\n8 four\u0000\u0000\u0000\u0000\n8 five\u0000\u0000\u0000\u0000\ngot 8\ngot 8\nstopped\n"`
- Hint (run): Not right yet. `recv()` gave back 8 for `late`, which is 4 bytes: it copied n bytes, as many as the buffer holds. Copy the datagram’s own length when that is less: `if(n > d->len)`, then `n = d->len`. [expects "late"]

### no length kept

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"\n0 \n0 \n0 \n0 \n0 \ngot 0\ngot 0\nstopped\n"`
- Hint (run): Not right yet. `recv()` gave back 0: the datagram’s place in the queue has no length. In `udp_rx()`, keep the length of the data in the place: `d->len = len;`. [expects "late"]

### the data not copied

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"\u0000\u0000\u0000\u0000\n3 \u0000\u0000\u0000\n3 \u0000\u0000\u0000\n2 \u0000\u0000\n4 \u0000\u0000\u0000\u0000\n4 \u0000\u0000\u0000\u0000\ngot 1\ngot 2\nstopped\n"`
- Hint (run): Not right yet. A program showed something else. In `udp_rx()`, copy `len` bytes from `udp + 1` into the place’s `data`, and keep `len` in its `len`. In `sys_recv()`, copy to `buf` with `copyout(p->pagetable, buf, d->data, n)`. [expects "late"]

### the header copied too

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"\u0000\u0007\u0007Ð\n3 \u0000\u0007\u0007\n3 \u0000\u0007\u0007\n2 \u0000\u0007\n4 \u0000\u0007\u0007Ñ\n4 \u0000\u0007\u0007Ñ\ngot 1\ngot 2\nstopped\n"`
- Hint (run): Not right yet. A program showed something else. In `udp_rx()`, copy `len` bytes from `udp + 1` into the place’s `data`, and keep `len` in its `len`. In `sys_recv()`, copy to `buf` with `copyout(p->pagetable, buf, d->data, n)`. [expects "late"]

### acquire again in udp_rx

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"panic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquire()`: a lock was taken while it was held already. `udp_rx()` and `sys_recv()` hold `netlock` already when your lines run: do not take it again. Each path out of `sys_recv()` lets go of it once.

### acquire again in recv

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"panic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquire()`: a lock was taken while it was held already. `udp_rx()` and `sys_recv()` hold `netlock` already when your lines run: do not take it again. Each path out of `sys_recv()` lets go of it once.

### release in recv too

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"panic: release\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `release()`: a lock was let go that was not held. `sys_recv()` lets go of `netlock` once on each way out: at the `return -1` of a killed process, and at its end.

### copyout with the kernel address

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, (uint64)d->data,
+              buf, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"\n-1 \n-1 \n-1 \n-1 \n-1 \ngot -1\ngot -1\nstopped\n"`
- Hint (run): Not right yet. A program showed something else. In `udp_rx()`, copy `len` bytes from `udp + 1` into the place’s `data`, and keep `len` in its `len`. In `sys_recv()`, copy to `buf` with `copyout(p->pagetable, buf, d->data, n)`. [expects "late"]

### with memmove to buf

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   memmove((char *)buf, d->data, n);
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"scause 0x000000000000000f\nsepc=0x00000000800012da stval=0x0000000000005fc8\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped. `buf` is an address in the program’s memory, which the kernel cannot use as its own. Copy to it with `copyout(p->pagetable, buf, d->data, n)`, where `p` is `myproc()`.

### a loop of its own (right)

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   for(;;){
+     if(pt->w != pt->r)
+       break;
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+     sleep(pt, &netlock);
+   struct dgram *d = &pt->q[pt->r % NQ];
+   int len = d->len < n ? d->len : n;
+   if(copyout(myproc()->pagetable, buf, d->data, len) < 0)
+     len = -1;
+   pt->r++;
+   n = len;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 1\ngot 2\nstopped\n"`
- PASS: Done. Each datagram waits in its port’s queue, and `recv()` sleeps until one comes, takes the oldest, and stops waiting when its process is killed.

### killed() tested after sleep (right)

`kernel/net.c`:

```diff
+   struct dgram *d =
+     &pt->q[pt->w % NQ];
+   d->len = len;
+   memmove(d->data, udp + 1, len);
+   pt->w += 1;
+   wakeup(pt);
+   while(pt->r == pt->w){
+     sleep(pt, &netlock);
+     if(myproc()->killed){
+       release(&netlock);
+       return -1;
+     }
+   struct dgram *d =
+     &pt->q[pt->r % NQ];
+   if(n > d->len)
+     n = d->len;
+   if(copyout(p->pagetable, buf,
+              d->data, n) < 0)
+     n = -1;
+   pt->r += 1;
-   // Put the datagram into the port's
-   // queue, and wake recv().
-   // Wait until a datagram waits on the
-   // port. Then take the oldest: copy
-   // at most n bytes of it to buf.
```

- Shown: `"late\n3 one\n3 two\n2 th\n4 four\n4 five\ngot 1\ngot 2\nstopped\n"`
- PASS: Done. Each datagram waits in its port’s queue, and `recv()` sleeps until one comes, takes the oldest, and stops waiting when its process is killed.

