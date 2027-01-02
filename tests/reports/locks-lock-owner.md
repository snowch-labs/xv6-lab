<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  struct proc *p = myproc();
  if(p->name[0] == 'p'){
    acquire(&p->lock);
    acquire(&p->lock);
  }
  return p->pid;
```

- Output: `"panic: acquire\n"` · The kernel stopped with a panic: `acquire`.
- Request: `51884c31c659b998d74b7ff78f122e4a9a71ea9b122764c07c8d6e471e173de4`

### the program to fix, unchanged

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
```

- Output: `"\npanic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `release`: the first `release()` found that this processor does not hold the lock. `holding(lk)` compares `lk->cpu` with `mycpu()`, and `acquire` does not write this processor there.

### the answer

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### line 1 deleted

```c
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"\npanic: pop_off\n"` · End: The kernel stopped with a panic: `pop_off`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the lines of `acquire` as they were, `push_off()`, the test, the loop and the fence, and add only the line that writes down which processor holds the lock.

### line 2 deleted

```c
  push_off(); // interrupts off
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the lines of `acquire` as they were, `push_off()`, the test, the loop and the fence, and add only the line that writes down which processor holds the lock.

### line 5 deleted

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### line 6 deleted

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### line 7 deleted

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Did not build. Line 7. Compiler: `kernel/spinlock.c:30: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 10 deleted

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the fence, `__sync_synchronize();`. With one processor it changes nothing; with many, it keeps the work under the lock after the swap. (general)

### line 11 deleted

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
```

- Output: `"\npanic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `release`: the first `release()` found that this processor does not hold the lock. `holding(lk)` compares `lk->cpu` with `mycpu()`, and `acquire` does not write this processor there.

### line 1 twice

```c
  push_off(); // interrupts off
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"panic: sched locks\n"` · End: The kernel stopped with a panic: `sched locks`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the lines of `acquire` as they were, `push_off()`, the test, the loop and the fence, and add only the line that writes down which processor holds the lock.

### line 2 twice

```c
  push_off(); // interrupts off
  if(holding(lk))
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### line 5 twice

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### line 6 twice

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### line 7 twice

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Did not build. Line 7. Compiler: `kernel/spinlock.c:31: error: expression expected before 'while'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 10 twice

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### line 11 twice

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### lines 1 and 2 swapped

```c
  if(holding(lk))
  push_off(); // interrupts off
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the lines of `acquire` as they were, `push_off()`, the test, the loop and the fence, and add only the line that writes down which processor holds the lock.

### lines 2 and 3 swapped

```c
  push_off(); // interrupts off
    panic("acquire");
  if(holding(lk))

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the lines of `acquire` as they were, `push_off()`, the test, the loop and the fence, and add only the line that writes down which processor holds the lock.

### lines 5 and 6 swapped

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // the old value is 0
  // swap 1 into locked, until
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### lines 6 and 7 swapped

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  while(__sync_lock_test_and_set(
  // the old value is 0
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### lines 7 and 8 swapped

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
          &lk->locked, 1) != 0)
  while(__sync_lock_test_and_set(
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Did not build. Line 7. Compiler: `kernel/spinlock.c:30: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 10 and 11 swapped

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  lk->cpu = mycpu();
  __sync_synchronize();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### the owner before the test

```c
  push_off(); // interrupts off
  lk->cpu = mycpu();
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `acquire` should write down the owner after its loop, once the lock is its own: `lk->cpu = mycpu();` as the last line. Before the loop, another processor may still hold the lock, and the note would name the wrong one. (general)

### the owner before the loop

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");
  lk->cpu = mycpu();

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `acquire` should write down the owner after its loop, once the lock is its own: `lk->cpu = mycpu();` as the last line. Before the loop, another processor may still hold the lock, and the note would name the wrong one. (general)

### the owner as 0

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = 0;
```

- Output: `"\npanic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `release`: the first `release()` found that this processor does not hold the lock. `holding(lk)` compares `lk->cpu` with `mycpu()`, and `acquire` does not write this processor there.

### the owner as the process

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu = (struct cpu *)myproc();
```

- Output: `"\npanic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `release`: the first `release()` found that this processor does not hold the lock. `holding(lk)` compares `lk->cpu` with `mycpu()`, and `acquire` does not write this processor there.

### no spaces

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) != 0)
    ;
  __sync_synchronize();
  lk->cpu=mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock now notes its owner, so `release` knows that this processor holds it.

### the loop ends on 1

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(__sync_lock_test_and_set(
          &lk->locked, 1) == 0)
    ;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the loop as it was: `while(__sync_lock_test_and_set(&lk->locked, 1) != 0)`. With one processor a plain test and store would do; with many, only the swap lets exactly one of them take the lock. (general)

### locked set by hand

```c
  push_off(); // interrupts off
  if(holding(lk))
    panic("acquire");

  // swap 1 into locked, until
  // the old value is 0
  while(lk->locked)
    ;
  lk->locked = 1;
  __sync_synchronize();
  lk->cpu = mycpu();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the loop as it was: `while(__sync_lock_test_and_set(&lk->locked, 1) != 0)`. With one processor a plain test and store would do; with many, only the swap lets exactly one of them take the lock. (general)

