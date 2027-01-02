<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  // Each word: its address
  for(argc = 0; argv[argc];
      argc++){
    if(argc >= MAXARG)
      goto bad;
    ustack[argc] =
      (uint64)argv[argc];
  }
```

- Output: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x00000000000000ec stval=0x0000000080f8f000\n"` · The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Request: `16a06d6d546787c9fd7ff4115b3020b2efeaf948617fef490a5be323cc735384`

### the program to fix, unchanged

```c
  // main(argc, argv): argc goes
  // back in a0, as exec's result
```

- Output: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000000042 stval=0x0000000000014f60\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Hint (run): Not right yet. `echo` stopped with a fault: `stval` is not on its stack. Nothing sets a1, so `main`’s `argv` still held what the shell put there for the system call: the address of the shell’s own list, in memory that `echo` does not have. [expects "a bb"]

### the answer

```c
  // main(argc, argv): argc goes
  // back in a0, as exec's result
  p->trapframe->a1 = sp;
```

- Output: `"a bb\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `main` now finds `argv` in a1: the array that `exec` copied onto the new stack.

### line 1 deleted

```c
  // back in a0, as exec's result
  p->trapframe->a1 = sp;
```

- Output: `"a bb\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `main` now finds `argv` in a1: the array that `exec` copied onto the new stack.

### line 2 deleted

```c
  // main(argc, argv): argc goes
  p->trapframe->a1 = sp;
```

- Output: `"a bb\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `main` now finds `argv` in a1: the array that `exec` copied onto the new stack.

### line 3 deleted

```c
  // main(argc, argv): argc goes
  // back in a0, as exec's result
```

- Output: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000000042 stval=0x0000000000014f60\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Hint (run): Not right yet. `echo` stopped with a fault: `stval` is not on its stack. Nothing sets a1, so `main`’s `argv` still held what the shell put there for the system call: the address of the shell’s own list, in memory that `echo` does not have. [expects "a bb"]

### line 1 twice

```c
  // main(argc, argv): argc goes
  // main(argc, argv): argc goes
  // back in a0, as exec's result
  p->trapframe->a1 = sp;
```

- Output: `"a bb\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `main` now finds `argv` in a1: the array that `exec` copied onto the new stack.

### line 2 twice

```c
  // main(argc, argv): argc goes
  // back in a0, as exec's result
  // back in a0, as exec's result
  p->trapframe->a1 = sp;
```

- Output: `"a bb\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `main` now finds `argv` in a1: the array that `exec` copied onto the new stack.

### line 3 twice

```c
  // main(argc, argv): argc goes
  // back in a0, as exec's result
  p->trapframe->a1 = sp;
  p->trapframe->a1 = sp;
```

- Output: `"a bb\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `main` now finds `argv` in a1: the array that `exec` copied onto the new stack.

### lines 1 and 2 swapped

```c
  // back in a0, as exec's result
  // main(argc, argv): argc goes
  p->trapframe->a1 = sp;
```

- Output: `"a bb\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `main` now finds `argv` in a1: the array that `exec` copied onto the new stack.

### lines 2 and 3 swapped

```c
  // main(argc, argv): argc goes
  p->trapframe->a1 = sp;
  // back in a0, as exec's result
```

- Output: `"a bb\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `main` now finds `argv` in a1: the array that `exec` copied onto the new stack.

### a0 in place of a1

```c
  // main(argc, argv): argc goes
  // back in a0, as exec's result
  p->trapframe->a0 = sp;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000000042 stval=0x0000000000014f60\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Hint (run): Not right yet. `echo` stopped with a fault: `stval` is not on its stack. Nothing sets a1, so `main`’s `argv` still held what the shell put there for the system call: the address of the shell’s own list, in memory that `echo` does not have. [expects "a bb"]

### a1 the stack base

```c
  // main(argc, argv): argc goes
  // back in a0, as exec's result
  p->trapframe->a1 = stackbase;
```

- Output: `"yq\"ð\u0006ô&ìJèNäRà yq\"ð\u0006ô&ìJèNäRà\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `main` gets `argv` in a1, and `sp` is the address of the array: `p->trapframe->a1 = sp;`. [expects "a bb"]

### a1 the top of the stack

```c
  // main(argc, argv): argc goes
  // back in a0, as exec's result
  p->trapframe->a1 = sz;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000000042 stval=0x0000000000004008\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Hint (run): Not right yet. `echo` stopped with a fault: a1 holds an address, but not that of the array. After the copies, `sp` points at `ustack` on the new stack: `p->trapframe->a1 = sp;`. [expects "a bb"]

### a0 set to argc as well

```c
  // main(argc, argv): argc goes
  // back in a0, as exec's result
  p->trapframe->a1 = sp;
  p->trapframe->a0 = argc;
```

- Output: `"a bb\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `main` now finds `argv` in a1: the array that `exec` copied onto the new stack.

### a1 the kernel's argv

```c
  // main(argc, argv): argc goes
  // back in a0, as exec's result
  p->trapframe->a1 = (uint64)argv;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000000042 stval=0x0000003fffff9e88\n"` · End: The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.
- Hint (run): Not right yet. `echo` stopped with a fault: a1 holds an address, but not that of the array. After the copies, `sp` points at `ustack` on the new stack: `p->trapframe->a1 = sp;`. [expects "a bb"]

