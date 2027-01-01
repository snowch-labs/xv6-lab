<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the files as given

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: no process ran. `scheduler()` must switch to a process with `swtch(&c->context, &p->context)`.

### the answer

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nchild\nparent\nended\n"`
- PASS: Done. Your `scheduler()` hands the processor to each process that can run, and your `yield()` gives it back at each tick.

### only the loop written, yield() as given

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
```

- Shown: `"hi\nparent\nchild\n"`
- Hint (run): Not right yet. `order` showed `parent` first: the busy parent kept the processor until it slept. The timer calls `yield()`, so `yield()` must give up the processor: mark the process RUNNABLE and call `sched()`. [expects "child\nparent"]

### no acquire

`kernel/proc.c`:

```diff
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: release\n"`
- Hint (panic): The kernel stopped with a panic. `panic: release`: `scheduler()` let go of an entry’s lock that it never took. Lock each entry with `acquire(&p->lock)` before you look at its state.

### no release

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. `panic: acquire`: an entry was locked twice. In `scheduler()`, does every path through the loop end with `release(&p->lock)`, also when the state is not RUNNABLE?

### release only inside the if

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
+         release(&p->lock);
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. `panic: acquire`: an entry was locked twice. In `scheduler()`, does every path through the loop end with `release(&p->lock)`, also when the state is not RUNNABLE?

### release before swtch

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         release(&p->lock);
+         swtch(&c->context, &p->context);
+         acquire(&p->lock);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: release\n"`
- Hint (panic): The kernel stopped with a panic. `panic: release`: `scheduler()` let go of the entry before `swtch()`, so the process found its lock open when it went on. The lock stays held across the switch, and you let go of it after `swtch()` comes back.

### no RUNNING

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nchild\nparent\nended\n"`
- Hint (require, general): Almost. Output is right, but a process that runs is still marked RUNNABLE. Mark it RUNNING before the switch: `sched()` checks that a process that leaves is no longer RUNNING, and `kerneltrap()` makes only a RUNNING process yield. (goes to kernel/proc.c)

### no c->proc = p

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\nscause 0x000000000000000d\nsepc=0x0000000080000e6c stval=0x0000000000000000\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `holding()`, on a load from address 0, as the first process went on. `forkret()` lets go of `myproc()->lock`, but `myproc()` gave 0: nothing set `c->proc` before the switch. Set `c->proc = p;` before `swtch()`.

### no c->proc = 0

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nchild\nparent\nended\n"`
- Hint (require, general): Almost. Output is right, but after `swtch()` comes back, `c->proc` still names the process that left. `myproc()` would give it to the code that runs in `scheduler()` between processes, such as `kerneltrap()` when the timer goes off. Set `c->proc = 0;` after the switch. (goes to kernel/proc.c)

### swtch the other way round

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&p->context, &c->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell. `swtch(old, new)` saves the registers in `old` and loads them from `new`, and here they are the other way round: `scheduler()` saved its registers in the process’s context, and loaded `c->context`, where nothing was saved yet. Write `swtch(&c->context, &p->context)`.

### no if

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell. The loop must switch only to a process that can run: test `p->state == RUNNABLE`. An unused entry, or a process that sleeps, must be left alone.

### if RUNNING in place of RUNNABLE

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNING) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell. The loop must switch only to a process that can run: test `p->state == RUNNABLE`. An unused entry, or a process that sleeps, must be left alone.

### the state tested before the lock

`kernel/proc.c`:

```diff
+       if(p->state == RUNNABLE) {
+         acquire(&p->lock);
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
+         release(&p->lock);
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nchild\nparent\nended\n"`
- Hint (require, general): Almost. Output is right, but the loop reads `p->state` before it locks the entry. Lock it first: the state may change only with the lock held, and the test must see the state as it is. (goes to kernel/proc.c)

### RUNNING after swtch

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         p->state = RUNNING;
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell. `p->state = RUNNING;` comes after `swtch()`, so it runs when the process has already left, and writes over the state that it left with: SLEEPING, for one. A process marked RUNNING is never woken, and never chosen. Mark it RUNNING before the switch.

### c->proc set after swtch

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         swtch(&c->context, &p->context);
+         c->proc = p;
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\nscause 0x000000000000000d\nsepc=0x0000000080000e6c stval=0x0000000000000000\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `holding()`, on a load from address 0, as the first process went on. `forkret()` lets go of `myproc()->lock`, but `myproc()` gave 0: nothing set `c->proc` before the switch. Set `c->proc = p;` before `swtch()`.

### no swtch

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: no process ran. `scheduler()` must switch to a process with `swtch(&c->context, &p->context)`.

### break after a run

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
+         release(&p->lock);
+         break;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nparent\nchild\nended\n"`
- Hint (run): Not right yet. `order` showed `parent` first. Your loop stops at `break` after each run, and starts again from the first entry. The parent is earlier in the table than its child, so the loop chose the parent again, each time, before it reached the child. Let the loop go on to the next entry. [expects "child\nparent"]

### the test with != and continue

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state != RUNNABLE){
+         release(&p->lock);
+         continue;
+       {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nchild\nparent\nended\n"`
- PASS: Done. Your `scheduler()` hands the processor to each process that can run, and your `yield()` gives it back at each tick.

### the lock written &(p->lock)

`kernel/proc.c`:

```diff
+       acquire(&(p->lock));
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
+       release(&(p->lock));
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nchild\nparent\nended\n"`
- PASS: Done. Your `scheduler()` hands the processor to each process that can run, and your `yield()` gives it back at each tick.

### RUNNABLE == p->state

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(RUNNABLE == p->state) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nchild\nparent\nended\n"`
- PASS: Done. Your `scheduler()` hands the processor to each process that can run, and your `yield()` gives it back at each tick.

### c->proc cleared with a cast

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = (struct proc *)0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nchild\nparent\nended\n"`
- PASS: Done. Your `scheduler()` hands the processor to each process that can run, and your `yield()` gives it back at each tick.

### yield() sets the state before the lock

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nchild\nparent\nended\n"`
- Hint (require, general): Almost. Output is right, but `yield()` sets the state before it locks the entry. Lock it first: a process’s state changes only with its lock held, so that `scheduler()` never sees it half-way (lesson 11.2). (goes to kernel/proc.c)

### as in xv6, with its comments

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         // Switch to chosen process.  It is the process's job
+         // to release its lock and then reacquire it
+         // before jumping back to us.
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nchild\nparent\nended\n"`
- PASS: Done. Your `scheduler()` hands the processor to each process that can run, and your `yield()` gives it back at each tick.

### yield() empty

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nparent\nchild\n"`
- Hint (run): Not right yet. `order` showed `parent` first: the busy parent kept the processor until it slept. The timer calls `yield()`, so `yield()` must give up the processor: mark the process RUNNABLE and call `sched()`. [expects "child\nparent"]

### yield() without sched

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nparent\nchild\n"`
- Hint (run): Not right yet. `order` showed `parent` first: the busy parent kept the processor until it slept. The timer calls `yield()`, so `yield()` must give up the processor: mark the process RUNNABLE and call `sched()`. [expects "child\nparent"]

### yield() without RUNNABLE

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: sched running\n"`
- Hint (panic): The kernel stopped with a panic. `panic: sched running`: a process called `sched()` while still RUNNING. `yield()` marks it RUNNABLE first.

### yield() without acquire

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: sched p->lock\n"`
- Hint (panic): The kernel stopped with a panic. `panic: sched p->lock`: `sched()` found the entry unlocked. `yield()` must call `acquire(&p->lock)` before `sched()`, and `release(&p->lock)` after it.

### yield() without release

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. `panic: acquire`: an entry was locked twice. `yield()` locks it, and must let go of it after `sched()` comes back.

### yield() releases before sched

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: sched p->lock\n"`
- Hint (panic): The kernel stopped with a panic. `panic: sched p->lock`: `sched()` found the entry unlocked. `yield()` must call `acquire(&p->lock)` before `sched()`, and `release(&p->lock)` after it.

### yield() with swtch in place of sched

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"hi\nchild\nparent\nended\n"`
- Hint (require, general): Almost. Output is right, but `yield()` does not call `sched()`, so nothing checks the rules of a switch (lesson 11.2). Call `sched()` in place of `swtch()`. (goes to kernel/proc.c)

### yield() marks SLEEPING

`kernel/proc.c`:

```diff
+       acquire(&p->lock);
+       if(p->state == RUNNABLE) {
+         p->state = RUNNING;
+         c->proc = p;
+         swtch(&c->context, &p->context);
+         c->proc = 0;
-       // Run p here, if it can run.
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell. `yield()` must mark the process RUNNABLE, so that `scheduler()` chooses it again later. Any other state leaves it without a turn for ever.

### the loop as given, yield() written

`kernel/proc.c`:

```diff
-   // Give up the processor here.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: no process ran. `scheduler()` must switch to a process with `swtch(&c->context, &p->context)`.

