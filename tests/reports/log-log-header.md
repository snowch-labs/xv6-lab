<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  if (log.lh.n > 0) {
    write_log();
    printf("log written\n");
    write_head();
    printf("header written\n");
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
```

- Output: `"log written\nheader written\nlog written\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · The kernel started, and the program ran. The shell came back.
- Request: `8c2fde25c5b1e8678b12ba6bae61c12be7ed306f1768af775f5648424546ce64`

### the program to fix, unchanged

```c
  if (log.lh.n > 0) {
    write_head();
    write_log();
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n"` · End: After the power came back, the kernel did not reach the shell, so the page stopped it.
- Hint (boot): xv6 did not start again. Its header named blocks whose copies in the log were old, and the replay copied them over the disk’s own blocks. Write the log first, `write_log();`, and the header after it.

### the answer

```c
  if (log.lh.n > 0) {
    write_log();
    write_head();
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The header now reaches the disk only after the blocks it names, so a commit cut short is lost whole, or kept whole.

### line 1 deleted

```c
    write_log();
    write_head();
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
```

- Did not build. Line 0. Compiler: `kernel/log.c:202: error: declaration expected`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 7 deleted

```c
  if (log.lh.n > 0) {
    write_log();
    write_head();
    install_trans(0);
    log.lh.n = 0;
    write_head();
```

- Did not build. Line 0. Compiler: `kernel/log.c:215: error: cannot use local functions`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 1 twice

```c
  if (log.lh.n > 0) {
  if (log.lh.n > 0) {
    write_log();
    write_head();
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
```

- Did not build. Line 0. Compiler: `kernel/log.c:217: error: cannot use local functions`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### line 7 twice

```c
  if (log.lh.n > 0) {
    write_log();
    write_head();
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/log.c:204: error: declaration expected`
- Hint (build): The kernel did not build. Read the compiler’s words: they name a line of these lines.

### lines 1 and 2 swapped

```c
    write_log();
  if (log.lh.n > 0) {
    write_head();
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The header now reaches the disk only after the blocks it names, so a commit cut short is lost whole, or kept whole.

### no first header

```c
  if (log.lh.n > 0) {
    write_log();
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The six bytes were lost. The power went off after four writes of the second `save`: in the right order, its three blocks of the log and then its header. Does `write_head();` come right after `write_log();`, while `log.lh.n` still counts the blocks? [expects "a holds 6 bytes"]

### no write_log

```c
  if (log.lh.n > 0) {
    write_head();
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. xv6 did not reach the shell the first time: a commit as it started went wrong. Are all five steps there, in this order: `write_log();`, `write_head();`, `install_trans(0);`, `log.lh.n = 0;`, `write_head();`?

### the header after the copies home

```c
  if (log.lh.n > 0) {
    write_log();
    install_trans(0);
    write_head();
    log.lh.n = 0;
    write_head();
  }
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The six bytes were lost. The power went off after four writes of the second `save`: in the right order, its three blocks of the log and then its header. Does `write_head();` come right after `write_log();`, while `log.lh.n` still counts the blocks? [expects "a holds 6 bytes"]

### the copies home first

```c
  if (log.lh.n > 0) {
    install_trans(0);
    write_log();
    write_head();
    log.lh.n = 0;
    write_head();
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. xv6 did not reach the shell the first time: a commit as it started went wrong. Are all five steps there, in this order: `write_log();`, `write_head();`, `install_trans(0);`, `log.lh.n = 0;`, `write_head();`?

### the header cleared before the copies

```c
  if (log.lh.n > 0) {
    write_log();
    write_head();
    log.lh.n = 0;
    write_head();
    install_trans(0);
  }
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\nno file a\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `a` is not there at all: no block was copied to its home on the disk, and after the reboot the header named none. `install_trans(0)` copies the `log.lh.n` blocks of the log, so it must come before `log.lh.n = 0;`. [expects "a holds 0 bytes"]

### no last header

```c
  if (log.lh.n > 0) {
    write_log();
    write_head();
    install_trans(0);
    log.lh.n = 0;
  }
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Are all five steps there, each once: `write_log();`, `write_head();`, `install_trans(0);`, `log.lh.n = 0;`, `write_head();`?

### two headers, one before the log

```c
  if (log.lh.n > 0) {
    write_head();
    write_log();
    write_head();
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but a header is written before `write_log();`. Had the power gone off just after it, that header would name blocks that are not in the log yet. Write no header before the log. (general)

