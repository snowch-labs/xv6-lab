<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  acquire(&log.lock);
  while(1){
    if(log.committing){
      sleep(&log, &log.lock);
    } else if(log.lh.n +
        (log.outstanding + 1) *
        MAXOPBLOCKS > LOGSIZE){
      printf("wait: %d ops, "
        "%d blocks\n",
        log.outstanding,
        log.lh.n);
      sleep(&log, &log.lock);
    } else {
      log.outstanding += 1;
      release(&log.lock);
      break;
    }
  }
```

- Output: `"wait: 3 ops, 0 blocks\nwait: 2 ops, 3 blocks\nwait: 2 ops, 3 blocks\nwait: 2 ops, 3 blocks\nwait: 2 ops, 3 blocks\nwait: 2 ops, 5 blocks\nwait: 2 ops, 5 blocks\n"` · The kernel started, and the program ran. The shell came back.
- Request: `aeb39b30ba14dc88c76f80ffa1a4d57383378984552edb8288ba3d6c7afdb137`

### the program to fix, unchanged

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  i = log.lh.n;
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"panic: too big a transaction\n"` · End: The kernel stopped with a panic: `too big a transaction`.
- Hint (panic): The kernel stopped with a panic. It says `too big a transaction`: `rm big` changed the bitmap’s block once for each block it freed, and each call added it again. In place of line 10, look for `b` among the blocks of the log: loop over `i` from 0 to `log.lh.n`, and stop where `log.lh.block[i] == b->blockno`.

### the answer

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"ls: cannot open big\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A block that one transaction changes many times is logged once, so `rm` of a big file fits in the log.

### line 1 deleted

```c
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 1. Compiler: `kernel/log.c:219: error: ';' expected (got ')')`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 5 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"panic: log_write outside of trans\n"` · End: The kernel stopped with a panic: `log_write outside of trans`.
- Hint (panic): The kernel stopped with a panic. It says `log_write outside of trans`. Keep the first seven lines, the two tests, as they were: the change goes after `acquire(&log.lock);`.

### line 9 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Take it once, `acquire(&log.lock);`, before the search, and give it back once, `release(&log.lock);`, on every way out.

### line 10 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 1. Compiler: `kernel/log.c:228: error: ';' expected (got ')')`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 15 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:241: error: expression expected before '<eof>'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 16 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"panic: bget: no buffers\n"` · End: The kernel stopped with a panic: `bget: no buffers`.
- Hint (panic): The kernel stopped with a panic. It says `bget: no buffers`: the kernel’s cache of disk blocks filled up with blocks kept for the log. Does `log.lh.block[i] = b->blockno;` put the block in, and are `bpin(b);` and `log.lh.n++;` done only `if (i == log.lh.n)`, for a block that the search did not find?

### line 17 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:238: error: identifier expected`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 20 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:241: error: expression expected before '<eof>'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 21 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Take it once, `acquire(&log.lock);`, before the search, and give it back once, `release(&log.lock);`, on every way out.

### line 1 twice

```c
  if (log.lh.n >= LOGSIZE ||
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 1. Compiler: `kernel/log.c:220: error: expression expected before 'if'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 5 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"ls: cannot open big\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A block that one transaction changes many times is logged once, so `rm` of a big file fits in the log.

### line 9 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Take it once, `acquire(&log.lock);`, before the search, and give it back once, `release(&log.lock);`, on every way out.

### line 10 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 1. Compiler: `kernel/log.c:229: error: expression expected before 'for'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 15 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:235: error: incompatible types for redefinition of 'log'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 16 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"ls: cannot open big\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A block that one transaction changes many times is logged once, so `rm` of a big file fits in the log.

### line 17 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:243: error: expression expected before '<eof>'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 20 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:240: error: identifier expected`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 21 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
  release(&log.lock);
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Take it once, `acquire(&log.lock);`, before the search, and give it back once, `release(&log.lock);`, on every way out.

### lines 1 and 2 swapped

```c
      log.lh.n >= log.size - 1)
  if (log.lh.n >= LOGSIZE ||
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 1. Compiler: `kernel/log.c:219: error: ';' expected (got ')')`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### lines 5 and 6 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
    panic("log_write outside "
  if (log.outstanding < 1)
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 6. Compiler: `kernel/log.c:224: error: ',' expected (got 'if')`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### lines 9 and 10 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  for (i = 0; i < log.lh.n;
  acquire(&log.lock);
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 10. Compiler: `kernel/log.c:228: error: ')' expected (got ';')`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### lines 10 and 11 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
       i++) {
  for (i = 0; i < log.lh.n;
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 10. Compiler: `kernel/log.c:228: error: ';' expected (got ')')`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### lines 15 and 16 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  log.lh.block[i] = b->blockno;
  }
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"panic: bget: no buffers\n"` · End: The kernel stopped with a panic: `bget: no buffers`.
- Hint (panic): The kernel stopped with a panic. It says `bget: no buffers`: the kernel’s cache of disk blocks filled up with blocks kept for the log. Does `log.lh.block[i] = b->blockno;` put the block in, and are `bpin(b);` and `log.lh.n++;` done only `if (i == log.lh.n)`, for a block that the search did not find?

### lines 16 and 17 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  if (i == log.lh.n) {
  log.lh.block[i] = b->blockno;
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"ls: cannot open big\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A block that one transaction changes many times is logged once, so `rm` of a big file fits in the log.

### lines 17 and 18 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
    bpin(b);
  if (i == log.lh.n) {
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"panic: bget: no buffers\n"` · End: The kernel stopped with a panic: `bget: no buffers`.
- Hint (panic): The kernel stopped with a panic. It says `bget: no buffers`: the kernel’s cache of disk blocks filled up with blocks kept for the log. Does `log.lh.block[i] = b->blockno;` put the block in, and are `bpin(b);` and `log.lh.n++;` done only `if (i == log.lh.n)`, for a block that the search did not find?

### lines 20 and 21 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  release(&log.lock);
  }
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Take it once, `acquire(&log.lock);`, before the search, and give it back once, `release(&log.lock);`, on every way out.

### no break

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      ;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"panic: too big a transaction\n"` · End: The kernel stopped with a panic: `too big a transaction`.
- Hint (panic): The kernel stopped with a panic. It says `too big a transaction`: every call still added a block. Does the loop compare each block of the log with this block’s number, `log.lh.block[i] == b->blockno`, and stop there with `break`? Otherwise `i` always ends at `log.lh.n`.

### the loop to <=

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i <= log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"rm: big failed to delete\nls: cannot open big\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `rm big` failed: the search did not find the right place for `b`. Does the loop start at 0, run while `i < log.lh.n`, and stop where `log.lh.block[i] == b->blockno`? [expects ""]

### != in place of ==

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] !=
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"rm: big failed to delete\nls: cannot open big\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `rm big` failed: the search did not find the right place for `b`. Does the loop start at 0, run while `i < log.lh.n`, and stop where `log.lh.block[i] == b->blockno`? [expects ""]

### the loop from 1

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 1; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"rm: big failed to delete\nls: cannot open big\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `rm big` failed: the search did not find the right place for `b`. Does the loop start at 0, run while `i < log.lh.n`, and stop where `log.lh.block[i] == b->blockno`? [expects ""]

### every block added, found or not

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  bpin(b);
  log.lh.n++;
  release(&log.lock);
```

- Output: `"panic: bget: no buffers\n"` · End: The kernel stopped with a panic: `bget: no buffers`.
- Hint (panic): The kernel stopped with a panic. It says `bget: no buffers`: the kernel’s cache of disk blocks filled up with blocks kept for the log. Does `log.lh.block[i] = b->blockno;` put the block in, and are `bpin(b);` and `log.lh.n++;` done only `if (i == log.lh.n)`, for a block that the search did not find?

### a while loop (right)

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  i = 0;
  while (i < log.lh.n &&
         log.lh.block[i] != b->blockno)
    i++;
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"ls: cannot open big\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A block that one transaction changes many times is logged once, so `rm` of a big file fits in the log.

### the loop with return, the lock held

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      return;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Take it once, `acquire(&log.lock);`, before the search, and give it back once, `release(&log.lock);`, on every way out.

### the loop with release and return (right)

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
    {
      release(&log.lock);
      return;
    }
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"ls: cannot open big\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A block that one transaction changes many times is logged once, so `rm` of a big file fits in the log.

### the loop after the block is put in

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  i = log.lh.n;
  log.lh.block[i] = b->blockno;
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        b->blockno)
      break;
  }
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"ls: cannot open big\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `log_write` does not look for the block among the blocks of the log. Loop over `i` from 0 to `log.lh.n`, and stop where `log.lh.block[i] == b->blockno`, in place of line 10. (general)

### compares the buffer, not its number

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a "
          "transaction");
  if (log.outstanding < 1)
    panic("log_write outside "
          "of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n;
       i++) {
    if (log.lh.block[i] ==
        (uint64)b)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"panic: too big a transaction\n"` · End: The kernel stopped with a panic: `too big a transaction`.
- Hint (panic): The kernel stopped with a panic. It says `too big a transaction`: every call still added a block. Does the loop compare each block of the log with this block’s number, `log.lh.block[i] == b->blockno`, and stop there with `break`? Otherwise `i` always ends at `log.lh.n`.

