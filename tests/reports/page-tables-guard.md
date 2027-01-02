<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  sz = sz1;
  // no uvmclear() here
  sp = sz;
```

- Output: `"stored\n"` · The kernel started, and the program ran. The shell came back.
- Request: `b1a422eb3797f4c8c8b7c6b3c41ddb4e06a9878810077d24487abe01154947c9`

### the program to fix, unchanged

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 8\ntrapframe 8\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The kernel took bytes from the guard page: `walkaddr()` gave its physical address, though its entry has no U. Check the bit U, as the lines above check V. [expects "guard 0\ntrapframe 0\nstack 1\nnone 0"]

### the answer

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel now uses only the pages that the program may use itself.

### line 1 deleted

```c
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080002a2c stval=0x0bc1758d72f39024\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Do the tests of `pte == 0` and of V still stand, as they were? `walk()` gives 0 when a page of the table is missing, and an entry without V holds no address. And does `walkaddr()` give back 0, and only 0, for a page that it refuses?

### line 2 deleted

```c
  pte = walk(pagetable, va, 0);
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell, because `walkaddr()` refused pages that `init` may use. `exec` and `write` copy through it. Give back 0 only for an entry without U, `(*pte & PTE_U) == 0`, and the page’s address for the others.

### line 4 deleted

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell, because `walkaddr()` refused pages that `init` may use. `exec` and `write` copy through it. Give back 0 only for an entry without U, `(*pte & PTE_U) == 0`, and the page’s address for the others.

### line 6 deleted

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell, because `walkaddr()` refused pages that `init` may use. `exec` and `write` copy through it. Give back 0 only for an entry without U, `(*pte & PTE_U) == 0`, and the page’s address for the others.

### line 8 deleted

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  return pa;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell, because `walkaddr()` refused pages that `init` may use. `exec` and `write` copy through it. Give back 0 only for an entry without U, `(*pte & PTE_U) == 0`, and the page’s address for the others.

### line 9 deleted

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `walkaddr()` should end with `return pa;`, so that it gives back the address that it found. (general)

### line 1 twice

```c
  pte = walk(pagetable, va, 0);
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel now uses only the pages that the program may use itself.

### line 2 twice

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel now uses only the pages that the program may use itself.

### line 4 twice

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel now uses only the pages that the program may use itself.

### line 6 twice

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel now uses only the pages that the program may use itself.

### line 8 twice

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel now uses only the pages that the program may use itself.

### line 9 twice

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel now uses only the pages that the program may use itself.

### lines 1 and 2 swapped

```c
  if(pte == 0)
  pte = walk(pagetable, va, 0);
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell, because `walkaddr()` refused pages that `init` may use. `exec` and `write` copy through it. Give back 0 only for an entry without U, `(*pte & PTE_U) == 0`, and the page’s address for the others.

### lines 2 and 3 swapped

```c
  pte = walk(pagetable, va, 0);
    return 0;
  if(pte == 0)
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell, because `walkaddr()` refused pages that `init` may use. `exec` and `write` copy through it. Give back 0 only for an entry without U, `(*pte & PTE_U) == 0`, and the page’s address for the others.

### lines 4 and 5 swapped

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
    return 0;
  if((*pte & PTE_V) == 0)
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell, because `walkaddr()` refused pages that `init` may use. `exec` and `write` copy through it. Give back 0 only for an entry without U, `(*pte & PTE_U) == 0`, and the page’s address for the others.

### lines 6 and 7 swapped

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
    return 0;
  if((*pte & PTE_U) == 0)
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell, because `walkaddr()` refused pages that `init` may use. `exec` and `write` copy through it. Give back 0 only for an entry without U, `(*pte & PTE_U) == 0`, and the page’s address for the others.

### lines 8 and 9 swapped

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  return pa;
  pa = PTE2PA(*pte);
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell, because `walkaddr()` refused pages that `init` may use. `exec` and `write` copy through it. Give back 0 only for an entry without U, `(*pte & PTE_U) == 0`, and the page’s address for the others.

### U tested the wrong way

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if(*pte & PTE_U)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`: the first program, `init`, could not start the shell, because `walkaddr()` refused pages that `init` may use. `exec` and `write` copy through it. Give back 0 only for an entry without U, `(*pte & PTE_U) == 0`, and the page’s address for the others.

### W tested in place of U

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_W) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 8\ntrapframe 8\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The kernel took bytes from the guard page: `walkaddr()` gave its physical address, though its entry has no U. Check the bit U, as the lines above check V. [expects "guard 0\ntrapframe 0\nstack 1\nnone 0"]

### U tested as a number

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & 16) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel now uses only the pages that the program may use itself.

### U and V in one test

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & (PTE_V | PTE_U)) != (PTE_V | PTE_U))
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel now uses only the pages that the program may use itself.

### U tested after pa is taken

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  pa = PTE2PA(*pte);
  if((*pte & PTE_U) == 0)
    return 0;
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel now uses only the pages that the program may use itself.

### U gives back -1

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return -1;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"scause 0x000000000000000d\nsepc=0x00000000800012d2 stval=0x0000000000000ff7\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. To refuse a page, `walkaddr()` gives back 0: its callers test `pa0 == 0`. So -1 was taken for an address, and the kernel stopped when it used it. Give back 0 for an entry without U.

### no test of V

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel now uses only the pages that the program may use itself.

### no test of pte == 0

```c
  pte = walk(pagetable, va, 0);
  if((*pte & PTE_V) == 0)
    return 0;
  if((*pte & PTE_U) == 0)
    return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 0\ntrapframe 0\nstack 1\nscause 0x000000000000000d\nsepc=0x0000000080001cbc stval=0x0000000000000000\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 2 of these lines. The kernel stopped. Do the tests of `pte == 0` and of V still stand, as they were? `walk()` gives 0 when a page of the table is missing, and an entry without V holds no address. And does `walkaddr()` give back 0, and only 0, for a page that it refuses?

### U as a comment

```c
  pte = walk(pagetable, va, 0);
  if(pte == 0)
    return 0;
  if((*pte & PTE_V) == 0)
    return 0;
  // if((*pte & PTE_U) == 0)
  //   return 0;
  pa = PTE2PA(*pte);
  return pa;
```

- Output: `"guard 8\ntrapframe 8\nstack 1\nnone 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The kernel took bytes from the guard page: `walkaddr()` gave its physical address, though its entry has no U. Check the bit U, as the lines above check V. [expects "guard 0\ntrapframe 0\nstack 1\nnone 0"]

