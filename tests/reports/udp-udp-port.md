<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  if(port == 0)
    return 0;  // never bound
  for(int i = 0; i < NPORT; i++)
    if(ports[i].port == port)
      return &ports[i];
  return 0;
```

- Output: `"b\n"` · The kernel started, and the program ran. The shell came back.
- Request: `67151a6ec8b3abb1e7fb536e20187f83b9f4d9481ff3921beb47aa43e4335f3f`

### the program to fix, unchanged

```c
  struct port *pt =
    findport(ntohs(udp->sport));
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Output: `""` · End: `who` did not end, so the page stopped it.
- Hint (run): `who` did not end. `who` waits for ever: the echo of `x` never got into port 3000’s queue. `findport(ntohs(udp->sport))` looks up the port that the echo comes from, 7, which no program bound, so the lines after it drop it. Which port is the datagram for?

### the answer

```c
  struct port *pt =
    findport(ntohs(udp->dport));
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Output: `"got x\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `udp_rx()` looks up the port that the datagram goes to, and the echo waits there for `who`.

### line 1 deleted

```c
    findport(ntohs(udp->dport));
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Did not build. Line 2. Compiler: `kernel/net.c:160: error: 'pt' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `pt`. Check the spelling: small and large letters count.

### line 3 deleted

```c
  struct port *pt =
    findport(ntohs(udp->dport));
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Did not build. Line 0. Compiler: `kernel/net.c:165: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 7 deleted

```c
  struct port *pt =
    findport(ntohs(udp->dport));
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
```

- Did not build. Line 0. Compiler: `kernel/net.c:182: error: function without file scope cannot be static`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it.

### line 1 twice

```c
  struct port *pt =
  struct port *pt =
    findport(ntohs(udp->dport));
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Did not build. Line 2. Compiler: `kernel/net.c:160: error: expression expected before 'struct'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 3 twice

```c
  struct port *pt =
    findport(ntohs(udp->dport));
  if(pt == 0){
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Did not build. Line 0. Compiler: `kernel/net.c:184: error: function without file scope cannot be static`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it.

### line 7 twice

```c
  struct port *pt =
    findport(ntohs(udp->dport));
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/net.c:167: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 1 and 2 swapped

```c
    findport(ntohs(udp->dport));
  struct port *pt =
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Did not build. Line 3. Compiler: `kernel/net.c:161: error: expression expected before 'if'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 3 and 4 swapped

```c
  struct port *pt =
    findport(ntohs(udp->dport));
    // no program bound the port
  if(pt == 0){
    release(&netlock);
    return;
  }
```

- Output: `"got x\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `udp_rx()` looks up the port that the datagram goes to, and the echo waits there for `who`.

### dport without ntohs

```c
  struct port *pt =
    findport(udp->dport);
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Output: `""` · End: `who` did not end, so the page stopped it.
- Hint (run): `who` did not end. `who` waits for ever. `udp->dport` is in the network’s byte order: 3000 read that way is another number. Keep `ntohs()` around it.

### the port 3000 itself

```c
  struct port *pt =
    findport(3000);
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Output: `"got y\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `who` got `y`, the echo that went to port 3001, which it did not bind. Look up the port that each datagram itself goes to: `findport(ntohs(udp->dport))`. [expects "got x"]

### htons for ntohs

```c
  struct port *pt =
    findport(htons(udp->dport));
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Output: `"got x\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `udp_rx()` looks up the port that the datagram goes to, and the echo waits there for `who`.

### no test of 0

```c
  struct port *pt =
    findport(ntohs(udp->dport));
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080008a3c stval=0x0000000000000004\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the test `if(pt == 0)` and its lines: when `findport()` gives back 0, they let go of the lock and drop the datagram, before anything uses `pt`.

### no release before return

```c
  struct port *pt =
    findport(ntohs(udp->dport));
  if(pt == 0){
    // no program bound the port
    return;
  }
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped: a `return` in `udp_rx()` left without `release(&netlock)`, so the lock stayed held. Let go of it before each `return`: with braces, `if(pt == 0){` holds both `release(&netlock);` and `return;`.

### without braces

```c
  struct port *pt =
    findport(ntohs(udp->dport));
  if(pt == 0)
    release(&netlock);
    return;
```

- Output: `""` · End: `who` did not end, so the page stopped it.
- Hint (run): `who` did not end. `who` waits for ever: `if(pt == 0)` without braces holds only `release(&netlock);`, so the `return` after it runs for every datagram, and none gets into a queue. Put both lines in braces: `if(pt == 0){`, `release(&netlock);`, `return;`, `}`.

### pt != 0

```c
  struct port *pt =
    findport(ntohs(udp->dport));
  if(pt != 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080008a5c stval=0x0000000000000004\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the test `if(pt == 0)` and its lines: when `findport()` gives back 0, they let go of the lock and drop the datagram, before anything uses `pt`.

### !pt

```c
  struct port *pt =
    findport(ntohs(udp->dport));
  if(!pt){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Output: `"got x\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `udp_rx()` looks up the port that the datagram goes to, and the echo waits there for `who`.

