<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  static struct sleeplock x, y;
  struct proc *p = myproc();
  struct sleeplock *a = &x;
  struct sleeplock *b = &y;
  if(p->pid == 4){
    a = &y;
    b = &x;
  }
  if(p->name[0] == 't'){
    acquiresleep(a);
    yield();
    acquiresleep(b);
    releasesleep(b);
    releasesleep(a);
  }
  return 0;
```

- Output: `""` · `two` did not end, so the page stopped it.
- Request: `8c63a19923412ab9192ff202460975feed7b69ae16c213f4a2e309d4b9292b16`

### the program to fix, unchanged

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    acquiresleep(&lk[from]);
    yield();
    acquiresleep(&lk[to]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `""` · End: `two` did not end, so the page stopped it.
- Hint (run): `two` did not end. Both processes waited for ever. Each takes the lock of its own `from` first, and process 3’s `from` is process 4’s `to`. Take the two locks in an order that does not depend on the move.

### the answer

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Every move now takes the lower-numbered slot first, so no two moves can wait for each other.

### line 1 deleted

```c
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Did not build. Line 11. Compiler: `kernel/sysfile.c:132: error: 'lk' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `lk`. Check the spelling: small and large letters count.

### line 2 deleted

```c
  static struct sleeplock lk[2];
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Did not build. Line 2. Compiler: `kernel/sysfile.c:123: error: 'p' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `p`. Check the spelling: small and large letters count.

### line 3 deleted

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Did not build. Line 0. Compiler: `kernel/sysfile.c:139: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 18 deleted

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  return 0;
```

- Did not build. Line 0. Compiler: `kernel/sysfile.c:145: error: function without file scope cannot be static`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it.

### line 19 deleted

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Every move now takes the lower-numbered slot first, so no two moves can wait for each other.

### line 1 twice

```c
  static struct sleeplock lk[2];
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Did not build. Line 2. Compiler: `kernel/sysfile.c:123: error: redeclaration of 'lk'`
- Hint (build): This line makes the variable `lk` again, but the program already has it. Make each variable once.

### line 2 twice

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Did not build. Line 3. Compiler: `kernel/sysfile.c:124: error: redeclaration of 'p'`
- Hint (build): This line makes the variable `p` again, but the program already has it. Make each variable once.

### line 3 twice

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Did not build. Line 0. Compiler: `kernel/sysfile.c:147: error: function without file scope cannot be static`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it.

### line 18 twice

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  }
  return 0;
```

- Did not build. Line 0. Compiler: `kernel/sysfile.c:141: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 19 twice

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
  return 0;
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Every move now takes the lower-numbered slot first, so no two moves can wait for each other.

### lines 1 and 2 swapped

```c
  struct proc *p = myproc();
  static struct sleeplock lk[2];
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Every move now takes the lower-numbered slot first, so no two moves can wait for each other.

### lines 2 and 3 swapped

```c
  static struct sleeplock lk[2];
  if(p->name[0] == 't'){
  struct proc *p = myproc();
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Did not build. Line 2. Compiler: `kernel/sysfile.c:123: error: 'p' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `p`. Check the spelling: small and large letters count.

### lines 3 and 4 swapped

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
    // 3: 0 to 1, 4: 1 to 0
  if(p->name[0] == 't'){
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Every move now takes the lower-numbered slot first, so no two moves can wait for each other.

### lines 18 and 19 swapped

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  return 0;
  }
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Every move now takes the lower-numbered slot first, so no two moves can wait for each other.

### to first, then from

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    acquiresleep(&lk[to]);
    yield();
    acquiresleep(&lk[from]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `""` · End: `two` did not end, so the page stopped it.
- Hint (run): `two` did not end. Both processes waited for ever. `to` first, then `from`, is still a different order for the two moves. Take the lower-numbered slot first, for every move.

### 0, then 1, written out

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    acquiresleep(&lk[0]);
    yield();
    acquiresleep(&lk[1]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Every move now takes the lower-numbered slot first, so no two moves can wait for each other.

### the higher first

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo < hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Every move now takes the lower-numbered slot first, so no two moves can wait for each other.

### the swap only half done

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `""` · End: `two` did not end, so the page stopped it.
- Hint (run): `two` did not end. Both processes waited for ever. Does every move take `lk[0]` before `lk[1]`, whatever its `from` and `to`?

### one order by an if and else

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    if(from < to){
      acquiresleep(&lk[from]);
      yield();
      acquiresleep(&lk[to]);
    } else {
      acquiresleep(&lk[to]);
      yield();
      acquiresleep(&lk[from]);
    }
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Every move now takes the lower-numbered slot first, so no two moves can wait for each other.

### no yield

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the move needs both slots at once. Take both locks, with `yield();` between the two `acquiresleep` calls, and give them back only after the move. (general)

### the first given back before the second

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    releasesleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the move needs both slots at once. Take both locks, with `yield();` between the two `acquiresleep` calls, and give them back only after the move. (general)

### only one lock

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    // ... the move ...
    releasesleep(&lk[to]);
    releasesleep(&lk[from]);
  }
  return 0;
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the move needs both slots at once. Take both locks, with `yield();` between the two `acquiresleep` calls, and give them back only after the move. (general)

### the releases in the other order

```c
  static struct sleeplock lk[2];
  struct proc *p = myproc();
  if(p->name[0] == 't'){
    // 3: 0 to 1, 4: 1 to 0
    int from = p->pid - 3;
    int to = 1 - from;
    int lo = from, hi = to;
    if(lo > hi){
      lo = to;
      hi = from;
    }
    acquiresleep(&lk[lo]);
    yield();
    acquiresleep(&lk[hi]);
    // ... the move ...
    releasesleep(&lk[from]);
    releasesleep(&lk[to]);
  }
  return 0;
```

- Output: `"done\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Every move now takes the lower-numbered slot first, so no two moves can wait for each other.

