<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  // the timer's yield(): gone

  usertrapret();
```

- Output: `"parent\nchild\n"` · The kernel started, and the program ran. The shell came back.
- Request: `f9ad7d92e5e0a95f062817a107811e4ac0d0834950d3d63435ff2cfdb2c2b022`

### the program to fix, unchanged

```c
  // give up the CPU if this is a
  // timer interrupt.
  if(which_dev == 2 &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080003808 stval=0x0000000000000018\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 4 of these lines. The kernel stopped in `kerneltrap()` itself, on a load from address 0x18 (`stval`). `myproc()` gave 0: the timer went off while `scheduler()` ran, between two processes, and no process was running. `->state` then read the field at 0x18 of no process at all. Test that there is a process first.

### the answer

```c
  // give up the CPU if this is a
  // timer interrupt.
  if(which_dev == 2 &&
     myproc() != 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The timer takes the processor from a process in the kernel too, and does nothing while `scheduler()` runs between processes.

### line 1 deleted

```c
  // timer interrupt.
  if(which_dev == 2 &&
     myproc() != 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The timer takes the processor from a process in the kernel too, and does nothing while `scheduler()` runs between processes.

### line 2 deleted

```c
  // give up the CPU if this is a
  if(which_dev == 2 &&
     myproc() != 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The timer takes the processor from a process in the kernel too, and does nothing while `scheduler()` runs between processes.

### line 3 deleted

```c
  // give up the CPU if this is a
  // timer interrupt.
     myproc() != 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Did not build. Line 4. Compiler: `kernel/trap.c:155: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 1 twice

```c
  // give up the CPU if this is a
  // give up the CPU if this is a
  // timer interrupt.
  if(which_dev == 2 &&
     myproc() != 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The timer takes the processor from a process in the kernel too, and does nothing while `scheduler()` runs between processes.

### line 2 twice

```c
  // give up the CPU if this is a
  // timer interrupt.
  // timer interrupt.
  if(which_dev == 2 &&
     myproc() != 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The timer takes the processor from a process in the kernel too, and does nothing while `scheduler()` runs between processes.

### line 3 twice

```c
  // give up the CPU if this is a
  // timer interrupt.
  if(which_dev == 2 &&
  if(which_dev == 2 &&
     myproc() != 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Did not build. Line 3. Compiler: `kernel/trap.c:155: error: expression expected before 'if'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### lines 1 and 2 swapped

```c
  // timer interrupt.
  // give up the CPU if this is a
  if(which_dev == 2 &&
     myproc() != 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The timer takes the processor from a process in the kernel too, and does nothing while `scheduler()` runs between processes.

### lines 2 and 3 swapped

```c
  // give up the CPU if this is a
  if(which_dev == 2 &&
  // timer interrupt.
     myproc() != 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The timer takes the processor from a process in the kernel too, and does nothing while `scheduler()` runs between processes.

### no yield at all

```c
  // give up the CPU if this is a
  // timer interrupt.
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because `order`’s parent spends its ticks in user mode. Still, keep the `yield()` in `kerneltrap()`: a process that runs a long time in the kernel must give up the processor at a tick too. (general)

### myproc() tested after the state

```c
  // give up the CPU if this is a
  // timer interrupt.
  if(which_dev == 2 &&
     myproc()->state == RUNNING &&
     myproc() != 0)
    yield();
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080003808 stval=0x0000000000000018\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 4 of these lines. The kernel stopped in `kerneltrap()` itself, on a load from address 0x18 (`stval`). `myproc()` gave 0: the timer went off while `scheduler()` ran, between two processes, and no process was running. `->state` then read the field at 0x18 of no process at all. Test that there is a process first.

### myproc() alone as the test

```c
  // give up the CPU if this is a
  // timer interrupt.
  if(which_dev == 2 &&
     myproc() &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The timer takes the processor from a process in the kernel too, and does nothing while `scheduler()` runs between processes.

### in a variable

```c
  // give up the CPU if this is a
  // timer interrupt.
  struct proc *p = myproc();
  if(which_dev == 2 && p != 0 &&
     p->state == RUNNING)
    yield();
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The timer takes the processor from a process in the kernel too, and does nothing while `scheduler()` runs between processes.

### no RUNNING test

```c
  // give up the CPU if this is a
  // timer interrupt.
  if(which_dev == 2 &&
     myproc() != 0)
    yield();
```

- Output: `"hi\nchild\nparent\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The timer takes the processor from a process in the kernel too, and does nothing while `scheduler()` runs between processes.

### for any device

```c
  // give up the CPU if this is a
  // timer interrupt.
  if(myproc() != 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"hi\nchpialrde\nnt\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `order`’s two lines came mixed, letter by letter. Each letter that a program prints is a `write` of its own, and while the kernel wrote one, a device’s interrupt came, the console’s, and made the writer yield. `devintr()` gives 2 only for the timer: yield only then, with `which_dev == 2`. [expects "child\nparent"]

### || in place of &&

```c
  // give up the CPU if this is a
  // timer interrupt.
  if(which_dev == 2 &&
     (myproc() != 0 ||
     myproc()->state == RUNNING))
    yield();
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080003818 stval=0x0000000000000018\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 5 of these lines. The kernel stopped in `kerneltrap()` itself, on a load from address 0x18 (`stval`). `myproc()` gave 0: the timer went off while `scheduler()` ran, between two processes, and no process was running. `->state` then read the field at 0x18 of no process at all. Test that there is a process first.

### == 0 in place of != 0

```c
  // give up the CPU if this is a
  // timer interrupt.
  if(which_dev == 2 &&
     myproc() == 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080003818 stval=0x0000000000000018\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 5 of these lines. The kernel stopped in `kerneltrap()` itself, on a load from address 0x18 (`stval`). `myproc()` gave 0: the timer went off while `scheduler()` ran, between two processes, and no process was running. `->state` then read the field at 0x18 of no process at all. Test that there is a process first.

### which_dev 1

```c
  // give up the CPU if this is a
  // timer interrupt.
  if(which_dev == 1 &&
     myproc() != 0 &&
     myproc()->state == RUNNING)
    yield();
```

- Output: `"hi\nchpialrde\nnt\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `order`’s two lines came mixed, letter by letter. Each letter that a program prints is a `write` of its own, and while the kernel wrote one, a device’s interrupt came, the console’s, and made the writer yield. `devintr()` gives 2 only for the timer: yield only then, with `which_dev == 2`. [expects "child\nparent"]

