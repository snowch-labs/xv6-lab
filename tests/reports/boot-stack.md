<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
    printf("\n");
    int x = 1;
    extern char stack0[];
    printf("x      %p\n", &x);
    printf("stack0 %p\n",
           stack0);
    kinit(); // the allocator
```

- Output: `"x      0x000000008002015c\nstack0 0x000000008001f180\ninit: starting sh\n"` · The kernel started, and the program ran. The shell came back.
- Request: `f6f9e4f1b73948a0316bb6f4ce9392347ae3ed21e26cc2a271b8291a69ca974c`

### the program to fix, unchanged

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. For processor 0, these lines leave `sp` at `stack0`: the lowest address of its stack. A stack grows down, so `start()` stored its first values below `stack0`, over other variables of the kernel. Where must `sp` start?

### the answer

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sp` starts at the top of the stack of processor 0, so C can run.

### line 1 deleted

```c
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. `sp` must be `stack0` + 4096 × (`mhartid` + 1) before `call start`: the top of this processor’s 4096 bytes.

### line 2 deleted

```c
        la sp, stack0
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. `sp` must be `stack0` + 4096 × (`mhartid` + 1) before `call start`: the top of this processor’s 4096 bytes.

### line 3 deleted

```c
        la sp, stack0
        li a0, 1024*4
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. `sp` must be `stack0` + 4096 × (`mhartid` + 1) before `call start`: the top of this processor’s 4096 bytes.

### line 4 deleted

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. For processor 0, these lines leave `sp` at `stack0`: the lowest address of its stack. A stack grows down, so `start()` stored its first values below `stack0`, over other variables of the kernel. Where must `sp` start?

### line 5 deleted

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but these lines do not give each processor the top of its own 4096 bytes. That shows only on a machine with more than one: `sp` = `stack0` + 4096 × (number + 1). Keep 4096 in `a0`, add 1 to the number in `a1` once, with `addi a1, a1, 1`, then `mul a0, a0, a1` and `add sp, sp, a0`. (general)

### line 6 deleted

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. `sp` must be `stack0` + 4096 × (`mhartid` + 1) before `call start`: the top of this processor’s 4096 bytes.

### line 1 twice

```c
        la sp, stack0
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sp` starts at the top of the stack of processor 0, so C can run.

### line 2 twice

```c
        la sp, stack0
        li a0, 1024*4
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sp` starts at the top of the stack of processor 0, so C can run.

### line 3 twice

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sp` starts at the top of the stack of processor 0, so C can run.

### line 4 twice

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 1
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but these lines do not give each processor the top of its own 4096 bytes. That shows only on a machine with more than one: `sp` = `stack0` + 4096 × (number + 1). Keep 4096 in `a0`, add 1 to the number in `a1` once, with `addi a1, a1, 1`, then `mul a0, a0, a1` and `add sp, sp, a0`. (general)

### line 5 twice

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but these lines do not give each processor the top of its own 4096 bytes. That shows only on a machine with more than one: `sp` = `stack0` + 4096 × (number + 1). Keep 4096 in `a0`, add 1 to the number in `a1` once, with `addi a1, a1, 1`, then `mul a0, a0, a1` and `add sp, sp, a0`. (general)

### line 6 twice

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but these lines do not give each processor the top of its own 4096 bytes. That shows only on a machine with more than one: `sp` = `stack0` + 4096 × (number + 1). Keep 4096 in `a0`, add 1 to the number in `a1` once, with `addi a1, a1, 1`, then `mul a0, a0, a1` and `add sp, sp, a0`. (general)

### lines 1 and 2 swapped

```c
        li a0, 1024*4
        la sp, stack0
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sp` starts at the top of the stack of processor 0, so C can run.

### lines 2 and 3 swapped

```c
        la sp, stack0
        csrr a1, mhartid
        li a0, 1024*4
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sp` starts at the top of the stack of processor 0, so C can run.

### lines 3 and 4 swapped

```c
        la sp, stack0
        li a0, 1024*4
        addi a1, a1, 1
        csrr a1, mhartid
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. `sp` must be `stack0` + 4096 × (`mhartid` + 1) before `call start`: the top of this processor’s 4096 bytes.

### lines 4 and 5 swapped

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        mul a0, a0, a1
        addi a1, a1, 1
        add sp, sp, a0
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. `sp` must be `stack0` + 4096 × (`mhartid` + 1) before `call start`: the top of this processor’s 4096 bytes.

### lines 5 and 6 swapped

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 1
        add sp, sp, a0
        mul a0, a0, a1
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but these lines do not give each processor the top of its own 4096 bytes. That shows only on a machine with more than one: `sp` = `stack0` + 4096 × (number + 1). Keep 4096 in `a0`, add 1 to the number in `a1` once, with `addi a1, a1, 1`, then `mul a0, a0, a1` and `add sp, sp, a0`. (general)

### 2 added, not 1

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 2
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but these lines do not give each processor the top of its own 4096 bytes. That shows only on a machine with more than one: `sp` = `stack0` + 4096 × (number + 1). Keep 4096 in `a0`, add 1 to the number in `a1` once, with `addi a1, a1, 1`, then `mul a0, a0, a1` and `add sp, sp, a0`. (general)

### 1 added after the mul

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        mul a0, a0, a1
        addi a1, a1, 1
        add sp, sp, a0
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. `sp` must be `stack0` + 4096 × (`mhartid` + 1) before `call start`: the top of this processor’s 4096 bytes.

### 4096 added to sp, with no processor number

```c
        la sp, stack0
        li a0, 4096
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but these lines do not give each processor the top of its own 4096 bytes. That shows only on a machine with more than one: `sp` = `stack0` + 4096 × (number + 1). Keep 4096 in `a0`, add 1 to the number in `a1` once, with `addi a1, a1, 1`, then `mul a0, a0, a1` and `add sp, sp, a0`. (general)

### the stack of 1024 bytes

```c
        la sp, stack0
        li a0, 1024
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but these lines do not give each processor the top of its own 4096 bytes. That shows only on a machine with more than one: `sp` = `stack0` + 4096 × (number + 1). Keep 4096 in `a0`, add 1 to the number in `a1` once, with `addi a1, a1, 1`, then `mul a0, a0, a1` and `add sp, sp, a0`. (general)

### 1 added in other spaces

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        addi a1,a1,1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sp` starts at the top of the stack of processor 0, so C can run.

### 8192 in a0

```c
        la sp, stack0
        li a0, 4096*2
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but these lines do not give each processor the top of its own 4096 bytes. That shows only on a machine with more than one: `sp` = `stack0` + 4096 × (number + 1). Keep 4096 in `a0`, add 1 to the number in `a1` once, with `addi a1, a1, 1`, then `mul a0, a0, a1` and `add sp, sp, a0`. (general)

### 4096 in a0, written as 4096

```c
        la sp, stack0
        li a0, 4096
        csrr a1, mhartid
        addi a1, a1, 1
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sp` starts at the top of the stack of processor 0, so C can run.

### a comment after the addi

```c
        la sp, stack0
        li a0, 1024*4
        csrr a1, mhartid
        addi a1, a1, 1 # one more
        mul a0, a0, a1
        add sp, sp, a0
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sp` starts at the top of the stack of processor 0, so C can run.

