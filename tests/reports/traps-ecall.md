<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  p->trapframe->epc = r_sepc();
  if(p->name[0] == 'l')
    printf("scause %p\n",
           r_scause());
```

- Output: `"scause 0x8000000000000001\nscause 0x8000000000000001\nscause 0x0000000000000008\nscause 0x0000000000000008\n"` · The kernel started, and the program ran. The shell came back.
- Request: `b9afc3e7920f903dba8fb28f00648a5385defba37bcd3c350bf1a747f3790562`

### the program to fix, unchanged

```c
  if(r_scause() == 9){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `"usertrap(): unexpected scause 0x0000000000000008 pid=1\n            sepc=0x0000000000000014 stval=0x0000000000000014\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. xv6 printed `unexpected scause 0x0000000000000008 pid=1`: process 1, the first process, made its first system call, an `exec` of `/init`, and the kernel did not take it for one. Then it ended process 1, and the kernel stops when process 1 ends. Look at the number that line 1 tests. What is `scause` for a system call?

### the answer

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `"hi\nspun\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- PASS (pass): xv6 starts again: `usertrap()` sends each `ecall`, with `scause` 8, to `syscall()`.

### line 1 deleted

```c
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Did not build. Line 0. Compiler: `kernel/trap.c:60: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 9 deleted

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Did not build. Line 0. Compiler: `kernel/trap.c:61: error: ';' expected (got ')')`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it.

### line 12 deleted

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `"hi\nusertrap(): unexpected scause 0x8000000000000001 pid=4\n            sepc=0x0000000000000070 stval=0x0000000000000070\nusertrap(): unexpected scause 0x8000000000000001 pid=5\n            sepc=0x0000000000000068 stval=0x0000000000000068\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Hint (run): Not right yet. xv6 ended `spin` with `unexpected scause 0x8000000000000001`: that is the timer’s interrupt, which comes while `spin` runs. An interrupt is not something that the program did wrong. Does the branch with `devintr()` still stand before the last `else`? [expects "spun"]

### line 21 deleted

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
```

- Did not build. Line 0. Compiler: `kernel/trap.c:89: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 1 twice

```c
  if(r_scause() == 8){
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Did not build. Line 0. Compiler: `kernel/trap.c:91: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 9 twice

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Did not build. Line 0. Compiler: `kernel/trap.c:62: error: expression expected before '}'`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 12 twice

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Did not build. Line 13. Compiler: `kernel/trap.c:65: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 21 twice

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/trap.c:76: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 1 and 2 swapped

```c
    // a system call
  if(r_scause() == 8){
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `"hi\nspun\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- PASS (pass): xv6 starts again: `usertrap()` sends each `ecall`, with `scause` 8, to `syscall()`.

### lines 9 and 10 swapped

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
            devintr()) != 0){
  } else if((which_dev =
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Did not build. Line 9. Compiler: `kernel/trap.c:61: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 12 and 13 swapped

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
    printf("usertrap(): "
  } else {
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Did not build. Line 13. Compiler: `kernel/trap.c:65: error: ',' expected (got '}')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### the cause 2

```c
  if(r_scause() == 2){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `"usertrap(): unexpected scause 0x0000000000000008 pid=1\n            sepc=0x0000000000000014 stval=0x0000000000000014\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. xv6 printed `unexpected scause 0x0000000000000008 pid=1`: process 1, the first process, made its first system call, an `exec` of `/init`, and the kernel did not take it for one. Then it ended process 1, and the kernel stops when process 1 ends. Look at the number that line 1 tests. What is `scause` for a system call?

### the cause 0x8000000000000001

```c
  if(r_scause() == 0x8000000000000001){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `"usertrap(): unexpected scause 0x0000000000000008 pid=1\n            sepc=0x0000000000000014 stval=0x0000000000000014\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started, before the shell. Does line 1 test the number of a system call, and does the branch still call `syscall()`?

### no epc += 4

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does the branch for a system call still call `syscall()`, and go on after the `ecall` with `epc += 4`? Without them, `init` cannot start the shell.

### no syscall()

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does the branch for a system call still call `syscall()`, and go on after the `ecall` with `epc += 4`? Without them, `init` cannot start the shell.

### no intr_on()

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `"hi\nspun\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- PASS (pass): xv6 starts again: `usertrap()` sends each `ecall`, with `scause` 8, to `syscall()`.

### no devintr branch

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `"hi\nusertrap(): unexpected scause 0x8000000000000001 pid=4\n            sepc=0x0000000000000070 stval=0x0000000000000070\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Hint (run): Not right yet. xv6 ended `spin` with `unexpected scause 0x8000000000000001`: that is the timer’s interrupt, which comes while `spin` runs. An interrupt is not something that the program did wrong. Does the branch with `devintr()` still stand before the last `else`? [expects "spun"]

### the process not ended

```c
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
  }
```

- Output: `"hi\nspun\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\nusertrap(): unexpected scause 0x000000000000000f"` · End: `bad` did not end, so the page stopped it.
- Hint (run): `bad` did not end. xv6 printed `unexpected scause` for `bad` again and again: the kernel went back to the store that failed, and it failed again. In the last branch, `p->killed = 1;` makes the kernel end the process. Keep that line.

### spaces in the test

```c
  if(r_scause()==8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `"hi\nspun\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- PASS (pass): xv6 starts again: `usertrap()` sends each `ecall`, with `scause` 8, to `syscall()`.

### a comment on the test

```c
  // 8: a system call
  if(r_scause() == 8){
    // a system call
    if(p->killed)
      exit(-1);
    // go on after the ecall
    p->trapframe->epc += 4;
    intr_on();
    syscall();
  } else if((which_dev =
            devintr()) != 0){
    // an interrupt
  } else {
    printf("usertrap(): "
      "unexpected scause %p"
      " pid=%d\n", r_scause(),
      p->pid);
    printf("            sepc=%p"
      " stval=%p\n",
      r_sepc(), r_stval());
    p->killed = 1;
  }
```

- Output: `"hi\nspun\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000068 stval=0x0000000040000000\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- PASS (pass): xv6 starts again: `usertrap()` sends each `ecall`, with `scause` 8, to `syscall()`.

