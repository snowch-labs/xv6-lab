<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"Undefined symbol: lseek. Use the xv6 functions declared in user/user.h or the documented kernel context."`
- Hint (program): The program seektest did not build. The program `seektest` calls `lseek()`, but there is no stub with that name. Add `entry("lseek");` to `user/usys.pl`.

### the answer

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- PASS: Done. The kernel can now move the position of an open file. The `read` after `lseek` started where it was put, also through the descriptor from `dup`.

### no lock

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   f->off = off;
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (require, general): Almost. Output is right, but `sys_lseek` changes `f->off` without the lock of the file’s inode. Another process with the same open file, after a `fork`, could be in `fileread` at that moment, and move the position too. Call `ilock(f->ip);` before the change and `iunlock(f->ip);` after it, as `fileread` does. (goes to kernel/sysfile.c)

### no lock, the brace on the line of sys_lseek

`kernel/sysfile.c`:

```diff
+ sys_lseek(void) {
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   f->off = off;
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (require, general): Almost. Output is right, but `sys_lseek` changes `f->off` without the lock of the file’s inode. Another process with the same open file, after a `fork`, could be in `fileread` at that moment, and move the position too. Call `ilock(f->ip);` before the change and `iunlock(f->ip);` after it, as `fileread` does. (goes to kernel/sysfile.c)

### locked, the brace on the line of sys_lseek

`kernel/sysfile.c`:

```diff
+ sys_lseek(void) {
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- PASS: Done. The kernel can now move the position of an open file. The `read` after `lseek` started where it was put, also through the descriptor from `dup`.

### the lock taken after the change

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   f->off = off;
+   ilock(f->ip);
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (require, general): Almost. Output is right, but `sys_lseek` changes `f->off` without the lock of the file’s inode. Another process with the same open file, after a `fork`, could be in `fileread` at that moment, and move the position too. Call `ilock(f->ip);` before the change and `iunlock(f->ip);` after it, as `fileread` does. (goes to kernel/sysfile.c)

### a comment with ilock( above the change, no lock

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   // no ilock(f->ip) here
+   f->off = off;
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (require, general): Almost. Output is right, but `sys_lseek` changes `f->off` without the lock of the file’s inode. Another process with the same open file, after a `fork`, could be in `fileread` at that moment, and move the position too. Call `ilock(f->ip);` before the change and `iunlock(f->ip);` after it, as `fileread` does. (goes to kernel/sysfile.c)

### locked, f->off=off with no spaces

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off=off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- PASS: Done. The kernel can now move the position of an open file. The `read` after `lseek` started where it was put, also through the descriptor from `dup`.

### no iunlock

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run, general): `seektest` did not end. The shell did not come back. Does your system call wait for something, or loop?

### ilock twice

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run, general): `seektest` did not end. The shell did not come back. Does your system call wait for something, or loop?

### no position set

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [is a]\nat 9: [ re-]\ndup: [xv6 ]\nclosed: -1\nnegative: -1\nthen: [is a]\nconsole: -1\nagain: -1\n"`
- Hint (run): Not right yet. The second `read` went on at byte 4: `lseek` did not move the position. Put `off` into `f->off`. [expects "0 [xv6 ] [xv6 ]\nat 9: [re-i]"]

### gives back 0

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 0: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (run): Not right yet. The position moved, but `lseek` should give back the new position: 0 for `lseek(fd, 0)`, and 9 for `lseek(fd, 9)`. Give back `off`. [expects "0 [xv6 ] [xv6 ]\nat 9: [re-i]"]

### no test of argfd

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   argfd(0, 0, &f);
+   argint(1, &off);
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (require, general): Almost. Output is right, but `sys_lseek` does not test what `argfd` gives back. When the descriptor is not open, `argfd` gives back -1 and does not set `f`, so `f` holds no open file. Give back -1 then, before you use `f`: `if(argfd(0, 0, &f) < 0)` and `return -1;`. (goes to kernel/sysfile.c)

### no test of off < 0

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [is a]\nconsole: -1\nagain: -1\n"`
- Hint (run): Not right yet. After `lseek(fd, -1)`, the `read` got nothing, so the position moved. A position less than 0 should leave it where it was: give back -1 before you change `f->off`. [expects "dup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1"]

### no test of the type

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: 0\nagain: 0\n"`
- Hint (run): Not right yet. `lseek(0, 0)` should give back -1: descriptor 0 is the console, a device, and it has no position. Give back -1 when `f->type` is not `FD_INODE`. [expects "dup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1"]

### the type test the wrong way

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type == FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"-1 [xv6 ] [is a]\nat -1: [ re-]\ndup: [xv6 ]\nclosed: -1\nnegative: -1\nthen: [is a]\nconsole: 0\nagain: 0\n"`
- Hint (run): Not right yet. `lseek(fd, 0)` gave back -1 for README, which is open, and the position did not move. Look at the tests in `sys_lseek`: -1 is only for a descriptor that is not open, a position less than 0, and a `f->type` that is not `FD_INODE`. [expects "0 [xv6 ] [xv6 ]\nat 9: [re-i]"]

### off <= 0

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off <= 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"-1 [xv6 ] [is a]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (run): Not right yet. `lseek(fd, 0)` gave back -1 for README, which is open, and the position did not move. Look at the tests in `sys_lseek`: -1 is only for a descriptor that is not open, a position less than 0, and a `f->type` that is not `FD_INODE`. [expects "0 [xv6 ] [xv6 ]\nat 9: [re-i]"]

### uint off

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [is a]\nconsole: -1\nagain: -1\n"`
- Hint (run): Not right yet. After `lseek(fd, -1)`, the `read` got nothing, so the position moved. A position less than 0 should leave it where it was: give back -1 before you change `f->off`. [expects "dup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1"]

### the position added, not set

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off += off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [is a]\nat 9: [ment]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (run): Not right yet. The second `read` went on at byte 4. `f->off += off` adds `off` to the position, and `lseek(fd, 0)` adds 0. Put the position at `off` with `=`. [expects "0 [xv6 ] [xv6 ]\nat 9: [re-i]"]

### the type test with FD_DEVICE

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type == FD_DEVICE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- PASS: Done. The kernel can now move the position of an open file. The `read` after `lseek` started where it was put, also through the descriptor from `dup`.

### the lock before the type test

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   ilock(f->ip);
+   if(off < 0 || f->type != FD_INODE){
+     iunlock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- PASS: Done. The kernel can now move the position of an open file. The `read` after `lseek` started where it was put, also through the descriptor from `dup`.

### argfd tested alone, argint not tested

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   argint(1, &off);
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- PASS: Done. The kernel can now move the position of an open file. The `read` after `lseek` started where it was put, also through the descriptor from `dup`.

### argfd kept in r, then tested

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   int r = argfd(0, 0, &f);
+   argint(1, &off);
+   if(r < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- PASS: Done. The kernel can now move the position of an open file. The `read` after `lseek` started where it was put, also through the descriptor from `dup`.

### a comment that names argfd, no test

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   // if argfd() fails, f is not set
+   argfd(0, 0, &f);
+   argint(1, &off);
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (require, general): Almost. Output is right, but `sys_lseek` does not test what `argfd` gives back. When the descriptor is not open, `argfd` gives back -1 and does not set `f`, so `f` holds no open file. Give back -1 then, before you use `f`: `if(argfd(0, 0, &f) < 0)` and `return -1;`. (goes to kernel/sysfile.c)

### the tests in one if

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0 || off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- PASS: Done. The kernel can now move the position of an open file. The `read` after `lseek` started where it was put, also through the descriptor from `dup`.

### the lock before the type test, no iunlock on its return

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0)
+   ilock(f->ip);
+   if(f->type != FD_INODE)
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\n"`
- Hint (run, general): `seekdup` did not end. The shell did not come back. Does your system call wait for something, or loop?

### no #define SYS_lseek

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"kernel/syscall.c:131: error: 'SYS_lseek' undeclared"`
- Hint (kernel): The kernel did not build. `SYS_lseek` is used, but `kernel/syscall.h` does not define it. Give it the next number that is free: `#define SYS_lseek 22`. (goes to kernel/syscall.c:131)

### no extern line

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"kernel/syscall.c:130: error: 'sys_lseek' undeclared"`
- Hint (kernel): The kernel did not build. `kernel/syscall.c` uses `sys_lseek` before it knows the name. Add `extern uint64 sys_lseek(void);` to the other `extern` lines above the table. (goes to kernel/syscall.c:130)

### no line in the table

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"3 seektest: unknown sys call 22\n-1 [xv6 ] [is a]\n3 seektest: unknown sys call 22\nat -1: [ re-]\n4 seekdup: unknown sys call 22\ndup: [xv6 ]\n4 seekdup: unknown sys call 22\nclosed: -1\n4 seekdup: unknown sys call 22\nnegative: -1\nthen: [is a]\n4 seekdup: unknown sys call 22\nconsole: -1\n4 seekdup: unknown sys call 22\nagain: -1\n"`
- Hint (run): Not right yet. xv6 says `unknown sys call`: the table `syscalls[]` in `kernel/syscall.c` has no function at the number that the stub put into `a7`. Add `[SYS_lseek]   sys_lseek,` to the table. [expects "0 [xv6 ] [xv6 ]\nat 9: [re-i]"]

### no sys_lseek

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"undefined reference to `sys_lseek' (syscall.o)"`
- Hint (kernel): The kernel did not link. The table in `kernel/syscall.c` names `sys_lseek`, but no file has that function. Write it in `kernel/sysfile.c`.

### no entry in usys.pl

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

- Shown: `"Undefined symbol: lseek. Use the xv6 functions declared in user/user.h or the documented kernel context."`
- Hint (program): The program seektest did not build. The program `seektest` calls `lseek()`, but there is no stub with that name. Add `entry("lseek");` to `user/usys.pl`.

### no line in user.h

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (require, general): Almost. Output is right, but `user/user.h` does not declare `lseek`. Programs know the calls from `user/user.h`: add `int lseek(int, int);` with the others. (goes to user/user.h)

### number 21, the number of close

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  21
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (require, general): Not right yet. Two calls in `kernel/syscall.h` have the same number now, so the table in `kernel/syscall.c` has one function for both, and the other call is lost. Give `SYS_lseek` a number that no other call has, such as 22. (goes to kernel/syscall.h)

### entry in usys.pl twice

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int, int);
```

`user/usys.pl`:

```diff
+ entry("lseek");
+ entry("lseek");
```

- Shown: `"user/seektest.c:24: error: assembler label 'lseek' already defined"`
- Hint (program): The program seektest did not build. `user/usys.pl` has `entry("lseek")` twice, so it would write two stubs with the same name. Keep one.

### int lseek(int fd, int off); in user.h

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek(int fd, int off);
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- PASS: Done. The kernel can now move the position of an open file. The `read` after `lseek` started where it was put, also through the descriptor from `dup`.

### int lseek(); in user.h

`kernel/sysfile.c`:

```diff
+ sys_lseek(void)
+   if(argfd(0, 0, &f) < 0 || argint(1, &off) < 0)
+   if(off < 0 || f->type != FD_INODE)
+   ilock(f->ip);
+   f->off = off;
+   iunlock(f->ip);
+   return off;
```

`kernel/syscall.h`:

```diff
+ #define SYS_lseek  22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_lseek(void);
+ [SYS_lseek]   sys_lseek,
```

`user/user.h`:

```diff
+ int lseek();
```

`user/usys.pl`:

```diff
+ entry("lseek");
```

- Shown: `"0 [xv6 ] [xv6 ]\nat 9: [re-i]\ndup: [is a]\nclosed: -1\nnegative: -1\nthen: [ re-]\nconsole: -1\nagain: -1\n"`
- Hint (require, general): Almost. Output is right, but `user/user.h` declares `lseek` without its two `int`s, so the compiler cannot check that a program gives it a descriptor and a position. Declare it as `int lseek(int, int);`. (goes to user/user.h)

