<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_getpid]  sys_uptime,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_uptime,
```

- Output: `"10\n"` · The kernel started, and the program ran. The shell came back.
- Request: `38bf5a7cd5b0838761c8593ff34bb783a131c561e7d4b7aaa281beb230fd84df`

### the program to fix, unchanged

```c
[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_getpid]  sys_uptime,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_getpid,
```

- Output: `"pid 11\nticks 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The two calls are swapped: `getpid()` gave the ticks, and `uptime()` gave the process ID, 3, which is not more than 5. The table sends each number to a function. Look at lines 3 and 6. [expects "pid 3\nticks 1"]

### the answer

```c
[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_getpid]  sys_getpid,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_uptime,
```

- Output: `"pid 3\nticks 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each number leads to its own function again.

### only getpid mended

```c
[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_getpid]  sys_getpid,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_getpid,
```

- Output: `"pid 3\nticks 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Both places of the table have the same function, so both calls give back the same thing. Which function belongs at `SYS_uptime`? [expects "pid 3\nticks 1"]

### only uptime mended

```c
[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_getpid]  sys_uptime,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_uptime,
```

- Output: `"pid 11\nticks 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Both places of the table have the same function, so both calls give back the same thing. Which function belongs at `SYS_uptime`? [expects "pid 3\nticks 1"]

### getpid twice

```c
[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_getpid]  sys_getpid,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_getpid,
```

- Output: `"pid 3\nticks 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Both places of the table have the same function, so both calls give back the same thing. Which function belongs at `SYS_uptime`? [expects "pid 3\nticks 1"]

### the uptime place deleted

```c
[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_getpid]  sys_getpid,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
```

- Output: `"3 pt: unknown sys call 14\npid 3\nticks 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 printed `unknown sys call`: the table has no function at that number now. Each of the two calls needs its own function at its place. [expects "pid 3\nticks 1"]

### the getpid place deleted

```c
[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_uptime,
```

- Output: `"3 pt: unknown sys call 11\npid -1\nticks 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 printed `unknown sys call`: the table has no function at that number now. Each of the two calls needs its own function at its place. [expects "pid 3\nticks 1"]

### other spaces

```c
[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_getpid] sys_getpid,
[SYS_sbrk]    sys_sbrk,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_uptime,
```

- Output: `"pid 3\nticks 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each number leads to its own function again.

### the lines in another order

```c
[SYS_chdir]   sys_chdir,
[SYS_dup]     sys_dup,
[SYS_sbrk]    sys_sbrk,
[SYS_getpid]  sys_getpid,
[SYS_sleep]   sys_sleep,
[SYS_uptime]  sys_uptime,
```

- Output: `"pid 3\nticks 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each number leads to its own function again.

