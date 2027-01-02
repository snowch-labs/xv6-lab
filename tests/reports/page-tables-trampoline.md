<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
pte_t *walk(pagetable_t, uint64,
            int);

uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  pte_t *a = walk(p->pagetable,
                  TRAMPOLINE, 0);
  pte_t *b = walk(p->pagetable,
                  TRAPFRAME, 0);
  if(p->name[0] == 't')
    printf("%d: %p %p\n", p->pid,
      PTE2PA(*a), PTE2PA(*b));
  return p->pid;
}
```

- Output: `"4: 0x0000000080019000 0x0000000080f90000\n3: 0x0000000080019000 0x0000000080fac000\n"` · The kernel started, and the program ran. The shell came back.
- Request: `3b132b583e130a887c02bf5441672bdf43366418471e800cbb32cce1af6fc150`

### the program to fix, unchanged

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = (uint64)userret;
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `"panic: usertrap: not from user mode\n"` · End: The kernel stopped with a panic: `usertrap: not from user mode`.
- Hint (panic): The kernel stopped with a panic. The jump went to `userret` at its address in the kernel’s code. That works until `userret` changes `satp`: the program’s page table has no page at that address, so the next instruction could not be fetched. That trap came from the kernel’s own mode, so `usertrap()` stopped. Jump to the same code in the trampoline page, which every page table has at `TRAMPOLINE`.

### the answer

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = TRAMPOLINE +
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The way back runs at `TRAMPOLINE`, where both page tables have the same code.

### line 1 deleted

```c
  // trampoline page
  uint64 fn = TRAMPOLINE +
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The way back runs at `TRAMPOLINE`, where both page tables have the same code.

### line 2 deleted

```c
  // jump to userret in the
  uint64 fn = TRAMPOLINE +
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The way back runs at `TRAMPOLINE`, where both page tables have the same code.

### line 3 deleted

```c
  // jump to userret in the
  // trampoline page
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Did not build. Line 4. Compiler: `kernel/trap.c:130: error: 'fn' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `fn`. Check the spelling: small and large letters count.

### line 5 deleted

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = TRAMPOLINE +
    (userret - trampoline);
    TRAPFRAME, satp);
```

- Did not build. Line 5. Compiler: `kernel/trap.c:131: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 1 twice

```c
  // jump to userret in the
  // jump to userret in the
  // trampoline page
  uint64 fn = TRAMPOLINE +
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The way back runs at `TRAMPOLINE`, where both page tables have the same code.

### line 2 twice

```c
  // jump to userret in the
  // trampoline page
  // trampoline page
  uint64 fn = TRAMPOLINE +
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The way back runs at `TRAMPOLINE`, where both page tables have the same code.

### line 3 twice

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = TRAMPOLINE +
  uint64 fn = TRAMPOLINE +
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Did not build. Line 4. Compiler: `kernel/trap.c:130: error: ';' expected (got 'fn')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 5 twice

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = TRAMPOLINE +
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Did not build. Line 5. Compiler: `kernel/trap.c:133: error: cannot convert 'void' to 'unsigned long'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### lines 1 and 2 swapped

```c
  // trampoline page
  // jump to userret in the
  uint64 fn = TRAMPOLINE +
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The way back runs at `TRAMPOLINE`, where both page tables have the same code.

### lines 2 and 3 swapped

```c
  // jump to userret in the
  uint64 fn = TRAMPOLINE +
  // trampoline page
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The way back runs at `TRAMPOLINE`, where both page tables have the same code.

### lines 3 and 4 swapped

```c
  // jump to userret in the
  // trampoline page
    (userret - trampoline);
  uint64 fn = TRAMPOLINE +
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Did not build. Line 6. Compiler: `kernel/trap.c:132: error: operation on void value`
- Hint (build): The compiler could not read this line.

### TRAMPOLINE alone

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = TRAMPOLINE;
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does `fn` point to `userret` in the trampoline page, `TRAMPOLINE + (userret - trampoline)`, and does the call below it still pass `TRAPFRAME` and `satp`?

### the kernel address again

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = (uint64)userret;
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `"panic: usertrap: not from user mode\n"` · End: The kernel stopped with a panic: `usertrap: not from user mode`.
- Hint (panic): The kernel stopped with a panic. The jump went to `userret` at its address in the kernel’s code. That works until `userret` changes `satp`: the program’s page table has no page at that address, so the next instruction could not be fetched. That trap came from the kernel’s own mode, so `usertrap()` stopped. Jump to the same code in the trampoline page, which every page table has at `TRAMPOLINE`.

### uservec in place of userret

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = TRAMPOLINE +
    (uservec - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does `fn` point to `userret` in the trampoline page, `TRAMPOLINE + (userret - trampoline)`, and does the call below it still pass `TRAPFRAME` and `satp`?

### the difference turned round

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = TRAMPOLINE +
    (trampoline - userret);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does `fn` point to `userret` in the trampoline page, `TRAMPOLINE + (userret - trampoline)`, and does the call below it still pass `TRAPFRAME` and `satp`?

### TRAPFRAME in place of TRAMPOLINE

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = TRAPFRAME +
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does `fn` point to `userret` in the trampoline page, `TRAMPOLINE + (userret - trampoline)`, and does the call below it still pass `TRAPFRAME` and `satp`?

### on one line

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = TRAMPOLINE + (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAPFRAME, satp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The way back runs at `TRAMPOLINE`, where both page tables have the same code.

### TRAMPOLINE in the call

```c
  // jump to userret in the
  // trampoline page
  uint64 fn = TRAMPOLINE +
    (userret - trampoline);
  ((void (*)(uint64,uint64))fn)(
    TRAMPOLINE, satp);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does `fn` point to `userret` in the trampoline page, `TRAMPOLINE + (userret - trampoline)`, and does the call below it still pass `TRAPFRAME` and `satp`?

