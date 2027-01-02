<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
    kvminit(); // make its table
    printf("%p\n", r_satp());
    kvminithart(); // paging on
    printf("%p\n", r_satp());
```

- Output: `"0x0000000000000000\n0x8000000000081014\ninit: starting sh\n"` · The kernel started, and the program ran. The shell came back.
- Request: `33618f82429c112247c3032528ef4ae3a3d59af418eb09e38c446f2cc0921562`

### the program to fix, unchanged

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_R);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: it stopped as soon as `kvminithart()` turned paging on: from then on, each instruction is fetched through the page table, and the table must let the processor run it. Which bit of lesson 8.3 is that?

### the answer

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_R | PTE_X);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s code is mapped so that it can run, before paging turns on.

### line 1 deleted

```c
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_R | PTE_X);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s code is mapped so that it can run, before paging turns on.

### line 2 deleted

```c
  // the kernel's code
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_R | PTE_X);
```

- Did not build. Line 4. Compiler: `kernel/vm.c:45: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 1 twice

```c
  // the kernel's code
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_R | PTE_X);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s code is mapped so that it can run, before paging turns on.

### line 2 twice

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_R | PTE_X);
```

- Did not build. Line 2. Compiler: `kernel/vm.c:47: error: cannot convert 'void' to 'unsigned long'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### lines 1 and 2 swapped

```c
  kvmmap(kpgtbl, KERNBASE,
  // the kernel's code
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_R | PTE_X);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s code is mapped so that it can run, before paging turns on.

### X only

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_X);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s code is mapped so that it can run, before paging turns on.

### R, W and X

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_R | PTE_W | PTE_X);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the kernel’s code is now writable: `PTE_W`. A slip that writes over it would go unnoticed. Give the code R and X only. (general)

### W and X

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_W | PTE_X);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. The kernel’s code must be mapped from `KERNBASE` to `etext`, at the same addresses, with `PTE_R | PTE_X`.

### X and U

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_X | PTE_U);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. The kernel’s code must be mapped from `KERNBASE` to `etext`, at the same addresses, with `PTE_R | PTE_X`.

### R, X and U

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_R | PTE_X | PTE_U);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. The kernel’s code must be mapped from `KERNBASE` to `etext`, at the same addresses, with `PTE_R | PTE_X`.

### X before R

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_X | PTE_R);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s code is mapped so that it can run, before paging turns on.

### R and W

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_R | PTE_W);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: it stopped as soon as `kvminithart()` turned paging on: from then on, each instruction is fetched through the page table, and the table must let the processor run it. Which bit of lesson 8.3 is that?

### with +

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext-KERNBASE,
         PTE_R + PTE_X);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel’s code is mapped so that it can run, before paging turns on.

### the size to etext

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         (uint64)etext,
         PTE_R | PTE_X);
```

- Output: `"panic: remap\n"` · End: The kernel stopped with a panic: `remap`.
- Hint (panic): The kernel stopped with a panic. Map the code from `KERNBASE` to `KERNBASE`, `(uint64)etext-KERNBASE` bytes, with `PTE_R | PTE_X`.

### the code one page higher

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE + 4096,
         (uint64)etext-KERNBASE,
         PTE_R | PTE_X);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. The kernel’s code must be mapped from `KERNBASE` to `etext`, at the same addresses, with `PTE_R | PTE_X`.

### only the first page of code

```c
  // the kernel's code
  kvmmap(kpgtbl, KERNBASE,
         KERNBASE,
         PGSIZE,
         PTE_R | PTE_X);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. The kernel’s code must be mapped from `KERNBASE` to `etext`, at the same addresses, with `PTE_R | PTE_X`.

