<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  acquire(&p->lock);
  // p->state = RUNNABLE: gone
  sched();
  release(&p->lock);
```

- Output: `"panic: sched running\n"` · The kernel stopped with a panic: `sched running`.
- Request: `3ec7186203714f72ce8da3f1768360bd76ec75c7c9aa55e1a1552cfd39a4ee98`

### the program to fix, unchanged

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  release(&p->lock);
  sched();
```

- Output: `"panic: sched p->lock\n"` · End: The kernel stopped with a panic: `sched p->lock`.
- Hint (panic): The kernel stopped with a panic. `panic: sched p->lock`: `sched()` found the entry unlocked. `release()` comes before `sched()`, so the process would leave the processor with its entry open. The lock must stay held across the switch: `scheduler()` unlocks it on the other side.

### the answer

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  sched();
  release(&p->lock);
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `p->lock` stays held across the switch, and `yield()` unlocks it when the process gets the processor back.

### line 1 deleted

```c
  p->state = RUNNABLE;
  sched();
  release(&p->lock);
```

- Output: `"panic: sched p->lock\n"` · End: The kernel stopped with a panic: `sched p->lock`.
- Hint (panic): The kernel stopped with a panic. `panic: sched p->lock`: `sched()` found the process’s entry unlocked. `acquire(&p->lock)` must come before `sched()`, and `release(&p->lock)` after it.

### line 2 deleted

```c
  acquire(&p->lock);
  sched();
  release(&p->lock);
```

- Output: `"panic: sched running\n"` · End: The kernel stopped with a panic: `sched running`.
- Hint (panic): The kernel stopped with a panic. `panic: sched running`: the process was still RUNNING when it called `sched()`. Mark it RUNNABLE first, with `p->state = RUNNABLE;`.

### line 3 deleted

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  release(&p->lock);
```

- Output: `"hi\nparent\nchild\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `order` showed `parent` first: the timer did not take the processor from the busy parent. Does `yield()` still call `sched()`, after it marks the process RUNNABLE? [expects "child\nparent"]

### line 4 deleted

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  sched();
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. `panic: acquire`: the entry was locked twice. `yield()` locks it once, and unlocks it once, after `sched()` returns.

### line 1 twice

```c
  acquire(&p->lock);
  acquire(&p->lock);
  p->state = RUNNABLE;
  sched();
  release(&p->lock);
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. `panic: acquire`: the entry was locked twice. `yield()` locks it once, and unlocks it once, after `sched()` returns.

### line 2 twice

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  p->state = RUNNABLE;
  sched();
  release(&p->lock);
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `p->lock` stays held across the switch, and `yield()` unlocks it when the process gets the processor back.

### line 3 twice

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  sched();
  sched();
  release(&p->lock);
```

- Output: `"panic: sched running\n"` · End: The kernel stopped with a panic: `sched running`.
- Hint (panic): The kernel stopped with a panic. `panic: sched running`: a call of `sched()` found the process RUNNING. Set `p->state = RUNNABLE;` before `sched()`, and call `sched()` once: when it returns, the process has the processor again, and is RUNNING.

### line 4 twice

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  sched();
  release(&p->lock);
  release(&p->lock);
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. `panic: release`: the entry was unlocked when it was not locked. `yield()` unlocks it once, after `sched()` returns; `scheduler()` has locked it again by then.

### lines 1 and 2 swapped

```c
  p->state = RUNNABLE;
  acquire(&p->lock);
  sched();
  release(&p->lock);
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the state is set before the entry is locked. Lock it first: a process’s state changes only with its lock held, so that `scheduler()` never sees it half-way. (general)

### lines 2 and 3 swapped

```c
  acquire(&p->lock);
  sched();
  p->state = RUNNABLE;
  release(&p->lock);
```

- Output: `"panic: sched running\n"` · End: The kernel stopped with a panic: `sched running`.
- Hint (panic): The kernel stopped with a panic. `panic: sched running`: a call of `sched()` found the process RUNNING. Set `p->state = RUNNABLE;` before `sched()`, and call `sched()` once: when it returns, the process has the processor again, and is RUNNING.

### lines 3 and 4 swapped

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  release(&p->lock);
  sched();
```

- Output: `"panic: sched p->lock\n"` · End: The kernel stopped with a panic: `sched p->lock`.
- Hint (panic): The kernel stopped with a panic. `panic: sched p->lock`: `sched()` found the entry unlocked. `release()` comes before `sched()`, so the process would leave the processor with its entry open. The lock must stay held across the switch: `scheduler()` unlocks it on the other side.

### the example’s order: release after sched, as given

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  release(&p->lock);
  sched();
```

- Output: `"panic: sched p->lock\n"` · End: The kernel stopped with a panic: `sched p->lock`.
- Hint (panic): The kernel stopped with a panic. `panic: sched p->lock`: `sched()` found the entry unlocked. `release()` comes before `sched()`, so the process would leave the processor with its entry open. The lock must stay held across the switch: `scheduler()` unlocks it on the other side.

### state SLEEPING

```c
  acquire(&p->lock);
  p->state = SLEEPING;
  sched();
  release(&p->lock);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does `yield()` lock the entry, mark it RUNNABLE, call `sched()`, and unlock it after?

### state RUNNING

```c
  acquire(&p->lock);
  p->state = RUNNING;
  sched();
  release(&p->lock);
```

- Output: `"panic: sched running\n"` · End: The kernel stopped with a panic: `sched running`.
- Hint (panic): The kernel stopped with a panic. `panic: sched running`: the process was still RUNNING when it called `sched()`. Mark it RUNNABLE first, with `p->state = RUNNABLE;`.

### swtch in place of sched

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  swtch(&p->context,
        &mycpu()->context);
  release(&p->lock);
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `yield()` does not call `sched()`, so nothing checks the rules before the switch. Call `sched()`, not `swtch()`. (general)

### no sched and no release

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. `panic: acquire`: the entry was locked twice. `yield()` locks it once, and unlocks it once, after `sched()` returns.

### release twice after sched

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  sched();
  release(&p->lock);
  release(&p->lock);
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. `panic: release`: the entry was unlocked when it was not locked. `yield()` unlocks it once, after `sched()` returns; `scheduler()` has locked it again by then.

### acquire after the state

```c
  p->state = RUNNABLE;
  acquire(&p->lock);
  sched();
  release(&p->lock);
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the state is set before the entry is locked. Lock it first: a process’s state changes only with its lock held, so that `scheduler()` never sees it half-way. (general)

### the lock written &(p->lock)

```c
  acquire(&(p->lock));
  p->state = RUNNABLE;
  sched();
  release(&p->lock);
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `p->lock` stays held across the switch, and `yield()` unlocks it when the process gets the processor back.

### with comments

```c
  acquire(&p->lock);
  p->state = RUNNABLE;
  sched(); // switch away
  // back: unlock
  release(&p->lock);
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `p->lock` stays held across the switch, and `yield()` unlocks it when the process gets the processor back.

