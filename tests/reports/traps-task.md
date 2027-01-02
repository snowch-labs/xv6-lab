<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"Undefined symbol: trapcount. Use the xv6 functions declared in user/user.h or the documented kernel context."`
- Hint (program): The program tc did not build. The program `tc` calls `trapcount()`, but there is no stub with that name. Add `entry("trapcount");` to `user/usys.pl`.

### the answer

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother -1\ncalls 3\nchild 1 0\nloop 3 1\nother -1\n"`
- PASS: Done. Each process counts its own way into the kernel, by the cause: `usertrap()` adds to the count that `scause` names, and `trapcount` reads its argument from the saved `a0` and gives the count back there.

### no counts in struct proc

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"kernel/proc.c:116: error: field not found: calls"`
- Hint (kernel): The kernel did not build. `struct proc` has no field with that name. Add the two counts to `struct proc` in `kernel/proc.h`, such as `int calls;` and `int intrs;`, and use the same names everywhere. (goes to kernel/proc.c:116)

### no reset in allocproc

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother -1\ncalls 3\nchild 25 2\nloop 3 1\nother -1\n"`
- Hint (run): Not right yet. The child’s count did not start at 0. Is the count in a variable that all processes share? It must be in `struct proc`. Or the child kept a count from before: xv6 gives a new process the `struct proc` of one that has ended, and `fork()` copies some fields. Set both counts to 0 in `allocproc()` in `kernel/proc.c`, and do not copy them in `fork()`. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### fork copies the counts, no reset

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   np->calls = p->calls;
+   np->intrs = p->intrs;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 50 0\nloop 3 1\nother -1\ncalls 3\nchild 57 0\nloop 3 1\nother -1\n"`
- Hint (run): Not right yet. The child’s count did not start at 0. Is the count in a variable that all processes share? It must be in `struct proc`. Or the child kept a count from before: xv6 gives a new process the `struct proc` of one that has ended, and `fork()` copies some fields. Set both counts to 0 in `allocproc()` in `kernel/proc.c`, and do not copy them in `fork()`. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### fork copies the counts, after the reset

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
+   np->calls = p->calls;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 50 0\nloop 3 1\nother -1\ncalls 3\nchild 57 0\nloop 3 1\nother -1\n"`
- Hint (run): Not right yet. The child’s count did not start at 0. Is the count in a variable that all processes share? It must be in `struct proc`. Or the child kept a count from before: xv6 gives a new process the `struct proc` of one that has ended, and `fork()` copies some fields. Set both counts to 0 in `allocproc()` in `kernel/proc.c`, and do not copy them in `fork()`. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### the reset in freeproc

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother -1\ncalls 3\nchild 1 0\nloop 3 1\nother -1\n"`
- PASS: Done. Each process counts its own way into the kernel, by the cause: `usertrap()` adds to the count that `scause` names, and `trapcount` reads its argument from the saved `a0` and gives the count back there.

### calls not counted

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 0\nchild 0 0\nloop 0 1\nother -1\ncalls 0\nchild 0 0\nloop 0 1\nother -1\n"`
- Hint (run): Not right yet. `calls 0`: no call was counted between `a` and `b`. Count each system call in `usertrap()`, in the branch where `scause` is 8, in the `struct proc` of the process that came in. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### interrupts not counted

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 0\nother -1\ncalls 3\nchild 1 0\nloop 3 0\nother -1\n"`
- Hint (run): Not right yet. The last number of `loop` is 0: no interrupt was counted while the loop ran. Count it in `usertrap()`, in the branch where `devintr()` gave back a number that is not 0. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### calls counted twice

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 6\nchild 2 0\nloop 6 1\nother -1\ncalls 6\nchild 2 0\nloop 6 1\nother -1\n"`
- Hint (run): Not right yet. Three calls came between `a` and `b`, the `trapcount` call of line 10 too. Does the kernel add 1 for each system call, once, in the branch where `scause` is 8? [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### calls counted in syscall()

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
+   p->calls++;
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother -1\ncalls 3\nchild 1 0\nloop 3 1\nother -1\n"`
- PASS: Done. Each process counts its own way into the kernel, by the cause: `usertrap()` adds to the count that `scause` names, and `trapcount` reads its argument from the saved `a0` and gives the count back there.

### every trap counted as a call

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+   p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 5 1\nother -1\ncalls 3\nchild 1 0\nloop 4 1\nother -1\n"`
- Hint (run): Not right yet. While the loop ran, only the three `trapcount` calls should count as calls, but more were counted. Is an interrupt counted as a call? Count a call only in the branch where `scause` is 8. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### interrupts counted for the timer only

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     if(which_dev == 2)
+       p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother -1\ncalls 3\nchild 1 0\nloop 3 1\nother -1\n"`
- PASS: Done. Each process counts its own way into the kernel, by the cause: `usertrap()` adds to the count that `scause` names, and `trapcount` reads its argument from the saved `a0` and gives the count back there.

### the counts swapped

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->intrs;
+   if(which == 1)
+     return myproc()->calls;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 0\nchild 0 2\nloop 2 1\nother -1\ncalls 0\nchild 0 2\nloop 1 1\nother -1\n"`
- Hint (run): Not right yet. The two counts look swapped. `trapcount(0)` saw no calls, but the child’s `trapcount(1)` was not 0 at its very start, which only its count of calls can be. Look at which count `sys_trapcount` gives back for each `which`. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### no -1 for another which

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   return myproc()->intrs;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother 0\ncalls 3\nchild 1 0\nloop 3 1\nother 0\n"`
- Hint (run): Not right yet. `trapcount(2)` should give back -1: there is no count 2. Give back -1 for any `which` other than 0 and 1. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### the counts in global variables

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     { extern int allcalls; allcalls++; }
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ int allcalls;
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return allcalls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 53 0\nloop 3 1\nother -1\ncalls 3\nchild 111 0\nloop 4 1\nother -1\n"`
- Hint (run): Not right yet. The child’s count did not start at 0. Is the count in a variable that all processes share? It must be in `struct proc`. Or the child kept a count from before: xv6 gives a new process the `struct proc` of one that has ended, and `fork()` copies some fields. Set both counts to 0 in `allocproc()` in `kernel/proc.c`, and do not copy them in `fork()`. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### argint into a null pointer

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, (int *)0) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"scause 0x000000000000000f\nsepc=0x0000000080005520 stval=0x0000000000000000\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic, at line 60 of `kernel/syscall.c`. The kernel stopped inside `argint`, which `sys_trapcount` called: `argint` writes the argument to the address that it gets. Give it the address of an `int` of your own: `argint(0, &which)`. (goes to kernel/syscall.c:60)

### no #define SYS_trapcount

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"kernel/syscall.c:131: error: 'SYS_trapcount' undeclared"`
- Hint (kernel): The kernel did not build. `SYS_trapcount` is used, but `kernel/syscall.h` does not define it. Give it the next number that is free: `#define SYS_trapcount 22`. (goes to kernel/syscall.c:131)

### no extern line

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"kernel/syscall.c:130: error: 'sys_trapcount' undeclared"`
- Hint (kernel): The kernel did not build. `kernel/syscall.c` uses `sys_trapcount` before it knows the name. Add `extern uint64 sys_trapcount(void);` to the other `extern` lines above the table. (goes to kernel/syscall.c:130)

### no line in the table

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"3 tc: unknown sys call 22\n3 tc: unknown sys call 22\ncalls 0\n4 tc: unknown sys call 22\n4 tc: unknown sys call 22\n4 tc: unknown sys call 22\n4 tc: unknown sys call 22\nchild -1 -1\nloop 0 0\n3 tc: unknown sys call 22\nother -1\n5 tc: unknown sys call 22\n5 tc: unknown sys call 22\ncalls 0\n6 tc: unknown sys call 22\n6 tc: unknown sys call 22\n6 tc: unknown sys call 22\n6 tc: unknown sys call 22\nchild -1 -1\nloop 0 0\n5 tc: unknown sys call 22\nother -1\n"`
- Hint (run): Not right yet. xv6 says `unknown sys call`: the table `syscalls[]` in `kernel/syscall.c` has no function at the number that the stub put into `a7`. Add `[SYS_trapcount] sys_trapcount,` to the table. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### no sys_trapcount

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"undefined reference to `sys_trapcount' (syscall.o)"`
- Hint (kernel): The kernel did not link. The table in `kernel/syscall.c` names `sys_trapcount`, but no file has that function. Write it in `kernel/sysproc.c`.

### no entry in usys.pl

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

- Shown: `"Undefined symbol: trapcount. Use the xv6 functions declared in user/user.h or the documented kernel context."`
- Hint (program): The program tc did not build. The program `tc` calls `trapcount()`, but there is no stub with that name. Add `entry("trapcount");` to `user/usys.pl`.

### no line in user.h

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother -1\ncalls 3\nchild 1 0\nloop 3 1\nother -1\n"`
- Hint (require, general): Almost. Output is right, but `user/user.h` does not declare `trapcount`. Programs know the calls from `user/user.h`: add `int trapcount(int);` with the others. (goes to user/user.h)

### number 21, the number of close

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 21
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother -1\ncalls 3\nchild 1 0\nloop 3 1\nother -1\n"`
- Hint (require, general): Not right yet. Two calls in `kernel/syscall.h` have the same number now, so the table in `kernel/syscall.c` has one function for both, and the other call is lost. Give `SYS_trapcount` a number that no other call has, such as 22. (goes to kernel/syscall.h)

### int trapcount(int which); in user.h

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int which);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother -1\ncalls 3\nchild 1 0\nloop 3 1\nother -1\n"`
- PASS: Done. Each process counts its own way into the kernel, by the cause: `usertrap()` adds to the count that `scause` names, and `trapcount` reads its argument from the saved `a0` and gives the count back there.

### the reset of calls only

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother -1\ncalls 3\nchild 1 2\nloop 3 1\nother -1\n"`
- Hint (run): Not right yet. The child’s count of interrupts did not start at 0. A process of this run got the `struct proc` of one that has ended, with its counts. Set both counts to 0 in `allocproc()` in `kernel/proc.c`, and do not copy them in `fork()`. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### p->calls += 1

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls += 1;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother -1\ncalls 3\nchild 1 0\nloop 3 1\nother -1\n"`
- PASS: Done. Each process counts its own way into the kernel, by the cause: `usertrap()` adds to the count that `scause` names, and `trapcount` reads its argument from the saved `a0` and gives the count back there.

### the reset of interrupts only

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 1 0\nloop 3 1\nother -1\ncalls 3\nchild 25 0\nloop 3 1\nother -1\n"`
- Hint (run): Not right yet. The child’s count did not start at 0. Is the count in a variable that all processes share? It must be in `struct proc`. Or the child kept a count from before: xv6 gives a new process the `struct proc` of one that has ended, and `fork()` copies some fields. Set both counts to 0 in `allocproc()` in `kernel/proc.c`, and do not copy them in `fork()`. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

### calls counted after syscall()

`kernel/proc.h`:

```diff
+   int calls;                   // System calls made
+   int intrs;                   // Interrupts from user mode
```

`kernel/trap.c`:

```diff
+     p->calls++;
+     p->intrs++;
```

`kernel/proc.c`:

```diff
+   p->calls = 0;
+   p->intrs = 0;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trapcount 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trapcount(void);
+ [SYS_trapcount] sys_trapcount,
```

`kernel/sysproc.c`:

```diff
+ sys_trapcount(void)
+   int which;
+   if(argint(0, &which) < 0)
+   if(which == 0)
+     return myproc()->calls;
+   if(which == 1)
+     return myproc()->intrs;
+   return -1;
```

`user/user.h`:

```diff
+ int trapcount(int);
```

`user/usys.pl`:

```diff
+ entry("trapcount");
```

- Shown: `"calls 3\nchild 0 0\nloop 3 1\nother -1\ncalls 3\nchild 0 0\nloop 3 1\nother -1\n"`
- Hint (run): Not right yet. The child’s first `trapcount(0)` gave back 0: it did not count itself. A call should count when it comes in: add 1 in `usertrap()`, in the branch where `scause` is 8, before `syscall()` runs the call. [expects "calls 3\nchild 1 0\nloop 3 1\nother -1"]

