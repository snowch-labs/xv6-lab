<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

## Step 1: Count the takes, and show them

### the files that the step begins with

- Shown: `"closed\n"`
- Hint (run): Not right yet. No line was printed for the pipe. In `pipeclose()` in `kernel/pipe.c`, in the branch where `readopen` and `writeopen` are both 0, print the counts of `pi->lock` before `kfree()`. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### the answer

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- PASS: Done. Every lock starts its counts at 0 and counts its takes, and a pipe shows its lock’s counts when it is freed.

### kernel/spinlock.c: line 17 deleted

`kernel/spinlock.c`:

```diff
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 84215049 waits 0 ticks 0\nclosed\n"`
- Hint (run): Not right yet. The counts start at nonsense: `kalloc()` filled the pipe’s page with the byte 5, and `initlock()` did not set the counts. In `initlock()`, set `takes`, `waits` and `waited` to 0. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### kernel/spinlock.c: line 18 deleted

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 84215045 ticks 0\nclosed\n"`
- Hint (run): Not right yet. `waits` starts at nonsense: `kalloc()` filled the pipe’s page with the byte 5. In `initlock()`, set all three counts to 0: `takes`, `waits` and `waited`. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### kernel/spinlock.c: line 19 deleted

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 84215045\nclosed\n"`
- Hint (run): Not right yet. `ticks` starts at nonsense: `kalloc()` filled the pipe’s page with the byte 5. In `initlock()`, set `waited` to 0 too. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### kernel/spinlock.c: line 51 deleted

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 0 waits 0 ticks 0\nclosed\n"`
- Hint (run): Not right yet. `takes 0`: the lock was taken, but not counted. In `acquire()`, add 1 to `lk->takes` once the lock is held, after `lk->cpu = mycpu();`. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### kernel/spinlock.c: line 17 twice

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- PASS: Done. Every lock starts its counts at 0 and counts its takes, and a pipe shows its lock’s counts when it is freed.

### kernel/spinlock.c: line 18 twice

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- PASS: Done. Every lock starts its counts at 0 and counts its takes, and a pipe shows its lock’s counts when it is freed.

### kernel/spinlock.c: line 19 twice

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- PASS: Done. Every lock starts its counts at 0 and counts its takes, and a pipe shows its lock’s counts when it is freed.

### kernel/spinlock.c: line 51 twice

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 8 waits 0 ticks 0\nclosed\n"`
- Hint (run): Not right yet. `takes 8`: twice the 4 takes. Each `acquire()` should add 1 to `takes`, once. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### kernel/spinlock.c: lines 17 and 18 swapped

`kernel/spinlock.c`:

```diff
+   lk->waits = 0;
+   lk->takes = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- PASS: Done. Every lock starts its counts at 0 and counts its takes, and a pipe shows its lock’s counts when it is freed.

### kernel/spinlock.c: lines 18 and 19 swapped

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waited = 0;
+   lk->waits = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- PASS: Done. Every lock starts its counts at 0 and counts its takes, and a pipe shows its lock’s counts when it is freed.

### kernel/pipe.c: line 70 deleted

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- PASS: Done. Every lock starts its counts at 0 and counts its takes, and a pipe shows its lock’s counts when it is freed.

### kernel/pipe.c: line 71 deleted

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"kernel/pipe.c:72: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:72)

### kernel/pipe.c: line 72 deleted

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.waited);
```

- Shown: `"pipe: takes 0 waits -2147277984 ticks 39\nclosed\n"`
- Hint (run): Not right yet. The numbers are not the lock’s three counts. Give `printf` one value for each `%d`, in this order: `pi->lock.takes`, `pi->lock.waits` and `pi->lock.waited`. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### kernel/pipe.c: line 73 deleted

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
```

- Shown: `"kernel/pipe.c:73: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:73)

### kernel/pipe.c: line 70 twice

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- PASS: Done. Every lock starts its counts at 0 and counts its takes, and a pipe shows its lock’s counts when it is freed.

### kernel/pipe.c: line 71 twice

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"kernel/pipe.c:74: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:74)

### kernel/pipe.c: line 72 twice

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 4\nclosed\n"`
- Hint (run): Not right yet. The numbers are not the lock’s three counts. Give `printf` one value for each `%d`, in this order: `pi->lock.takes`, `pi->lock.waits` and `pi->lock.waited`. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### kernel/pipe.c: line 73 twice

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
+            pi->lock.waited);
```

- Shown: `"kernel/pipe.c:74: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:74)

### kernel/pipe.c: lines 70 and 71 swapped

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     printf("pipe: takes %d waits %d ticks %d\n",
+     // the last end: show the counts
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- PASS: Done. Every lock starts its counts at 0 and counts its takes, and a pipe shows its lock’s counts when it is freed.

### kernel/pipe.c: lines 71 and 72 swapped

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+            pi->lock.takes, pi->lock.waits,
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.waited);
```

- Shown: `"pipe: takes 0 waits -2147277984 ticks 39\nclosed\n"`
- Hint (run): Not right yet. The numbers are not the lock’s three counts. Give `printf` one value for each `%d`, in this order: `pi->lock.takes`, `pi->lock.waits` and `pi->lock.waited`. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### kernel/pipe.c: lines 72 and 73 swapped

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.waited);
+            pi->lock.takes, pi->lock.waits,
```

- Shown: `"pipe: takes 0 waits -2147277984 ticks 39\nclosed\n"`
- Hint (run): Not right yet. The numbers are not the lock’s three counts. Give `printf` one value for each `%d`, in this order: `pi->lock.takes`, `pi->lock.waits` and `pi->lock.waited`. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### kernel/pipe.c: lines 73 and 74 swapped

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"kernel/pipe.c:73: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:73)

### no counts set to 0

`kernel/spinlock.c`:

```diff
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 84215049 waits 84215045 ticks 84215045\nclosed\n"`
- Hint (run): Not right yet. The counts start at nonsense: `kalloc()` filled the pipe’s page with the byte 5, and `initlock()` did not set the counts. In `initlock()`, set `takes`, `waits` and `waited` to 0. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### only takes set to 0

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 84215045 ticks 84215045\nclosed\n"`
- Hint (run): Not right yet. `waits` starts at nonsense: `kalloc()` filled the pipe’s page with the byte 5. In `initlock()`, set all three counts to 0: `takes`, `waits` and `waited`. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### waited not set to 0

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 84215045\nclosed\n"`
- Hint (run): Not right yet. `ticks` starts at nonsense: `kalloc()` filled the pipe’s page with the byte 5. In `initlock()`, set `waited` to 0 too. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### the count before the swap's loop

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- Hint (require, general): Almost. Output is right, but count in `acquire()` after the loop of `__sync_lock_test_and_set`, once the lock is held. Before it, a count is made without the lock: on many processors, two of them could add 1 at once, and one of the adds would be lost, as lesson 12.3 showed for `a` and `b`. (goes to kernel/spinlock.c)

### the count before push_off()

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- Hint (require, general): Almost. Output is right, but count in `acquire()` after the loop of `__sync_lock_test_and_set`, once the lock is held. Before it, a count is made without the lock: on many processors, two of them could add 1 at once, and one of the adds would be lost, as lesson 12.3 showed for `a` and `b`. (goes to kernel/spinlock.c)

### the count in release(), before it lets go

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 3 waits 0 ticks 0\nclosed\n"`
- Hint (run): Not right yet. `takes 3`: the count is made in `release()`. The last `close` prints while it still holds the lock, so its own take is not counted yet. Count in `acquire()`, once the lock is held. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### the count in the swap's loop

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+     lk->takes++;
-     ;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 0 waits 0 ticks 0\nclosed\n"`
- Hint (run): Not right yet. `takes 0`: `acquire()` has a count, but it never ran. Is it in the loop of `__sync_lock_test_and_set`? On this machine that loop never turns, as the goal says. Count after the loop, once the lock is held. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### the count set to 1, not added

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes = 1;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 1 waits 0 ticks 0\nclosed\n"`
- Hint (run): Not right yet. `takes` should be 4: `write`, `read`, and each `close` take the lock once. Add 1 to `lk->takes` in `acquire()`, once the lock is held, and print while the last `close` holds the lock. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### the print after kfree()

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 16843009 waits 16843009 ticks 16843009\nclosed\n"`
- Hint (run): Not right yet. Every count is 16843009, which is 0x01010101: the bytes of a page that `kfree()` has freed. The line was printed after `kfree()` gave the pipe’s page back. Print it first, while the page is still the pipe’s. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### the print after release(), before kfree()

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- PASS: Done. Every lock starts its counts at 0 and counts its takes, and a pipe shows its lock’s counts when it is freed.

### the print at every close

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+   // every close: show the counts
+   printf("pipe: takes %d waits %d ticks %d\n",
+        pi->lock.takes, pi->lock.waits,
+        pi->lock.waited);
```

- Shown: `"pipe: takes 3 waits 0 ticks 0\npipe: takes 4 waits 0 ticks 0\nclosed\n"`
- Hint (run): Not right yet. Two lines were printed for one pipe: one at each `close`. Print only in the branch of `pipeclose()` where both ends are closed, just before the pipe is freed. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### the print in the other branch

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
-   } else
```

- Shown: `"pipe: takes 3 waits 0 ticks 0\nclosed\n"`
- Hint (run): Not right yet. `takes 3`: one take is missing. The line should be printed by the last `close`, in the branch of `pipeclose()` where both ends are closed, while that `close` holds the lock. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### waits and ticks swapped in the print

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waited,
+            pi->lock.waits);
```

- Shown: `"pipe: takes 4 waits 0 ticks 0\nclosed\n"`
- Hint (require, general): Almost. Output is right, but print the counts in this order: `pi->lock.takes`, `pi->lock.waits`, then `pi->lock.waited`, so that each number stands after its name. (goes to kernel/pipe.c)

### takes counted in the pipe functions

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
```

`kernel/pipe.c`:

```diff
+   pi->lock.takes++;
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d ticks %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 2 waits 0 ticks 0\nclosed\n"`
- Hint (run): Not right yet. `takes` should be 4: `write`, `read`, and each `close` take the lock once. Add 1 to `lk->takes` in `acquire()`, once the lock is held, and print while the last `close` holds the lock. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

### the print without "ticks"

`kernel/spinlock.c`:

```diff
+   lk->takes = 0;
+   lk->waits = 0;
+   lk->waited = 0;
+   lk->takes++;
```

`kernel/pipe.c`:

```diff
+     // the last end: show the counts
+     printf("pipe: takes %d waits %d %d\n",
+            pi->lock.takes, pi->lock.waits,
+            pi->lock.waited);
```

- Shown: `"pipe: takes 4 waits 0 0\nclosed\n"`
- Hint (run): Not right yet. Look at the line for the pipe. It should be `pipe: takes 4 waits 0 ticks 0`, with `takes`, `waits` and `waited` of `pi->lock`, each printed with `%d`. [expects "pipe: takes 4 waits 0 ticks 0\nclosed"]

## Step 2: Count the waits

### the files that the step begins with

- Shown: `"pipe: takes 5 waits 0 ticks 0\npipe: takes 5 waits 0 ticks 0\n"`
- Hint (run): Not right yet. `waits 0`: both processes waited, but no wait was counted. In `sleep()` in `kernel/proc.c`, add 1 to `lk->waits`, before `release(lk)`. [expects "pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0"]

### the answer

`kernel/proc.c`:

```diff
+   // a wait at lk, counted while
+   // lk is held
+   lk->waits++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- PASS: Done. Every lock now counts how often a process gave it up to wait.

### kernel/proc.c: line 559 deleted

`kernel/proc.c`:

```diff
+   // lk is held
+   lk->waits++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- PASS: Done. Every lock now counts how often a process gave it up to wait.

### kernel/proc.c: line 560 deleted

`kernel/proc.c`:

```diff
+   // a wait at lk, counted while
+   lk->waits++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- PASS: Done. Every lock now counts how often a process gave it up to wait.

### kernel/proc.c: line 561 deleted

`kernel/proc.c`:

```diff
+   // a wait at lk, counted while
+   // lk is held
```

- Shown: `"pipe: takes 5 waits 0 ticks 0\npipe: takes 5 waits 0 ticks 0\n"`
- Hint (run): Not right yet. `waits 0`: both processes waited, but no wait was counted. In `sleep()` in `kernel/proc.c`, add 1 to `lk->waits`, before `release(lk)`. [expects "pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0"]

### kernel/proc.c: line 559 twice

`kernel/proc.c`:

```diff
+   // a wait at lk, counted while
+   // a wait at lk, counted while
+   // lk is held
+   lk->waits++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- PASS: Done. Every lock now counts how often a process gave it up to wait.

### kernel/proc.c: line 560 twice

`kernel/proc.c`:

```diff
+   // a wait at lk, counted while
+   // lk is held
+   // lk is held
+   lk->waits++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- PASS: Done. Every lock now counts how often a process gave it up to wait.

### kernel/proc.c: line 561 twice

`kernel/proc.c`:

```diff
+   // a wait at lk, counted while
+   // lk is held
+   lk->waits++;
+   lk->waits++;
```

- Shown: `"pipe: takes 5 waits 2 ticks 0\npipe: takes 5 waits 2 ticks 0\n"`
- Hint (run): Not right yet. `waits 2`: one wait was counted twice. Add 1 to `lk->waits` once in `sleep()`. [expects "pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0"]

### kernel/proc.c: lines 559 and 560 swapped

`kernel/proc.c`:

```diff
+   // lk is held
+   // a wait at lk, counted while
+   lk->waits++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- PASS: Done. Every lock now counts how often a process gave it up to wait.

### kernel/proc.c: lines 560 and 561 swapped

`kernel/proc.c`:

```diff
+   // a wait at lk, counted while
+   lk->waits++;
+   // lk is held
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- PASS: Done. Every lock now counts how often a process gave it up to wait.

### the wait counted after release(lk)

`kernel/proc.c`:

```diff
+   lk->waits++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- Hint (require, general): Almost. Output is right, but `lk->waits` is changed between `release(lk)` and `acquire(lk)`, while `lk` is not held. Another process may take `lk` then and count too, and one count would be lost. Count before `release(lk)`. (goes to kernel/proc.c)

### the wait counted after acquire(lk)

`kernel/proc.c`:

```diff
+   lk->waits++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- PASS: Done. Every lock now counts how often a process gave it up to wait.

### the wait counted after sched(), before acquire(lk)

`kernel/proc.c`:

```diff
+   lk->waits++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- Hint (require, general): Almost. Output is right, but `lk->waits` is changed between `release(lk)` and `acquire(lk)`, while `lk` is not held. Another process may take `lk` then and count too, and one count would be lost. Count before `release(lk)`. (goes to kernel/proc.c)

### the wait counted in piperead() only

`kernel/pipe.c`:

```diff
+     pi->lock.waits++;
```

`kernel/proc.c`:

```diff

```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 0 ticks 0\n"`
- Hint (run): Not right yet. The reader’s wait was counted, but not the writer’s. Count in `sleep()`, which both call, not in `piperead()`. [expects "pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0"]

### the wait counted in pipewrite() only

`kernel/pipe.c`:

```diff
+       pi->lock.waits++;
```

`kernel/proc.c`:

```diff

```

- Shown: `"pipe: takes 5 waits 0 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- Hint (run): Not right yet. The writer’s wait was counted, but not the reader’s. Count in `sleep()`, which both call, not in `pipewrite()`. [expects "pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0"]

### the wait counted in both pipe functions

`kernel/pipe.c`:

```diff
+       pi->lock.waits++;
+     pi->lock.waits++;
```

`kernel/proc.c`:

```diff

```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- Hint (require, general): Almost. Output is right, but count the wait in `sleep()`, with `lk->waits`, so that every lock that a process waits at counts, not only the pipe’s. (goes to kernel/proc.c)

### the wait counted inside if(lk != &p->lock)

`kernel/proc.c`:

```diff
+     lk->waits++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- PASS: Done. Every lock now counts how often a process gave it up to wait.

### the wait set to 1, not added

`kernel/proc.c`:

```diff
+   // a wait at lk, counted while
+   // lk is held
+   lk->waits = 1;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- Hint (require, general): Almost. Output is right, but `lk->waits` is set, not added to. Each pipe here was waited at once, so 1 looked right; a lock waited at twice would still show 1. Add 1: `lk->waits++;`. (goes to kernel/proc.c)

### also a count of the ticks, as a guess

`kernel/proc.c`:

```diff
+   // a wait at lk, counted while
+   // lk is held
+   lk->waits++;
+   lk->waited++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 1\npipe: takes 5 waits 1 ticks 1\n"`
- Hint (run): Not right yet. `ticks` should still be 0: this step counts the waits only. Leave `waited` for the next step. [expects "pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0"]

### the count in acquire() too, for a lock not held

`kernel/spinlock.c`:

```diff
+     lk->waits++;
-     ;
```

`kernel/proc.c`:

```diff
+   // a wait at lk, counted while
+   // lk is held
+   lk->waits++;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- Hint (require, general): Almost. Output is right, but `acquire()` counts waits too. Its loop never turns on this machine, as step 1 said, and `waits` counts the waits in `sleep()` only. Take the count out of `acquire()`. (goes to kernel/spinlock.c)

## Step 3: Count the ticks of each wait

### the files that the step begins with

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- Hint (run): Not right yet. `ticks 0`: the time of the waits was not counted. Read `ticks` before the process sleeps, before `acquire(&p->lock)`, and again after `acquire(lk)` at the end, and add the difference to `lk->waited`. [expects "pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4"]

### the answer

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: line 558 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"kernel/proc.c:562: error: 't' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/proc.c:562)

### kernel/proc.c: line 560 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but `kernel/proc.c` reads `ticks` where `tickslock` is not held. `tickslock` guards `ticks`: read it after `acquire(&tickslock)`, before the `release`, or, when `lk` is `&tickslock`, which is held already, at once. (goes to kernel/proc.c)

### kernel/proc.c: line 561 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: release\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `release()`: a lock was let go that was not held. Let go of `tickslock` only where you took it. When `lk` is not `&tickslock`, take it, read `ticks`, and let go; when `lk` is `&tickslock`, do neither: `sys_sleep()` holds it, and lets go of it itself.

### kernel/proc.c: line 562 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: release\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `release()`: a lock was let go that was not held. Let go of `tickslock` only where you took it. When `lk` is not `&tickslock`, take it, read `ticks`, and let go; when `lk` is `&tickslock`, do neither: `sys_sleep()` holds it, and lets go of it itself.

### kernel/proc.c: line 563 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- Hint (run): Not right yet. `ticks 0`: the time of the waits was not counted. Read `ticks` before the process sleeps, before `acquire(&p->lock)`, and again after `acquire(lk)` at the end, and add the difference to `lk->waited`. [expects "pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4"]

### kernel/proc.c: line 564 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: sched locks\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `sched()`: a process gave up the processor while it held a spin lock besides `p->lock`. Each `acquire(&tickslock)` in your code needs its `release(&tickslock)` before the process sleeps.

### kernel/proc.c: line 565 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- Hint (run): Not right yet. `ticks 0`: the time of the waits was not counted. Read `ticks` before the process sleeps, before `acquire(&p->lock)`, and again after `acquire(lk)` at the end, and add the difference to `lk->waited`. [expects "pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4"]

### kernel/proc.c: line 578 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"kernel/proc.c:588: error: 't0' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/proc.c:588)

### kernel/proc.c: line 587 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: line 588 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: line 589 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 19\npipe: takes 5 waits 1 ticks 23\n"`
- Hint (run): Not right yet. The ticks are not those of the waits: the reader should show 2, and the writer 4. Read `ticks` once before the process sleeps and once after it has taken `lk` back, and add the difference to `lk->waited`. [expects "pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4"]

### kernel/proc.c: line 607 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: line 608 deleted

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- Hint (run): Not right yet. `ticks 0`: the time of the waits was not counted. Read `ticks` before the process sleeps, before `acquire(&p->lock)`, and again after `acquire(lk)` at the end, and add the difference to `lk->waited`. [expects "pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4"]

### kernel/proc.c: line 558 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"kernel/proc.c:559: error: redeclaration of 't'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/proc.c:559)

### kernel/proc.c: line 560 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: line 561 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but `kernel/proc.c` reads `ticks` where `tickslock` is not held. `tickslock` guards `ticks`: read it after `acquire(&tickslock)`, before the `release`, or, when `lk` is `&tickslock`, which is held already, at once. (goes to kernel/proc.c)

### kernel/proc.c: line 562 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquire()`: a lock was taken by the processor that already held it (lesson 12.1). Look at each `acquire(&tickslock)`. `sys_sleep()` calls `sleep()` with `tickslock` held, as `lk`: when `lk` is `&tickslock`, read `ticks` without taking it again. And take it once for each reading, letting go before the next.

### kernel/proc.c: line 563 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: line 564 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: release\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `release()`: a lock was let go that was not held. Let go of `tickslock` only where you took it. When `lk` is not `&tickslock`, take it, read `ticks`, and let go; when `lk` is `&tickslock`, do neither: `sys_sleep()` holds it, and lets go of it itself.

### kernel/proc.c: line 565 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: line 578 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"kernel/proc.c:579: error: redeclaration of 't0'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/proc.c:579)

### kernel/proc.c: line 587 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: line 588 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: line 589 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: line 607 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: line 608 twice

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 4\npipe: takes 5 waits 1 ticks 8\n"`
- Hint (run): Not right yet. Every wait is counted twice or more. Add the difference to `lk->waited` once, at the end of `sleep()`. [expects "pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4"]

### kernel/proc.c: lines 560 and 561 swapped

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+     return ticks;
+   if(lk == &tickslock)
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but `kernel/proc.c` reads `ticks` where `tickslock` is not held. `tickslock` guards `ticks`: read it after `acquire(&tickslock)`, before the `release`, or, when `lk` is `&tickslock`, which is held already, at once. (goes to kernel/proc.c)

### kernel/proc.c: lines 561 and 562 swapped

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+   acquire(&tickslock);
+     return ticks;
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"panic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquire()`: a lock was taken by the processor that already held it (lesson 12.1). Look at each `acquire(&tickslock)`. `sys_sleep()` calls `sleep()` with `tickslock` held, as `lk`: when `lk` is `&tickslock`, read `ticks` without taking it again. And take it once for each reading, letting go before the next.

### kernel/proc.c: lines 562 and 563 swapped

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   t = ticks;
+   acquire(&tickslock);
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but `kernel/proc.c` reads `ticks` where `tickslock` is not held. `tickslock` guards `ticks`: read it after `acquire(&tickslock)`, before the `release`, or, when `lk` is `&tickslock`, which is held already, at once. (goes to kernel/proc.c)

### kernel/proc.c: lines 563 and 564 swapped

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   release(&tickslock);
+   t = ticks;
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but `kernel/proc.c` reads `ticks` where `tickslock` is not held. `tickslock` guards `ticks`: read it after `acquire(&tickslock)`, before the `release`, or, when `lk` is `&tickslock`, which is held already, at once. (goes to kernel/proc.c)

### kernel/proc.c: lines 564 and 565 swapped

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   return t;
+   release(&tickslock);
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: sched locks\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `sched()`: a process gave up the processor while it held a spin lock besides `p->lock`. Each `acquire(&tickslock)` in your code needs its `release(&tickslock)` before the process sleeps.

### kernel/proc.c: lines 587 and 588 swapped

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // tickslock, then p->lock
+     // before p->lock: clockintr() takes
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: lines 588 and 589 swapped

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     t0 = now(lk);
+     // tickslock, then p->lock
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: lines 589 and 590 swapped

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: tickslock after p->lock\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in the check that the project put into `acquire()`: `tickslock` was taken while this process held its `p->lock`. `clockintr()` takes them in the other order, so on many processors the two could wait for each other for ever (lesson 12.6). Read the ticks before `acquire(&p->lock)` and after `acquire(lk)` at the end, and not at all when `lk` is `&p->lock`, as in `wait()`.

### kernel/proc.c: lines 607 and 608 swapped

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     lk->waited += now(lk) - t0;
+     // lk is held again, p->lock not
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### kernel/proc.c: lines 608 and 609 swapped

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"panic: tickslock after p->lock\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in the check that the project put into `acquire()`: `tickslock` was taken while this process held its `p->lock`. `clockintr()` takes them in the other order, so on many processors the two could wait for each other for ever (lesson 12.6). Read the ticks before `acquire(&p->lock)` and after `acquire(lk)` at the end, and not at all when `lk` is `&p->lock`, as in `wait()`.

### tickslock taken every time

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"panic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquire()`: a lock was taken by the processor that already held it (lesson 12.1). Look at each `acquire(&tickslock)`. `sys_sleep()` calls `sleep()` with `tickslock` held, as `lk`: when `lk` is `&tickslock`, read `ticks` without taking it again. And take it once for each reading, letting go before the next.

### tickslock let go when lk is tickslock

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock){
+     t = ticks;
+     release(&tickslock);
+     return t;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"panic: release\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `release()`: a lock was let go that was not held. Let go of `tickslock` only where you took it. When `lk` is not `&tickslock`, take it, read `ticks`, and let go; when `lk` is `&tickslock`, do neither: `sys_sleep()` holds it, and lets go of it itself.

### tickslock taken only when lk is tickslock

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: release\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `release()`: a lock was let go that was not held. Let go of `tickslock` only where you took it. When `lk` is not `&tickslock`, take it, read `ticks`, and let go; when `lk` is `&tickslock`, do neither: `sys_sleep()` holds it, and lets go of it itself.

### tickslock not let go

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: sched locks\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `sched()`: a process gave up the processor while it held a spin lock besides `p->lock`. Each `acquire(&tickslock)` in your code needs its `release(&tickslock)` before the process sleeps.

### ticks read without tickslock

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   return ticks;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but `kernel/proc.c` reads `ticks` where `tickslock` is not held. `tickslock` guards `ticks`: read it after `acquire(&tickslock)`, before the `release`, or, when `lk` is `&tickslock`, which is held already, at once. (goes to kernel/proc.c)

### ticks read before acquire(&tickslock)

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   t = ticks;
+   acquire(&tickslock);
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but `kernel/proc.c` reads `ticks` where `tickslock` is not held. `tickslock` guards `ticks`: read it after `acquire(&tickslock)`, before the `release`, or, when `lk` is `&tickslock`, which is held already, at once. (goes to kernel/proc.c)

### the start read bare: t0 = ticks

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     t0 = ticks;
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but `kernel/proc.c` reads `ticks` where `tickslock` is not held. `tickslock` guards `ticks`: read it after `acquire(&tickslock)`, before the `release`, or, when `lk` is `&tickslock`, which is held already, at once. (goes to kernel/proc.c)

### the end read bare: ticks - t0

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += ticks - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but `kernel/proc.c` reads `ticks` where `tickslock` is not held. `tickslock` guards `ticks`: read it after `acquire(&tickslock)`, before the `release`, or, when `lk` is `&tickslock`, which is held already, at once. (goes to kernel/proc.c)

### holding(&tickslock) in place of the test of lk

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(holding(&tickslock))
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### the test of lk, with != and two ifs

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk != &tickslock)
+     acquire(&tickslock);
+   t = ticks;
+   if(lk != &tickslock)
+     release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### the test of lk, with != and else

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk != &tickslock){
+     acquire(&tickslock);
+     t = ticks;
+     release(&tickslock);
+   } else
+     t = ticks;
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### the test of lk with !=, and return ticks after it

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk != &tickslock){
+     acquire(&tickslock);
+     t = ticks;
+     release(&tickslock);
+     return t;
+   return ticks;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### the same, without the return in the if

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk != &tickslock){
+     acquire(&tickslock);
+     t = ticks;
+     release(&tickslock);
+   return ticks;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but `kernel/proc.c` reads `ticks` where `tickslock` is not held. `tickslock` guards `ticks`: read it after `acquire(&tickslock)`, before the `release`, or, when `lk` is `&tickslock`, which is held already, at once. (goes to kernel/proc.c)

### inline, with no function of its own

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     if(lk == &tickslock)
+       t0 = ticks;
+     else {
+       acquire(&tickslock);
+       t0 = ticks;
+       release(&tickslock);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- PASS: Done. Every lock now counts its takes, its waits and how long they lasted, and a pipe shows them when it is freed.

### t0 read at the top, also when lk is p->lock

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\npanic: tickslock after p->lock\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in the check that the project put into `acquire()`: `tickslock` was taken while this process held its `p->lock`. `clockintr()` takes them in the other order, so on many processors the two could wait for each other for ever (lesson 12.6). Read the ticks before `acquire(&p->lock)` and after `acquire(lk)` at the end, and not at all when `lk` is `&p->lock`, as in `wait()`.

### the add after the if, also when lk is p->lock

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+   lk->waited += now(lk) - t0;
```

- Shown: `"panic: tickslock after p->lock\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in the check that the project put into `acquire()`: `tickslock` was taken while this process held its `p->lock`. `clockintr()` takes them in the other order, so on many processors the two could wait for each other for ever (lesson 12.6). Read the ticks before `acquire(&p->lock)` and after `acquire(lk)` at the end, and not at all when `lk` is `&p->lock`, as in `wait()`.

### t0 read after acquire(&p->lock)

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: tickslock after p->lock\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in the check that the project put into `acquire()`: `tickslock` was taken while this process held its `p->lock`. `clockintr()` takes them in the other order, so on many processors the two could wait for each other for ever (lesson 12.6). Read the ticks before `acquire(&p->lock)` and after `acquire(lk)` at the end, and not at all when `lk` is `&p->lock`, as in `wait()`.

### t0 read with p->lock held, inline

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+   acquire(&tickslock);
+   t0 = ticks;
+   release(&tickslock);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: tickslock after p->lock\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in the check that the project put into `acquire()`: `tickslock` was taken while this process held its `p->lock`. `clockintr()` takes them in the other order, so on many processors the two could wait for each other for ever (lesson 12.6). Read the ticks before `acquire(&p->lock)` and after `acquire(lk)` at the end, and not at all when `lk` is `&p->lock`, as in `wait()`.

### both readings after the wait

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 0\npipe: takes 5 waits 1 ticks 0\n"`
- Hint (run): Not right yet. `ticks 0`: the time of the waits was not counted. Read `ticks` before the process sleeps, before `acquire(&p->lock)`, and again after `acquire(lk)` at the end, and add the difference to `lk->waited`. [expects "pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4"]

### the difference the wrong way

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited += t0 - now(lk);
```

- Shown: `"pipe: takes 5 waits 1 ticks -2\npipe: takes 5 waits 1 ticks -4\n"`
- Hint (run): Not right yet. A negative count: the difference is taken the wrong way round. The later reading is larger: add `now - t0` to `lk->waited`. [expects "pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4"]

### the end read between release(&p->lock) and acquire(lk)

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     uint t1 = now(lk);
+     lk->waited += t1 - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but the ticks are read between `acquire(&p->lock)` and the `acquire(lk)` at the end. There `p->lock` is held, or `lk` is not; when `lk` is `&tickslock`, a reading there is not guarded. Read them before `acquire(&p->lock)`, and after `acquire(lk)`. (goes to kernel/proc.c)

### the add between release(&p->lock) and acquire(lk)

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     lk->waited += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but the ticks are read between `acquire(&p->lock)` and the `acquire(lk)` at the end. There `p->lock` is held, or `lk` is not; when `lk` is `&tickslock`, a reading there is not guarded. Read them before `acquire(&p->lock)`, and after `acquire(lk)`. (goes to kernel/proc.c)

### the add right after sched(), with p->lock held

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+   lk->waited += now(lk) - t0;
```

- Shown: `"\nxv6 kernel is booting\n\npanic: tickslock after p->lock\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in the check that the project put into `acquire()`: `tickslock` was taken while this process held its `p->lock`. `clockintr()` takes them in the other order, so on many processors the two could wait for each other for ever (lesson 12.6). Read the ticks before `acquire(&p->lock)` and after `acquire(lk)` at the end, and not at all when `lk` is `&p->lock`, as in `wait()`.

### = in place of +=

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waited = now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but `lk->waited` is set, not added to. Each pipe here was waited at once, so the last wait’s ticks looked right; a lock waited at twice would show only the second wait. Add to it: `lk->waited += now - t0;`. (goes to kernel/proc.c)

### the ticks counted as waits

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
+     // before p->lock: clockintr() takes
+     // tickslock, then p->lock
+     t0 = now(lk);
+     // lk is held again, p->lock not
+     lk->waits += now(lk) - t0;
```

- Shown: `"pipe: takes 5 waits 3 ticks 0\npipe: takes 5 waits 5 ticks 0\n"`
- Hint (run): Not right yet. `waits` should still be 1. Add the ticks to `lk->waited`, not to `lk->waits`, which step 2 counts. [expects "pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4"]

### the ticks timed in the pipe, not in sleep()

`kernel/pipe.c`:

```diff
+       acquire(&tickslock);
+       uint w0 = ticks;
+       release(&tickslock);
+       acquire(&tickslock);
+       pi->lock.waited += ticks - w0;
+       release(&tickslock);
+     acquire(&tickslock);
+     uint r0 = ticks;
+     release(&tickslock);
+     acquire(&tickslock);
+     pi->lock.waited += ticks - r0;
+     release(&tickslock);
```

`kernel/proc.c`:

```diff
+ // The ticks now. tickslock guards
+ // ticks, but sleep() is called with
+ // tickslock held too, by sys_sleep().
+ static uint
+ now(struct spinlock *lk)
+   uint t;
+   if(lk == &tickslock)
+     return ticks;
+   acquire(&tickslock);
+   t = ticks;
+   release(&tickslock);
+   return t;
+   uint t0 = 0;
```

- Shown: `"pipe: takes 5 waits 1 ticks 2\npipe: takes 5 waits 1 ticks 4\n"`
- Hint (require, general): Almost. Output is right, but add the ticks of a wait to `lk->waited` in `sleep()`, so that every lock that a process waits at counts them, not only the pipe’s. (goes to kernel/proc.c)

