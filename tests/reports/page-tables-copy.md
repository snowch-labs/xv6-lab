<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0){
      printf("no page at %p\n",
             va0);
      return -1;
    }
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"no page at 0x0000000000006000\nn -1\nxv6 |\n"` · The kernel started, and the program ran. The shell came back.
- Request: `8d0b1d0596ed999b3c85e0b726d7c0a20cf3fb9786b49b11c842ed733dfdfe33`

### the program to fix, unchanged

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"8 xv6 \n8\nscause 0x000000000000000d\nsepc=0x0000000080000d94 stval=0x0000000061207369\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (run): Not right yet. `r` shows `xv6 ` and lost `is a`. The copy ran on past the end of the first page, into the RAM after it, which is not `r`’s second page: that page is somewhere else. Copy at most up to the end of each page, and let the loop find the next page. [expects "8 xv6 is a\n-1"]

### the answer

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"8 xv6 is a\n-1\n8 xv6 is a\n-1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each round copies up to the end of its page, and the next page is found by a walk of its own.

### line 1 deleted

```c
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Did not build. Line 0. Compiler: `kernel/vm.c:369: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 16 deleted

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
```

- Did not build. Line 0. Compiler: `kernel/vm.c:377: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 1 twice

```c
  while(len > 0){
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Did not build. Line 0. Compiler: `kernel/vm.c:379: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 16 twice

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/vm.c:371: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 1 and 2 swapped

```c
    va0 = PGROUNDDOWN(dstva);
  while(len > 0){
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `""` · End: `r` did not end, so the page stopped it.
- Hint (run): `r` did not end. A command did not end. Does each round copy to `pa0 + (dstva - va0)`, the place of `dstva` in its page, take `n` off `len`, and stop when `len` is 0?

### n < len, turned round

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n < len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell. `exec` copies the arguments of `/init` onto its stack with `copyout()`, and that copy failed or went wrong. Does each round copy at most up to the end of its page, `n = PGSIZE - (dstva - va0);` and then `if(n > len)` `n = len;`, and take `n` off `len`?

### no if(n > len)

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell. `exec` copies the arguments of `/init` onto its stack with `copyout()`, and that copy failed or went wrong. Does each round copy at most up to the end of its page, `n = PGSIZE - (dstva - va0);` and then `if(n > len)` `n = len;`, and take `n` off `len`?

### n = PGSIZE

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE;
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"8 xv6 \n8\nscause 0x000000000000000d\nsepc=0x0000000080000d94 stval=0x0000000061207369\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (run): Not right yet. `r` shows `xv6 ` and lost `is a`. The copy ran on past the end of the first page, into the RAM after it, which is not `r`’s second page: that page is somewhere else. Copy at most up to the end of each page, and let the loop find the next page. [expects "8 xv6 is a\n-1"]

### n = PGSIZE - dstva

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - dstva;
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"8 xv6 \n8\nscause 0x000000000000000d\nsepc=0x0000000080000d94 stval=0x0000000061207369\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (run): Not right yet. `r` shows `xv6 ` and lost `is a`. The copy ran on past the end of the first page, into the RAM after it, which is not `r`’s second page: that page is somewhere else. Copy at most up to the end of each page, and let the loop find the next page. [expects "8 xv6 is a\n-1"]

### n = dstva - va0

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = dstva - va0;
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"8 xv6 \n8\nscause 0x000000000000000d\nsepc=0x0000000080000d94 stval=0x0000000061207369\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (run): Not right yet. `r` shows `xv6 ` and lost `is a`. The copy ran on past the end of the first page, into the RAM after it, which is not `r`’s second page: that page is somewhere else. Copy at most up to the end of each page, and let the loop find the next page. [expects "8 xv6 is a\n-1"]

### n = len

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"8 xv6 \n8\nscause 0x000000000000000d\nsepc=0x0000000080000d94 stval=0x0000000061207369\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (run): Not right yet. `r` shows `xv6 ` and lost `is a`. The copy ran on past the end of the first page, into the RAM after it, which is not `r`’s second page: that page is somewhere else. Copy at most up to the end of each page, and let the loop find the next page. [expects "8 xv6 is a\n-1"]

### copied to the page’s start

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)pa0,
      src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `""` · End: `r` did not end, so the page stopped it.
- Hint (run): `r` did not end. A command did not end. Does each round copy to `pa0 + (dstva - va0)`, the place of `dstva` in its page, take `n` off `len`, and stop when `len` is 0?

### the next page from dstva

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = dstva + PGSIZE;
  }
```

- Output: `"8 xv6 \n-1\n8 xv6 \n-1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `r` shows `xv6 ` and lost `is a`. The next round must start at the start of the next page, `va0 + PGSIZE`. `dstva + PGSIZE` lands as far into that page as `dstva` was into its own, so the bytes went to the wrong place of the second page. [expects "8 xv6 is a\n-1"]

### dstva += n

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva += n;
  }
```

- Output: `"8 xv6 is a\n-1\n8 xv6 is a\n-1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each round copies up to the end of its page, and the next page is found by a walk of its own.

### no len -= n

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell. `exec` copies the arguments of `/init` onto its stack with `copyout()`, and that copy failed or went wrong. Does each round copy at most up to the end of its page, `n = PGSIZE - (dstva - va0);` and then `if(n > len)` `n = len;`, and take `n` off `len`?

### no src += n

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"8 xv6 xv6 \n-1\n8 xv6 xv6 \n-1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Each round copies `n` bytes from `src` to `dstva`, at most up to the end of its page: `n = PGSIZE - (dstva - va0);`, then `if(n > len)` `n = len;`. Then it takes `n` off `len`, adds `n` to `src`, and goes on at the next page, `va0 + PGSIZE`. [expects "8 xv6 is a\n-1"]

### no test of pa0

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"8 xv6 is a\nscause 0x000000000000000f\nsepc=0x00000000800012da stval=0x0000000000000000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped while it copied. Does each round copy at most up to the end of its page, `PGSIZE - (dstva - va0)` bytes, to `pa0 + (dstva - va0)`, and only when `pa0` is not 0?

### a ternary

```c
  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable,
                   va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0) < len ?
      PGSIZE - (dstva - va0) : len;
    memmove((void *)(pa0 +
      (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
```

- Output: `"8 xv6 is a\n-1\n8 xv6 is a\n-1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each round copies up to the end of its page, and the next page is found by a walk of its own.

