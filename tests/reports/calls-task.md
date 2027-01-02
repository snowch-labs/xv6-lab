<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"Undefined symbol: getppid. Use the xv6 functions declared in user/user.h or the documented kernel context."`
- Hint (program): The program ppid did not build. The program `ppid` calls `getppid()`, but there is no stub with that name. `user/usys.pl` writes one stub for each `entry`: add `entry("getppid");`.

### the answer

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is 2\nmy pid is 4, my parent is 2\nmy pid is 6, my parent is 5\n"`
- PASS: Done. Your kernel has a new system call. `ppid` asked for it with `ecall` and its number, and your function in the table answered with the parent’s ID.

### only kernel/syscall.h changed

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

- Shown: `"Undefined symbol: getppid. Use the xv6 functions declared in user/user.h or the documented kernel context."`
- Hint (program): The program ppid did not build. The program `ppid` calls `getppid()`, but there is no stub with that name. `user/usys.pl` writes one stub for each `entry`: add `entry("getppid");`.

### no #define SYS_getppid

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"kernel/syscall.c:131: error: 'SYS_getppid' undeclared"`
- Hint (kernel): The kernel did not build. `kernel/syscall.c` uses `SYS_getppid`, but `kernel/syscall.h` does not define it. Give it the next number that is free: `#define SYS_getppid 22`. (goes to kernel/syscall.c:131)

### no extern line

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"kernel/syscall.c:130: error: 'sys_getppid' undeclared"`
- Hint (kernel): The kernel did not build. `kernel/syscall.c` uses `sys_getppid` before it knows the name. Add `extern uint64 sys_getppid(void);` to the other `extern` lines above the table. (goes to kernel/syscall.c:130)

### no line in the table

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"3 ppid: unknown sys call 22\nmy pid is 3, my parent is -1\n4 ppid: unknown sys call 22\nmy pid is 4, my parent is -1\n6 ppid: unknown sys call 22\nmy pid is 6, my parent is -1\n"`
- Hint (run): Not right yet. xv6 says `unknown sys call`: the stub ran `ecall` with the number in `a7`, but the table `syscalls[]` in `kernel/syscall.c` has no function at that number. Add `[SYS_getppid] sys_getppid,` to the table. [expects "my pid is 3, my parent is 2"]

### table and extern, no function

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"undefined reference to `sys_getppid' (syscall.o)"`
- Hint (kernel): The kernel did not link. The table in `kernel/syscall.c` names `sys_getppid`, but no file has that function. Write it in `kernel/sysproc.c`, as `sys_getpid` is written there.

### no entry in usys.pl

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

- Shown: `"Undefined symbol: getppid. Use the xv6 functions declared in user/user.h or the documented kernel context."`
- Hint (program): The program ppid did not build. The program `ppid` calls `getppid()`, but there is no stub with that name. `user/usys.pl` writes one stub for each `entry`: add `entry("getppid");`.

### no line in user.h

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is 2\nmy pid is 4, my parent is 2\nmy pid is 6, my parent is 5\n"`
- Hint (require, general): Almost. Output is right, but `user/user.h` does not declare `getppid`. Programs know the calls from `user/user.h`: add `int getppid(void);` with the others. (goes to user/user.h)

### the process’s own pid

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is 3\nmy pid is 4, my parent is 4\nmy pid is 6, my parent is 6\n"`
- Hint (run): Not right yet. `getppid` gave back the process’s own ID: `myproc()->pid` is the process itself. Its parent is `myproc()->parent`, and that has a `pid` too. [expects "my pid is 3, my parent is 2"]

### 2 typed in

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return 2;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is 2\nmy pid is 4, my parent is 2\nmy pid is 6, my parent is 2\n"`
- Hint (run): Not right yet. In the second shell `ppid` is process 6, and its parent is that shell, process 5. Does `sys_getppid` give back the `pid` of `myproc()->parent`, or a number that is typed in? [expects "my pid is 6, my parent is 5"]

### 3 typed in

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return 3;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is 3\nmy pid is 4, my parent is 3\nmy pid is 6, my parent is 3\n"`
- Hint (run, general): Not right yet. Look at what `ppid` showed. It should show exactly this: [expects "my pid is 3, my parent is 2"]

### a null pointer

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return ((struct proc *)0)->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"scause 0x000000000000000d\nsepc=0x0000000080003e18 stval=0x0000000000000038\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic, at line 29 of `kernel/sysproc.c`. The kernel stopped inside `sys_getppid`: it read from an address that it may not use. Look at the pointer that it follows. The parent is `myproc()->parent`. (goes to kernel/sysproc.c:29)

### the parent pointer, not its pid

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return (uint64)myproc()->parent;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is -2147321808\nmy pid is 4, my parent is -2147321808\nmy pid is 6, my parent is -2147321448\n"`
- Hint (run): Not right yet. That number is far too big for a process ID: it looks like an address. `myproc()->parent` is where the parent’s `struct proc` is in memory. Give back its `pid`. [expects "my pid is 3, my parent is 2"]

### a missing semicolon

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"kernel/sysproc.c:30: error: ';' expected (got '}')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:30)

### getppid spelt getpid in the table

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getpid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is 3\nmy pid is 4, my parent is 4\nmy pid is 6, my parent is 6\n"`
- Hint (run): Not right yet. The table in `kernel/syscall.c` sends `SYS_getppid` to `sys_getpid`, which gives back the process’s own ID. Name `sys_getppid` there. [expects "my pid is 3, my parent is 2"]

### number 21, the number of close

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 21
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is 2\nmy pid is 4, my parent is 2\nmy pid is 6, my parent is 5\n"`
- Hint (require, general): Not right yet. Two calls in `kernel/syscall.h` have the same number now, so the table in `kernel/syscall.c` has one function for both, and the other call is lost. Give `SYS_getppid` a number that no other call has, such as 22. (goes to kernel/syscall.h)

### number 30

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 30
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is 2\nmy pid is 4, my parent is 2\nmy pid is 6, my parent is 5\n"`
- PASS: Done. Your kernel has a new system call. `ppid` asked for it with `ecall` and its number, and your function in the table answered with the parent’s ID.

### an endless loop

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   for(;;);
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run, general): `ppid` did not end. The shell did not come back. Does your system call wait for something, or loop?

### one less than its own pid

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->pid - 1;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is 2\nmy pid is 4, my parent is 3\nmy pid is 6, my parent is 5\n"`
- Hint (run): Not right yet. In the second run `ppid` is process 4, and its parent is still the first shell, process 2. `getppid` gave 3, one less than the process’s own ID. Give back the `pid` of `myproc()->parent`. [expects "my pid is 4, my parent is 2"]

### int getppid(); in user.h, without void

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid();
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is 2\nmy pid is 4, my parent is 2\nmy pid is 6, my parent is 5\n"`
- PASS: Done. Your kernel has a new system call. `ppid` asked for it with `ecall` and its number, and your function in the table answered with the parent’s ID.

### entry ("getppid"); with a space

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry ("getppid");
```

- Shown: `"my pid is 3, my parent is 2\nmy pid is 4, my parent is 2\nmy pid is 6, my parent is 5\n"`
- PASS: Done. Your kernel has a new system call. `ppid` asked for it with `ecall` and its number, and your function in the table answered with the parent’s ID.

### entry('getppid'); with single quotes

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry('getppid');
```

- Shown: `"my pid is 3, my parent is 2\nmy pid is 4, my parent is 2\nmy pid is 6, my parent is 5\n"`
- PASS: Done. Your kernel has a new system call. `ppid` asked for it with `ecall` and its number, and your function in the table answered with the parent’s ID.

### number 0

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 0
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"3 ppid: unknown sys call 0\nmy pid is 3, my parent is -1\n4 ppid: unknown sys call 0\nmy pid is 4, my parent is -1\n6 ppid: unknown sys call 0\nmy pid is 6, my parent is -1\n"`
- Hint (run): Not right yet. xv6 says `unknown sys call 0`: `syscall()` takes numbers from 1 on, so 0 is never a system call. Give `SYS_getppid` a number that no other call has, such as 22. [expects "my pid is 3, my parent is 2"]

### a function that is in no file

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ uint64 parentpid(void);
+ sys_getppid(void)
+   return parentpid();
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"undefined reference to `parentpid' (sysproc.o)"`
- Hint (kernel, general): The kernel did not link. Each file built, but the linker could not join them. Its words below name the function or variable.

### an endless loop, and void in user.h

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   for(;;);
```

`user/user.h`:

```diff
+ void getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run, general): `ppid` did not end. The shell did not come back. Does your system call wait for something, or loop?

### number 21, with the table line before close

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 21
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is -1\nmy pid is 4, my parent is -1\nmy pid is 6, my parent is -1\n"`
- Hint (require, general): Not right yet. Two calls in `kernel/syscall.h` have the same number now, so the table in `kernel/syscall.c` has one function for both, and the other call is lost. Give `SYS_getppid` a number that no other call has, such as 22. (goes to kernel/syscall.h)

### entry("getppid") twice in usys.pl

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ int getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
+ entry("getppid");
```

- Shown: `"user/ppid.c:12: error: assembler label 'getppid' already defined"`
- Hint (program): The program ppid did not build. `user/usys.pl` has `entry("getppid")` twice, so it would write two stubs with the same name. Keep one.

### getppid in user.h as void

`kernel/syscall.h`:

```diff
+ #define SYS_getppid 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_getppid(void);
+ [SYS_getppid] sys_getppid,
```

`kernel/sysproc.c`:

```diff
+ sys_getppid(void)
+   return myproc()->parent->pid;
```

`user/user.h`:

```diff
+ void getppid(void);
```

`user/usys.pl`:

```diff
+ entry("getppid");
```

- Shown: `"my pid is 3, my parent is 9565\nmy pid is 4, my parent is 9565\nmy pid is 6, my parent is 9565\n"`
- Hint (run): Not right yet. `user/user.h` says that `getppid` gives back nothing (`void`), so `ppid` shows a number that the call did not give. Declare it as `int getppid(void);`. [expects "my pid is 3, my parent is 2"]

