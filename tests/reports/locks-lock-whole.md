<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  static int a, b, seen;
  if(a != b)
    seen++;
  a++;
  // some work: a loop that
  // only takes time
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  return myproc()->pid;
```

- Output: `"seen 58\n"` · The kernel started, and the program ran. The shell came back.
- Request: `9ff95e8b119eab1bfd908cf0ea02b95da6d545314df3ae115227a09068333a09`

### the program to fix, unchanged

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  release(&lk);
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  acquire(&lk);
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 58\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Calls still found `a` and `b` not equal. The code lets go of the lock between `a++` and `b++`, so a call stopped in the work leaves the change half done for the other process to see. [expects "seen 0"]

### the answer

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock is held across the whole change, so no call finds it half done.

### line 1 deleted

```c
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Did not build. Line 2. Compiler: `kernel/sysproc.c:24: error: 'lk' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `lk`. Check the spelling: small and large letters count.

### line 2 deleted

```c
  static struct spinlock lk;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Did not build. Line 3. Compiler: `kernel/sysproc.c:25: error: 'a' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `a`. Check the spelling: small and large letters count.

### line 3 deleted

```c
  static struct spinlock lk;
  static int a, b, seen;
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `release`: the lock was given back while it was not held. Each `release(&lk);` must come after an `acquire(&lk);`.

### line 4 deleted

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 100\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `seen` counts more than the calls that found `a` and `b` not equal. Keep the test `if(a != b)` before `seen++;`. [expects "seen 0"]

### line 6 deleted

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `""` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Nothing was printed. The `printf` runs when `a` is 100, after the hundredth call. Keep `a++` once in each call, and the `printf`. [expects "seen 0"]

### line 7 deleted

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Did not build. Line 7. Compiler: `kernel/sysproc.c:29: error: 'i' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `i`. Check the spelling: small and large letters count.

### line 10 deleted

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 99\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `b` never changes, so every call finds `a` and `b` not equal. Keep `b++;`, after the work. [expects "seen 0"]

### line 11 deleted

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\nseen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Look at what `two` showed. It should show exactly this: [expects "seen 0"] (general)

### line 13 deleted

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  return myproc()->pid;
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire`: the lock was taken while it was already held. Each `acquire(&lk);` needs a `release(&lk);` before the next one.

### line 14 deleted

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock is held across the whole change, so no call finds it half done.

### line 1 twice

```c
  static struct spinlock lk;
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Did not build. Line 2. Compiler: `kernel/sysproc.c:24: error: redeclaration of 'lk'`
- Hint (build): This line makes the variable `lk` again, but the program already has it. Make each variable once.

### line 2 twice

```c
  static struct spinlock lk;
  static int a, b, seen;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Did not build. Line 3. Compiler: `kernel/sysproc.c:25: error: redeclaration of 'a'`
- Hint (build): This line makes the variable `a` again, but the program already has it. Make each variable once.

### line 3 twice

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire`: the lock was taken while it was already held. Each `acquire(&lk);` needs a `release(&lk);` before the next one.

### line 4 twice

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock is held across the whole change, so no call finds it half done.

### line 6 twice

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 49\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Calls still found `a` and `b` not equal. Is the lock held from the test `a != b` to `b++`, without a `release` between? And does each call add 1 to `a` and to `b`, once each? [expects "seen 0"]

### line 7 twice

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Did not build. Line 7. Compiler: `kernel/sysproc.c:30: error: expression expected before 'for'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 10 twice

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 99\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Calls still found `a` and `b` not equal. Is the lock held from the test `a != b` to `b++`, without a `release` between? And does each call add 1 to `a` and to `b`, once each? [expects "seen 0"]

### line 11 twice

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock is held across the whole change, so no call finds it half done.

### line 13 twice

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  release(&lk);
  return myproc()->pid;
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `release`: the lock was given back while it was not held. Each `release(&lk);` must come after an `acquire(&lk);`.

### line 14 twice

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock is held across the whole change, so no call finds it half done.

### lines 1 and 2 swapped

```c
  static int a, b, seen;
  static struct spinlock lk;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock is held across the whole change, so no call finds it half done.

### lines 2 and 3 swapped

```c
  static struct spinlock lk;
  acquire(&lk);
  static int a, b, seen;
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock is held across the whole change, so no call finds it half done.

### lines 3 and 4 swapped

```c
  static struct spinlock lk;
  static int a, b, seen;
  if(a != b)
  acquire(&lk);
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `release`: the lock was given back while it was not held. Each `release(&lk);` must come after an `acquire(&lk);`.

### lines 4 and 5 swapped

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
    seen++;
  if(a != b)
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `""` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Nothing was printed. The `printf` runs when `a` is 100, after the hundredth call. Keep `a++` once in each call, and the `printf`. [expects "seen 0"]

### lines 6 and 7 swapped

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  for(volatile int i = 0;
  a++;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Did not build. Line 8. Compiler: `kernel/sysproc.c:30: error: ')' expected (got ';')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 7 and 8 swapped

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
      i < 5000; i++)
  for(volatile int i = 0;
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Did not build. Line 7. Compiler: `kernel/sysproc.c:29: error: 'i' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `i`. Check the spelling: small and large letters count.

### lines 10 and 11 swapped

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  if(a == 100)
  b++;
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\nseen 1\nseen 2\nseen 3\nseen 4\nseen 5\nseen 6\nseen 7\nseen 8\nseen 9\nseen 10\nseen 11\nseen 12\nseen 13\nseen 14\nseen 15\nseen 16\nseen 17\nseen 18\nseen 19\nseen 20\nseen 21\nseen 22\nseen 23\nseen 24\nseen 25\nseen 26\nseen 27\nseen 28\nseen 29\nseen 30\nseen 31\nseen 32\nseen 33\nseen 34\nseen 35\nseen 36\nseen 37\nseen 38\nseen 39\nseen 40\nseen 41\nseen 42\nseen 43\nseen 44\nseen 45\nseen 46\nseen 47\nseen 48\nseen 49\nseen 50\nseen 51\nseen 52\nseen 53\nseen 54\nseen 55\nseen 56\nseen 57\nseen 58\nseen 59\nseen 60\nseen 61\nseen 62\nseen 63\nseen 64\nseen 65\nseen 66\nseen 67\nseen 68\nseen 69\nseen 70\nseen 71\nseen 72\nseen 73\nseen 74\nseen 75\nseen 76\nseen 77\nseen 78\nseen 79\nseen 80\nseen 81\nseen 82\nseen 83\nseen 84\nseen 85\nseen 86\nseen 87\nseen 88\nseen 89\nseen 90\nseen 91\nseen 92\nseen 93\nseen 94\nseen 95\nseen 96\nseen 97\nseen 98\nseen 99\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Look at what `two` showed. It should show exactly this: [expects "seen 0"] (general)

### lines 11 and 12 swapped

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
    printf("seen %d\n", seen);
  if(a == 100)
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\npanic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire`: the lock was taken while it was already held. Each `acquire(&lk);` needs a `release(&lk);` before the next one.

### lines 13 and 14 swapped

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  return myproc()->pid;
  release(&lk);
```

- Output: `"panic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. It says `acquire`: the lock was taken while it was already held. Each `acquire(&lk);` needs a `release(&lk);` before the next one.

### the work after the last release, the lock still let go

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  release(&lk);
  acquire(&lk);
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the test `a != b` and the whole change, up to `b++`, should be under the lock, held without a break: `acquire(&lk);` before the test, no `release(&lk);` until after `b++`. (general)

### the work before the first acquire, the lock still let go

```c
  static struct spinlock lk;
  static int a, b, seen;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  release(&lk);
  acquire(&lk);
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the test `a != b` and the whole change, up to `b++`, should be under the lock, held without a break: `acquire(&lk);` before the test, no `release(&lk);` until after `b++`. (general)

### the work deleted

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the work, the loop `for(volatile int i = 0; i < 5000; i++)`. It stands for the real work of a change. Without it, the gap is short, and a test rarely hits it. (general)

### the work shorter

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 50; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the work, the loop `for(volatile int i = 0; i < 5000; i++)`. It stands for the real work of a change. Without it, the gap is short, and a test rarely hits it. (general)

### only the middle release deleted

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  release(&lk);
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. It says `release`: the lock was given back while it was not held. Each `release(&lk);` must come after an `acquire(&lk);`.

### a++ after the work

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  a++;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock is held across the whole change, so no call finds it half done.

### released before the printf

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  release(&lk);
  if(a == 100)
    printf("seen %d\n", seen);
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The lock is held across the whole change, so no call finds it half done.

### the test outside the lock

```c
  static struct spinlock lk;
  static int a, b, seen;
  if(a != b)
    seen++;
  acquire(&lk);
  a++;
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the test `a != b` and the whole change, up to `b++`, should be under the lock, held without a break: `acquire(&lk);` before the test, no `release(&lk);` until after `b++`. (general)

### the lock let go around the work only

```c
  static struct spinlock lk;
  static int a, b, seen;
  acquire(&lk);
  if(a != b)
    seen++;
  a++;
  release(&lk);
  for(volatile int i = 0;
      i < 5000; i++)
    ;
  acquire(&lk);
  b++;
  if(a == 100)
    printf("seen %d\n", seen);
  release(&lk);
  return myproc()->pid;
```

- Output: `"seen 58\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Calls still found `a` and `b` not equal. The code lets go of the lock between `a++` and `b++`, so a call stopped in the work leaves the change half done for the other process to see. [expects "seen 0"]

