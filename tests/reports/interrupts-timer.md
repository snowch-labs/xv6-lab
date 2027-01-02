<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  intr_off();
  uint t0 = ticks;
  int i = 0;
  while(i < 1000000)
    i++;
  printf("%d\n", ticks - t0);
  intr_on();
  printf("%d\n", ticks - t0);
  xticks = ticks;
```

- Output: `"0\n1\n"` · The kernel started, and the program ran. The shell came back.
- Request: `54977154aa7b784c4b842bc55fa3253eeef32e3a6a9c8a8f42ddb74100757565`

### the program to fix, unchanged

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  while(ticks - ticks0 < n)
    ;
  intr_on();
```

- Output: `""` · End: `s` did not end, so the page stopped it.
- Hint (run): `s` did not end. The loop waits for `ticks` to grow, but interrupts are off from `intr_off()` until after the loop. The timer’s interrupt cannot come in, so `clockintr()` never adds 1 to `ticks`.

### the answer

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### line 1 deleted

```c
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### line 2 deleted

```c
  // wait for n ticks; keep the
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### line 3 deleted

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### line 4 deleted

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"too short\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `sleep(3)` came back before 3 ticks had passed. Keep `ticks0 = ticks;` before the loop, and the loop itself: it must wait while `ticks - ticks0 < n`. [expects "slept"]

### line 5 deleted

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  while(ticks - ticks0 < n)
    ;
```

- Output: `""` · End: `s` did not end, so the page stopped it.
- Hint (run): `s` did not end. The loop waits for `ticks` to grow, but interrupts are off from `intr_off()` until after the loop. The timer’s interrupt cannot come in, so `clockintr()` never adds 1 to `ticks`.

### line 6 deleted

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
    ;
```

- Output: `"too short\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `sleep(3)` came back before 3 ticks had passed. Keep `ticks0 = ticks;` before the loop, and the loop itself: it must wait while `ticks - ticks0 < n`. [expects "slept"]

### line 1 twice

```c
  // wait for n ticks; keep the
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### line 2 twice

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### line 3 twice

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### line 4 twice

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### line 5 twice

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### line 6 twice

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### lines 1 and 2 swapped

```c
  // timer out meanwhile
  // wait for n ticks; keep the
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### lines 2 and 3 swapped

```c
  // wait for n ticks; keep the
  intr_off();
  // timer out meanwhile
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### lines 3 and 4 swapped

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  ticks0 = ticks;
  intr_off();
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### lines 4 and 5 swapped

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  intr_on();
  ticks0 = ticks;
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### lines 5 and 6 swapped

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  while(ticks - ticks0 < n)
  intr_on();
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### no intr_off

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### intr_on before ticks0

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  intr_on();
  ticks0 = ticks;
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### intr_on in the loop

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    intr_on();
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### intr_off and intr_on both gone

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  ticks0 = ticks;
  while(ticks - ticks0 < n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### wait one tick less

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n - 1)
    ;
```

- Output: `"too short\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `sleep(3)` came back before 3 ticks had passed. Keep `ticks0 = ticks;` before the loop, and the loop itself: it must wait while `ticks - ticks0 < n`. [expects "slept"]

### wait with <=

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 <= n)
    ;
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### no loop

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
```

- Output: `"too short\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `sleep(3)` came back before 3 ticks had passed. Keep `ticks0 = ticks;` before the loop, and the loop itself: it must wait while `ticks - ticks0 < n`. [expects "slept"]

### intr_off after the loop

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  intr_off();
  ticks0 = ticks;
  intr_on();
  while(ticks - ticks0 < n)
    ;
  intr_off();
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

### xv6 own sleep

```c
  // wait for n ticks; keep the
  // timer out meanwhile
  acquire(&tickslock);
  ticks0 = ticks;
  while(ticks - ticks0 < n)
    sleep(&ticks, &tickslock);
  release(&tickslock);
```

- Output: `"slept\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Interrupts are on while it waits, so each tick comes in and is counted, and `sleep(3)` ends. xv6’s own `sys_sleep()` does not spin: it sleeps until `clockintr()` wakes it, so that other processes can run meanwhile.

