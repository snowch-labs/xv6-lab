<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  if(myproc()->name[0] == 'w'){
    pagetable_t t =
      myproc()->pagetable;
    for(int l = 2; l >= 0; l--){
      pte_t pte = t[PX(l, p)];
      printf("%d: %p\n", l,
             PTE2PA(pte));
      t = (pagetable_t)
        PTE2PA(pte);
    }
  }
  return filewrite(f, p, n);
```

- Output: `"2: 0x0000000080f8b000\n1: 0x0000000080f8a000\n0: 0x0000000080f8c000\nhi\n"` · The kernel started, and the program ran. The shell came back.
- Request: `093b5b3e7275c6d16dfeb01648380e85c478f6a8f21ecfae424344fc4460a858`

### the program to fix, unchanged

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 1;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `"panic: remap\n"` · End: The kernel stopped with a panic: `remap`.
- Hint (panic): The kernel stopped with a panic. It says `remap`: `mappages()` asked `walk()` for the entry of a new page, and found that entry in use already. This loop goes down only from level 2, so the last index, for level 0, is taken in a page of level 1. Two pages then share one entry. Which levels must the loop go down from?

### the answer

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The walk goes down two levels, and the last index picks the entry of the page itself: three levels in all.

### line 1 deleted

```c
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `"panic: walk\n"` · End: The kernel stopped with a panic: `walk`.
- Hint (panic): The kernel stopped with a panic. It says `walk`: `panic("walk")` ran for an address below `MAXVA`. Keep it right under `if(va >= MAXVA)`, so that only an address at `MAXVA` or above stops the kernel.

### line 4 deleted

```c
  if(va >= MAXVA)
    panic("walk");

      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Did not build. Line 4. Compiler: `kernel/vm.c:92: error: 'level' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `level`. Check the spelling: small and large letters count.

### line 20 deleted

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  return &pagetable[PX(0, va)];
```

- Did not build. Line 0. Compiler: `kernel/vm.c:116: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 21 deleted

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Does each level go on to the page that its entry names, `PTE2PA(*pte)`, only when the entry has V? And is each new page filled with zeros, with its address and `PTE_V` in the entry above it?

### line 1 twice

```c
  if(va >= MAXVA)
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The walk goes down two levels, and the last index picks the entry of the page itself: three levels in all.

### line 4 twice

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Did not build. Line 4. Compiler: `kernel/vm.c:93: error: expression expected before 'for'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 20 twice

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  }
  return &pagetable[PX(0, va)];
```

- Did not build. Line 0. Compiler: `kernel/vm.c:110: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 21 twice

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
  return &pagetable[PX(0, va)];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The walk goes down two levels, and the last index picks the entry of the page itself: three levels in all.

### lines 1 and 2 swapped

```c
    panic("walk");
  if(va >= MAXVA)

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `"panic: walk\n"` · End: The kernel stopped with a panic: `walk`.
- Hint (panic): The kernel stopped with a panic. It says `walk`: `panic("walk")` ran for an address below `MAXVA`. Keep it right under `if(va >= MAXVA)`, so that only an address at `MAXVA` or above stops the kernel.

### lines 4 and 5 swapped

```c
  if(va >= MAXVA)
    panic("walk");

      level--) {
  for(int level = 2; level > 0;
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Did not build. Line 4. Compiler: `kernel/vm.c:92: error: 'level' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `level`. Check the spelling: small and large letters count.

### lines 20 and 21 swapped

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  return &pagetable[PX(0, va)];
  }
```

- Output: `"panic: remap\n"` · End: The kernel stopped with a panic: `remap`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started, while it made its own page table. Does the loop go down from levels 2 and 1, does each level use its own index, `PX(level, va)`, and does the last line use `PX(0, va)`?

### level >= 0

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level >= 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `"panic: kvmmap\n"` · End: The kernel stopped with a panic: `kvmmap`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started, while it made its own page table. Does the loop go down from levels 2 and 1, does each level use its own index, `PX(level, va)`, and does the last line use `PX(0, va)`?

### the level-2 index at each level

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(2, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `"panic: remap\n"` · End: The kernel stopped with a panic: `remap`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started, while it made its own page table. Does the loop go down from levels 2 and 1, does each level use its own index, `PX(level, va)`, and does the last line use `PX(0, va)`?

### the last index for level 1

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(1, va)];
```

- Output: `"panic: remap\n"` · End: The kernel stopped with a panic: `remap`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started, while it made its own page table. Does the loop go down from levels 2 and 1, does each level use its own index, `PX(level, va)`, and does the last line use `PX(0, va)`?

### no PTE2PA

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        *pte;
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Does each level go on to the page that its entry names, `PTE2PA(*pte)`, only when the entry has V? And is each new page filled with zeros, with its address and `PTE_V` in the entry above it?

### no V on a new page

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable);
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `"panic: kvmmap\n"` · End: The kernel stopped with a panic: `kvmmap`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started, while it made its own page table. Does the loop go down from levels 2 and 1, does each level use its own index, `PX(level, va)`, and does the last line use `PX(0, va)`?

### no memset

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Does each level go on to the page that its entry names, `PTE2PA(*pte)`, only when the entry has V? And is each new page filled with zeros, with its address and `PTE_V` in the entry above it?

### no test of V

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(1) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Does each level go on to the page that its entry names, `PTE2PA(*pte)`, only when the entry has V? And is each new page filled with zeros, with its address and `PTE_V` in the entry above it?

### level++

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0;
      level++) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `"panic: kvmmap\n"` · End: The kernel stopped with a panic: `kvmmap`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started, while it made its own page table. Does the loop go down from levels 2 and 1, does each level use its own index, `PX(level, va)`, and does the last line use `PX(0, va)`?

### level = 1 to start

```c
  if(va >= MAXVA)
    panic("walk");

  for(int level = 1; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `"panic: remap\n"` · End: The kernel stopped with a panic: `remap`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started, while it made its own page table. Does the loop go down from levels 2 and 1, does each level use its own index, `PX(level, va)`, and does the last line use `PX(0, va)`?

### no test of MAXVA

```c

  for(int level = 2; level > 0;
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep lines 1 and 2: an address at `MAXVA` or above has bits that no index holds, so `walk()` must refuse it. (general)

