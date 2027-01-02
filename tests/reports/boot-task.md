<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: no program ran. `scheduler()` runs only a process whose state is RUNNABLE, as in lesson 9.5. Set it last in `userinit()`.

### the answer

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- PASS: Done. The first process is yours: one page with `initcode` at address 0, its registers, its directory, and the state that lets `scheduler()` run it.

### only the state, in userinit

`kernel/proc.c`:

```diff
-   // Make the rest of the first process here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0505050505050505 stval=0x0505050505050505\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 stopped at its first instruction. No line sets `epc`, so it held what its trapframe’s page held before, the byte 5 that `kalloc()` fills a page with: `sepc` shows it. Set `p->trapframe->epc` to where `initcode` starts, 0.

### only userinit, uvminit as given

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended. Its page is not in its page table, so it could not fetch its first instruction at address 0. Map it with `mappages(pagetable, 0, PGSIZE, (uint64)mem, perm)`.

### no uvminit

`kernel/proc.c`:

```diff
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended. `userinit()` never called `uvminit()`, so the process had no page at address 0, where it starts, and xv6 ended it. Call `uvminit(p->pagetable, initcode, sizeof(initcode));`.

### no sz

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended. `initcode` called `exec("/init")`, and `exec` read its arguments from the process’s memory. With no `p->sz`, the kernel takes the process to have no memory, so it refused them, and `initcode` then called `exit`. Set `p->sz = PGSIZE;`.

### sz the size of initcode

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = sizeof(initcode);
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended, because `exec("/init")` failed. `initcode`’s list of arguments ends just past its own bytes, and `exec` reads it only inside the process’s memory, the `p->sz` bytes from 0. Its memory is the whole page that `uvminit()` mapped: `p->sz = PGSIZE;`.

### sz two pages

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = 2 * PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: uvmunmap: not mapped\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `uvmunmap()`: when `exec` gave `/init` new memory, it freed the old, `p->sz` bytes from address 0, and met a page that was never mapped. `p->sz` is the size of the memory that `uvminit()` mapped: one page, `PGSIZE`.

### sz 4096

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = 4096;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- PASS: Done. The first process is yours: one page with `initcode` at address 0, its registers, its directory, and the state that lets `scheduler()` run it.

### no epc

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0505050505050505 stval=0x0505050505050505\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 stopped at its first instruction. No line sets `epc`, so it held what its trapframe’s page held before, the byte 5 that `kalloc()` fills a page with: `sepc` shows it. Set `p->trapframe->epc` to where `initcode` starts, 0.

### epc PGSIZE

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = PGSIZE;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000001000 stval=0x0000000000001000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended. `epc` is where it starts, and `initcode` is at address 0: `p->trapframe->epc = 0;`.

### epc 4

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 4;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended. `epc` is where it starts, and `initcode` is at address 0: `p->trapframe->epc = 0;`.

### no sp

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- Hint (require, general): Almost. Output is right, because `initcode` calls no function and needs no stack. Still, set `p->trapframe->sp = PGSIZE;`: a process’s `sp` must point into its memory, here at the top of its one page. (goes to kernel/proc.c)

### sp 0

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = 0;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- Hint (require, general): Almost. Output is right, because `initcode` calls no function and needs no stack. Still, set `p->trapframe->sp = PGSIZE;`: a process’s `sp` must point into its memory, here at the top of its one page. (goes to kernel/proc.c)

### sp from p->sz

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = p->sz;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- PASS: Done. The first process is yours: one page with `initcode` at address 0, its registers, its directory, and the state that lets `scheduler()` run it.

### no cwd

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nscause 0x000000000000000d\nsepc=0x0000000080005ace stval=0x0000000000000008\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `idup()`, when `/init` opened `console`. A name that does not start with `/` is looked up from the process’s directory, `p->cwd`, and the first process had none. Set `p->cwd = namei("/");` in `userinit()`.

### cwd of /init

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/init");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nscause 0x000000000000000d\nsepc=0x0000000080006bdc stval=0x0000000000000038\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped as `/init` ran. `p->cwd` is the directory that a name such as `console` is looked up from, and `namei()` here gives something else than the directory `/`. Set `p->cwd = namei("/");`.

### no state

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: no program ran. `scheduler()` runs only a process whose state is RUNNABLE, as in lesson 9.5. Set it last in `userinit()`.

### state RUNNING

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
+   p->state = RUNNING;
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: no program ran. `scheduler()` runs only a process whose state is RUNNABLE, as in lesson 9.5. Set it last in `userinit()`.

### state first

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- PASS: Done. The first process is yours: one page with `initcode` at address 0, its registers, its directory, and the state that lets `scheduler()` run it.

### no release

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquire()`: a lock was taken that was already held. Keep `release(&p->lock);` at the end of `userinit()`, as it was: `allocproc()` gives back the entry locked.

### uvminit after sz and the registers

`kernel/proc.c`:

```diff
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- PASS: Done. The first process is yours: one page with `initcode` at address 0, its registers, its directory, and the state that lets `scheduler()` run it.

### no epc and no sp

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0505050505050505 stval=0x0505050505050505\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 stopped at its first instruction. No line sets `epc`, so it held what its trapframe’s page held before, the byte 5 that `kalloc()` fills a page with: `sepc` shows it. Set `p->trapframe->epc` to where `initcode` starts, 0.

### as in xv6, with comments

`kernel/proc.c`:

```diff
+   // its one page, with initcode
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE; // one page
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- PASS: Done. The first process is yours: one page with `initcode` at address 0, its registers, its directory, and the state that lets `scheduler()` run it.

### no kalloc

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = 0;
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nscause 0x000000000000000f\nsepc=0x000000008000109a stval=0x0000000000000000\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Read the function and the line in Output, and check that line’s values: did `kalloc()` give the page, and does each field of `p` get its value?

### no memset

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended, because `exec("/init")` failed. `initcode`’s list of arguments ends with 0 just past its own bytes, in the rest of the page, and `kalloc()` gives a page full of the byte 5. Fill the whole page with zeros before you copy: `memset(mem, 0, PGSIZE)`.

### memset of initcode's bytes only

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, sz);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended, because `exec("/init")` failed. `initcode`’s list of arguments ends with 0 just past its own bytes, in the rest of the page, and `kalloc()` gives a page full of the byte 5. Fill the whole page with zeros before you copy: `memset(mem, 0, PGSIZE)`.

### memset after memmove

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
+   memset(mem, 0, PGSIZE);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x0000000000000002 pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 met an instruction that it does not have (`scause` 0x2) at address 0. `memset()` comes after `memmove()`, so it wiped out `initcode`. Fill the page with zeros first, then copy.

### no mappages

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended. Its page is not in its page table, so it could not fetch its first instruction at address 0. Map it with `mappages(pagetable, 0, PGSIZE, (uint64)mem, perm)`.

### mapped at PGSIZE

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, PGSIZE, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 starts at address 0, but its page is mapped at another address. The second argument of `mappages()` is the address in the program: 0.

### no U

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 could not fetch its first instruction. The page is mapped without U, so only the kernel may use it (lesson 8.3). Add `PTE_U`.

### no X

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 could not fetch its first instruction. The processor runs code only from a page with X. Add `PTE_X`.

### no W

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- Hint (require, general): Almost. Output is right, because `initcode` only runs its code, and the kernel reads its list of arguments for it. The program’s page still needs all four bits, `PTE_R | PTE_W | PTE_X | PTE_U`: its stack is in the same page, and a program reads its own data. (goes to kernel/vm.c)

### no R

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 could not use its page. It has W but not R, and the processor does not allow that pair: it faults at any use of such a page. Add `PTE_R`.

### only U

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 could not fetch its first instruction. The processor runs code only from a page with X. Add `PTE_X`.

### the bits as in xv6

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_W|PTE_R|PTE_X|PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- PASS: Done. The first process is yours: one page with `initcode` at address 0, its registers, its directory, and the state that lets `scheduler()` run it.

### no memmove

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x0000000000000002 pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended: its page holds no `initcode`, so it ran whatever the page held. Copy `initcode` into the page with `memmove(mem, src, sz)`.

### memmove of one page

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, PGSIZE);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended, and never became `/init`. Read `scause` and `sepc` in Output, if they are there. Does the page hold `initcode` at address 0, and zeros after it, with R, W, X and U? Is `epc` 0, and `p->sz` `PGSIZE`?

### memmove the wrong way

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(src, mem, sz);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x0000000000000002 pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended, and never became `/init`. Read `scause` and `sepc` in Output, if they are there. Does the page hold `initcode` at address 0, and zeros after it, with R, W, X and U? Is `epc` 0, and `p->sz` `PGSIZE`?

### memmove before memset

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memmove(mem, src, sz);
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x0000000000000002 pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 met an instruction that it does not have (`scause` 0x2) at address 0. `memset()` comes after `memmove()`, so it wiped out `initcode`. Fill the page with zeros first, then copy.

### the page given back

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
+   kfree(mem);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x0000000000000002 pid=1\n            sepc=0x0000000000000000 stval=0x0000000000009000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended, and never became `/init`. Read `scause` and `sepc` in Output, if they are there. Does the page hold `initcode` at address 0, and zeros after it, with R, W, X and U? Is `epc` 0, and `p->sz` `PGSIZE`?

### the bits in a variable perm

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   int perm = PTE_R | PTE_W | PTE_X | PTE_U;
+   mappages(pagetable, 0, PGSIZE, (uint64)mem, perm);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- PASS: Done. The first process is yours: one page with `initcode` at address 0, its registers, its directory, and the state that lets `scheduler()` run it.

### perm without U, and no memmove

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   int perm = PTE_R | PTE_W | PTE_X;
+   mappages(pagetable, 0, PGSIZE, (uint64)mem, perm);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 could not fetch its first instruction. The page is mapped without U, so only the kernel may use it (lesson 8.3). Add `PTE_U`.

### the bits in a variable, and no memmove

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   int perm = PTE_R | PTE_W | PTE_X | PTE_U;
+   mappages(pagetable, 0, PGSIZE, (uint64)mem, perm);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x0000000000000002 pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended: its page holds no `initcode`, so it ran whatever the page held. Copy `initcode` into the page with `memmove(mem, src, sz)`.

### no memset and no memmove

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
-   // Give the program its one page here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000ffe stval=0x0000000000001000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 ended: its page holds no `initcode`, so it ran whatever the page held. Copy `initcode` into the page with `memmove(mem, src, sz)`.

### sizes in hex

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = 0x1000;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = 0x1000;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   char *mem = kalloc();
+   memset(mem, 0, 0x1000);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- PASS: Done. The first process is yours: one page with `initcode` at address 0, its registers, its directory, and the state that lets `scheduler()` run it.

### mem declared first, as in xv6

`kernel/proc.c`:

```diff
+   uvminit(p->pagetable, initcode, sizeof(initcode));
+   p->sz = PGSIZE;
+   p->trapframe->epc = 0;
+   p->trapframe->sp = PGSIZE;
+   p->cwd = namei("/");
-   // Make the rest of the first process here.
```

`kernel/vm.c`:

```diff
+   mem = kalloc();
+   memset(mem, 0, PGSIZE);
+   mappages(pagetable, 0, PGSIZE, (uint64)mem,
+            PTE_R | PTE_W | PTE_X | PTE_U);
+   memmove(mem, src, sz);
-   // Give the program its one page here.
```

- Shown: `"hi\n"`
- PASS: Done. The first process is yours: one page with `initcode` at address 0, its registers, its directory, and the state that lets `scheduler()` run it.

