<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  if(b->blockno == 1)
    printf("%p %p %d\n",
      disk.desc[idx[1]].addr,
      b->data, b->data[0]);
  // wait for the interrupt
  while(b->disk == 1)
    sleep(b, &disk.vdisk_lock);
  if(b->blockno == 1)
    printf("%d\n", b->data[0]);
```

- Output: `"0x000000008002d150 0x000000008002d150 0\n64\ninit: starting sh\n"` · The kernel started, and the program ran. The shell came back.
- Request: `2364e9d1c4d1a1ecb7c2c279e280898f59ebc4afb7493718c16aee8aead32941`

### the program to fix, unchanged

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  disk.desc[idx[1]].flags = 0;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"panic: invalid file system\n"` · End: The kernel stopped with a panic: `invalid file system`.
- Hint (panic): The kernel stopped with a panic. `fsinit()` read block 1, and found no xv6 file system in `b->data`. The data’s descriptor never has `VRING_DESC_F_WRITE`, so for a read too the disk took the bytes in `b->data` and wrote them to the disk, the wrong way.

### the answer

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### line 1 deleted

```c
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### line 2 deleted

```c
  // the data: BSIZE bytes
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### line 3 deleted

```c
  // the data: BSIZE bytes
  // at b->data
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep the address, the length, `VRING_DESC_F_NEXT` and `next` as they were, and set `VRING_DESC_F_WRITE` only for a read.

### line 5 deleted

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"panic: invalid file system\n"` · End: The kernel stopped with a panic: `invalid file system`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the address, `b->data`, and the length, `BSIZE`, as they were. For a read, the data’s descriptor needs `VRING_DESC_F_WRITE`, and for a write 0; then `|=` adds `VRING_DESC_F_NEXT` to both.

### line 6 deleted

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Did not build. Line 8. Compiler: `kernel/virtio_disk.c:247: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 8 deleted

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep the address, the length, `VRING_DESC_F_NEXT` and `next` as they were, and set `VRING_DESC_F_WRITE` only for a read.

### line 11 deleted

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep the address, the length, `VRING_DESC_F_NEXT` and `next` as they were, and set `VRING_DESC_F_WRITE` only for a read.

### line 13 deleted

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
    idx[2];
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep the address, the length, `VRING_DESC_F_NEXT` and `next` as they were, and set `VRING_DESC_F_WRITE` only for a read.

### line 1 twice

```c
  // the data: BSIZE bytes
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### line 2 twice

```c
  // the data: BSIZE bytes
  // at b->data
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### line 3 twice

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### line 5 twice

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### line 6 twice

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"panic: invalid file system\n"` · End: The kernel stopped with a panic: `invalid file system`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the address, `b->data`, and the length, `BSIZE`, as they were. For a read, the data’s descriptor needs `VRING_DESC_F_WRITE`, and for a write 0; then `|=` adds `VRING_DESC_F_NEXT` to both.

### line 8 twice

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Did not build. Line 10. Compiler: `kernel/virtio_disk.c:249: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 11 twice

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### line 13 twice

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### lines 1 and 2 swapped

```c
  // at b->data
  // the data: BSIZE bytes
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### lines 2 and 3 swapped

```c
  // the data: BSIZE bytes
  disk.desc[idx[1]].addr =
  // at b->data
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### lines 3 and 4 swapped

```c
  // the data: BSIZE bytes
  // at b->data
    (uint64) b->data;
  disk.desc[idx[1]].addr =
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep the address, the length, `VRING_DESC_F_NEXT` and `next` as they were, and set `VRING_DESC_F_WRITE` only for a read.

### lines 5 and 6 swapped

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  if(write) // the disk reads
  disk.desc[idx[1]].len = BSIZE;
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Did not build. Line 9. Compiler: `kernel/virtio_disk.c:248: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 6 and 7 swapped

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
    disk.desc[idx[1]].flags = 0;
  if(write) // the disk reads
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Did not build. Line 9. Compiler: `kernel/virtio_disk.c:248: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 8 and 9 swapped

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
    disk.desc[idx[1]].flags =
  else // the disk writes
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Did not build. Line 9. Compiler: `kernel/virtio_disk.c:248: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 11 and 12 swapped

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].flags |=
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `""` · End: The simulated computer broke down.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep the address, the length, `VRING_DESC_F_NEXT` and `next` as they were, and set `VRING_DESC_F_WRITE` only for a read.

### always WRITE

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  disk.desc[idx[1]].flags =
    VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep the address, the length, `VRING_DESC_F_NEXT` and `next` as they were, and set `VRING_DESC_F_WRITE` only for a read.

### the other way round

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write)
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  else
    disk.desc[idx[1]].flags = 0;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"panic: invalid file system\n"` · End: The kernel stopped with a panic: `invalid file system`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. `VRING_DESC_F_WRITE` is on the write’s side: with it, the disk writes `b->data`, which is what a read needs. For a write, the disk reads `b->data`: 0.

### with ?:

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  disk.desc[idx[1]].flags =
    write ? 0 : VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### if !write

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  disk.desc[idx[1]].flags = 0;
  if(!write)
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### with = for |=

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags =
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"panic: invalid file system\n"` · End: The kernel stopped with a panic: `invalid file system`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the address, `b->data`, and the length, `BSIZE`, as they were. For a read, the data’s descriptor needs `VRING_DESC_F_WRITE`, and for a write 0; then `|=` adds `VRING_DESC_F_NEXT` to both.

### 2 for the flag

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write)
    disk.desc[idx[1]].flags = 0;
  else
    disk.desc[idx[1]].flags = 2;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### write != 1

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write != 1)
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  else
    disk.desc[idx[1]].flags = 0;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### ?: with 2

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  disk.desc[idx[1]].flags =
    write ? 0 : 2;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A read lets the disk write `b->data`, and a write lets it read `b->data`.

### half a block

```c
  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = 512;
  if(write) // the disk reads
    disk.desc[idx[1]].flags = 0;
  else // the disk writes
    disk.desc[idx[1]].flags =
      VRING_DESC_F_WRITE;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
```

- Output: `"panic: ilock: no type\n"` · End: The kernel stopped with a panic: `ilock: no type`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the address, `b->data`, and the length, `BSIZE`, as they were. For a read, the data’s descriptor needs `VRING_DESC_F_WRITE`, and for a write 0; then `|=` adds `VRING_DESC_F_NEXT` to both.

