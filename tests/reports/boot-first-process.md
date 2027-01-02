<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  safestrcpy(p->name, "initcode",
             sizeof(p->name));
  p->cwd = namei("/");

  // p->state = RUNNABLE: gone

  release(&p->lock);
```

- Output: `""` · The kernel did not reach the shell, so the page stopped it.
- Request: `115548252f72be5014890603b600d649736b87eb45f375be50e5789530fa3b5e`

### the program to fix, unchanged

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = PGSIZE;
  p->trapframe->sp = PGSIZE;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000001000 stval=0x0000000000001000\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. Process 1 stopped at its very first instruction: `sepc` is 0x1000, `PGSIZE`, and `scause` 0xc is an instruction that the page table does not let it fetch. Its one page runs from 0 to 0xfff. xv6 ended the process, and process 1 must never end: `panic: init exiting`. Where is `initcode`’s first instruction?

### the answer

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = 0;
  p->trapframe->sp = PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### line 1 deleted

```c
  // with, in user mode
  p->trapframe->epc = 0;
  p->trapframe->sp = PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### line 2 deleted

```c
  // the registers it starts
  p->trapframe->epc = 0;
  p->trapframe->sp = PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### line 3 deleted

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->sp = PGSIZE;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0505050505050505 stval=0x0505050505050505\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. Process 1 stopped at its first instruction: no line sets `epc`, so it held what its trapframe’s page held before, the byte 5 that `kalloc()` fills a page with: `sepc` shows it. Set `p->trapframe->epc` to where `initcode` starts.

### line 4 deleted

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = 0;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because `initcode` calls no function and needs no stack. Still, keep `p->trapframe->sp = PGSIZE;`: a process’s `sp` must point into its memory, here at the top of its one page. (general)

### line 1 twice

```c
  // the registers it starts
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = 0;
  p->trapframe->sp = PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### line 2 twice

```c
  // the registers it starts
  // with, in user mode
  // with, in user mode
  p->trapframe->epc = 0;
  p->trapframe->sp = PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### line 3 twice

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = 0;
  p->trapframe->epc = 0;
  p->trapframe->sp = PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### line 4 twice

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = 0;
  p->trapframe->sp = PGSIZE;
  p->trapframe->sp = PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### lines 1 and 2 swapped

```c
  // with, in user mode
  // the registers it starts
  p->trapframe->epc = 0;
  p->trapframe->sp = PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### lines 2 and 3 swapped

```c
  // the registers it starts
  p->trapframe->epc = 0;
  // with, in user mode
  p->trapframe->sp = PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### lines 3 and 4 swapped

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->sp = PGSIZE;
  p->trapframe->epc = 0;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### epc 4

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = 4;
  p->trapframe->sp = PGSIZE;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended. `epc` is not 0, so it did not start at `initcode`’s first instruction. Set `p->trapframe->epc = 0;`.

### epc at the last word of the page

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = PGSIZE - 4;
  p->trapframe->sp = PGSIZE;
```

- Output: `"usertrap(): unexpected scause 0x0000000000000002 pid=1\n            sepc=0x0000000000000ffc stval=0x0000000000000000\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended. `epc` is not 0, so it did not start at `initcode`’s first instruction. Set `p->trapframe->epc = 0;`.

### epc at initcode in the kernel

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc =
    (uint64)initcode;
  p->trapframe->sp = PGSIZE;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x000000008001a734 stval=0x000000008001a734\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended. `epc` is not 0, so it did not start at `initcode`’s first instruction. Set `p->trapframe->epc = 0;`.

### epc 0 written as 0x0

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = 0x0;
  p->trapframe->sp = PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### sp 0

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = 0;
  p->trapframe->sp = 0;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because `initcode` calls no function and needs no stack. Still, keep `p->trapframe->sp = PGSIZE;`: a process’s `sp` must point into its memory, here at the top of its one page. (general)

### sp 4096

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = 0;
  p->trapframe->sp = 4096;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### sp from p->sz

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = 0;
  p->trapframe->sp = p->sz;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The first process starts at the first instruction of `initcode`, which calls `exec("/init")`.

### sp in the next page

```c
  // the registers it starts
  // with, in user mode
  p->trapframe->epc = 0;
  p->trapframe->sp = 2 * PGSIZE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because `initcode` calls no function and needs no stack. Still, keep `p->trapframe->sp = PGSIZE;`: a process’s `sp` must point into its memory, here at the top of its one page. (general)

