<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
    uint64 sz1;
    sz1 = uvmalloc(pagetable, sz,
            ph.vaddr + ph.memsz);
    if(sz1 == 0)
      goto bad;
    sz = sz1;
    if(ph.vaddr % PGSIZE != 0)
      goto bad;
    if(loadseg(pagetable,
         ph.vaddr, ip, ph.off,
         ph.memsz) < 0)
      goto bad;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000001906 stval=0x7663736972000000\n"` · The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Request: `442cd1ee9dd8c5e58aae0a8a3f266283ad0c89388e44ec36c4a6149fcc842df4`

### the program to fix, unchanged

```c
    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      return 0;
    }
```

- Output: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000001906 stval=0x0505050505050505\nusertrap(): unexpected scause 0x000000000000000d pid=4\n            sepc=0x0000000000001906 stval=0x0505050505050505\nusertrap(): unexpected scause 0x000000000000000d pid=5\n            sepc=0x0000000000001906 stval=0x0505050505050505\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Hint (run): Not right yet. Process 3, the shell’s child, stopped at a load from 0x0505050505050505: the shell’s `malloc()` pointer, in its BSS, held the byte 5 that `kalloc()` fills a page with, not 0. Nothing in `uvmalloc()` sets the page’s bytes. [expects "hi"]

### the answer

```c
    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      return 0;
    }
    memset(mem, 0, PGSIZE);
```

- Output: `"hi\nBSS byte=0\nzeros 4096\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each new page now holds zeros, and so does the BSS of every program.

### half the page

```c
    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      return 0;
    }
    memset(mem, 0, PGSIZE / 2);
```

- Output: `"hi\nBSS byte=0\nzeros 2048\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Some bytes of a page that `sbrk` gave are not 0: `uvmalloc()` must set all 4096 bytes of each new page to 0. [expects "zeros 4096"]

### the byte 1

```c
    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      return 0;
    }
    memset(mem, 1, PGSIZE);
```

- Output: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000001906 stval=0x0101010101010101\nusertrap(): unexpected scause 0x000000000000000d pid=4\n            sepc=0x0000000000001906 stval=0x0101010101010101\nusertrap(): unexpected scause 0x000000000000000d pid=5\n            sepc=0x0000000000001906 stval=0x0101010101010101\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Hint (run): Not right yet. A process stopped with a fault. Does each new page get `memset(mem, 0, PGSIZE);` after `kalloc()`, and only when `mem` is not 0? [expects "hi"]

### sizeof(mem) bytes

```c
    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      return 0;
    }
    memset(mem, 0, sizeof(mem));
```

- Output: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000001906 stval=0x0505050505050505\nusertrap(): unexpected scause 0x000000000000000d pid=4\n            sepc=0x0000000000001906 stval=0x0505050505050505\nusertrap(): unexpected scause 0x000000000000000d pid=5\n            sepc=0x0000000000001906 stval=0x0505050505050505\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Hint (run): Not right yet. Some bytes of a new page still hold 5, the byte that `kalloc()` fills a page with. Set all 4096 bytes to 0: `memset(mem, 0, PGSIZE);`. [expects "hi"]

### before the test of 0

```c
    mem = kalloc();
    memset(mem, 0, PGSIZE);
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      return 0;
    }
```

- Output: `"hi\nBSS byte=0\nzeros 4096\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `memset()` comes before the test of `mem == 0`. When no memory is left, `kalloc()` gives back 0, and `memset()` would write over address 0. Set the page to zeros after the test. (general)

### 4096 written out

```c
    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      return 0;
    }
    memset(mem, 0, 4096);
```

- Output: `"hi\nBSS byte=0\nzeros 4096\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each new page now holds zeros, and so does the BSS of every program.

### no test of 0

```c
    mem = kalloc();
    memset(mem, 0, PGSIZE);
```

- Output: `"hi\nBSS byte=0\nzeros 4096\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the test as xv6 has it: when no memory is left, `kalloc()` gives back 0, and `uvmalloc()` gives back what it made and returns 0. (general)

### no return in the test

```c
    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
    }
    memset(mem, 0, PGSIZE);
```

- Output: `"hi\nBSS byte=0\nzeros 4096\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the test as xv6 has it: when no memory is left, `kalloc()` gives back 0, and `uvmalloc()` gives back what it made and returns 0. (general)

### memset inside the test of 0

```c
    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      memset(mem, 0, PGSIZE);
      return 0;
    }
```

- Output: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000001906 stval=0x0505050505050505\nusertrap(): unexpected scause 0x000000000000000d pid=4\n            sepc=0x0000000000001906 stval=0x0505050505050505\nusertrap(): unexpected scause 0x000000000000000d pid=5\n            sepc=0x0000000000001906 stval=0x0505050505050505\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Hint (run): Not right yet. The new pages still hold the byte 5: `memset()` is inside the test of `mem == 0`, so it runs only when there is no page. Put it after the test’s `}`. [expects "hi"]

### a loop of zeros

```c
    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      return 0;
    }
    for(int i = 0; i < PGSIZE; i++)
      mem[i] = 0;
```

- Output: `"hi\nBSS byte=0\nzeros 4096\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each new page now holds zeros, and so does the BSS of every program.

### the byte as a character

```c
    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      return 0;
    }
    memset(mem, '\0', PGSIZE);
```

- Output: `"hi\nBSS byte=0\nzeros 4096\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each new page now holds zeros, and so does the BSS of every program.

### with a cast

```c
    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a,
                 oldsz);
      return 0;
    }
    memset((char *)mem, 0, PGSIZE);
```

- Output: `"hi\nBSS byte=0\nzeros 4096\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each new page now holds zeros, and so does the BSS of every program.

