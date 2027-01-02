<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
    if(log.lh.n > 0)
      printf("commit: %d "
        "blocks\n", log.lh.n);
  } else {
    printf("%d still busy\n",
      log.outstanding);
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"1 still busy\n1 still busy\n1 still busy\ncommit: 5 blocks\ncommit: 3 blocks\n"` · The kernel started, and the program ran. The shell came back.
- Request: `c7a0899f8fcfcb2bd3046cf44596740cfc55ab65b7a4dbf2777495bc676f33d8`

### the program to fix, unchanged

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  // commit now
  do_commit = 1;
  log.committing = 1;
  release(&log.lock);
```

- Output: `"panic: log.committing\n"` · End: The kernel stopped with a panic: `log.committing`.
- Hint (panic): The kernel stopped with a panic. It says `log.committing`: an operation ended while another operation’s commit was still writing. Set `do_commit` and `log.committing` only `if(log.outstanding == 0)`.

### the answer

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"hello\nhello\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The overlapping operations now commit together, once the last of them ends.

### line 1 deleted

```c
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Keep `acquire(&log.lock);` first and `release(&log.lock);` last, once each.

### line 2 deleted

```c
  acquire(&log.lock);
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. xv6 did not reach the shell: an operation as it started never committed, and the next ones waited in `begin_op()` for ever. Does line 2 take this operation away, `log.outstanding -= 1;`, and does the last one set `do_commit = 1;`?

### line 3 deleted

```c
  acquire(&log.lock);
  log.outstanding -= 1;
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"panic: log.committing\n"` · End: The kernel stopped with a panic: `log.committing`.
- Hint (panic): The kernel stopped with a panic. It says `log.committing`: an operation ended while a commit was in progress. Does the `if` commit only when `log.outstanding == 0`, after line 2 took this operation away?

### line 5 deleted

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:157: error: declaration expected`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 8 deleted

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"hello\nhello\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but an operation that ends without a commit wakes no one. A process may wait in `begin_op()` for the room that this operation reserved: add `else` with `wakeup(&log);`. (general)

### line 10 deleted

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:176: error: function without file scope cannot be static`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 11 deleted

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Keep `acquire(&log.lock);` first and `release(&log.lock);` last, once each.

### line 1 twice

```c
  acquire(&log.lock);
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Keep `acquire(&log.lock);` first and `release(&log.lock);` last, once each.

### line 2 twice

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"panic: log_write outside of trans\n"` · End: The kernel stopped with a panic: `log_write outside of trans`.
- Hint (panic): The kernel stopped with a panic. It says `log_write outside of trans`: `log.outstanding` fell below 1 while an operation was still writing. Does line 2 take away 1 from it, once, for this operation?

### line 3 twice

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"hello\nhello\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The overlapping operations now commit together, once the last of them ends.

### line 5 twice

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:178: error: function without file scope cannot be static`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 8 twice

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Did not build. Line 9. Compiler: `kernel/log.c:159: error: expression expected before 'else'`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 10 twice

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  }
  release(&log.lock);
```

- Did not build. Line 0. Compiler: `kernel/log.c:162: error: identifier expected`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 11 twice

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
  release(&log.lock);
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Keep `acquire(&log.lock);` first and `release(&log.lock);` last, once each.

### lines 1 and 2 swapped

```c
  log.outstanding -= 1;
  acquire(&log.lock);
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"hello\nhello\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `log.outstanding` is used before `acquire(&log.lock);`. Other processes change it too: take the lock first, as line 1 does. (general)

### lines 2 and 3 swapped

```c
  acquire(&log.lock);
  if(log.committing)
  log.outstanding -= 1;
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"panic: log.committing\n"` · End: The kernel stopped with a panic: `log.committing`.
- Hint (panic): The kernel stopped with a panic. It says `log.committing`: an operation ended while a commit was in progress. Does the `if` commit only when `log.outstanding == 0`, after line 2 took this operation away?

### lines 3 and 4 swapped

```c
  acquire(&log.lock);
  log.outstanding -= 1;
    panic("log.committing");
  if(log.committing)
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"panic: log.committing\n"` · End: The kernel stopped with a panic: `log.committing`.
- Hint (panic): The kernel stopped with a panic. It says `log.committing`: an operation ended while a commit was in progress. Does the `if` commit only when `log.outstanding == 0`, after line 2 took this operation away?

### lines 5 and 6 swapped

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
    do_commit = 1;
  if(log.outstanding == 0){
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"hello\nhello\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `do_commit = 1;` comes before the test of `log.outstanding`, so every operation commits. Set it only when the test finds no operation left. (general)

### lines 8 and 9 swapped

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
    wakeup(&log);
  } else {
  }
  release(&log.lock);
```

- Output: `"hello\nhello\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but an operation that ends without a commit wakes no one. A process may wait in `begin_op()` for the room that this operation reserved: add `else` with `wakeup(&log);`. (general)

### lines 10 and 11 swapped

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  release(&log.lock);
  }
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire` or `release`: `log.lock` was taken while held, or given back while not held. Keep `acquire(&log.lock);` first and `release(&log.lock);` last, once each.

### no else

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  }
  release(&log.lock);
```

- Output: `"hello\nhello\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but an operation that ends without a commit wakes no one. A process may wait in `begin_op()` for the room that this operation reserved: add `else` with `wakeup(&log);`. (general)

### == 1 in place of == 0

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 1){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"panic: log.committing\n"` · End: The kernel stopped with a panic: `log.committing`.
- Hint (panic): The kernel stopped with a panic. It says `log.committing`: an operation ended while a commit was in progress. Does the `if` commit only when `log.outstanding == 0`, after line 2 took this operation away?

### <= 0 (right)

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding <= 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"hello\nhello\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The overlapping operations now commit together, once the last of them ends.

### > 0: commits while others are busy

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding > 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"panic: log.committing\n"` · End: The kernel stopped with a panic: `log.committing`.
- Hint (panic): The kernel stopped with a panic. It says `log.committing`: an operation ended while a commit was in progress. Does the `if` commit only when `log.outstanding == 0`, after line 2 took this operation away?

### the test before the decrement

```c
  acquire(&log.lock);
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 1){
    do_commit = 1;
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. xv6 did not reach the shell: an operation as it started never committed, and the next ones waited in `begin_op()` for ever. Does line 2 take this operation away, `log.outstanding -= 1;`, and does the last one set `do_commit = 1;`?

### wakeup in both

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  }
  wakeup(&log);
  release(&log.lock);
```

- Output: `"hello\nhello\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The overlapping operations now commit together, once the last of them ends.

### the else with the commit, if with the wakeup

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding != 0){
    wakeup(&log);
  } else {
    do_commit = 1;
    log.committing = 1;
  }
  release(&log.lock);
```

- Output: `"hello\nhello\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The overlapping operations now commit together, once the last of them ends.

### no log.committing = 1

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `"hello\nhello\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the commit is not marked as in progress. Keep `log.committing = 1;` with `do_commit = 1;`: while it is 1, `begin_op()` makes new operations wait, so that none changes a block while the commit writes it. (general)

### no do_commit = 1

```c
  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    log.committing = 1;
  } else {
    wakeup(&log);
  }
  release(&log.lock);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. xv6 did not reach the shell: an operation as it started never committed, and the next ones waited in `begin_op()` for ever. Does line 2 take this operation away, `log.outstanding -= 1;`, and does the last one set `do_commit = 1;`?

