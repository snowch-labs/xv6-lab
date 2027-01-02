<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
        c->proc = p;
        if(p->name[0] == 'l')
          printf("%d %s %d\n",
            p->pid,
            p->context.ra ==
             (uint64)forkret ?
             "forkret" : "sched",
            (int)(p->context.sp -
                  p->kstack));
        swtch(&c->context,
              &p->context);
```

- Output: `"4 forkret 4096\n3 sched 3968\n4 sched 3968\n3 sched 3968\n4 sched 3520\n3 sched 3840\n"` · The kernel started, and the program ran. The shell came back.
- Request: `505a3b94c6a1efe1797725dbb839cf5222de4b5d1b1ea55533b54ba419a780ea`

### the program to fix, unchanged

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"scause 0x000000000000000c\nsepc=0x0000000000000000 stval=0x0000000000000000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. Output shows `sepc` 0 and `scause` 0xc: the processor tried to run code at address 0, in the kernel. That was the first switch to the first process: `swtch()` went on at the context’s `ra`, and `memset()` left it 0. Where must a new process go on?

### the answer

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### line 1 deleted

```c
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### line 2 deleted

```c
  // a new process: its context,
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### line 3 deleted

```c
  // a new process: its context,
  // zeros and its own stack
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Did not build. Line 3. Compiler: `kernel/proc.c:135: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 5 deleted

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"scause 0x000000000000000c\nsepc=0x0000000000000000 stval=0x0000000000000000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. Output shows `sepc` 0 and `scause` 0xc: the processor tried to run code at address 0, in the kernel. That was the first switch to the first process: `swtch()` went on at the context’s `ra`, and `memset()` left it 0. Where must a new process go on?

### line 7 deleted

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
    p->kstack + PGSIZE;
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does the context’s `ra` send a new process to `forkret()`, and does its `sp` stand at the top of its own stack, `p->kstack + PGSIZE`?

### line 1 twice

```c
  // a new process: its context,
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### line 2 twice

```c
  // a new process: its context,
  // zeros and its own stack
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### line 3 twice

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Did not build. Line 3. Compiler: `kernel/proc.c:137: error: ',' expected (got ';')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 5 twice

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### line 7 twice

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### lines 1 and 2 swapped

```c
  // zeros and its own stack
  // a new process: its context,
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### lines 2 and 3 swapped

```c
  // a new process: its context,
  memset(&p->context, 0,
  // zeros and its own stack
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### lines 3 and 4 swapped

```c
  // a new process: its context,
  // zeros and its own stack
         sizeof(p->context));
  memset(&p->context, 0,
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Did not build. Line 3. Compiler: `kernel/proc.c:135: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 5 and 6 swapped

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
    (uint64)forkret;
  p->context.ra =
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"scause 0x000000000000000c\nsepc=0x0000003fffffe000 stval=0x0000003fffffe000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped at the first switch to the first process, which went on where its context’s `ra` says. A new process must go on in `forkret()`: `p->context.ra = (uint64)forkret;`.

### ra usertrapret

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra = (uint64)usertrapret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped at the first switch to the first process, which went on where its context’s `ra` says. A new process must go on in `forkret()`: `p->context.ra = (uint64)forkret;`.

### ra sched

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra = (uint64)sched;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"panic: sched running\n"` · End: The kernel stopped with a panic: `sched running`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped at the first switch to the first process, which went on where its context’s `ra` says. A new process must go on in `forkret()`: `p->context.ra = (uint64)forkret;`.

### ra scheduler

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra = (uint64)scheduler;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped at the first switch to the first process, which went on where its context’s `ra` says. A new process must go on in `forkret()`: `p->context.ra = (uint64)forkret;`.

### ra with &

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra = (uint64)&forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### ra 0

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra = 0;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"scause 0x000000000000000c\nsepc=0x0000000000000000 stval=0x0000000000000000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped at the first switch to the first process, which went on where its context’s `ra` says. A new process must go on in `forkret()`: `p->context.ra = (uint64)forkret;`.

### ra set before the memset

```c
  // a new process: its context,
  // zeros and its own stack
  p->context.ra =
    (uint64)forkret;
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"scause 0x000000000000000c\nsepc=0x0000000000000000 stval=0x0000000000000000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped at the first switch to the first process. Its `ra` is set, but before `memset()`, which then sets the whole context to 0 again, `ra` too. Set `ra` after the `memset()`.

### sp at the bottom of the stack

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp = p->kstack;
```

- Output: `"scause 0x000000000000000f\nsepc=0x0000000080007e16 stval=0x0000003fffffc000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The first switch went on in `forkret()`, as it should, and then the kernel stopped on a store or a load that its page table does not allow. The first thing that `forkret()` stores goes on its stack. Where does the context’s `sp` point? It must be the top of the process’s own stack, `p->kstack + PGSIZE`: a stack grows down from there.

### sp a page too high

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + 2 * PGSIZE;
```

- Output: `"scause 0x000000000000000f\nsepc=0x0000000080007e16 stval=0x0000003fffffe000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The first switch went on in `forkret()`, as it should, and then the kernel stopped on a store or a load that its page table does not allow. The first thing that `forkret()` stores goes on its stack. Where does the context’s `sp` point? It must be the top of the process’s own stack, `p->kstack + PGSIZE`: a stack grows down from there.

### sp not set

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does the context’s `ra` send a new process to `forkret()`, and does its `sp` stand at the top of its own stack, `p->kstack + PGSIZE`?

### ra and sp swapped

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.sp = (uint64)forkret;
  p->context.ra =
    p->kstack + PGSIZE;
```

- Output: `"scause 0x000000000000000f\nsepc=0x0000000080007e4c stval=0x0000000040006000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped at the first switch to the first process, which went on where its context’s `ra` says. A new process must go on in `forkret()`: `p->context.ra = (uint64)forkret;`.

### ra with a comment

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  // a new process goes on here
  p->context.ra =
    (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### ra on one line

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra = (uint64)forkret;
  p->context.sp =
    p->kstack + PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A new process goes on in `forkret()`, with `sp` at the top of its own kernel stack.

### sp on forkret, ra right

```c
  // a new process: its context,
  // zeros and its own stack
  memset(&p->context, 0,
         sizeof(p->context));
  p->context.ra =
    (uint64)forkret;
  p->context.sp = (uint64)forkret;
```

- Output: `"scause 0x000000000000000f\nsepc=0x0000000080007e12 stval=0x0000000040006000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The first switch went on in `forkret()`, as it should, and then the kernel stopped on a store or a load that its page table does not allow. The first thing that `forkret()` stores goes on its stack. Where does the context’s `sp` point? It must be the top of the process’s own stack, `p->kstack + PGSIZE`: a stack grows down from there.

