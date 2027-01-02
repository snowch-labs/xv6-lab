<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  num = p->trapframe->a7;
  if(num > 0 &&
     num < NELEM(syscalls) &&
     syscalls[num]) {
    p->trapframe->a0 =
      syscalls[num]();
    if(num == SYS_getpid){
      p->trapframe->a0 += 100;
      printf("[pid %d]\n",
             p->pid);
    }
  } else {
    printf("%d %s: unknown "
      "sys call %d\n",
      p->pid, p->name, num);
    p->trapframe->a0 = -1;
  }
```

- Output: `"[pid 3]\n103\n"` · The kernel started, and the program ran. The shell came back.
- Request: `ca6305766f7e31f5e7adb7cfb9e80fb73e62dc8c1ca6fc6cbeec28b2bf2f20bf`

### the program to fix, unchanged

```c
uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  p->trapframe->a1 = p->pid;
  return 0;
}
```

- Output: `"0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Output shows 0: `sys_getpid` gives back 0. `syscall()` puts what it gives back into the saved `a0`, and `a0` is the only register that the program reads for the result. What should the function give back? [expects "3"]

### the answer

```c
uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  return p->pid;
}
```

- Output: `"3\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sys_getpid` gives back the ID, and `syscall()` puts it into the saved `a0` for the program.

### line 4 deleted

```c
uint64
sys_getpid(void)
{
  return p->pid;
}
```

- Did not build. Line 4. Compiler: `kernel/sysproc.c:23: error: 'p' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `p`. Check the spelling: small and large letters count.

### line 5 deleted

```c
uint64
sys_getpid(void)
{
  struct proc *p = myproc();
}
```

- Output: `"-2147321448\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The program gets what `sys_getpid` gives back, through the saved `a0`. Give back `p->pid`. [expects "3"]

### line 4 twice

```c
uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  struct proc *p = myproc();
  return p->pid;
}
```

- Did not build. Line 5. Compiler: `kernel/sysproc.c:24: error: redeclaration of 'p'`
- Hint (build): This line makes the variable `p` again, but the program already has it. Make each variable once.

### line 5 twice

```c
uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  return p->pid;
  return p->pid;
}
```

- Output: `"3\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sys_getpid` gives back the ID, and `syscall()` puts it into the saved `a0` for the program.

### lines 4 and 5 swapped

```c
uint64
sys_getpid(void)
{
  return p->pid;
  struct proc *p = myproc();
}
```

- Did not build. Line 4. Compiler: `kernel/sysproc.c:23: error: 'p' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `p`. Check the spelling: small and large letters count.

### the ID in a0, and 0 given back

```c
uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  p->trapframe->a0 = p->pid;
  return 0;
}
```

- Output: `"0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Output shows 0: `sys_getpid` gives back 0. `syscall()` puts what it gives back into the saved `a0`, and `a0` is the only register that the program reads for the result. What should the function give back? [expects "3"]

### the ID in a1 kept, and given back

```c
uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  p->trapframe->a1 = p->pid;
  return p->pid;
}
```

- Output: `"3\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sys_getpid` gives back the ID, and `syscall()` puts it into the saved `a0` for the program.

### the ID in a0, and given back

```c
uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  p->trapframe->a0 = p->pid;
  return p->pid;
}
```

- Output: `"3\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sys_getpid` gives back the ID, and `syscall()` puts it into the saved `a0` for the program.

### one more

```c
uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  return p->pid + 1;
}
```

- Output: `"4\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The program gets what `sys_getpid` gives back, through the saved `a0`. Give back `p->pid`. [expects "3"]

### myproc() directly

```c
uint64
sys_getpid(void)
{
  return myproc()->pid;
}
```

- Output: `"3\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sys_getpid` gives back the ID, and `syscall()` puts it into the saved `a0` for the program.

