<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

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
- Request: `4dc086d86eac83c5c3e923b073ecd7fc110d017c51146a847026206342479461`

### the program to fix, unchanged

```c
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080008a3c stval=0x0000000000000004\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 1 of these lines. The kernel stopped in `udp_rx()` when the echo of `x` came in: no program bound port 2001, so `pt` is 0, and the code read a field of `pt`, at an address near 0, where the kernel has no memory. Before the test of a full queue, test `pt == 0`, and drop the datagram there: let go of `netlock`, and return.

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

- Output: `"got y\n1234\n"` · End: The kernel started, and the program ran. The shell came back.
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

- Output: `"got y\n1234\n"` · End: The kernel started, and the program ran. The shell came back.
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

- Output: `"got y\n5634\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `full` got 5 and 6 in place of 1 and 2: the full queue took them in, over the oldest. Keep the test of a full queue, `if(pt->w == pt->r + NQ)`, after the test of `pt == 0`, and drop the datagram there. [expects "1234"]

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

- Output: `"got y\n1234\n"` · End: The kernel started, and the program ran. The shell came back.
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

- Output: `"got y\n1234\n"` · End: The kernel started, and the program ran. The shell came back.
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
- Hint (panic): The kernel stopped with a panic, at line 6 of these lines. The kernel stopped in `udp_rx()` when the echo of `x` came in: no program bound port 2001, so `pt` is 0, and the code read a field of `pt`, at an address near 0, where the kernel has no memory. Before the test of a full queue, test `pt == 0`, and drop the datagram there: let go of `netlock`, and return.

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
- Hint (panic): The kernel stopped with a panic. The kernel stopped: a `return` in `udp_rx()` left without `release(&netlock)`, so the lock stayed held. Let go of it before each `return`: with braces, `if(pt == 0){` holds both `release(&netlock);` and `return;`.

### one test with ||

```c
  if(pt == 0 ||
     pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"got y\n1234\n"` · End: The kernel started, and the program ran. The shell came back.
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
- Hint (panic): The kernel stopped with a panic, at line 1 of these lines. The kernel stopped in `udp_rx()` when the echo of `x` came in: no program bound port 2001, so `pt` is 0, and the code read a field of `pt`, at an address near 0, where the kernel has no memory. Before the test of a full queue, test `pt == 0`, and drop the datagram there: let go of `netlock`, and return.

### no test of a full queue

```c
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
```

- Output: `"got y\n5634\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `full` got 5 and 6 in place of 1 and 2: the full queue took them in, over the oldest. Keep the test of a full queue, `if(pt->w == pt->r + NQ)`, after the test of `pt == 0`, and drop the datagram there. [expects "1234"]

### the full test changed to pt == 0

```c
  if(pt == 0){
    // no program bound the port
    release(&netlock);
    return;
  }
  if(pt == 0){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `"got y\n5634\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `full` got 5 and 6 in place of 1 and 2: the full queue took them in, over the oldest. Keep the test of a full queue, `if(pt->w == pt->r + NQ)`, after the test of `pt == 0`, and drop the datagram there. [expects "1234"]

### without braces

```c
  if(pt == 0)
    release(&netlock);
    return;
  if(pt->w == pt->r + NQ){
    // its queue is full
    release(&netlock);
    return;
  }
```

- Output: `""` · End: `late` did not end, so the page stopped it.
- Hint (run): `late` did not end. `late` waits for ever: `if(pt == 0)` without braces holds only `release(&netlock);`, so the `return` after it runs for every datagram, and none gets into a queue. Put both lines in braces: `if(pt == 0){`, `release(&netlock);`, `return;`, `}`.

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

- Output: `"got y\n1234\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The echo of `x` is dropped, because no program bound port 2001, and `late` gets `y`.

