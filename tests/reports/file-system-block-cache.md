<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  b = bget(dev, blockno);
  if(!b->valid) {
    virtio_disk_rw(b, 0);
    printf("disk %d\n", blockno);
    b->valid = 1;
  }
  return b;
```

- Output: `"disk 234\ndisk 235\ndisk 236\ndisk 237\ndisk 238\ndisk 47\ndisk 48\ndisk 49\n45 295 2059 README\n45 295 2059 README\n"` · The kernel started, and the program ran. The shell came back.
- Request: `c9dc2ddf6b66bb17725a337c284dd6344db70039a17f504a8e17fbddec185baf`

### the program to fix, unchanged

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"panic: bget: no buffers\n"` · End: The kernel stopped with a panic: `bget: no buffers`.
- Hint (panic): The kernel stopped with a panic. It says `bget: no buffers`: all 30 buffers were in use. A buffer is free again only when `b->refcnt` is 0, and `brelse()` never makes the count smaller.

### the answer

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Buffers are free again once nobody uses them, so 30 of them are enough.

### line 1 deleted

```c
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"panic: brelse\n"` · End: The kernel stopped with a panic: `brelse`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in a lock: a lock was given back that was not held, or taken twice. Keep the lines of `brelse()` as they were, and add only the line that takes 1 from the count.

### line 3 deleted

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: a process waits for ever as xv6 starts. Does `brelse()` give back the sleep lock and `bcache.lock`, and take 1 from the count only once?

### line 5 deleted

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in a lock: a lock was given back that was not held, or taken twice. Keep the lines of `brelse()` as they were, and add only the line that takes 1 from the count.

### line 6 deleted

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"panic: bget: no buffers\n"` · End: The kernel stopped with a panic: `bget: no buffers`.
- Hint (panic): The kernel stopped with a panic. It says `bget: no buffers`: all 30 buffers were in use. A buffer is free again only when `b->refcnt` is 0, and `brelse()` never makes the count smaller.

### line 7 deleted

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Did not build. Line 0. Compiler: `kernel/bio.c:134: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 16 deleted

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  release(&bcache.lock);
```

- Did not build. Line 0. Compiler: `kernel/bio.c:138: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 17 deleted

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in a lock: a lock was given back that was not held, or taken twice. Keep the lines of `brelse()` as they were, and add only the line that takes 1 from the count.

### line 1 twice

```c
  if(!holdingsleep(&b->lock))
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Buffers are free again once nobody uses them, so 30 of them are enough.

### line 3 twice

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but give back the buffer’s sleep lock once: `releasesleep(&b->lock);`, as it was. (general)

### line 5 twice

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in a lock: a lock was given back that was not held, or taken twice. Keep the lines of `brelse()` as they were, and add only the line that takes 1 from the count.

### line 6 twice

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"panic: bget: no buffers\n"` · End: The kernel stopped with a panic: `bget: no buffers`.
- Hint (panic): The kernel stopped with a panic. It says `bget: no buffers`: all 30 buffers were in use. Does `brelse()` take 1 from `b->refcnt` each time, under `bcache.lock`?

### line 7 twice

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Did not build. Line 0. Compiler: `kernel/bio.c:140: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 16 twice

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  }
  release(&bcache.lock);
```

- Did not build. Line 0. Compiler: `kernel/bio.c:136: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 17 twice

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
  release(&bcache.lock);
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in a lock: a lock was given back that was not held, or taken twice. Keep the lines of `brelse()` as they were, and add only the line that takes 1 from the count.

### lines 1 and 2 swapped

```c
    panic("brelse");
  if(!holdingsleep(&b->lock))
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"panic: brelse\n"` · End: The kernel stopped with a panic: `brelse`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in a lock: a lock was given back that was not held, or taken twice. Keep the lines of `brelse()` as they were, and add only the line that takes 1 from the count.

### lines 3 and 4 swapped

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");

  releasesleep(&b->lock);
  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Buffers are free again once nobody uses them, so 30 of them are enough.

### lines 5 and 6 swapped

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  b->refcnt--;
  acquire(&bcache.lock);
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but change `b->refcnt` only while you hold `bcache.lock`: `bget()` reads the counts under that lock, as it looks for a buffer to take. (general)

### lines 6 and 7 swapped

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  if(b->refcnt == 0){
  b->refcnt--;
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"panic: bget: no buffers\n"` · End: The kernel stopped with a panic: `bget: no buffers`.
- Hint (panic): The kernel stopped with a panic. It says `bget: no buffers`: all 30 buffers were in use. Does `brelse()` take 1 from `b->refcnt` each time, under `bcache.lock`?

### lines 7 and 8 swapped

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
    // nobody uses it: move it to
  if(b->refcnt == 0){
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Buffers are free again once nobody uses them, so 30 of them are enough.

### lines 16 and 17 swapped

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  release(&bcache.lock);
  }
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in a lock: a lock was given back that was not held, or taken twice. Keep the lines of `brelse()` as they were, and add only the line that takes 1 from the count.

### the count after the test

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  b->refcnt--;
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but take 1 from the count before the test `if(b->refcnt == 0)`: the buffer goes to the front of the list only once nobody uses it. (general)

### the count before the lock

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  b->refcnt--;
  acquire(&bcache.lock);
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but change `b->refcnt` only while you hold `bcache.lock`: `bget()` reads the counts under that lock, as it looks for a buffer to take. (general)

### the count inside the test

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  if(b->refcnt == 0){
    b->refcnt--;
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"panic: bget: no buffers\n"` · End: The kernel stopped with a panic: `bget: no buffers`.
- Hint (panic): The kernel stopped with a panic. It says `bget: no buffers`: all 30 buffers were in use. Does `brelse()` take 1 from `b->refcnt` each time, under `bcache.lock`?

### the count in the test, --b->refcnt == 0

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  if(--b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Buffers are free again once nobody uses them, so 30 of them are enough.

### the count in the test, b->refcnt-- == 1

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  if(b->refcnt-- == 1){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Buffers are free again once nobody uses them, so 30 of them are enough.

### the count after the lock is given back

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
  b->refcnt--;
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but change `b->refcnt` only while you hold `bcache.lock`: `bget()` reads the counts under that lock, as it looks for a buffer to take. (general)

### -= 1

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt -= 1;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Buffers are free again once nobody uses them, so 30 of them are enough.

### -- before

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  --b->refcnt;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Buffers are free again once nobody uses them, so 30 of them are enough.

### written out

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt = b->refcnt - 1;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Buffers are free again once nobody uses them, so 30 of them are enough.

### ++ in place of --

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt++;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"panic: bget: no buffers\n"` · End: The kernel stopped with a panic: `bget: no buffers`.
- Hint (panic): The kernel stopped with a panic. It says `bget: no buffers`: all 30 buffers were in use. A buffer is free again only when `b->refcnt` is 0, and `brelse()` never makes the count smaller.

### set to 0

```c
  if(!holdingsleep(&b->lock))
    panic("brelse");
  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt = 0;
  if(b->refcnt == 0){
    // nobody uses it: move it to
    // the front, the most recent
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  release(&bcache.lock);
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but take 1 from the count, `b->refcnt--;`. Another process may still use the buffer, or wait for its lock: setting the count to 0 would let `bget()` take the buffer from under it. (general)

