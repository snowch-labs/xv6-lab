<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"Undefined symbol: trace. Use the xv6 functions declared in user/user.h or the documented kernel context."`
- Hint (program): The program tracetest did not build. The program `tracetest` calls `trace()`, but there is no stub with that name. Add `entry("trace");` to `user/usys.pl`.

### the answer

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4\npid 5\n6: syscall 21 -> -1\n"`
- PASS: Done. Each process now has its own trace mask in the kernel, and `fork` copied it to the child, as it copies the parent’s memory. `plain`, which never asked, was not traced, and `traceclose` saw only the call that it asked for.

### only the system call, no field

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"kernel/syscall.c:143: error: field not found: tracemask"`
- Hint (kernel): The kernel did not build. `struct proc` has no field `tracemask`. Add `int tracemask;` to `struct proc` in `kernel/proc.h`. (goes to kernel/syscall.c:143)

### no field in struct proc

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"kernel/proc.c:300: error: field not found: tracemask"`
- Hint (kernel): The kernel did not build. `struct proc` has no field `tracemask`. Add `int tracemask;` to `struct proc` in `kernel/proc.h`. (goes to kernel/proc.c:300)

### fork does not copy the mask

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n3: syscall 21 -> -1\n5: syscall 11 -> 5\npid 5\n6: syscall 21 -> -1\n"`
- Hint (run): Not right yet. Process 3 was traced, but its child, process 4, was not. A child gets a copy of what its parent has only where `fork()` in `kernel/proc.c` copies it: copy `tracemask` there, as `np->tracemask = p->tracemask;`. [expects "3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4"]

### no #define SYS_trace

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"kernel/syscall.c:131: error: 'SYS_trace' undeclared"`
- Hint (kernel): The kernel did not build. `SYS_trace` is used, but `kernel/syscall.h` does not define it. Give it the next number that is free: `#define SYS_trace 22`. (goes to kernel/syscall.c:131)

### no extern line

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"kernel/syscall.c:130: error: 'sys_trace' undeclared"`
- Hint (kernel): The kernel did not build. `kernel/syscall.c` uses `sys_trace` before it knows the name. Add `extern uint64 sys_trace(void);` to the other `extern` lines above the table. (goes to kernel/syscall.c:130)

### no line in the table

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3 tracetest: unknown sys call 22\npid 5\n6 traceclose: unknown sys call 22\n"`
- Hint (run): Not right yet. xv6 says `unknown sys call 22`: the table `syscalls[]` in `kernel/syscall.c` has no function at that number. Add `[SYS_trace] sys_trace,` to the table. [expects "3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4"]

### no sys_trace

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"undefined reference to `sys_trace' (syscall.o)"`
- Hint (kernel): The kernel did not link. The table in `kernel/syscall.c` names `sys_trace`, but no file has that function. Write it in `kernel/sysproc.c`.

### no entry in usys.pl

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

- Shown: `"Undefined symbol: trace. Use the xv6 functions declared in user/user.h or the documented kernel context."`
- Hint (program): The program tracetest did not build. The program `tracetest` calls `trace()`, but there is no stub with that name. Add `entry("trace");` to `user/usys.pl`.

### no line in user.h

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4\npid 5\n6: syscall 21 -> -1\n"`
- Hint (require, general): Almost. Output is right, but `user/user.h` does not declare `trace`. Programs know the calls from `user/user.h`: add `int trace(int);` with the others. (goes to user/user.h)

### no print in syscall()

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"pid 5\n"`
- Hint (run): Not right yet. Nothing was traced. Does `sys_trace` store its argument in `myproc()->tracemask`, and does `syscall()` print the line when the call’s bit is set? [expects "3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4"]

### print before the call

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 0\n3: syscall 21 -> 99\n4: syscall 11 -> 0\npid 5\n6: syscall 21 -> 99\n"`
- Hint (run): Not right yet. The number after `->` should be what the call gave back, the process ID 3. Print the line after `p->trapframe->a0 = syscalls[num]();`, and print `p->trapframe->a0`. [expects "3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4"]

### every call printed

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask)
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 22 -> 0\n3: syscall 11 -> 3\n3: syscall 21 -> -1\n3: syscall 1 -> 4\n4: syscall 11 -> 4\n3: syscall 3 -> 4\npid 5\n6: syscall 22 -> 0\n6: syscall 11 -> 6\n6: syscall 21 -> -1\n"`
- Hint (run): Not right yet. Calls other than `getpid` (11) and `close` (21) were traced too. Print a line only when the call’s bit is set in the mask: `p->tracemask & (1 << num)`. [expects "3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4"]

### the mask in a global variable

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     extern int globalmask;
+     if(globalmask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ int globalmask;
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   globalmask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4\n5: syscall 11 -> 5\npid 5\n6: syscall 21 -> -1\n"`
- Hint (run): Not right yet. `plain` never called `trace`, and still it was traced. Either the mask is in a variable that all processes share, and it must be in `struct proc`, as `myproc()->tracemask`; or `plain` kept an old mask: xv6 gives a new process the `struct proc` of one that has ended, without clearing it, so `fork()` must set the child’s mask: `np->tracemask = p->tracemask;`. [expects "pid 5"]

### the mask not stored

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"pid 5\n"`
- Hint (run): Not right yet. Nothing was traced. Does `sys_trace` store its argument in `myproc()->tracemask`, and does `syscall()` print the line when the call’s bit is set? [expects "3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4"]

### argint into a null pointer

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, (int *)0) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"scause 0x000000000000000f\nsepc=0x00000000800054d8 stval=0x0000000000000000\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic, at line 60 of `kernel/syscall.c`. The kernel stopped inside `argint`, which `sys_trace` called: `argint` writes the argument to the address that it gets. Give it the address of an `int` of your own: `argint(0, &mask)`. (goes to kernel/syscall.c:60)

### bit num - 1

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << (num - 1)))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 22 -> 0\npid 5\n6: syscall 22 -> 0\n"`
- Hint (run): Not right yet. The bit of call `num` is `1 << num`, and `1 << (num - 1)` is the bit of the call before it. `tracetest` set bits 11 and 21, for `getpid` and `close`. [expects "3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4"]

### the field without int, a missing semicolon

`kernel/proc.h`:

```diff
+   int tracemask               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"kernel/proc.h:107: error: ',' expected (got '}')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/proc.h:107)

### number 21, the number of close

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  21
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"2: syscall 1 -> 3\n3: syscall 21 -> 0\n3: syscall 11 -> 3\n3: syscall 1 -> 4\n2: syscall 1 -> 5\npid 5\n2: syscall 1 -> 6\n6: syscall 21 -> 0\n"`
- Hint (require, general): Not right yet. Two calls in `kernel/syscall.h` have the same number now, so the table in `kernel/syscall.c` has one function for both, and the other call is lost. Give `SYS_trace` a number that no other call has, such as 22. (goes to kernel/syscall.h)

### p->pid printed, not the result

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->pid);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n3: syscall 21 -> 3\n4: syscall 11 -> 4\npid 5\n6: syscall 21 -> 6\n"`
- Hint (run): Not right yet. The number after `->` should be what the call gave back. `close(99)` gave back -1, but the line shows 3, the process ID. Print `p->trapframe->a0`, after the call. [expects "3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4"]

### both calls named by number, not the bit

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask && (num == SYS_getpid || num == SYS_close))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4\npid 5\n6: syscall 11 -> 6\n6: syscall 21 -> -1\n"`
- Hint (run): Not right yet. `traceclose` set only the bit of `close` (21), and still `getpid` (11) was traced. Print a line when the bit of the call is set in the mask, `p->tracemask & (1 << num)`, not for calls named by their numbers. [expects "6: syscall 21 -> -1"]

### getpid tested by number, not the bit

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask && num == SYS_getpid)
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n4: syscall 11 -> 4\npid 5\n6: syscall 11 -> 6\n"`
- Hint (run): Not right yet. `close` (21) was not traced, though `tracetest` set its bit. Test the bit of the call that was made: `p->tracemask & (1 << num)`, not one call by its number. [expects "3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4"]

### fork adds the mask with |=

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask |= p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4\n5: syscall 11 -> 5\npid 5\n6: syscall 21 -> -1\n"`
- Hint (run): Not right yet. `plain` never called `trace`, and still it was traced. Either the mask is in a variable that all processes share, and it must be in `struct proc`, as `myproc()->tracemask`; or `plain` kept an old mask: xv6 gives a new process the `struct proc` of one that has ended, without clearing it, so `fork()` must set the child’s mask: `np->tracemask = p->tracemask;`. [expects "pid 5"]

### int trace(); in user.h

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace();
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4\npid 5\n6: syscall 21 -> -1\n"`
- PASS: Done. Each process now has its own trace mask in the kernel, and `fork` copied it to the child, as it copies the parent’s memory. `plain`, which never asked, was not traced, and `traceclose` saw only the call that it asked for.

### int trace(uint); in user.h

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(uint);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4\npid 5\n6: syscall 21 -> -1\n"`
- PASS: Done. Each process now has its own trace mask in the kernel, and `fork` copied it to the child, as it copies the parent’s memory. `plain`, which never asked, was not traced, and `traceclose` saw only the call that it asked for.

### int trace(int mask); in user.h

`kernel/proc.h`:

```diff
+   int tracemask;               // System calls to trace
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int mask);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4\npid 5\n6: syscall 21 -> -1\n"`
- PASS: Done. Each process now has its own trace mask in the kernel, and `fork` copied it to the child, as it copies the parent’s memory. `plain`, which never asked, was not traced, and `traceclose` saw only the call that it asked for.

### the field first in struct proc

`kernel/proc.h`:

```diff
+   int tracemask;
```

`kernel/proc.c`:

```diff
+   np->tracemask = p->tracemask;
```

`kernel/syscall.h`:

```diff
+ #define SYS_trace  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_trace(void);
+ [SYS_trace]   sys_trace,
+     if(p->tracemask & (1 << num))
+       printf("%d: syscall %d -> %d\n", p->pid, num, p->trapframe->a0);
```

`kernel/sysproc.c`:

```diff
+ sys_trace(void)
+   int mask;
+   if(argint(0, &mask) < 0)
+   myproc()->tracemask = mask;
```

`user/user.h`:

```diff
+ int trace(int);
```

`user/usys.pl`:

```diff
+ entry("trace");
```

- Shown: `"3: syscall 11 -> 3\n3: syscall 21 -> -1\n4: syscall 11 -> 4\npid 5\n6: syscall 21 -> -1\n"`
- PASS: Done. Each process now has its own trace mask in the kernel, and `fork` copied it to the child, as it copies the parent’s memory. `plain`, which never asked, was not traced, and `traceclose` saw only the call that it asked for.

