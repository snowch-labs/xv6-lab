<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      p->trapframe->sp = 0;
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"usertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x000000000000297c stval=0xffffffffffffffb0\n"` · The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Request: `9128f502f8c1d67d82422199afd04f9c48ae97fc34d865f549952026ad8c683e`

### the program to fix, unchanged

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             r_sp());
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"sp 0x0000003fffff9f80\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. That is an address in the kernel’s own stack: `r_sp()` reads `sp` now, while the kernel runs with its own registers. The program’s `sp` was saved when it came in. Where? [expects "sp 0x0000000000005fd0"]

### the answer

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"sp 0x0000000000005fd0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Output shows the program’s stack pointer, from its trapframe.

### line 1 deleted

```c
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n1 initcode: unknown sys call 63\n"` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell in time. Did a change make it wait, or loop, as it starts? (general)

### line 2 deleted

```c
  num = p->trapframe->a7;
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Did not build. Line 3. Compiler: `kernel/syscall.c:140: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 10 deleted

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"1 init: unknown sys call 7\n1 init: unknown sys call 15\n1 init: unknown sys call 17\n1 init: unknown sys call 15\n1 init: unknown sys call 10\n1 init: unknown sys call 10\ni1 init: unknown sys call 16\nn1 init: unknown sys call 16\ni1 init: unknown sys call 16\nt1 init: unknown sys call 16\n:1 init: unknown sys call 16\n 1 init: unknown sys call 16\ns1 init: unknown sys call 16\nt1 init: unknown sys call 16\na1 init: unknown sys call 16\nr1 init: unknown sys call 16\nt1 init: unknown sys call 16\ni1 init: unknown sys call 16\nn1 init: unknown sys call 16\ng1 init: unknown sys call 16\n 1 init: unknown sys call 16\ns1 init: unknown sys call 16\nh1 init: unknown sys call 16\n\n1 init: unknown sys call 16\n1 init: unknown sys call 1\ni1 init: unknown sys call 16\nn1 init: unknown sys call 16\ni1 init: unknown sys call 16\nt1 init: unknown sys call 16\n:1 init: unknown sys call 16\n 1 init: unknown sys call 16\nf1 init: unknown sys call 16\no1 init: unknown sys call 16\nr1 init: unknown sys call 16\nk1 init: unknown sys call 16\n 1 init: unknown sys call 16\nf1 init: unknown sys call 16\na1 init: unknown sys call 16\ni1 init: unknown sys call 16\nl1 init: unknown sys call 16\ne1 init: unknown sys call 16\nd1 init: unknown sys call 16\n\n1 init: unknown sys call 16\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It says `init exiting`. (general)

### line 15 deleted

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
```

- Did not build. Line 0. Compiler: `kernel/syscall.c:153: error: expression expected before '<eof>'`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it.

### line 1 twice

```c
  num = p->trapframe->a7;
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"sp 0x0000000000005fd0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Output shows the program’s stack pointer, from its trapframe.

### line 2 twice

```c
  num = p->trapframe->a7;
  if(num > 0 &&
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Did not build. Line 2. Compiler: `kernel/syscall.c:140: error: expression expected before 'if'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 10 twice

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Did not build. Line 11. Compiler: `kernel/syscall.c:148: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 15 twice

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/syscall.c:154: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 1 and 2 swapped

```c
  if(num > 0 &&
  num = p->trapframe->a7;
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Did not build. Line 2. Compiler: `kernel/syscall.c:139: error: lvalue expected`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 2 and 3 swapped

```c
  num = p->trapframe->a7;
     num < NELEM(syscalls) &&
  if(num > 0 &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Did not build. Line 3. Compiler: `kernel/syscall.c:140: error: expression expected before 'if'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 10 and 11 swapped

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
    printf("%d %s: unknown "
  } else {
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Did not build. Line 11. Compiler: `kernel/syscall.c:148: error: ',' expected (got '}')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### the saved a0

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->a0);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"sp 0x0000000000000003\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The number is not the program’s stack pointer. Print the `sp` that was saved when the program came in: `p->trapframe->sp`. [expects "sp 0x0000000000005fd0"]

### the saved s0

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->s0);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"sp 0x0000000000005fe0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The number is not the program’s stack pointer. Print the `sp` that was saved when the program came in: `p->trapframe->sp`. [expects "sp 0x0000000000005fd0"]

### the test for write

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_write)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"isp 0x0000000000003ef0\nnsp 0x0000000000003ef0\nisp 0x0000000000003ef0\ntsp 0x0000000000003ef0\n:sp 0x0000000000003ef0\n sp 0x0000000000003ef0\nssp 0x0000000000003ef0\ntsp 0x0000000000003ef0\nasp 0x0000000000003ef0\nrsp 0x0000000000003ef0\ntsp 0x0000000000003ef0\nisp 0x0000000000003ef0\nnsp 0x0000000000003ef0\ngsp 0x0000000000003ef0\n sp 0x0000000000003ef0\nssp 0x0000000000003ef0\nhsp 0x0000000000003ef0\n\nsp 0x0000000000003ef0\n$sp 0x0000000000004ed0\n sp 0x0000000000004ed0\n"` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell in time. Did a change make it wait, or loop, as it starts? (general)

### no test

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"sp 0x0000000000003fe0\nsp 0x0000000000003fc0\nsp 0x0000000000003fc0\nsp 0x0000000000003fc0\nsp 0x0000000000003fc0\nsp 0x0000000000003fc0\nisp 0x0000000000003ef0\nnsp 0x0000000000003ef0\nisp 0x0000000000003ef0\ntsp 0x0000000000003ef0\n:sp 0x0000000000003ef0\n sp 0x0000000000003ef0\nssp 0x0000000000003ef0\ntsp 0x0000000000003ef0\nasp 0x0000000000003ef0\nrsp 0x0000000000003ef0\ntsp 0x0000000000003ef0\nisp 0x0000000000003ef0\nnsp 0x0000000000003ef0\ngsp 0x0000000000003ef0\n sp 0x0000000000003ef0\nssp 0x0000000000003ef0\nhsp 0x0000000000003ef0\n\nsp 0x0000000000003ef0\nsp 0x0000000000003fc0\nsp 0x0000000000004fe0\nsp 0x0000000000004fb0\nsp 0x0000000000004fb0\n$sp 0x0000000000004ed0\n sp 0x0000000000004ed0\n"` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell in time. Did a change make it wait, or loop, as it starts? (general)

### %d in place of %p

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %d\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"sp 24528\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. That is the right number, but in decimal: `%d` shows it so. The goal shows it as `%p` does, in hex with 16 digits. Keep `%p`. [expects "sp 0x0000000000005fd0"]

### the print before the call

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
    p->trapframe->a0 =
      syscalls[num]();
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"sp 0x0000000000005fd0\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Output shows the program’s stack pointer, from its trapframe.

### the result not stored

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %p\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell in time. Did a change make it wait, or loop, as it starts? (general)

### %x in place of %p

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid)
      printf("sp %x\n",
             p->trapframe->sp);
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"sp 5fd0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. That is the right number, but without its leading zeros: `%x` shows it so. The goal shows it as `%p` does, with 16 digits after `0x`. Use `%p`. [expects "sp 0x0000000000005fd0"]

