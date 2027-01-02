<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  static struct spinlock one;
  acquire(&one);
  acquire(&tickslock);
  ticks0 = ticks;
  while(ticks - ticks0 < n)
    sleep(&ticks, &tickslock);
  release(&tickslock);
  release(&one);
  return 0;
```

- Output: `"panic: sched locks\n"` · The kernel stopped with a panic: `sched locks`.
- Request: `edb7e3c1ed4b853666751e90b14e33fd2e98a91de9aa5dea8d65eccad44d5551`

### the program to fix, unchanged

```c
  static struct spinlock one;
  acquire(&one);
  int r = fileread(f, p, n);
  release(&one);
  return r;
```

- Output: `"init: starting sh\n$ panic: sched locks\n"` · End: The kernel stopped with a panic: `sched locks`.
- Hint (panic): The kernel stopped with a panic. It says `sched locks`: the shell’s first read stopped the kernel. `acquire(&one)` takes a spin lock, and a process may not wait while it holds one, but this read waits for a key. Take a sleep lock instead: `static struct sleeplock one;`, with `acquiresleep(&one);` and `releasesleep(&one);`.

### the answer

```c
  static struct sleeplock one;
  acquiresleep(&one);
  int r = fileread(f, p, n);
  releasesleep(&one);
  return r;
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Reads still go one at a time, and a read may now wait with the lock held.

### line 1 deleted

```c
  acquiresleep(&one);
  int r = fileread(f, p, n);
  releasesleep(&one);
  return r;
```

- Did not build. Line 1. Compiler: `kernel/sysfile.c:78: error: 'one' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `one`. Check the spelling: small and large letters count.

### line 2 deleted

```c
  static struct sleeplock one;
  int r = fileread(f, p, n);
  releasesleep(&one);
  return r;
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the reads are not kept one at a time any more. Keep `one` as a sleep lock, `static struct sleeplock one;`, and take it around the read: `acquiresleep(&one);` before `fileread`, and `releasesleep(&one);` after it. (general)

### line 3 deleted

```c
  static struct sleeplock one;
  acquiresleep(&one);
  releasesleep(&one);
  return r;
```

- Did not build. Line 4. Compiler: `kernel/sysfile.c:81: error: 'r' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `r`. Check the spelling: small and large letters count.

### line 4 deleted

```c
  static struct sleeplock one;
  acquiresleep(&one);
  int r = fileread(f, p, n);
  return r;
```

- Output: `""` · End: `wc README` did not end, so the page stopped it.
- Hint (run): `wc README` did not end. A command did not end: a read waited for the sleep lock, and no one gave it back. Does each read take it once, with `acquiresleep(&one);`, and give it back once, with `releasesleep(&one);`, before it returns?

### line 5 deleted

```c
  static struct sleeplock one;
  acquiresleep(&one);
  int r = fileread(f, p, n);
  releasesleep(&one);
```

- Output: `""` · End: `wc README` did not end, so the page stopped it.
- Hint (run): `wc README` did not end. A command did not end: a read waited for the sleep lock, and no one gave it back. Does each read take it once, with `acquiresleep(&one);`, and give it back once, with `releasesleep(&one);`, before it returns?

### line 1 twice

```c
  static struct sleeplock one;
  static struct sleeplock one;
  acquiresleep(&one);
  int r = fileread(f, p, n);
  releasesleep(&one);
  return r;
```

- Did not build. Line 2. Compiler: `kernel/sysfile.c:79: error: redeclaration of 'one'`
- Hint (build): This line makes the variable `one` again, but the program already has it. Make each variable once.

### line 2 twice

```c
  static struct sleeplock one;
  acquiresleep(&one);
  acquiresleep(&one);
  int r = fileread(f, p, n);
  releasesleep(&one);
  return r;
```

- Output: `""` · End: `wc README` did not end, so the page stopped it.
- Hint (run): `wc README` did not end. A command did not end: a read waited for the sleep lock, and no one gave it back. Does each read take it once, with `acquiresleep(&one);`, and give it back once, with `releasesleep(&one);`, before it returns?

### line 3 twice

```c
  static struct sleeplock one;
  acquiresleep(&one);
  int r = fileread(f, p, n);
  int r = fileread(f, p, n);
  releasesleep(&one);
  return r;
```

- Did not build. Line 4. Compiler: `kernel/sysfile.c:81: error: redeclaration of 'r'`
- Hint (build): This line makes the variable `r` again, but the program already has it. Make each variable once.

### line 4 twice

```c
  static struct sleeplock one;
  acquiresleep(&one);
  int r = fileread(f, p, n);
  releasesleep(&one);
  releasesleep(&one);
  return r;
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Reads still go one at a time, and a read may now wait with the lock held.

### line 5 twice

```c
  static struct sleeplock one;
  acquiresleep(&one);
  int r = fileread(f, p, n);
  releasesleep(&one);
  return r;
  return r;
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Reads still go one at a time, and a read may now wait with the lock held.

### lines 1 and 2 swapped

```c
  acquiresleep(&one);
  static struct sleeplock one;
  int r = fileread(f, p, n);
  releasesleep(&one);
  return r;
```

- Did not build. Line 1. Compiler: `kernel/sysfile.c:78: error: 'one' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `one`. Check the spelling: small and large letters count.

### lines 2 and 3 swapped

```c
  static struct sleeplock one;
  int r = fileread(f, p, n);
  acquiresleep(&one);
  releasesleep(&one);
  return r;
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the reads are not kept one at a time any more. Keep `one` as a sleep lock, `static struct sleeplock one;`, and take it around the read: `acquiresleep(&one);` before `fileread`, and `releasesleep(&one);` after it. (general)

### lines 3 and 4 swapped

```c
  static struct sleeplock one;
  acquiresleep(&one);
  releasesleep(&one);
  int r = fileread(f, p, n);
  return r;
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the reads are not kept one at a time any more. Keep `one` as a sleep lock, `static struct sleeplock one;`, and take it around the read: `acquiresleep(&one);` before `fileread`, and `releasesleep(&one);` after it. (general)

### lines 4 and 5 swapped

```c
  static struct sleeplock one;
  acquiresleep(&one);
  int r = fileread(f, p, n);
  return r;
  releasesleep(&one);
```

- Output: `""` · End: `wc README` did not end, so the page stopped it.
- Hint (run): `wc README` did not end. A command did not end: a read waited for the sleep lock, and no one gave it back. Does each read take it once, with `acquiresleep(&one);`, and give it back once, with `releasesleep(&one);`, before it returns?

### only the type changed

```c
  static struct sleeplock one;
  acquire(&one);
  int r = fileread(f, p, n);
  release(&one);
  return r;
```

- Output: `"init: starting sh\n$ panic: sched locks\n"` · End: The kernel stopped with a panic: `sched locks`.
- Hint (panic): The kernel stopped with a panic. It says `sched locks`: the shell’s first read stopped the kernel. `acquire(&one)` takes a spin lock, and a process may not wait while it holds one, but this read waits for a key. Take a sleep lock instead: `static struct sleeplock one;`, with `acquiresleep(&one);` and `releasesleep(&one);`.

### the type as given

```c
  static struct spinlock one;
  acquiresleep(&one);
  int r = fileread(f, p, n);
  releasesleep(&one);
  return r;
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the reads are not kept one at a time any more. Keep `one` as a sleep lock, `static struct sleeplock one;`, and take it around the read: `acquiresleep(&one);` before `fileread`, and `releasesleep(&one);` after it. (general)

### release in place of releasesleep

```c
  static struct sleeplock one;
  acquiresleep(&one);
  int r = fileread(f, p, n);
  release(&one);
  return r;
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `release`: a spin lock was given back that was not held. `release(&one)` is for a spin lock; give back a sleep lock with `releasesleep(&one);`.

### no lock

```c
  int r = fileread(f, p, n);
  return r;
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the reads are not kept one at a time any more. Keep `one` as a sleep lock, `static struct sleeplock one;`, and take it around the read: `acquiresleep(&one);` before `fileread`, and `releasesleep(&one);` after it. (general)

### released before the read

```c
  static struct sleeplock one;
  acquiresleep(&one);
  releasesleep(&one);
  int r = fileread(f, p, n);
  return r;
```

- Output: `"45 295 2059 README\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the reads are not kept one at a time any more. Keep `one` as a sleep lock, `static struct sleeplock one;`, and take it around the read: `acquiresleep(&one);` before `fileread`, and `releasesleep(&one);` after it. (general)

### never released

```c
  static struct sleeplock one;
  acquiresleep(&one);
  int r = fileread(f, p, n);
  return r;
```

- Output: `""` · End: `wc README` did not end, so the page stopped it.
- Hint (run): `wc README` did not end. A command did not end: a read waited for the sleep lock, and no one gave it back. Does each read take it once, with `acquiresleep(&one);`, and give it back once, with `releasesleep(&one);`, before it returns?

### returned before the release

```c
  static struct sleeplock one;
  acquiresleep(&one);
  return fileread(f, p, n);
```

- Output: `""` · End: `wc README` did not end, so the page stopped it.
- Hint (run): `wc README` did not end. A command did not end: a read waited for the sleep lock, and no one gave it back. Does each read take it once, with `acquiresleep(&one);`, and give it back once, with `releasesleep(&one);`, before it returns?

