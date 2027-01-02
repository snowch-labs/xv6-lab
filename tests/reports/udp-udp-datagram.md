<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  if(n < 0 || n > MAXDATA)
    return -1;
  struct proc *p = myproc();
  if(copyin(p->pagetable, data,
            buf, n) < 0)
    return -1;
  // one datagram, of n bytes
  return udp_send(sport, dport,
                  data, n);
```

- Output: `"ab\n"` · The kernel started, and the program ran. The shell came back.
- Request: `93dbe60a50c3380cceb10edc89bdb06113eb60b05320fe64dbcc8e23f2c75c0e`

### the program to fix, unchanged

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"64 ab\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\n1 c\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `recv()` gave back 64 for a datagram of 2 bytes: n stayed as many bytes as the program has room for. Before the copy, make n no more than the datagram’s length, `d->len`, and copy n bytes. [expects "2 ab\n1 c"]

### the answer

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"2 ab\n1 c\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `recv()` copies the datagram’s own bytes, at most n, and gives back how many it copied.

### line 1 deleted

```c
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Did not build. Line 2. Compiler: `kernel/net.c:289: error: 'd' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `d`. Check the spelling: small and large letters count.

### line 3 deleted

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"2 ab\n3 cde past n\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `recv()` gave back 3 when the program asked for 1 byte. It copied the whole datagram, though `buf` had room for only n bytes. Copy `d->len` bytes only when that is fewer than n. [expects "2 ab\n1 c"]

### line 5 deleted

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Did not build. Line 5. Compiler: `kernel/net.c:292: error: 'p' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `p`. Check the spelling: small and large letters count.

### line 6 deleted

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Did not build. Line 6. Compiler: `kernel/net.c:293: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 9 deleted

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
```

- Output: `"2 ab\n1 a\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The second `recv()` got the first byte of `ab` again: the datagram was not counted as taken out. Keep `pt->r += 1;` after the copy. [expects "2 ab\n1 c"]

### line 1 twice

```c
  struct dgram *d =
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Did not build. Line 2. Compiler: `kernel/net.c:289: error: expression expected before 'struct'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 3 twice

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"2 ab\n1 c\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `recv()` copies the datagram’s own bytes, at most n, and gives back how many it copied.

### line 5 twice

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Did not build. Line 6. Compiler: `kernel/net.c:293: error: redeclaration of 'p'`
- Hint (build): This line makes the variable `p` again, but the program already has it. Make each variable once.

### line 6 twice

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Did not build. Line 6. Compiler: `kernel/net.c:294: error: expression expected before 'if'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 9 twice

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
  pt->r += 1;
```

- Output: `"2 ab"` · End: `sizes` did not end, so the page stopped it.
- Hint (run): `sizes` did not end. A `recv()` waited for ever: it found no datagram to take. Count each datagram as taken out once, with `pt->r += 1;` at the end.

### lines 1 and 2 swapped

```c
    &pt->q[pt->r % NQ];
  struct dgram *d =
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Did not build. Line 3. Compiler: `kernel/net.c:290: error: expression expected before 'if'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 3 and 4 swapped

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
    n = d->len;
  if(n > d->len)
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Did not build. Line 5. Compiler: `kernel/net.c:292: error: expression expected before 'struct'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 5 and 6 swapped

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  if(copyout(p->pagetable, buf,
  struct proc *p = myproc();
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Did not build. Line 5. Compiler: `kernel/net.c:292: error: 'p' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `p`. Check the spelling: small and large letters count.

### lines 6 and 7 swapped

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
             d->data, n) < 0)
  if(copyout(p->pagetable, buf,
    n = -1;
  pt->r += 1;
```

- Did not build. Line 6. Compiler: `kernel/net.c:293: error: ';' expected (got ')')`
- Hint (build): This line needs a `;` at its end. Each statement ends with `;`.

### always the whole datagram

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"2 ab\n3 cde past n\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `recv()` gave back 3 when the program asked for 1 byte. It copied the whole datagram, though `buf` had room for only n bytes. Copy `d->len` bytes only when that is fewer than n. [expects "2 ab\n1 c"]

### >= for >

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n >= d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"2 ab\n1 c\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `recv()` copies the datagram’s own bytes, at most n, and gives back how many it copied.

### < for >

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n < d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"64 ab\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\n3 cde past n\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `recv()` gave back 64 for a datagram of 2 bytes: n stayed as many bytes as the program has room for. Before the copy, make n no more than the datagram’s length, `d->len`, and copy n bytes. [expects "2 ab\n1 c"]

### with ?:

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  n = n < d->len ? n : d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"2 ab\n1 c\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `recv()` copies the datagram’s own bytes, at most n, and gives back how many it copied.

### the other way round with ?:

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  n = d->len < n ? d->len : n;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"2 ab\n1 c\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `recv()` copies the datagram’s own bytes, at most n, and gives back how many it copied.

### after the copy

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  if(n > d->len)
    n = d->len;
  pt->r += 1;
```

- Output: `"2 ab\n1 c\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the copy uses n before it is made smaller. With a large n, `recv()` would copy bytes past the datagram, even past `d->data`, out of the kernel’s own memory. Make n no more than `d->len` before the copy. (general)

### the length in the copy only

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, d->len) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"64 ab\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\n1 c past n\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `recv()` gave back 64 for a datagram of 2 bytes: n stayed as many bytes as the program has room for. Before the copy, make n no more than the datagram’s length, `d->len`, and copy n bytes. [expects "2 ab\n1 c"]

### the length in the copy, n kept

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, d->len) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"2 ab\n1 c past n\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `recv()` wrote more than n bytes into `buf`: the program asked for 1, and the byte after it changed. Copy n bytes, after n is made no more than `d->len`. [expects "2 ab\n1 c"]

### MAXDATA

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > MAXDATA)
    n = MAXDATA;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"64 ab\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\n1 c\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `recv()` gave back 64 for a datagram of 2 bytes: n stayed as many bytes as the program has room for. Before the copy, make n no more than the datagram’s length, `d->len`, and copy n bytes. [expects "2 ab\n1 c"]

### r not counted

```c
  struct dgram *d =
    &pt->q[pt->r % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
```

- Output: `"2 ab\n1 a\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The second `recv()` got the first byte of `ab` again: the datagram was not counted as taken out. Keep `pt->r += 1;` after the copy. [expects "2 ab\n1 c"]

### the newest

```c
  struct dgram *d =
    &pt->q[(pt->w - 1) % NQ];
  if(n > d->len)
    n = d->len;
  struct proc *p = myproc();
  if(copyout(p->pagetable, buf,
             d->data, n) < 0)
    n = -1;
  pt->r += 1;
```

- Output: `"3 cde\n1 c\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `recv()` should give back 2 for `ab` with room for 64, and 1 for `cde` with room for 1. Before the copy, make n no more than `d->len`, and keep the rest as it was. [expects "2 ab\n1 c"]

