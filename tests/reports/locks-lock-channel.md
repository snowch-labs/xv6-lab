<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  acquire(&tickslock);
  ticks0 = ticks;
  while(ticks - ticks0 < n)
    sleep(&ticks0, &tickslock);
  release(&tickslock);
  return 0;
```

- Output: `""` · `nap` did not end, so the page stopped it.
- Request: `376301e681b68f9190c7c9c0e160cba8081614e262971b5b2693a623dad1f3a2`

### the program to fix, unchanged

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1(p);
```

- Output: `"hi\n"` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. `echo hi` ended, but the shell never came back. The shell sleeps in `wait()`, on the channel of its own record. `wakeup1(p)` wakes the process that ends, which does not sleep, and no one else.

### the answer

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### line 1 deleted

```c
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### line 2 deleted

```c
  // give the children to init

  // wake the parent: it may
  // sleep in wait()
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep `reparent(p);`: it gives the children of the process that ends to `init`, which waits for them. `echo` has no children, so this run cannot show it. (general)

### line 4 deleted

```c
  // give the children to init
  reparent(p);

  // sleep in wait()
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### line 5 deleted

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### line 6 deleted

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
```

- Output: `"hi\n"` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. `echo hi` ended, but the shell, its parent, never came back from `wait()`. Does `exit()` wake the parent, on the channel that `wait()` sleeps on, its record: `wakeup1(original_parent);`?

### line 1 twice

```c
  // give the children to init
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### line 2 twice

```c
  // give the children to init
  reparent(p);
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### line 4 twice

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // wake the parent: it may
  // sleep in wait()
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### line 5 twice

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  // sleep in wait()
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### line 6 twice

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1(original_parent);
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### lines 1 and 2 swapped

```c
  reparent(p);
  // give the children to init

  // wake the parent: it may
  // sleep in wait()
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### lines 2 and 3 swapped

```c
  // give the children to init

  reparent(p);
  // wake the parent: it may
  // sleep in wait()
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### lines 4 and 5 swapped

```c
  // give the children to init
  reparent(p);

  // sleep in wait()
  // wake the parent: it may
  wakeup1(original_parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### lines 5 and 6 swapped

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  wakeup1(original_parent);
  // sleep in wait()
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### the parent through p

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1(p->parent);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The child now wakes its parent on the channel that `wait()` sleeps on.

### wakeup in place of wakeup1

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup(original_parent);
```

- Output: `"hi\npanic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire`: a lock was taken twice. `wakeup()` takes the lock of every process it looks at, and `exit()` already holds two of them. Use `wakeup1()`, which takes no lock.

### init

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1(initproc);
```

- Output: `"hi\npanic: wakeup1\n"` · End: The kernel stopped with a panic: `wakeup1`.
- Hint (panic): The kernel stopped with a panic. It says `wakeup1`: `wakeup1(x)` must be called while `x`’s lock is held. Here `exit()` holds its parent’s lock, `original_parent->lock`, and its own.

### myproc()

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1(myproc());
```

- Output: `"hi\n"` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. `echo hi` ended, but the shell, its parent, never came back from `wait()`. Does `exit()` wake the parent, on the channel that `wait()` sleeps on, its record: `wakeup1(original_parent);`?

### the address of the pointer

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1((struct proc *)&original_parent);
```

- Output: `"hi\npanic: wakeup1\n"` · End: The kernel stopped with a panic: `wakeup1`.
- Hint (panic): The kernel stopped with a panic. It says `wakeup1`: `wakeup1(x)` must be called while `x`’s lock is held. Here `exit()` holds its parent’s lock, `original_parent->lock`, and its own.

### the child, by its channel

```c
  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1(p->chan);
```

- Output: `"hi\nscause 0x000000000000000d\nsepc=0x0000000080000e6c stval=0x0000000000000000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep `reparent(p);`, and wake the parent with `wakeup1(original_parent);`.

