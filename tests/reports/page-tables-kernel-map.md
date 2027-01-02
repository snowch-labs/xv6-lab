<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  // the serial port's registers
  kvmmap(kpgtbl, UART0, UART0,
         PGSIZE, PTE_R | PTE_W);

  // the disk's registers: gone
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080007b32 stval=0x0000000010001000\npanic: kerneltrap\n"` · The kernel stopped with a panic: `kerneltrap`.
- Request: `358b5277017843445d12019db1176eec77ddcb5ca1d694db42be93c1808da6d9`

### the program to fix, unchanged

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         KERNBASE + 0x800000
           - (uint64)etext,
         PTE_R | PTE_W);
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080000d94 stval=0x0000000080fc5000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `kalloc()`, which takes free pages from the top of the RAM first. `stval` shows the address: above the end of this mapping, so the kernel could not use it. Map the RAM up to where it ends, `PHYSTOP`.

### the answer

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP - (uint64)etext,
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s page table maps all the RAM it gives out.

### line 1 deleted

```c
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP - (uint64)etext,
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s page table maps all the RAM it gives out.

### line 2 deleted

```c
  // the kernel's data, and
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP - (uint64)etext,
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s page table maps all the RAM it gives out.

### line 3 deleted

```c
  // the kernel's data, and
  // the RAM it gives out
         (uint64)etext,
         PHYSTOP - (uint64)etext,
         PTE_R | PTE_W);
```

- Did not build. Line 5. Compiler: `kernel/vm.c:49: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 1 twice

```c
  // the kernel's data, and
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP - (uint64)etext,
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s page table maps all the RAM it gives out.

### line 2 twice

```c
  // the kernel's data, and
  // the RAM it gives out
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP - (uint64)etext,
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s page table maps all the RAM it gives out.

### line 3 twice

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP - (uint64)etext,
         PTE_R | PTE_W);
```

- Did not build. Line 3. Compiler: `kernel/vm.c:51: error: cannot convert 'void' to 'unsigned long'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### lines 1 and 2 swapped

```c
  // the RAM it gives out
  // the kernel's data, and
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP - (uint64)etext,
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s page table maps all the RAM it gives out.

### lines 2 and 3 swapped

```c
  // the kernel's data, and
  kvmmap(kpgtbl, (uint64)etext,
  // the RAM it gives out
         (uint64)etext,
         PHYSTOP - (uint64)etext,
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s page table maps all the RAM it gives out.

### up to PHYSTOP - 1 MB

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP - 0x100000
           - (uint64)etext,
         PTE_R | PTE_W);
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080000d94 stval=0x0000000080fc1000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `kalloc()`, at an address that `stval` shows: RAM that this mapping does not cover. Does it run from `etext` to `PHYSTOP`?

### 16 MB from etext

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         0x1000000,
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the size should make the mapping end where the RAM ends, at `PHYSTOP`: `PHYSTOP - (uint64)etext`. (general)

### PHYSTOP - KERNBASE

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP - KERNBASE,
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the size should make the mapping end where the RAM ends, at `PHYSTOP`: `PHYSTOP - (uint64)etext`. (general)

### PHYSTOP as the size

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP,
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the size should make the mapping end where the RAM ends, at `PHYSTOP`: `PHYSTOP - (uint64)etext`. (general)

### only R

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP - (uint64)etext,
         PTE_R);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does the mapping run from `etext` to `PHYSTOP`, with `PTE_R | PTE_W`?

### from KERNBASE

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         PHYSTOP - (uint64)etext,
         PTE_R | PTE_W);
```

- Output: `"panic: remap\n"` · End: The kernel stopped with a panic: `remap`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started. Does the mapping start at `etext`, for both addresses, and is its size `PHYSTOP - (uint64)etext`?

### to another address

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext + 4096,
         PHYSTOP - (uint64)etext,
         PTE_R | PTE_W);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does the mapping run from `etext` to `PHYSTOP`, with `PTE_R | PTE_W`?

### the size in other spaces

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         PHYSTOP-(uint64)etext,
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s page table maps all the RAM it gives out.

### the size in brackets

```c
  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         (PHYSTOP - (uint64) etext),
         PTE_R | PTE_W);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s page table maps all the RAM it gives out.

