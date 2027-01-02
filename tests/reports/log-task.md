<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"write2 failed\nwrite2 failed\n\nxv6 kernel is booting\n\ninit: starting sh\nwrite2 failed\n\nxv6 kernel is booting\n\ninit: starting sh\n-1\n-1\n-1\n-1\nwrite2 failed\n\nxv6 kernel is booting\n\ninit: starting sh\n"`
- Hint (run): Not right yet. `pair` says `write2 failed`: it did not give back `n`. Give back `n` when both `writei` calls wrote `n` bytes.

### the answer

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- PASS: Done. Both files now change in one transaction: the power going off leaves both new, or both old, never one of each.

### two transactions

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\nnewold\nxv6 kernel is booting\n\ninit: starting sh\ntwoold2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (run): Not right yet. One file changed and the other did not: the power went off between two transactions. Is there exactly one `begin_op()` before both writes, and one `end_op()` after both? [expects "oldold"]

### filewrite twice

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   if(filewrite(f1, p, n) != n)
+   return filewrite(f2, p, n);
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\nnewold\nxv6 kernel is booting\n\ninit: starting sh\ntwoold2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (run): Not right yet. One file changed and the other did not: the power went off between two transactions. `filewrite` is a whole operation of its own, with its own `begin_op()` and `end_op()`. Use one `begin_op()`, `writei` for each file, and one `end_op()`. [expects "oldold"]

### no limit

`kernel/sysfile.c`:

```diff
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n1025\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (run): Not right yet. `more` got 1025 back. Give back -1 for more than 1024 bytes, before `begin_op()`: one operation has room for 10 blocks. [expects "2\n2\n1024\n-1"]

### the limit at 1025

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE + 1)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n1025\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (run): Not right yet. `more` got 1025 back. Give back -1 for more than 1024 bytes, before `begin_op()`: one operation has room for 10 blocks. [expects "2\n2\n1024\n-1"]

### the limit with >=

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n >= BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n-1\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (run): Not right yet. `more` got -1 for 1024 bytes. 1024, `BSIZE`, is allowed; only more than that, or less than 0, gives -1. [expects "2\n2\n1024\n-1"]

### the limit after begin_op (the operation never ends)

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo"`
- Hint (run): Not right yet. `pair end` was lost when the power went off at the shell: its transaction never committed. Does every way out of `sys_write2` after `begin_op()` pass through `end_op()`? Give back -1 for a bad `n` before `begin_op()`. [expects "endend"]

### no begin_op

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"panic: log_write outside of trans\n"`
- Hint (panic): The kernel stopped with a panic. It says `log_write outside of trans`: `writei` changed a block outside an operation. Call `begin_op()` before the first `writei`, and `end_op()` after the last.

### no end_op

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold"`
- Hint (run): `pair new` did not end. A command did not end. Does every `begin_op()` have its `end_op()`, and every `ilock` its `iunlock`, on every way out of `sys_write2`? A `return` between them leaves the operation or the lock held.

### the second file not unlocked

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold"`
- Hint (run): `pair new` did not end. A command did not end. Does every `begin_op()` have its `end_op()`, and every `ilock` its `iunlock`, on every way out of `sys_write2`? A `return` between them leaves the operation or the lock held.

### the first file locked twice

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f1->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"panic: iunlock\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped: a lock was let go that was not held, or kept too long. Does each `ilock(f->ip)` have one `iunlock(f->ip)` for the same file, after its `writei`?

### the positions not moved

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\ncdcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (run): Not right yet. `cat c d` shows only the second write: it wrote over the first. Move each file’s position on by the bytes written, `f->off += r`, so that the next write starts where this one ended. [expects "abcdabcd"]

### both writes at the first file’s position

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f1->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"write2 failed\nold\nxv6 kernel is booting\n\ninit: starting sh\nnew\nxv6 kernel is booting\n\ninit: starting sh\ntwo-1\n-1\n-1\n-1\nabcdwrite2 failed\n\nxv6 kernel is booting\n\ninit: starting sh\nend"`
- Hint (run): Not right yet. `pair` says `write2 failed`: it did not give back `n`. Give back `n` when both `writei` calls wrote `n` bytes.

### returns 0

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"write2 failed\noldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo0\n0\n0\n-1\nabcdabcdwrite2 failed\n\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (run): Not right yet. `pair` says `write2 failed`: it did not give back `n`. Give back `n` when both `writei` calls wrote `n` bytes.

### only the first file

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   int r2 = n;
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"old\nxv6 kernel is booting\n\ninit: starting sh\nnew\nxv6 kernel is booting\n\ninit: starting sh\ntwo2\n2\n1024\n-1\nabcd\nxv6 kernel is booting\n\ninit: starting sh\nend"`
- Hint (run): Not right yet. `cat a b` shows one word: one of the files stayed empty. Does `sys_write2` write both files, `f1` and then `f2`, each with its own `writei`? [expects "oldold"]

### no inode locks

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (require, general): Almost. Output is right, but a `writei` runs without the lock of its own inode. Another process may use the same file at the same time: before each write, lock that file’s inode, `ilock(f->ip)` for `writei(f->ip, ...)`, and let go after the write, `iunlock(f->ip)`. (goes to kernel/sysfile.c)

### the second file not locked

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (require, general): Almost. Output is right, but a `writei` runs without the lock of its own inode. Another process may use the same file at the same time: before each write, lock that file’s inode, `ilock(f->ip)` for `writei(f->ip, ...)`, and let go after the write, `iunlock(f->ip)`. (goes to kernel/sysfile.c)

### one writei in a loop (right)

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   struct file *fs[2] = {f1, f2};
+   int ok = 1;
+   for(int i = 0; i < 2; i++){
+     struct file *f = fs[i];
+     ilock(f->ip);
+     int r = writei(f->ip, 1, p,
+       f->off, n);
+     if(r > 0)
+       f->off += r;
+     iunlock(f->ip);
+     if(r != n)
+       ok = 0;
+   if(!ok)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- PASS: Done. Both files now change in one transaction: the power going off leaves both new, or both old, never one of each.

### the second write under the first file’s lock

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f1->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f1->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (require, general): Almost. Output is right, but a `writei` runs without the lock of its own inode. Another process may use the same file at the same time: before each write, lock that file’s inode, `ilock(f->ip)` for `writei(f->ip, ...)`, and let go after the write, `iunlock(f->ip)`. (goes to kernel/sysfile.c)

### one lock around both writes

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f1->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (require, general): Almost. Output is right, but a `writei` runs without the lock of its own inode. Another process may use the same file at the same time: before each write, lock that file’s inode, `ilock(f->ip)` for `writei(f->ip, ...)`, and let go after the write, `iunlock(f->ip)`. (goes to kernel/sysfile.c)

### an early end_op on an error (right)

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   if(r1 != n){
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- PASS: Done. Both files now change in one transaction: the power going off leaves both new, or both old, never one of each.

### locals for the inodes (right)

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   struct inode *ip1 = f1->ip, *ip2 = f2->ip;
+   ilock(ip1);
+   int r1 = writei(ip1, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(ip1);
+   ilock(ip2);
+   int r2 = writei(ip2, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(ip2);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- PASS: Done. Both files now change in one transaction: the power going off leaves both new, or both old, never one of each.

### one local reused (right)

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ip = f1->ip;
+   int r1 = writei(ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   ip = f2->ip;
+   int r2 = writei(ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- PASS: Done. Both files now change in one transaction: the power going off leaves both new, or both old, never one of each.

### the inode spaced differently in the lock and the write (right)

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1 -> ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock( f1 ->ip );
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- PASS: Done. Both files now change in one transaction: the power going off leaves both new, or both old, never one of each.

### the second write under the first file’s lock, spaced

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 1, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f1 -> ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f1 -> ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"oldold\nxv6 kernel is booting\n\ninit: starting sh\noldold\nxv6 kernel is booting\n\ninit: starting sh\ntwotwo2\n2\n1024\n-1\nabcdabcd\nxv6 kernel is booting\n\ninit: starting sh\nendend"`
- Hint (require, general): Almost. Output is right, but a `writei` runs without the lock of its own inode. Another process may use the same file at the same time: before each write, lock that file’s inode, `ilock(f->ip)` for `writei(f->ip, ...)`, and let go after the write, `iunlock(f->ip)`. (goes to kernel/sysfile.c)

### user_src 0

`kernel/sysfile.c`:

```diff
+   if(n < 0 || n > BSIZE)
+   ilock(f1->ip);
+   int r1 = writei(f1->ip, 0, p,
+     f1->off, n);
+   if(r1 > 0)
+     f1->off += r1;
+   iunlock(f1->ip);
+   ilock(f2->ip);
+   int r2 = writei(f2->ip, 1, p,
+     f2->off, n);
+   if(r2 > 0)
+     f2->off += r2;
+   iunlock(f2->ip);
+   if(r1 != n || r2 != n)
+   return n;
-   // Write n bytes from p to both
-   // files, in one transaction.
```

- Shown: `"scause 0x000000000000000d\nsepc=0x00000000800012d2 stval=0x0000000000005fe0\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic. The kernel read an address that it does not map: `writei` with 0 takes `p` as an address of the kernel’s memory. Pass 1: `p` is an address of the program’s memory.

