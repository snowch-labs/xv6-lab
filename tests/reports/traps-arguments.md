<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  num = p->trapframe->a7;
  if(p->pid == 3 &&
     num == SYS_write)
    p->trapframe->a2 = 1;
```

- Output: `"h\n1\n"` · The kernel started, and the program ran. The shell came back.
- Request: `84683093ab917ab8955f8bd41330719495b6695f82dadfefa1b493b6f1a08129`

### the program to fix, unchanged

```c
  if(argstr(1, old,
            MAXPATH) < 0 ||
     argstr(0, new,
            MAXPATH) < 0)
    return -1;
```

- Output: `"-1\n-1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `link` gave back -1. `old` was read from argument 1, which is `"copy"`, a file that does not exist. Which argument of `link(old, new)` is the old name? [expects "0\n3"]

### the answer

```c
  if(argstr(0, old,
            MAXPATH) < 0 ||
     argstr(1, new,
            MAXPATH) < 0)
    return -1;
```

- Output: `"0\n3\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sys_link` reads the old name from argument 0 and the new one from argument 1, as the program put them.

### line 1 deleted

```c
            MAXPATH) < 0 ||
     argstr(1, new,
            MAXPATH) < 0)
    return -1;
```

- Did not build. Line 1. Compiler: `kernel/sysfile.c:125: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 1 twice

```c
  if(argstr(0, old,
  if(argstr(0, old,
            MAXPATH) < 0 ||
     argstr(1, new,
            MAXPATH) < 0)
    return -1;
```

- Did not build. Line 1. Compiler: `kernel/sysfile.c:126: error: expression expected before 'if'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### only old mended

```c
  if(argstr(0, old,
            MAXPATH) < 0 ||
     argstr(0, new,
            MAXPATH) < 0)
    return -1;
```

- Output: `"-1\n-1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `link` gave back -1. Does `old` come from argument 0, and `new` from argument 1? [expects "0\n3"]

### only new mended

```c
  if(argstr(1, old,
            MAXPATH) < 0 ||
     argstr(1, new,
            MAXPATH) < 0)
    return -1;
```

- Output: `"-1\n-1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `link` gave back -1. `old` was read from argument 1, which is `"copy"`, a file that does not exist. Which argument of `link(old, new)` is the old name? [expects "0\n3"]

### both from 0

```c
  if(argstr(0, old,
            MAXPATH) < 0 ||
     argstr(0, new,
            MAXPATH) < 0)
    return -1;
```

- Output: `"-1\n-1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `link` gave back -1. Does `old` come from argument 0, and `new` from argument 1? [expects "0\n3"]

### new from 2

```c
  if(argstr(0, old,
            MAXPATH) < 0 ||
     argstr(2, new,
            MAXPATH) < 0)
    return -1;
```

- Output: `"0\n-1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `link("README", "copy")` should give back 0, and then `open("copy", 0)` gives back descriptor 3. `old` comes from argument 0, `new` from argument 1. [expects "0\n3"]

### on one line

```c
  if(argstr(0, old, MAXPATH) < 0 || argstr(1, new, MAXPATH) < 0)
    return -1;
```

- Output: `"0\n3\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sys_link` reads the old name from argument 0 and the new one from argument 1, as the program put them.

### no return -1

```c
  if(argstr(0, old,
            MAXPATH) < 0 ||
     argstr(1, new,
            MAXPATH) < 0)
    ;
```

- Output: `"0\n3\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `sys_link` reads the old name from argument 0 and the new one from argument 1, as the program put them.

