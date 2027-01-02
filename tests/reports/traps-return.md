<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
    // sepc is the address
    // of the ecall itself
    printf("call %d\n",
           p->trapframe->a7);
```

- Output: `"call 7\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\ncall 15\nc"` · The kernel did not reach the shell, so the page stopped it.
- Request: `cc2597a7db552e498423caa428c2ec1dd2ed83af9d3d9279d1943710749c87b3`

### the program to fix, unchanged

```c
  unsigned long x = r_sstatus();
  x |= SSTATUS_SPP;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"panic: usertrap: not from user mode\n"` · End: The kernel stopped with a panic: `usertrap: not from user mode`.
- Hint (panic): The kernel stopped with a panic. It says `usertrap: not from user mode`. Line 2 sets SPP, so `sret` went back in the kernel’s own mode, and the next trap came from there. SPP must be 0 for user mode.

### the answer

```c
  unsigned long x = r_sstatus();
  x &= ~SSTATUS_SPP;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

### line 1 deleted

```c
  x &= ~SSTATUS_SPP;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Did not build. Line 1. Compiler: `kernel/trap.c:113: error: 'x' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `x`. Check the spelling: small and large letters count.

### line 2 deleted

```c
  unsigned long x = r_sstatus();
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"panic: usertrap: not from user mode\n"` · End: The kernel stopped with a panic: `usertrap: not from user mode`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started. Does line 2 clear SPP (`x &= ~SSTATUS_SPP;`), and do the other lines still stand?

### line 3 deleted

```c
  unsigned long x = r_sstatus();
  x &= ~SSTATUS_SPP;
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

### line 4 deleted

```c
  unsigned long x = r_sstatus();
  x &= ~SSTATUS_SPP;
  x |= SSTATUS_SPIE;
```

- Output: `"panic: usertrap: not from user mode\n"` · End: The kernel stopped with a panic: `usertrap: not from user mode`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started. Does line 2 clear SPP (`x &= ~SSTATUS_SPP;`), and do the other lines still stand?

### line 1 twice

```c
  unsigned long x = r_sstatus();
  unsigned long x = r_sstatus();
  x &= ~SSTATUS_SPP;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Did not build. Line 2. Compiler: `kernel/trap.c:114: error: redeclaration of 'x'`
- Hint (build): This line makes the variable `x` again, but the program already has it. Make each variable once.

### line 2 twice

```c
  unsigned long x = r_sstatus();
  x &= ~SSTATUS_SPP;
  x &= ~SSTATUS_SPP;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

### line 3 twice

```c
  unsigned long x = r_sstatus();
  x &= ~SSTATUS_SPP;
  x |= SSTATUS_SPIE;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

### line 4 twice

```c
  unsigned long x = r_sstatus();
  x &= ~SSTATUS_SPP;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

### lines 1 and 2 swapped

```c
  x &= ~SSTATUS_SPP;
  unsigned long x = r_sstatus();
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Did not build. Line 1. Compiler: `kernel/trap.c:113: error: 'x' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `x`. Check the spelling: small and large letters count.

### lines 2 and 3 swapped

```c
  unsigned long x = r_sstatus();
  x |= SSTATUS_SPIE;
  x &= ~SSTATUS_SPP;
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

### lines 3 and 4 swapped

```c
  unsigned long x = r_sstatus();
  x &= ~SSTATUS_SPP;
  w_sstatus(x);
  x |= SSTATUS_SPIE;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `x` is not written back to `sstatus`, so what lines 2 and 3 set does not count. Keep `w_sstatus(x);` as the last line. (general)

### SPP left as it is

```c
  unsigned long x = r_sstatus();
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"panic: usertrap: not from user mode\n"` · End: The kernel stopped with a panic: `usertrap: not from user mode`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started. Does line 2 clear SPP (`x &= ~SSTATUS_SPP;`), and do the other lines still stand?

### SPIE cleared

```c
  unsigned long x = r_sstatus();
  x &= ~SSTATUS_SPP;
  x &= ~SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

### no SPIE

```c
  unsigned long x = r_sstatus();
  x &= ~SSTATUS_SPP;
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

### no write back

```c
  unsigned long x = r_sstatus();
  x &= ~SSTATUS_SPP;
  x |= SSTATUS_SPIE;
```

- Output: `"panic: usertrap: not from user mode\n"` · End: The kernel stopped with a panic: `usertrap: not from user mode`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started. Does line 2 clear SPP (`x &= ~SSTATUS_SPP;`), and do the other lines still stand?

### = in place of &=

```c
  unsigned long x = r_sstatus();
  x = ~SSTATUS_SPP;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but line 2 should clear only the bit SPP, as `x &= ~SSTATUS_SPP;` does, and keep every other bit of `sstatus` as it was. (general)

### without ~

```c
  unsigned long x = r_sstatus();
  x &= SSTATUS_SPP;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"panic: usertrap: not from user mode\n"` · End: The kernel stopped with a panic: `usertrap: not from user mode`.
- Hint (panic): The kernel stopped with a panic. It happened as xv6 started. Does line 2 clear SPP (`x &= ~SSTATUS_SPP;`), and do the other lines still stand?

### x = x & ~SSTATUS_SPP

```c
  unsigned long x = r_sstatus();
  x = x & ~SSTATUS_SPP;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

### x &= (~SSTATUS_SPP)

```c
  unsigned long x = r_sstatus();
  x &= (~SSTATUS_SPP);
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

### x = ~SSTATUS_SPP & x

```c
  unsigned long x = r_sstatus();
  x = ~SSTATUS_SPP & x;
  x |= SSTATUS_SPIE;
  w_sstatus(x);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

### the clear in w_sstatus

```c
  unsigned long x = r_sstatus();
  x |= SSTATUS_SPIE;
  w_sstatus(x & ~SSTATUS_SPP);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): SPP is 0 on the way back, so `sret` returns to user mode.

