<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
    kinit(); // the allocator
    char *a = kalloc();
    char *b = kalloc();
    printf("%p\n", a);
    printf("%p\n", b);
    kfree(b);
    kfree(a);
```

- Output: `"0x0000000081014000\n0x0000000081013000\ninit: starting sh\n"` · The kernel started, and the program ran. The shell came back.
- Request: `3269d672a5674e27326fbb0cff22e44ebf38444b06b70bd6e94b57ffb21145c7`

### the program to fix, unchanged

```c
  p = (char*)pa_start;
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Output: `"panic: kfree\n"` · End: The kernel stopped with a panic: `kfree`.
- Hint (panic): The kernel stopped with a panic. `kfree()` panicked: it takes only the address of a whole page, a multiple of 4096. `pa_start` is `end`, where the kernel ends, and that is not at the start of a page. Which address should the first page have?

### the answer

```c
  p = (char*)PGROUNDUP(
        (uint64)pa_start);
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The allocator gets every whole page between the kernel and `PHYSTOP`.

### line 1 deleted

```c
        (uint64)pa_start);
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Did not build. Line 1. Compiler: `kernel/kalloc.c:37: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 3 deleted

```c
  p = (char*)PGROUNDUP(
        (uint64)pa_start);
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Did not build. Line 1. Compiler: `kernel/kalloc.c:40: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 1 twice

```c
  p = (char*)PGROUNDUP(
  p = (char*)PGROUNDUP(
        (uint64)pa_start);
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Did not build. Line 1. Compiler: `kernel/kalloc.c:87: error: EOF in invocation of macro 'PGROUNDUP'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 3 twice

```c
  p = (char*)PGROUNDUP(
        (uint64)pa_start);
  for(; p + PGSIZE <=
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Did not build. Line 1. Compiler: `kernel/kalloc.c:40: error: expression expected before 'for'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### lines 1 and 2 swapped

```c
        (uint64)pa_start);
  p = (char*)PGROUNDUP(
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Did not build. Line 1. Compiler: `kernel/kalloc.c:37: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### rounded down

```c
  p = (char*)PGROUNDDOWN((uint64)pa_start);
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Output: `"panic: kfree\n"` · End: The kernel stopped with a panic: `kfree`.
- Hint (panic): The kernel stopped with a panic. `kfree()` refused a page below `end`: rounded down, the first page starts in the kernel’s own data. Round `pa_start` up instead.

### one page on, not rounded

```c
  p = (char*)pa_start + PGSIZE;
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Output: `"panic: kfree\n"` · End: The kernel stopped with a panic: `kfree`.
- Hint (panic): The kernel stopped with a panic. `kfree()` panicked. Each page that it gets must start at a multiple of 4096, at or above `end`, and end at or below `PHYSTOP`. Start at `(char*)PGROUNDUP((uint64)pa_start)`, and step by `PGSIZE`.

### rounded by hand

```c
  p = (char*)(((uint64)pa_start + PGSIZE - 1)
             & ~(PGSIZE - 1));
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The allocator gets every whole page between the kernel and `PHYSTOP`.

### rounded by hand, one page too far

```c
  p = (char*)(((uint64)pa_start + PGSIZE)
             & ~(PGSIZE - 1));
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The allocator gets every whole page between the kernel and `PHYSTOP`.

### PGROUNDUP without the cast

```c
  p = (char*)PGROUNDUP(pa_start);
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Did not build. Line 1. Compiler: `kernel/kalloc.c:37: error: invalid operand types for binary operation`
- Hint (build): The compiler could not read this line.

### the end left out

```c
  p = (char*)PGROUNDUP(
        (uint64)pa_start);
  for(; p + PGSIZE <
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The allocator gets every whole page between the kernel and `PHYSTOP`.

### a step of one byte

```c
  p = (char*)PGROUNDUP(
        (uint64)pa_start);
  for(; p + PGSIZE <=
        (char*)pa_end;
      p++)
    kfree(p);
```

- Output: `"panic: kfree\n"` · End: The kernel stopped with a panic: `kfree`.
- Hint (panic): The kernel stopped with a panic. `kfree()` panicked. Each page that it gets must start at a multiple of 4096, at or above `end`, and end at or below `PHYSTOP`. Start at `(char*)PGROUNDUP((uint64)pa_start)`, and step by `PGSIZE`.

### no kfree

```c
  p = (char*)PGROUNDUP(
        (uint64)pa_start);
  for(; p + PGSIZE <=
        (char*)pa_end;
      p += PGSIZE)
    ;
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Give `kfree()` every page from `PGROUNDUP((uint64)pa_start)` to `pa_end`, one by one, with `p += PGSIZE`.

### to pa_end, past it

```c
  p = (char*)PGROUNDUP(
        (uint64)pa_start);
  for(; p <=
        (char*)pa_end;
      p += PGSIZE)
    kfree(p);
```

- Output: `"panic: kfree\n"` · End: The kernel stopped with a panic: `kfree`.
- Hint (panic): The kernel stopped with a panic. `kfree()` panicked. Each page that it gets must start at a multiple of 4096, at or above `end`, and end at or below `PHYSTOP`. Start at `(char*)PGROUNDUP((uint64)pa_start)`, and step by `PGSIZE`.

