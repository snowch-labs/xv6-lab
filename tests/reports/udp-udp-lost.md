### the example as given

```c
  if(pt->w == pt->r + NQ){
    // its queue is full
    printf("drop %d\n",
      *(char *)(udp + 1));
    release(&netlock);
    return;
  }
```

- Output: `"drop 5\ndrop 6\n1 2 3 4 \n"` · The kernel started, and the program ran. The shell came back.

### the program to fix, unchanged

```c
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080008a3c stval=0x0000000000000004\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 1 of these lines. The kernel stopped in `udp_rx()` when the echo of `x` came in: no program bound port 2001, so `pt` is 0, and the code read `pt->w`, at an address near 0, where the kernel has no memory. Before the test of a full queue, test `pt == 0`, and drop the datagram there: let go of `netlock`, and return.

### the answer

```c
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"got y\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The echo of `x` is dropped, because no program bound port 2001, and `late` gets `y`.

### line 1 deleted

```c
    // no program bound the port
    release(&netlock);
    return;
  }
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Did not build. Line 0. Compiler: `kernel/net.c:165: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 5 deleted

```c
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Did not build. Line 0. Compiler: `kernel/net.c:182: error: function without file scope cannot be static`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it.

### line 6 deleted

```c
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
    // its queue is full
    release(&netlock);
    return;
  }
```

- Did not build. Line 1. Compiler: `kernel/net.c:171: error: 'pt' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `pt`. Check the spelling: small and large letters count.

### line 10 deleted

```c
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
```

- Did not build. Line 0. Compiler: `kernel/net.c:182: error: function without file scope cannot be static`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it.

### line 1 twice

```c
  if(pt == 0){
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Did not build. Line 0. Compiler: `kernel/net.c:184: error: function without file scope cannot be static`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it.

### line 5 twice

```c
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
  }
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Did not build. Line 0. Compiler: `kernel/net.c:167: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 6 twice

```c
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
  if(pt->w == pt->r + NQ){
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Did not build. Line 0. Compiler: `kernel/net.c:184: error: function without file scope cannot be static`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it.

### line 10 twice

```c
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
  }
```

- Did not build. Line 1. Compiler: `kernel/net.c:173: error: 'pt' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `pt`. Check the spelling: small and large letters count.

### lines 1 and 2 swapped

```c
    // no program bound the port
  if(pt == 0){
    release(&netlock);
    return;
  }
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"got y\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The echo of `x` is dropped, because no program bound port 2001, and `late` gets `y`.

### lines 5 and 6 swapped

```c
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  if(pt->w == pt->r + NQ){
  }
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"got y\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The echo of `x` is dropped, because no program bound port 2001, and `late` gets `y`.

### lines 6 and 7 swapped

```c
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
    // its queue is full
  if(pt->w == pt->r + NQ){
    release(&netlock);
    return;
  }
```

- Output: `"got y\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The echo of `x` is dropped, because no program bound port 2001, and `late` gets `y`.

### !pt

```c
  if(!pt){
    // no program bound the port
    release(&netlock);
    return;
  }
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"got y\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The echo of `x` is dropped, because no program bound port 2001, and `late` gets `y`.

### pt != 0

```c
  if(pt != 0){
    // no program bound the port
    release(&netlock);
    return;
  }
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080008a5c stval=0x0000000000000004\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 6 of these lines. The kernel stopped in `udp_rx()` when the echo of `x` came in: no program bound port 2001, so `pt` is 0, and the code read `pt->w`, at an address near 0, where the kernel has no memory. Before the test of a full queue, test `pt == 0`, and drop the datagram there: let go of `netlock`, and return.

### no release

```c
  if(pt == 0)
    return;
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquire()`: `netlock` was taken while it was still held. The echo of `x` was dropped without `release(&netlock)`, so the echo of `y` found the lock taken. Let go of it before each `return`.

### one test with ||

```c
  if(pt == 0 ||
     pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"got y\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The echo of `x` is dropped, because no program bound port 2001, and `late` gets `y`.

### the test after the queue’s

```c
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080008a3c stval=0x0000000000000004\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 1 of these lines. The kernel stopped in `udp_rx()` when the echo of `x` came in: no program bound port 2001, so `pt` is 0, and the code read `pt->w`, at an address near 0, where the kernel has no memory. Before the test of a full queue, test `pt == 0`, and drop the datagram there: let go of `netlock`, and return.

### a panic of its own

```c
  if(pt == 0)
    panic("no port");
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"panic: no port\n"` · End: The kernel stopped with a panic: `no port`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped with a panic of your own. A datagram for a port that no program bound is no fault of the kernel: drop it, as a full queue’s is dropped. Let go of `netlock`, and return.

### without braces, return only

```c
  if(pt == 0)
    release(&netlock);
  if(pt == 0)
    return;
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"got y\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The echo of `x` is dropped, because no program bound port 2001, and `late` gets `y`.

