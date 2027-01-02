<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  readsb(dev, &sb);
  if(sb.magic != FSMAGIC)
    panic("invalid file system");
  printf("size %d\n", sb.size);
  printf("nblocks %d\n",
         sb.nblocks);
  printf("log %d\n",
         sb.logstart);
  printf("inodes %d\n",
         sb.inodestart);
  printf("bitmap %d\n",
         sb.bmapstart);
  initlog(dev, &sb);
```

- Output: `"size 1000\nnblocks 954\nlog 2\ninodes 32\nbitmap 45\ninit: starting sh\n"` · The kernel started, and the program ran. The shell came back.
- Request: `38dc198e3bbbf576256ef77bb2761bd535ab31da1710c1901f9d9d47c5cb2642`

### the program to fix, unchanged

```c
  bp = bread(dev, 0);
  memmove(sb, bp->data,
          sizeof(*sb));
  brelse(bp);
```

- Output: `"panic: invalid file system\n"` · End: The kernel stopped with a panic: `invalid file system`.
- Hint (panic): The kernel stopped with a panic. It says `invalid file system`: the bytes that `readsb()` copied do not start with the magic number. Block 0 holds nothing for xv6. Which block is the superblock?

### the answer

```c
  bp = bread(dev, 1);
  memmove(sb, bp->data,
          sizeof(*sb));
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): xv6 reads its superblock from block 1, and finds every region of the disk from there.

### line 1 deleted

```c
  memmove(sb, bp->data,
          sizeof(*sb));
  brelse(bp);
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080001244 stval=0x0000003fffffe018\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. `readsb()` should read block 1 with `bread`, copy `sizeof(*sb)` bytes into `sb`, and give the buffer back with `brelse(bp)`.

### line 2 deleted

```c
  bp = bread(dev, 1);
          sizeof(*sb));
  brelse(bp);
```

- Did not build. Line 2. Compiler: `kernel/fs.c:36: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 4 deleted

```c
  bp = bread(dev, 1);
  memmove(sb, bp->data,
          sizeof(*sb));
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but give the buffer back with `brelse(bp);`. A buffer that is not given back stays locked, and is never used for another block. (general)

### line 1 twice

```c
  bp = bread(dev, 1);
  bp = bread(dev, 1);
  memmove(sb, bp->data,
          sizeof(*sb));
  brelse(bp);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. `readsb()` reads block 1 twice, and the second `bread()` waits for ever: the first buffer of that block is still locked, by this very process.

### line 2 twice

```c
  bp = bread(dev, 1);
  memmove(sb, bp->data,
  memmove(sb, bp->data,
          sizeof(*sb));
  brelse(bp);
```

- Did not build. Line 2. Compiler: `kernel/fs.c:38: error: ',' expected (got ';')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 4 twice

```c
  bp = bread(dev, 1);
  memmove(sb, bp->data,
          sizeof(*sb));
  brelse(bp);
  brelse(bp);
```

- Output: `"panic: brelse\n"` · End: The kernel stopped with a panic: `brelse`.
- Hint (panic): The kernel stopped with a panic. It says `brelse` or `bget: no buffers`: a buffer was given back twice, or never. Call `bread()` once, and `brelse(bp)` once, after the copy.

### lines 1 and 2 swapped

```c
  memmove(sb, bp->data,
  bp = bread(dev, 1);
          sizeof(*sb));
  brelse(bp);
```

- Did not build. Line 2. Compiler: `kernel/fs.c:36: error: ',' expected (got ';')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 2 and 3 swapped

```c
  bp = bread(dev, 1);
          sizeof(*sb));
  memmove(sb, bp->data,
  brelse(bp);
```

- Did not build. Line 2. Compiler: `kernel/fs.c:36: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### block 2, the log

```c
  bp = bread(dev, 2);
  memmove(sb, bp->data,
          sizeof(*sb));
  brelse(bp);
```

- Output: `"panic: invalid file system\n"` · End: The kernel stopped with a panic: `invalid file system`.
- Hint (panic): The kernel stopped with a panic. It says `invalid file system`: the bytes that `readsb()` copied do not start with the magic number. Read block 1, the superblock, and copy `sizeof(*sb)` bytes of it into `sb`.

### block 45, the bitmap

```c
  bp = bread(dev, 45);
  memmove(sb, bp->data,
          sizeof(*sb));
  brelse(bp);
```

- Output: `"panic: invalid file system\n"` · End: The kernel stopped with a panic: `invalid file system`.
- Hint (panic): The kernel stopped with a panic. It says `invalid file system`: the bytes that `readsb()` copied do not start with the magic number. Read block 1, the superblock, and copy `sizeof(*sb)` bytes of it into `sb`.

### ROOTINO, which is 1

```c
  bp = bread(dev, ROOTINO);
  memmove(sb, bp->data,
          sizeof(*sb));
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): xv6 reads its superblock from block 1, and finds every region of the disk from there.

### the size of the pointer

```c
  bp = bread(dev, 1);
  memmove(sb, bp->data,
          sizeof(sb));
  brelse(bp);
```

- Output: `"panic: ilock: no type\n"` · End: The kernel stopped with a panic: `ilock: no type`.
- Hint (panic): The kernel stopped with a panic. `sizeof(sb)` is the size of the pointer `sb`, 8 bytes: only the magic number and the size were copied, and the other fields of the superblock stayed 0. Copy the whole record: `sizeof(*sb)`.

### the size of the record by name

```c
  bp = bread(dev, 1);
  memmove(sb, bp->data,
          sizeof(struct superblock));
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): xv6 reads its superblock from block 1, and finds every region of the disk from there.

### a copy of the record

```c
  bp = bread(dev, 1);
  *sb = *(struct superblock*)bp->data;
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): xv6 reads its superblock from block 1, and finds every region of the disk from there.

### block 0 kept, block 1 read below it

```c
  bp = bread(dev, 0);
  bp = bread(dev, 1);
  memmove(sb, bp->data,
          sizeof(*sb));
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but read the disk once, with one `bread()`, of block 1. Each `bread()` gives a buffer that stays locked until `brelse()` gives it back: a buffer of block 0 that is never given back is lost for good. (general)

### brelse before the copy

```c
  bp = bread(dev, 1);
  brelse(bp);
  memmove(sb, bp->data,
          sizeof(*sb));
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but copy first, and give the buffer back after: once it is given back, the kernel may use it for another block, and `bp->data` may hold other bytes. (general)

