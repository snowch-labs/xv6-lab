<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  read_head();
  printf("replay: %d blocks\n",
    log.lh.n);
  install_trans(1);
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\nreplay: 3 blocks\n[the power goes off]\n[the power comes back, and xv6 starts again]\nreplay: 3 blocks\na holds 6 bytes\n"` · The kernel started, and the program ran. The shell came back.
- Request: `da62ea74ca956f4639a84f2a3918a4686f4d18cacd5b52cea94e4dd2bcc16d04`

### the program to fix, unchanged

```c
  read_head();
  int n = log.lh.n;
  // clear the log first, so that
  // it is never replayed twice
  log.lh.n = 0;
  write_head();
  log.lh.n = n;
  install_trans(1);
  log.lh.n = 0;
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The six bytes are lost: the header on the disk was cleared before the blocks were home, so the next start found nothing to replay. Clear the header after `install_trans(1);`, not before it. [expects "a holds 6 bytes"]

### the answer

```c
  read_head();
  install_trans(1);
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A replay cut short now leaves the log as it was, and the next start finishes it.

### line 1 deleted

```c
  install_trans(1);
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The six bytes are lost. Does the replay read the header, `read_head();`, and copy the blocks home, `install_trans(1);`, while the header on the disk still names them? [expects "a holds 6 bytes"]

### line 2 deleted

```c
  read_head();
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The six bytes are lost. Does the replay read the header, `read_head();`, and copy the blocks home, `install_trans(1);`, while the header on the disk still names them? [expects "a holds 6 bytes"]

### line 3 deleted

```c
  read_head();
  install_trans(1);
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the replay does not end by clearing the header: after `install_trans(1);`, set `log.lh.n = 0;` and call `write_head();`, or every start copies the same blocks again. (general)

### line 4 deleted

```c
  read_head();
  install_trans(1);
  log.lh.n = 0;
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the replay does not end by clearing the header: after `install_trans(1);`, set `log.lh.n = 0;` and call `write_head();`, or every start copies the same blocks again. (general)

### line 1 twice

```c
  read_head();
  read_head();
  install_trans(1);
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A replay cut short now leaves the log as it was, and the next start finishes it.

### line 2 twice

```c
  read_head();
  install_trans(1);
  install_trans(1);
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A replay cut short now leaves the log as it was, and the next start finishes it.

### line 3 twice

```c
  read_head();
  install_trans(1);
  log.lh.n = 0;
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A replay cut short now leaves the log as it was, and the next start finishes it.

### line 4 twice

```c
  read_head();
  install_trans(1);
  log.lh.n = 0;
  write_head();
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A replay cut short now leaves the log as it was, and the next start finishes it.

### lines 1 and 2 swapped

```c
  install_trans(1);
  read_head();
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The six bytes are lost. Does the replay read the header, `read_head();`, and copy the blocks home, `install_trans(1);`, while the header on the disk still names them? [expects "a holds 6 bytes"]

### lines 2 and 3 swapped

```c
  read_head();
  log.lh.n = 0;
  install_trans(1);
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The six bytes are lost. Does the replay read the header, `read_head();`, and copy the blocks home, `install_trans(1);`, while the header on the disk still names them? [expects "a holds 6 bytes"]

### lines 3 and 4 swapped

```c
  read_head();
  install_trans(1);
  write_head();
  log.lh.n = 0;
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the replay does not end by clearing the header: after `install_trans(1);`, set `log.lh.n = 0;` and call `write_head();`, or every start copies the same blocks again. (general)

### no read_head

```c
  install_trans(1);
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The six bytes are lost. Does the replay read the header, `read_head();`, and copy the blocks home, `install_trans(1);`, while the header on the disk still names them? [expects "a holds 6 bytes"]

### no install_trans

```c
  read_head();
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The six bytes are lost. Does the replay read the header, `read_head();`, and copy the blocks home, `install_trans(1);`, while the header on the disk still names them? [expects "a holds 6 bytes"]

### the header cleared first

```c
  read_head();
  log.lh.n = 0;
  write_head();
  install_trans(1);
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 0 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The six bytes are lost: the header on the disk was cleared before the blocks were home, so the next start found nothing to replay. Clear the header after `install_trans(1);`, not before it. [expects "a holds 6 bytes"]

### install_trans(0) (unpins what was never pinned)

```c
  read_head();
  install_trans(0);
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the replay must call `install_trans(1)`. The 1 says that it is a replay: as xv6 starts, no block of the log is kept in the cache for it, so none may be let go. (general)

### the header written, not cleared

```c
  read_head();
  install_trans(1);
  write_head();
  log.lh.n = 0;
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the replay does not end by clearing the header: after `install_trans(1);`, set `log.lh.n = 0;` and call `write_head();`, or every start copies the same blocks again. (general)

### the replay twice (right, and slower)

```c
  read_head();
  install_trans(1);
  install_trans(1);
  log.lh.n = 0;
  write_head();
```

- Output: `"[the power goes off]\n[the power comes back, and xv6 starts again]\n[the power goes off]\n[the power comes back, and xv6 starts again]\na holds 6 bytes\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A replay cut short now leaves the log as it was, and the next start finishes it.

