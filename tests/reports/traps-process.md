<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  struct proc *p = myproc();
  num = p->trapframe->a7;
  if(num == SYS_getpid)
    printf("[%s %d]\n",
           p->name, p->pid);
```

- Output: `"[g 3]\n3\n[g 4]\n4\n"` · The kernel started, and the program ran. The shell came back.
- Request: `3dcc5ca5dbb35ee835ac1189e9d36ed638943fd0b4ce2d31fbd9579032b79c6a`

### the program to fix, unchanged

```c
uint64
sys_getpid(void)
{
  static struct proc *p;
  if(p == 0)
    p = myproc();
  return p->pid;
}
```

- Output: `"3\n3\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Both processes got 3. `p` is `static`, so it keeps the process that the first call found, and the child’s call gives back the parent’s ID. Each call has to ask which process called this time. [expects "3\n4"]

### the answer

```c
uint64
sys_getpid(void)
{
  return myproc()->pid;
}
```

- Output: `"3\n4\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each call asks `myproc()` which process called, so parent and child each get their own ID.

### line 4 deleted

```c
uint64
sys_getpid(void)
{
}
```

- Output: `"-2147321448\n-2147321088\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Each process should get its own ID. `myproc()` gives the process of this call, and `->pid` is its ID. [expects "3\n4"]

### line 4 twice

```c
uint64
sys_getpid(void)
{
  return myproc()->pid;
  return myproc()->pid;
}
```

- Output: `"3\n4\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each call asks `myproc()` which process called, so parent and child each get their own ID.

### the parent of the caller

```c
uint64
sys_getpid(void)
{
  return myproc()->parent->pid;
}
```

- Output: `"2\n3\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Each process should get its own ID. `myproc()` gives the process of this call, and `->pid` is its ID. [expects "3\n4"]

### a fixed 3

```c
uint64
sys_getpid(void)
{
  return 3;
}
```

- Output: `"3\n3\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Both processes got 3. Does each call find its own process with `myproc()`? [expects "3\n4"]

### a local pointer

```c
uint64
sys_getpid(void)
{
  struct proc *p = myproc();
  return p->pid;
}
```

- Output: `"3\n4\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each call asks `myproc()` which process called, so parent and child each get their own ID.

### static kept, found again each time

```c
uint64
sys_getpid(void)
{
  static struct proc *p;
  p = myproc();
  return p->pid;
}
```

- Output: `"3\n4\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each call asks `myproc()` which process called, so parent and child each get their own ID.

### brackets around the return

```c
uint64
sys_getpid(void)
{
  return (myproc()->pid);
}
```

- Output: `"3\n4\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each call asks `myproc()` which process called, so parent and child each get their own ID.

### a null pointer

```c
uint64
sys_getpid(void)
{
  struct proc *p = 0;
  return p->pid;
}
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080003b20 stval=0x0000000000000038\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 5 of these lines. It says `kerneltrap`: a load from an address that the page table does not map, or does not let it read. It happened in `sys_getpid`. (general)

