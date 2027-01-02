<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `killspin` did not end. Its busy child went on and on. Your `kill` does not mark the process, so the kernel never ends it. Set `p->killed = 1;` for the process whose pid it is.

### the answer

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\nzombie: 0 3\nnone: -1\n"`
- PASS: Done. `kill` now marks a process and wakes it if it sleeps. Each killed child ended at its next chance, with exit status -1.

### no wake

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\n"`
- Hint (run): `killwait` did not end. Its child slept in `wait`, and your `kill` marked it but did not wake it, so it never ran to see the mark. If `p->state == SLEEPING`, set `p->state = RUNNABLE;`.

### every state made RUNNABLE

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\npanic: zombie exit\n"`
- Hint (panic): The kernel stopped with a panic. It says `zombie exit`: a process that had already ended ran again. In `killnone`, `kill` made the ended child, a ZOMBIE, RUNNABLE. Make a process RUNNABLE only when `p->state == SLEEPING`.

### RUNNABLE unless a ZOMBIE (right)

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       if(p->state != ZOMBIE && p->state != RUNNING)
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\nzombie: 0 3\nnone: -1\n"`
- PASS: Done. `kill` now marks a process and wakes it if it sleeps. Each killed child ended at its next chance, with exit status -1.

### no mark

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): `killspin` did not end. Its busy child went on and on. Your `kill` does not mark the process, so the kernel never ends it. Set `p->killed = 1;` for the process whose pid it is.

### the mark after the wake (right)

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       p->killed = 1;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\nzombie: 0 3\nnone: -1\n"`
- PASS: Done. `kill` now marks a process and wakes it if it sleeps. Each killed child ended at its next chance, with exit status -1.

### no release before return 0

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"panic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. It says `acquire`: the kernel took a lock that it already held. In `kill`, `return 0;` comes before `release(&p->lock);`, so the process’s lock stayed held. Release it before you give back.

### release after return 0

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"panic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. It says `acquire`: the kernel took a lock that it already held. In `kill`, `return 0;` comes before `release(&p->lock);`, so the process’s lock stayed held. Release it before you give back.

### no release at the end of each round

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"panic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. It says `acquire`: the kernel took a lock that it already held. Does `kill` release each process’s lock, also the one of the process it marks, before it gives back?

### no pid test

`kernel/proc.c`:

```diff
+     if(1){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"panic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the kernel ended process 1, init, which must never end. Your `kill` does not test the ID, so it marks processes whatever their ID, init too. Mark only the process with `p->pid == pid`.

### pid == p->pid (right)

`kernel/proc.c`:

```diff
+     if(pid == p->pid){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\nzombie: 0 3\nnone: -1\n"`
- PASS: Done. `kill` now marks a process and wakes it if it sleeps. Each killed child ended at its next chance, with exit status -1.

### return -1 when found

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: -1 -1\nwait: -1\nread: -1\nzombie: -1 3\nnone: -1\n"`
- Hint (run): Not right yet. `kill` gave back -1, though the child exists. Give back 0 when you have found and marked the process. [expects "spin: 0 -1"]

### return 0 at the end

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
-   return -1;
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\nzombie: 0 3\nnone: 0\n"`
- Hint (run): Not right yet. `kill` gave back 0 for a pid that no process has any more. Give back 0 only when the loop finds the process, and -1 after the loop. [expects "zombie: 0 3\nnone: -1"]

### no locks at all

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\nzombie: 0 3\nnone: -1\n"`
- Hint (require, general): Almost. Output is right, but `kill` does not take each process’s lock. The scheduler and `sleep` change `p->state` while they hold `p->lock`. Take it with `acquire(&p->lock);` before you look at the process, so that its state cannot change between your test and your change. (goes to kernel/proc.c)

### a zombie skipped

`kernel/proc.c`:

```diff
+     if(p->pid == pid && p->state != ZOMBIE){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\nzombie: -1 3\nnone: -1\n"`
- Hint (run): Not right yet. `kill` gave back -1 for the child that had ended. Its parent had not waited for it yet, so it was still in `proc[]`, with its pid, as a ZOMBIE. Find it as any other process, mark it, and give back 0. Do not make it RUNNABLE. [expects "zombie: 0 3\nnone: -1"]

### a while loop (right)

`kernel/proc.c`:

```diff
+   p = proc;
+   while(p < &proc[NPROC]){
+     if(p->pid == pid){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
+     p++;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\nzombie: 0 3\nnone: -1\n"`
- PASS: Done. `kill` now marks a process and wakes it if it sleeps. Each killed child ended at its next chance, with exit status -1.

### wake with wakeup on the process

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       wakeup(p);
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"panic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. It says `acquire`: the kernel took a lock that it already held. `wakeup` takes the lock of each process that it looks at, and `kill` already holds `p->lock`. Wake the process yourself, while you hold its lock: if `p->state == SLEEPING`, set `p->state = RUNNABLE;`.

### wakeup after the release, no RUNNABLE

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       wakeup(p);
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\n"`
- Hint (run): `killread` did not end. Its child slept in a pipe’s `read`, and your `kill` did not wake it. `wakeup(p)` wakes only the processes that sleep on the address `p`: a process in `wait` sleeps there, but one in a pipe’s `read` sleeps on the pipe. Wake it yourself: if `p->state == SLEEPING`, set `p->state = RUNNABLE;`.

### no pid test, every process marked

`kernel/proc.c`:

```diff
+     if(1){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
-   return -1;
```

- Shown: `"panic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the kernel ended process 1, init, which must never end. Your `kill` does not test the ID, so it marks processes whatever their ID, init too. Mark only the process with `p->pid == pid`.

### the state test with = in place of ==

`kernel/proc.c`:

```diff
+     if(p->pid == pid){
+       p->killed = 1;
+       if(p->state = SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\npanic: zombie exit\n"`
- Hint (panic): The kernel stopped with a panic. It says `zombie exit`: a process that had already ended ran again. In `killnone`, `kill` made the ended child, a ZOMBIE, RUNNABLE. Make a process RUNNABLE only when `p->state == SLEEPING`.

### the lock only in a comment

`kernel/proc.c`:

```diff
+     // acquire(&p->lock);
+     if(p->pid == pid){
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\nzombie: 0 3\nnone: -1\n"`
- Hint (require, general): Almost. Output is right, but `kill` does not take each process’s lock. The scheduler and `sleep` change `p->state` while they hold `p->lock`. Take it with `acquire(&p->lock);` before you look at the process, so that its state cannot change between your test and your change. (goes to kernel/proc.c)

### braces of if on their own lines (right)

`kernel/proc.c`:

```diff
+     if(p->pid == pid)
+     {
+       p->killed = 1;
+       if(p->state == SLEEPING){
+         p->state = RUNNABLE;
+       return 0;
-   // Find the process with this pid in proc[], mark it
-   // as killed, and wake it if it sleeps. The task's
-   // text says how.
```

- Shown: `"spin: 0 -1\nwait: -1\nread: -1\nzombie: 0 3\nnone: -1\n"`
- PASS: Done. `kill` now marks a process and wakes it if it sleeps. Each killed child ended at its next chance, with exit status -1.

