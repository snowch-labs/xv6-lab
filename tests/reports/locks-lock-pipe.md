<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
    if(pi->nwrite ==
       pi->nread + PIPESIZE){
      wakeup(&pi->nread);
      release(&pi->lock);
      yield();
      acquire(&pi->lock);
      sleep(&pi->nwrite,
            &pi->lock);
    } else {
```

- Output: `""` · `big` did not end, so the page stopped it.
- Request: `e51148c5d4338e444cfc281400e2089beb0d7b77fb83b54c7ced06f73175789d`

### the program to fix, unchanged

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    sleep(&pi->nread, &pi->lock);
  }
```

- Output: `""` · End: `big` did not end, so the page stopped it.
- Hint (run): `big` did not end. Both processes slept for ever. The reader sleeps right after it takes the lock back, on the test it made before it let go. Meanwhile the writer may have written its bytes or closed its end, and its wakeup came while the reader was not asleep yet.

### the answer

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->nread == pi->nwrite
       && pi->writeopen)
      sleep(&pi->nread,
            &pi->lock);
  }
```

- Output: `"read 600\nread 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reader now sleeps only on a test made under the lock, so the writer’s wakeup cannot be lost.

### line 1 deleted

```c
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->nread == pi->nwrite
       && pi->writeopen)
      sleep(&pi->nread,
            &pi->lock);
  }
```

- Did not build. Line 1. Compiler: `kernel/pipe.c:113: error: struct or union expected`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 15 deleted

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->nread == pi->nwrite
       && pi->writeopen)
      sleep(&pi->nread,
            &pi->lock);
```

- Did not build. Line 0. Compiler: `kernel/pipe.c:138: error: expression expected before '<eof>'`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it.

### line 1 twice

```c
  while(pi->nread == pi->nwrite
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->nread == pi->nwrite
       && pi->writeopen)
      sleep(&pi->nread,
            &pi->lock);
  }
```

- Did not build. Line 1. Compiler: `kernel/pipe.c:114: error: ')' expected (got 'while')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 15 twice

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->nread == pi->nwrite
       && pi->writeopen)
      sleep(&pi->nread,
            &pi->lock);
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/pipe.c:129: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 1 and 2 swapped

```c
        && pi->writeopen){
  while(pi->nread == pi->nwrite
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->nread == pi->nwrite
       && pi->writeopen)
      sleep(&pi->nread,
            &pi->lock);
  }
```

- Did not build. Line 1. Compiler: `kernel/pipe.c:113: error: struct or union expected`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### the re-test without writeopen

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->nread == pi->nwrite)
      sleep(&pi->nread,
            &pi->lock);
  }
```

- Output: `"read 600\n"` · End: `closed` did not end, so the page stopped it.
- Hint (run): `closed` did not end. `closed` never ended. Its reader slept on an empty pipe whose write end was closed while the reader had let go of the lock, so no one is left to wake it. After the lock is taken back, test `pi->writeopen` too before you sleep.

### the re-test as a while

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    while(pi->nread == pi->nwrite
          && pi->writeopen)
      sleep(&pi->nread,
            &pi->lock);
  }
```

- Output: `"read 600\nread 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reader now sleeps only on a test made under the lock, so the writer’s wakeup cannot be lost.

### as xv6: no letting go

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    sleep(&pi->nread, &pi->lock);
  }
```

- Output: `"read 600\nread 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the `release(&pi->lock);` and `yield();` that let the writer run first, and make the reader right with them: test the counters again after `acquire(&pi->lock);`. (general)

### writeopen tested first

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->writeopen
       && pi->nread == pi->nwrite)
      sleep(&pi->nread,
            &pi->lock);
  }
```

- Output: `"read 600\nread 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reader now sleeps only on a test made under the lock, so the writer’s wakeup cannot be lost.

### a break when not empty

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->nread != pi->nwrite
       || !pi->writeopen)
      break;
    sleep(&pi->nread,
          &pi->lock);
  }
```

- Output: `"read 600\nread 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reader now sleeps only on a test made under the lock, so the writer’s wakeup cannot be lost.

### a test that is never true

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->nread > pi->nwrite
       && pi->writeopen)
      sleep(&pi->nread,
            &pi->lock);
  }
```

- Output: `"read 600\nread 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but make the test right in every case: once `acquire(&pi->lock);` has taken the lock back, test again, under it, that the pipe is still empty and the write end still open, `pi->nread == pi->nwrite && pi->writeopen`, and sleep only then. (general)

### no sleep

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
  }
```

- Output: `"read 600\nread 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but make the test right in every case: once `acquire(&pi->lock);` has taken the lock back, test again, under it, that the pipe is still empty and the write end still open, `pi->nread == pi->nwrite && pi->writeopen`, and sleep only then. (general)

### the re-test before the lock is taken back

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    if(pi->nread == pi->nwrite
       && pi->writeopen){
      acquire(&pi->lock);
      sleep(&pi->nread, &pi->lock);
    } else
      acquire(&pi->lock);
  }
```

- Output: `"read 600\nread 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but make the test right in every case: once `acquire(&pi->lock);` has taken the lock back, test again, under it, that the pipe is still empty and the write end still open, `pi->nread == pi->nwrite && pi->writeopen`, and sleep only then. (general)

### the re-test inverted

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->nread != pi->nwrite
       && pi->writeopen)
      sleep(&pi->nread,
            &pi->lock);
  }
```

- Output: `"read 600\n"` · End: `closed` did not end, so the page stopped it.
- Hint (run): `closed` did not end. A command did not end. After the reader takes the lock back, does it test again, under the lock, that the pipe is still empty and the write end still open, `pi->nread == pi->nwrite && pi->writeopen`, and sleep only then?

### sleep on nwrite

```c
  while(pi->nread == pi->nwrite
        && pi->writeopen){
    if(pr->killed){
      release(&pi->lock);
      return -1;
    }
    // let the writer run first
    release(&pi->lock);
    yield();
    acquire(&pi->lock);
    if(pi->nread == pi->nwrite
       && pi->writeopen)
      sleep(&pi->nwrite,
            &pi->lock);
  }
```

- Output: `"read 600\nread 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the reader should still sleep while the pipe is empty, with `sleep(&pi->nread, &pi->lock);`, so that it does not take the processor from the writer. (general)

