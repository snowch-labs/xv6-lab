<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  if(lk != &p->lock){
    release(lk);
    acquire(&p->lock);
  }
```

- Output: `""` · The kernel did not reach the shell, so the page stopped it.
- Request: `15f16a29a2069e6330184fd6ff9c3e47cf84b227243cdfd60ed0fc3158a1a97d`

### the program to fix, unchanged

```c
  if(lk != &p->lock){
    acquire(&p->lock);
  }
```

- Output: `"panic: sched locks\n"` · End: The kernel stopped with a panic: `sched locks`.
- Hint (panic): The kernel stopped with a panic. `panic: sched locks`: `sched()` found a lock held besides `p->lock`: the caller’s `lk`. A process may not sleep holding it, or the code that would wake it could never take it. Let go of it after `acquire(&p->lock)`.

### the answer

```c
  if(lk != &p->lock){
    acquire(&p->lock);
    release(lk);
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sleep()` hands over its lock: `p->lock` is held before `lk` is let go.

### line 1 deleted

```c
    acquire(&p->lock);
    release(lk);
  }
```

- Did not build. Line 0. Compiler: `kernel/proc.c:570: error: ';' expected (got '->')`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 4 deleted

```c
  if(lk != &p->lock){
    acquire(&p->lock);
    release(lk);
```

- Did not build. Line 0. Compiler: `kernel/proc.c:589: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 1 twice

```c
  if(lk != &p->lock){
  if(lk != &p->lock){
    acquire(&p->lock);
    release(lk);
  }
```

- Did not build. Line 0. Compiler: `kernel/proc.c:591: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 4 twice

```c
  if(lk != &p->lock){
    acquire(&p->lock);
    release(lk);
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/proc.c:572: error: ';' expected (got '->')`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 1 and 2 swapped

```c
    acquire(&p->lock);
  if(lk != &p->lock){
    release(lk);
  }
```

- Output: `"init: starting sh\npanic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. `panic: acquire` came after `init: starting sh`, from `wait()`, which calls `sleep()` with `lk` the same as `&p->lock`: it holds `p->lock` already. Lock the entry only inside the braces, where `lk` is another lock.

### the example’s order: release first

```c
  if(lk != &p->lock){
    release(lk);
    acquire(&p->lock);
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: the first process slept for ever. `release(lk)` comes before `acquire(&p->lock)`, so the disk’s interrupt came between them, and its wakeup found nobody asleep, as in the example.

### no acquire

```c
  if(lk != &p->lock){
    release(lk);
  }
```

- Output: `"panic: sched p->lock\n"` · End: The kernel stopped with a panic: `sched p->lock`.
- Hint (panic): The kernel stopped with a panic. `panic: sched p->lock`: `sched()` found the process’s entry unlocked. Keep `acquire(&p->lock);`.

### no release

```c
  if(lk != &p->lock){
    acquire(&p->lock);
  }
```

- Output: `"panic: sched locks\n"` · End: The kernel stopped with a panic: `sched locks`.
- Hint (panic): The kernel stopped with a panic. `panic: sched locks`: `sched()` found a lock held besides `p->lock`: the caller’s `lk`. A process may not sleep holding it, or the code that would wake it could never take it. Let go of it after `acquire(&p->lock)`.

### release twice

```c
  if(lk != &p->lock){
    acquire(&p->lock);
    release(lk);
    release(lk);
  }
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. `panic: release`: a lock was let go that was not held. Let go of `lk` once, after `acquire(&p->lock)`; the lines below `sched()` take it back.

### acquire twice

```c
  if(lk != &p->lock){
    acquire(&p->lock);
    acquire(&p->lock);
    release(lk);
  }
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. `panic: acquire`: a lock was taken that was already held. Inside the braces, take `p->lock` once, and let go of `lk`.

### release of p->lock in place of lk

```c
  if(lk != &p->lock){
    acquire(&p->lock);
    release(&p->lock);
  }
```

- Output: `"panic: sched p->lock\n"` · End: The kernel stopped with a panic: `sched p->lock`.
- Hint (panic): The kernel stopped with a panic. `panic: sched p->lock`: `sched()` found the process’s entry unlocked: these lines let go of `p->lock`. Let go of the caller’s lock instead: `release(lk);`.

### release outside the braces

```c
  if(lk != &p->lock){
    acquire(&p->lock);
  }
  release(lk);
```

- Output: `"init: starting sh\npanic: sched p->lock\n"` · End: The kernel stopped with a panic: `sched p->lock`.
- Hint (panic): The kernel stopped with a panic. `panic: sched p->lock` came after `init: starting sh`, from `wait()`, which calls `sleep()` with `lk` the same as `&p->lock`. `release(lk)` stands after the braces, so for `wait()` it let go of `p->lock` itself. Put it inside the braces.

### acquire of lk in place of release

```c
  if(lk != &p->lock){
    acquire(&p->lock);
    acquire(lk);
  }
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. `panic: acquire`: a lock was taken that was already held. Inside the braces, take `p->lock` once, and let go of `lk`.

### with a comment

```c
  if(lk != &p->lock){
    acquire(&p->lock);
    // now let go of the caller’s
    release(lk);
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sleep()` hands over its lock: `p->lock` is held before `lk` is let go.

