<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
 bad:
  printf("exec failed: %d bytes",
         sz);
  printf("\n");
  if(pagetable)
    proc_freepagetable(pagetable,
                       sz);
  if(ip){
    iunlockput(ip);
    end_op();
  }
  return -1;
```

- Output: `"exec failed: 16384 bytes\nexec -1\n"` · The kernel started, and the program ran. The shell came back.
- Request: `597d06e9ae2a390ee45556335edb4bb86019e350b4224522d06d8674c00bde02`

### the program to fix, unchanged

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  p->sz = sz;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\npanic: freewalk: leaf\n"` · End: The kernel stopped with a panic: `freewalk: leaf`.
- Hint (panic): The kernel stopped with a panic. `big` printed `exec -1`, so it went on; then it ended, and xv6 stopped. `p->sz = sz;` changed `big`’s size to that of the new memory before `exec` could know that it would work. When `big` ended, xv6 freed only that many bytes of its memory, and found pages still mapped above them.

### the answer

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### line 1 deleted

```c
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### line 2 deleted

```c
  // Two pages above the program:
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### line 3 deleted

```c
  // Two pages above the program:
  // guard page, then stack
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"init: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec s"` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: `exec` failed for it. Keep the lines as xv6 has them: two pages from `PGROUNDUP(sz)`, `sp` at the top, `stackbase` one page below it, and without `p->sz = sz;`.

### line 4 deleted

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Did not build. Line 4. Compiler: `kernel/exec.c:70: error: 'sz1' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `sz1`. Check the spelling: small and large letters count.

### line 5 deleted

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Did not build. Line 5. Compiler: `kernel/exec.c:71: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 7 deleted

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"panic: freewalk: leaf\n"` · End: The kernel stopped with a panic: `freewalk: leaf`.
- Hint (panic): The kernel stopped with a panic. xv6 stopped in `freewalk()` as it freed a page table: some of its pages were still mapped, above the size it was freed with. Keep each test with its `goto bad;`, keep `sz = sz1;` right after the test of `sz1`, and change nothing of the process, `p`, here: `exec` changes it only at the end.

### line 9 deleted

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines as xv6 has them, two pages from `PGROUNDUP(sz)`, each test with its `goto bad;`, and without `p->sz = sz;`: the process changes only at the end of `exec`.

### line 10 deleted

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Did not build. Line 5. Compiler: `kernel/exec.c:76: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 12 deleted

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  stackbase = sp - PGSIZE;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines as xv6 has them, two pages from `PGROUNDUP(sz)`, each test with its `goto bad;`, and without `p->sz = sz;`: the process changes only at the end of `exec`.

### line 13 deleted

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines as xv6 has them, two pages from `PGROUNDUP(sz)`, each test with its `goto bad;`, and without `p->sz = sz;`: the process changes only at the end of `exec`.

### line 1 twice

```c
  // Two pages above the program:
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### line 2 twice

```c
  // Two pages above the program:
  // guard page, then stack
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### line 3 twice

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### line 4 twice

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Did not build. Line 5. Compiler: `kernel/exec.c:71: error: redeclaration of 'sz1'`
- Hint (build): This line makes the variable `sz1` again, but the program already has it. Make each variable once.

### line 5 twice

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Did not build. Line 5. Compiler: `kernel/exec.c:73: error: ',' expected (got ';')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 7 twice

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### line 9 twice

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### line 10 twice

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Did not build. Line 5. Compiler: `kernel/exec.c:78: error: cannot convert 'void' to 'unsigned long'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 12 twice

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### line 13 twice

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### lines 1 and 2 swapped

```c
  // guard page, then stack
  // Two pages above the program:
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### lines 2 and 3 swapped

```c
  // Two pages above the program:
  sz = PGROUNDUP(sz);
  // guard page, then stack
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### lines 3 and 4 swapped

```c
  // Two pages above the program:
  // guard page, then stack
  uint64 sz1;
  sz = PGROUNDUP(sz);
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

### lines 4 and 5 swapped

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  sz1 = uvmalloc(pagetable, sz,
  uint64 sz1;
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Did not build. Line 4. Compiler: `kernel/exec.c:70: error: 'sz1' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `sz1`. Check the spelling: small and large letters count.

### lines 5 and 6 swapped

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
                 sz + 2*PGSIZE);
  sz1 = uvmalloc(pagetable, sz,
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Did not build. Line 5. Compiler: `kernel/exec.c:71: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 7 and 8 swapped

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
    goto bad;
  if(sz1 == 0)
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"panic: freewalk: leaf\n"` · End: The kernel stopped with a panic: `freewalk: leaf`.
- Hint (panic): The kernel stopped with a panic. xv6 stopped in `freewalk()` as it freed a page table: some of its pages were still mapped, above the size it was freed with. Keep each test with its `goto bad;`, keep `sz = sz1;` right after the test of `sz1`, and change nothing of the process, `p`, here: `exec` changes it only at the end.

### lines 9 and 10 swapped

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  uvmclear(pagetable,
  sz = sz1;
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Did not build. Line 10. Compiler: `kernel/exec.c:76: error: ',' expected (got ';')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 10 and 11 swapped

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
           sz - 2*PGSIZE);
  uvmclear(pagetable,
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Did not build. Line 10. Compiler: `kernel/exec.c:76: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 12 and 13 swapped

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  stackbase = sp - PGSIZE;
  sp = sz;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines as xv6 has them, two pages from `PGROUNDUP(sz)`, each test with its `goto bad;`, and without `p->sz = sz;`: the process changes only at the end of `exec`.

### p->sz set after uvmclear

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  p->sz = sz;
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\npanic: freewalk: leaf\n"` · End: The kernel stopped with a panic: `freewalk: leaf`.
- Hint (panic): The kernel stopped with a panic. `big` printed `exec -1`, so it went on; then it ended, and xv6 stopped. `p->sz = sz;` changed `big`’s size to that of the new memory before `exec` could know that it would work. When `big` ended, xv6 freed only that many bytes of its memory, and found pages still mapped above them.

### p->sz set at the end

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
  p->sz = sz;
```

- Output: `"exec -1\npanic: freewalk: leaf\n"` · End: The kernel stopped with a panic: `freewalk: leaf`.
- Hint (panic): The kernel stopped with a panic. `big` printed `exec -1`, so it went on; then it ended, and xv6 stopped. `p->sz = sz;` changed `big`’s size to that of the new memory before `exec` could know that it would work. When `big` ended, xv6 freed only that many bytes of its memory, and found pages still mapped above them.

### one page of stack

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"init: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: starting sh\ninit: exec sh failed\ninit: start"` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: `exec` failed for it. Keep the lines as xv6 has them: two pages from `PGROUNDUP(sz)`, `sp` at the top, `stackbase` one page below it, and without `p->sz = sz;`.

### no uvmclear

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep `uvmclear(pagetable, sz - 2*PGSIZE);`: it takes U away from the guard page below the stack, so that a program that runs off its stack stops. (general)

### three pages

```c
  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 3*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
```

- Output: `"exec -1\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `exec` now changes the process only at its end, so `big` goes on whole after the failure.

