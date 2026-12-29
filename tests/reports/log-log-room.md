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
        log.outstanding, log.lh.n);
      sleep(&log, &log.lock);
    } else {
      log.outstanding += 1;
      release(&log.lock);
      break;
    }
  }
```

- Output: `"wait: 3 ops, 0 blocks\nwait: 2 ops, 3 blocks\nwait: 2 ops, 3 blocks\nwait: 2 ops, 3 blocks\nwait: 2 ops, 3 blocks\nwait: 2 ops, 5 blocks\nwait: 2 ops, 5 blocks\n"` · The kernel started, and the program ran. The shell came back.

### the program to fix, unchanged

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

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
- Hint (panic): The kernel stopped with a panic. It says `too big a transaction`: `rm big` changed the bitmap’s block 30 times, and each call added it again. In place of line 8, look for `b` among the blocks of the log: loop over `i` from 0 to `log.lh.n`, and stop where `log.lh.block[i] == b->blockno`.

### the answer

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

### line 4 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
- Hint (panic): The kernel stopped with a panic. It says `log_write outside of trans`. Keep the first five lines, the two tests, as they were: the change goes after `acquire(&log.lock);`.

### line 7 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

### line 8 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
    if (log.lh.block[i] == b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:227: error: cannot break`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 11 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
      break;
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:237: error: expression expected before '<eof>'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 12 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

### line 13 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:234: error: identifier expected`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 16 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:237: error: expression expected before '<eof>'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 17 deleted

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

### line 4 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

### line 7 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

### line 8 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:239: error: expression expected before '<eof>'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 11 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

- Did not build. Line 0. Compiler: `kernel/log.c:231: error: incompatible types for redefinition of 'log'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 12 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

### line 13 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

- Did not build. Line 0. Compiler: `kernel/log.c:239: error: expression expected before '<eof>'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 16 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

- Did not build. Line 0. Compiler: `kernel/log.c:236: error: identifier expected`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 17 twice

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

### lines 4 and 5 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
    panic("log_write outside of trans");
  if (log.outstanding < 1)

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
- Hint (panic): The kernel stopped with a panic. It says `log_write outside of trans`. Keep the first five lines, the two tests, as they were: the change goes after `acquire(&log.lock);`.

### lines 7 and 8 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  for (i = 0; i < log.lh.n; i++) {
  acquire(&log.lock);
    if (log.lh.block[i] == b->blockno)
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

### lines 8 and 9 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
    if (log.lh.block[i] == b->blockno)
  for (i = 0; i < log.lh.n; i++) {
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
- Hint (require): Almost. Output is right, but `log_write` does not look for the block among the blocks of the log. Loop over `i` from 0 to `log.lh.n`, and stop where `log.lh.block[i] == b->blockno`, in place of line 8. (general)

### lines 11 and 12 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

### lines 12 and 13 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

### lines 13 and 14 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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

### lines 16 and 17 swapped

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
- Hint (panic): The kernel stopped with a panic. It says `too big a transaction`: every call still added a block. Does the loop stop where it finds the block, with `break`? Without it, `i` always ends at `log.lh.n`.

### the loop to <=

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i <= log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] != b->blockno)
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
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 1; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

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
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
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
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  i = log.lh.n;
  log.lh.block[i] = b->blockno;
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)
      break;
  }
  if (i == log.lh.n) {
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
```

- Output: `"ls: cannot open big\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `log_write` does not look for the block among the blocks of the log. Loop over `i` from 0 to `log.lh.n`, and stop where `log.lh.block[i] == b->blockno`, in place of line 8. (general)

### compares the buffer, not its number

```c
  if (log.lh.n >= LOGSIZE ||
      log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == (uint64)b)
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
- Hint (panic): The kernel stopped with a panic. It says `too big a transaction`: every call still added a block. Does the loop stop where it finds the block, with `break`? Without it, `i` always ends at `log.lh.n`.

