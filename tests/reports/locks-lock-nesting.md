<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  struct proc *p = myproc();
  printf("%d ", intr_get());
  acquire(&tickslock);
  acquire(&p->lock);
  printf("%d ", intr_get());
  release(&p->lock);
  printf("%d ", intr_get());
  release(&tickslock);
  printf("%d\n", intr_get());
  return p->pid;
```

- Output: `"1 0 0 1\n3\n"` · The kernel started, and the program ran. The shell came back.
- Request: `93f240478464dd3d1b51639dbf0e0df4fb1e497130c2ac51aee8f19da06ef9d7`

### the program to fix, unchanged

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->intena)
    intr_on();
```

- Output: `"panic: pop_off - interruptible\n"` · End: The kernel stopped with a panic: `pop_off - interruptible`.
- Hint (panic): The kernel stopped with a panic. It says `pop_off - interruptible`: a `release` found interrupts on, though a lock was still held. Your test before `intr_on()` does not look at `c->noff`, so the first `release` of two nested locks turned them on.

### the answer

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `pop_off()` now turns interrupts on only when this processor holds no lock any more.

### line 1 deleted

```c
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Did not build. Line 3. Compiler: `kernel/spinlock.c:104: error: 'c' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `c`. Check the spelling: small and large letters count.

### line 2 deleted

```c
  struct cpu *c = mycpu();
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Did not build. Line 2. Compiler: `kernel/spinlock.c:103: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 4 deleted

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Output: `"\nppppppppppppppppp"` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep the two tests that call `panic` as they were, and `c->noff -= 1;`. Then turn interrupts on only when `c->noff` is 0 and `c->intena` is 1.

### line 6 deleted

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Output: `"panic: sched locks\n"` · End: The kernel stopped with a panic: `sched locks`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the two tests that call `panic` as they are, and mend only the test before `intr_on()`.

### line 7 deleted

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
    intr_on();
```

- Output: `"\npanic: pop_off - interruptible\n"` · End: The kernel stopped with a panic: `pop_off - interruptible`.
- Hint (panic): The kernel stopped with a panic. It says `pop_off - interruptible`: a `release` found interrupts on, though a lock was still held. Turn them on only when `c->noff` is 0, and `c->intena` is 1.

### line 1 twice

```c
  struct cpu *c = mycpu();
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Did not build. Line 2. Compiler: `kernel/spinlock.c:103: error: redeclaration of 'c'`
- Hint (build): This line makes the variable `c` again, but the program already has it. Make each variable once.

### line 2 twice

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Did not build. Line 2. Compiler: `kernel/spinlock.c:104: error: expression expected before 'if'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 4 twice

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `pop_off()` now turns interrupts on only when this processor holds no lock any more.

### line 6 twice

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Output: `"\npapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapapap\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x\u0010x"` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep the two tests that call `panic` as they were, and `c->noff -= 1;`. Then turn interrupts on only when `c->noff` is 0 and `c->intena` is 1.

### line 7 twice

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `pop_off()` now turns interrupts on only when this processor holds no lock any more.

### lines 1 and 2 swapped

```c
  if(intr_get()) panic(
  struct cpu *c = mycpu();
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Did not build. Line 2. Compiler: `kernel/spinlock.c:103: error: expression expected before 'struct'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 2 and 3 swapped

```c
  struct cpu *c = mycpu();
    "pop_off - interruptible");
  if(intr_get()) panic(
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Did not build. Line 2. Compiler: `kernel/spinlock.c:103: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 4 and 5 swapped

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
    panic("pop_off");
  if(c->noff < 1)
  c->noff -= 1;
  if(c->noff == 0 && c->intena)
    intr_on();
```

- Output: `"\nppppppppppppppppp"` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep the two tests that call `panic` as they were, and `c->noff -= 1;`. Then turn interrupts on only when `c->noff` is 0 and `c->intena` is 1.

### lines 6 and 7 swapped

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  if(c->noff == 0 && c->intena)
  c->noff -= 1;
    intr_on();
```

- Output: `"\npanic: pop_off - interruptible\n"` · End: The kernel stopped with a panic: `pop_off - interruptible`.
- Hint (panic): The kernel stopped with a panic. It says `pop_off - interruptible`: a `release` found interrupts on, though a lock was still held. Turn them on only when `c->noff` is 0, and `c->intena` is 1.

### only noff

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0)
    intr_on();
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Your test before `intr_on()` does not look at `c->intena`, so it turns interrupts on also where they were off before the first lock. The kernel keeps them off on purpose in some places, and must find them off still.

### noff 1

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 1 && c->intena)
    intr_on();
```

- Output: `"panic: pop_off - interruptible\n"` · End: The kernel stopped with a panic: `pop_off - interruptible`.
- Hint (panic): The kernel stopped with a panic. It says `pop_off - interruptible`: a `release` found interrupts on, though a lock was still held. Turn them on only when `c->noff` is 0, and `c->intena` is 1.

### or in place of and

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 || c->intena)
    intr_on();
```

- Output: `"\nxv6 kernel is booting\npanic: pop_off - interruptible\n"` · End: The kernel stopped with a panic: `pop_off - interruptible`.
- Hint (panic): The kernel stopped with a panic. It says `pop_off - interruptible`: a `release` found interrupts on, though a lock was still held. Turn them on only when `c->noff` is 0, and `c->intena` is 1.

### the other order

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->intena && c->noff == 0)
    intr_on();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `pop_off()` now turns interrupts on only when this processor holds no lock any more.

### with !

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(!c->noff && c->intena)
    intr_on();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `pop_off()` now turns interrupts on only when this processor holds no lock any more.

### noff <= 0

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff <= 0 && c->intena)
    intr_on();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `pop_off()` now turns interrupts on only when this processor holds no lock any more.

### intena == 1

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0 && c->intena == 1)
    intr_on();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `pop_off()` now turns interrupts on only when this processor holds no lock any more.

### two ifs

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->noff == 0)
    if(c->intena)
    intr_on();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `pop_off()` now turns interrupts on only when this processor holds no lock any more.

### always on

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(1)
    intr_on();
```

- Output: `"\npanic: pop_off - interruptible\n"` · End: The kernel stopped with a panic: `pop_off - interruptible`.
- Hint (panic): The kernel stopped with a panic. It says `pop_off - interruptible`: a `release` found interrupts on, though a lock was still held. Your test before `intr_on()` does not look at `c->noff`, so the first `release` of two nested locks turned them on.

### never on

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(0)
    intr_on();
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `pop_off()` should turn interrupts on only when the count is back at 0, and only if they were on before: `if(c->noff == 0 && c->intena)`. (general)

### the check deleted, the test as given

```c
  struct cpu *c = mycpu();
  if(c->noff < 1)
    panic("pop_off");
  c->noff -= 1;
  if(c->intena)
    intr_on();
```

- Output: `"pppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppspppppsppppsppppp"` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep the two tests that call `panic` as they were, and `c->noff -= 1;`. Then turn interrupts on only when `c->noff` is 0 and `c->intena` is 1.

### the count taken after the test

```c
  struct cpu *c = mycpu();
  if(intr_get()) panic(
    "pop_off - interruptible");
  if(c->noff < 1)
    panic("pop_off");
  if(c->noff == 1 && c->intena)
    intr_on();
  c->noff -= 1;
```

- Output: `"panic: sched locks\n"` · End: The kernel stopped with a panic: `sched locks`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the two tests that call `panic` as they are, and mend only the test before `intr_on()`.

