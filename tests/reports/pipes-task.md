<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"first: 0\nthen: 0\nkilled: 0\ntwo readers: 0\n"`
- Hint (run): Not right yet. The first `read` in `pipewait` gave back 0 at once. The pipe was empty, but the child’s write end was still open, so more bytes could come: the `read` should wait. Write the loop in `piperead` where the comment stands. [expects "first: 2\nthen: 0"]

### the answer

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\nkilled: -1\ntwo readers: 2\n"`
- PASS: Done. A reader now waits for bytes, wakes when they come or when the last write end closes, and then gives back 0 at the end of the pipe.

### no wakeup in pipeclose

`kernel/pipe.c`:

```diff
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\n"`
- Hint (run): `pipewait` did not end. It got its 2 bytes, but its second `read` never ended. It was asleep when the child ended, and nothing woke it to see that no write end was open. In `pipeclose`, add `wakeup(&pi->nread);` after `pi->writeopen = 0;`.

### the wakeup in pipeclose, no loop

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
```

- Shown: `"first: 0\nthen: 0\nkilled: 0\ntwo readers: 0\n"`
- Hint (run): Not right yet. The first `read` in `pipewait` gave back 0 at once. The pipe was empty, but the child’s write end was still open, so more bytes could come: the `read` should wait. Write the loop in `piperead` where the comment stands. [expects "first: 2\nthen: 0"]

### the wakeup before writeopen = 0

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\nkilled: -1\ntwo readers: 2\n"`
- PASS: Done. A reader now waits for bytes, wakes when they come or when the last write end closes, and then gives back 0 at the end of the pipe.

### the wakeup on &pi->nwrite

`kernel/pipe.c`:

```diff
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\n"`
- Hint (run): `pipewait` did not end. It got its 2 bytes, but its second `read` never ended. It was asleep when the child ended, and nothing woke it to see that no write end was open. In `pipeclose`, add `wakeup(&pi->nread);` after `pi->writeopen = 0;`.

### no test of writeopen

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\n"`
- Hint (run): `pipewait` did not end. It got its 2 bytes, but its second `read` never ended. The child had ended, so no write end was open, and that `read` should give back 0. Your loop in `piperead` waits while the pipe is empty, whether or not a write end is open. Test `pi->writeopen` too.

### writeopen == 1

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen == 1){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\nkilled: -1\ntwo readers: 2\n"`
- PASS: Done. A reader now waits for bytes, wakes when they come or when the last write end closes, and then gives back 0 at the end of the pipe.

### || in place of &&

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite || pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\n"`
- Hint (run): `pipewait` did not end. It got its 2 bytes, but its second `read` never ended, though no write end was open then. Does the loop in `piperead` stop when `pi->writeopen` is 0, and does `pipeclose` wake the reader?

### if in place of while

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   if(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\nkilled: -1\ntwo readers: 1\n"`
- Hint (run): Not right yet. In `pipetwo` one reader got 0. The `write` of `a` woke both readers. The first took the byte, and the second went on without testing again: the pipe was empty, and it gave back 0. Make the `if` a `while`, so that a reader that wakes tests again. [expects "two readers: 2"]

### if in place of while, with spaces

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   if (pi->nread==pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\nkilled: -1\ntwo readers: 1\n"`
- Hint (run): Not right yet. In `pipetwo` one reader got 0. The `write` of `a` woke both readers. The first took the byte, and the second went on without testing again: the pipe was empty, and it gave back 0. Make the `if` a `while`, so that a reader that wakes tests again. [expects "two readers: 2"]

### no test of killed

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\n"`
- Hint (run): `pipekill` did not end. `kill` woke the child in its `read`, but your loop put it to sleep again, so it never ended. In the loop, give back -1 when `pr->killed` is set, after `release(&pi->lock);`.

### killed without release

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\npanic: sched locks\n"`
- Hint (panic): The kernel stopped with a panic. It says `sched locks`: a process gave up the processor while it still held a lock. In `piperead`, the test of `pr->killed` gives back -1 without `release(&pi->lock);`, so the killed child ended while it held the pipe’s lock. Release it before `return -1;`.

### killed with release, no return

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\npanic: release\n"`
- Hint (panic): The kernel stopped with a panic. It says `release`: `piperead` let go of a lock that it no longer held. The test of `pr->killed` lets go of the pipe’s lock but does not give back, so the loop goes on to `sleep`, which lets go of the lock again. Add `return -1;` after `release(&pi->lock);`.

### killed with release, no return, no braces

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed)
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\npanic: release\n"`
- Hint (panic): The kernel stopped with a panic. It says `release`: `piperead` let go of a lock that it no longer held. The test of `pr->killed` lets go of the pipe’s lock but does not give back, so the loop goes on to `sleep`, which lets go of the lock again. Add `return -1;` after `release(&pi->lock);`.

### killed gives back 0

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+       return 0;
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\nkilled: -1\ntwo readers: 2\n"`
- Hint (require, general): Almost. Output is right, but when the process has been killed, `piperead` should give back -1, as `pipewrite` does: the `read` did not get its bytes. Give back -1 after `release(&pi->lock);`. (goes to kernel/pipe.c)

### no sleep

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `pipewait` did not end. Its first `read` never ended, though the child wrote 2 bytes. The loop in `piperead` does not call `sleep`: it goes round while it holds the pipe’s lock, so the child can never take the lock to write. Sleep in the loop.

### release and acquire in place of sleep

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     acquire(&pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\nkilled: -1\ntwo readers: 2\n"`
- Hint (require, general): Almost. Output is right, but `piperead` does not call `sleep(&pi->nread, &pi->lock)`. A reader that does not sleep keeps the processor busy while it waits, and other processes get less of it. Sleep in the loop, on `&pi->nread`. (goes to kernel/pipe.c)

### release and acquire, a comment with sleep

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     // not sleep(&pi->nread, &pi->lock);
+     acquire(&pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\nkilled: -1\ntwo readers: 2\n"`
- Hint (require, general): Almost. Output is right, but `piperead` does not call `sleep(&pi->nread, &pi->lock)`. A reader that does not sleep keeps the processor busy while it waits, and other processes get less of it. Sleep in the loop, on `&pi->nread`. (goes to kernel/pipe.c)

### the killed test before the loop

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   if(pr->killed){
+     return -1;
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\n"`
- Hint (run): `pipekill` did not end. `kill` woke the child in its `read`, but it went back to sleep, so it never ended. The test of `pr->killed` must stand inside the loop, so that the child tests it each time it wakes. Give back -1 there, after `release(&pi->lock);`.

### return (-1) and &(pi->nread)

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+       return (-1);
+     sleep(&(pi->nread), &(pi->lock));
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\nkilled: -1\ntwo readers: 2\n"`
- PASS: Done. A reader now waits for bytes, wakes when they come or when the last write end closes, and then gives back 0 at the end of the pipe.

### sleep on &pi->nwrite

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nwrite, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `pipewait` did not end. Its first `read` never ended, though the child wrote 2 bytes. The loop in `piperead` sleeps, but not with `sleep(&pi->nread, &pi->lock)`. `pipewrite` wakes the processes that sleep on `&pi->nread` after each `write`, so a reader that sleeps on another address is never woken. Sleep on `&pi->nread`.

### sleep without the lock

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, 0);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"scause 0x000000000000000d\nsepc=0x0000000080000e6c stval=0x0000000000000000\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic. The `sleep` in `piperead` does not get the pipe’s lock: its second argument should be `&pi->lock`, the lock that `piperead` holds. `sleep` lets go of that lock while the process sleeps, and takes it back when it wakes.

### the loop before acquire

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"panic: release\n"`
- Hint (panic): The kernel stopped with a panic. It says `release`: `piperead` let go of a lock that it did not hold. Your loop stands before `acquire(&pi->lock);`, and `sleep` lets go of the lock that it gets. Put the loop after the `acquire`.

### the loop with braces on their own lines

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nread == pi->nwrite && pi->writeopen)
+   {
+     if(pr->killed)
+     {
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\nkilled: -1\ntwo readers: 2\n"`
- PASS: Done. A reader now waits for bytes, wakes when they come or when the last write end closes, and then gives back 0 at the end of the pipe.

### the loop testing nwrite - nread == 0

`kernel/pipe.c`:

```diff
+     wakeup(&pi->nread);
+   while(pi->nwrite - pi->nread == 0 && pi->writeopen){
+     if(pr->killed){
+     sleep(&pi->nread, &pi->lock);
-   // Wait here while the pipe is empty and a write end
-   // is still open. The task's text says how.
```

- Shown: `"first: 2\nthen: 0\nkilled: -1\ntwo readers: 2\n"`
- PASS: Done. A reader now waits for bytes, wakes when they come or when the last write end closes, and then gives back 0 at the end of the pipe.

