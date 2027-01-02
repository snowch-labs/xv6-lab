<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"\nxv6 kernel is booting\n\npanic: brelse\n"`
- Hint (panic): The kernel stopped with a panic. It says `brelse`: the file system gave back a block, and `holdingsleep()` found that no process held its lock. `acquiresleep()` never sets `lk->locked` to 1.

### the answer

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- PASS: Done. Your sleep lock works: three readers took turns at one file’s lock, and each one that waited slept until it was its turn.

### acquiresleep: no spin lock taken

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: release\n"`
- Hint (panic): The kernel stopped with a panic. It says `release`: a spin lock was given back while it was not held. `sleep(lk, &lk->lk)` lets go of `lk->lk`, and `acquiresleep()` never took it. Begin with `acquire(&lk->lk);`.

### acquiresleep: the spin lock never given back

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: sched locks\n"`
- Hint (panic): The kernel stopped with a panic. It says `sched locks`: a process gave up the processor while it held a spin lock. `acquiresleep()` takes `lk->lk` and never gives it back, so the holder of the sleep lock keeps a spin lock while the disk reads. End with `release(&lk->lk);`.

### acquiresleep: if in place of while

`kernel/sleeplock.c`:

```diff
+   if(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"panic: iunlock\n"`
- Hint (panic): The kernel stopped with a panic. It says `iunlock`: a process gave back a file’s lock that, by `lk->pid`, another process held. With `if`, a process that is woken takes the lock without testing again, and `wakeup` wakes all the sleepers on the channel: two of `readers`’ processes held the lock at once.

### acquiresleep: sleeps on the spin lock

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(&lk->lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `readers` did not end. `readers` never ended. Its processes slept on the file’s lock, and no wakeup reached them. The channel of `sleep` and of `wakeup` must be the same address: the sleep lock’s own, `lk`.

### acquiresleep: no owner

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: brelse\n"`
- Hint (panic): The kernel stopped with a panic. The file system checked that it holds a lock, and `holdingsleep()` said no: it tests `lk->locked` and `lk->pid == myproc()->pid`. `acquiresleep()` does not note the owner as `myproc()->pid`.

### acquiresleep: locked never set

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: brelse\n"`
- Hint (panic): The kernel stopped with a panic. It says `brelse`: the file system gave back a block, and `holdingsleep()` found that no process held its lock. `acquiresleep()` never sets `lk->locked` to 1.

### acquiresleep: spins with the spin lock held

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     ;
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `readers` did not end. `readers` never ended. The wait in `acquiresleep()` does not sleep: it loops while it holds `lk->lk`, with interrupts off, so the holder can never run to give the lock back. Wait with `sleep(lk, &lk->lk);`.

### acquiresleep: spins, letting go of the spin lock

`kernel/sleeplock.c`:

```diff
+   while(lk->locked){
+     release(&lk->lk);
+     acquire(&lk->lk);
+   }
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- Hint (require, general): Almost. Output is right, but `acquiresleep()` should wait by sleeping, with `sleep(lk, &lk->lk);`. A loop that does not sleep keeps coming back to the processor while it waits; a sleeping process leaves it to the others until it is woken. (goes to kernel/sleeplock.c)

### acquiresleep: no wait at all

`kernel/sleeplock.c`:

```diff
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"panic: brelse\n"`
- Hint (panic): The kernel stopped with a panic. The file system checked that it holds a lock, and `holdingsleep()` said no. `acquiresleep()` never waits: it marks the lock as its own even while another process holds it, so two processes hold it, and `lk->pid` names only the second. While `lk->locked` is 1, sleep.

### acquiresleep: locked set before the wait

`kernel/sleeplock.c`:

```diff
+   lk->locked = 1;
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell. `acquiresleep()` sets `lk->locked = 1;` before its loop, so the loop finds the lock held, by the process itself, and it sleeps for ever. Mark the lock after the loop.

### acquiresleep: the spin lock given back before the marks

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- Hint (require, general): Almost. Output is right, but `acquiresleep()` lets go of `lk->lk` between its wait and `lk->locked = 1;`. Between the two, interrupts are on: the timer can let another process in, which finds the lock free and takes it too. Keep `lk->lk` from the test to the marks. (goes to kernel/sleeplock.c)

### acquiresleep: while with braces and != 0

`kernel/sleeplock.c`:

```diff
+   while (lk->locked != 0) {
+     sleep(lk, &lk->lk);
+   }
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- PASS: Done. Your sleep lock works: three readers took turns at one file’s lock, and each one that waited slept until it was its turn.

### acquiresleep: the owner always 1

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = 1;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\npanic: brelse\n"`
- Hint (panic): The kernel stopped with a panic. The file system checked that it holds a lock, and `holdingsleep()` said no: it tests `lk->locked` and `lk->pid == myproc()->pid`. `acquiresleep()` does not note the owner as `myproc()->pid`.

### acquiresleep: the test before the spin lock

`kernel/sleeplock.c`:

```diff
+   while(lk->locked){
+     acquire(&lk->lk);
+     sleep(lk, &lk->lk);
+     release(&lk->lk);
+   }
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- Hint (require, general): Almost. Output is right, but `acquiresleep()` must test `lk->locked` while it holds `lk->lk`: take it first, with `acquire(&lk->lk);`, and keep it until `sleep` lets go of it. A test made without it can go out of date before the process sleeps or takes the lock: a wakeup is lost, or two processes take the lock. (goes to kernel/sleeplock.c)

### acquiresleep: the spin lock let go between the wait and the marks

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- Hint (require, general): Almost. Output is right, but `acquiresleep()` lets go of `lk->lk` between its wait and `lk->locked = 1;`. Between the two, interrupts are on: the timer can let another process in, which finds the lock free and takes it too. Keep `lk->lk` from the test to the marks. (goes to kernel/sleeplock.c)

### acquiresleep: the owner through a variable

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   struct proc *p = myproc();
+   lk->pid = p->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- PASS: Done. Your sleep lock works: three readers took turns at one file’s lock, and each one that waited slept until it was its turn.

### acquiresleep: while locked > 0

`kernel/sleeplock.c`:

```diff
+   while(lk->locked > 0)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- PASS: Done. Your sleep lock works: three readers took turns at one file’s lock, and each one that waited slept until it was its turn.

### acquiresleep: for with a break

`kernel/sleeplock.c`:

```diff
+   for(;;){
+     if(!lk->locked)
+       break;
+     sleep(lk, &lk->lk);
+   }
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- PASS: Done. Your sleep lock works: three readers took turns at one file’s lock, and each one that waited slept until it was its turn.

### a spin lock in its place, no wakeup

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     ;
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `readers` did not end. `readers` never ended. The wait in `acquiresleep()` does not sleep: it loops while it holds `lk->lk`, with interrupts off, so the holder can never run to give the lock back. Wait with `sleep(lk, &lk->lk);`.

### releasesleep: no spin lock taken

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: release\n"`
- Hint (panic): The kernel stopped with a panic. It says `release`: a spin lock was given back while it was not held. `releasesleep()` gives back `lk->lk` without taking it first. Begin with `acquire(&lk->lk);`.

### releasesleep: no spin lock at all

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- Hint (require, general): Almost. Output is right, but `releasesleep()` should change `locked` only while it holds `lk->lk`: `acquire(&lk->lk);` first, `release(&lk->lk);` last. The spin lock is what keeps a test of `locked` in `acquiresleep()` true until that process is asleep. (goes to kernel/sleeplock.c)

### releasesleep: locked never cleared

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell. `releasesleep()` never sets `lk->locked = 0;`, so the first lock that the file system gives back stays held, and the next process that wants it sleeps for ever.

### releasesleep: no wakeup

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `readers` did not end. `readers` never ended. Two of its processes slept on the file’s lock, and `releasesleep()` wakes no one, so they sleep on.

### releasesleep: wakes the spin lock

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(&lk->lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `readers` did not end. `readers` never ended. Its processes slept on the file’s lock, and no wakeup reached them. The channel of `sleep` and of `wakeup` must be the same address: the sleep lock’s own, `lk`.

### releasesleep: the owner kept

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- Hint (require, general): Almost. Output is right, but `releasesleep()` should also clear the owner: `lk->pid = 0;`. (goes to kernel/sleeplock.c)

### releasesleep: wakes first

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- PASS: Done. Your sleep lock works: three readers took turns at one file’s lock, and each one that waited slept until it was its turn.

### releasesleep: the spin lock never given back

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: sched locks\n"`
- Hint (panic): The kernel stopped with a panic. It says `sched locks`: a process gave up the processor while it held a spin lock. Is `lk->lk` given back at the end of both functions, and does the wait in `acquiresleep()` go through `sleep(lk, &lk->lk)`, which lets go of it?

### both on the spin lock as channel

`kernel/sleeplock.c`:

```diff
+   while(lk->locked)
+     sleep(&lk->lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(&lk->lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- PASS: Done. Your sleep lock works: three readers took turns at one file’s lock, and each one that waited slept until it was its turn.

### the answer with comments

`kernel/sleeplock.c`:

```diff
+   // the fields change only
+   // under lk->lk
+   while(lk->locked)
+     sleep(lk, &lk->lk);
+   lk->locked = 1;
+   lk->pid = myproc()->pid;
+   wakeup(lk);
-   // Take the sleep lock here.
-   // Give it back here.
```

- Shown: `"3 read README\nhi\n"`
- PASS: Done. Your sleep lock works: three readers took turns at one file’s lock, and each one that waited slept until it was its turn.

