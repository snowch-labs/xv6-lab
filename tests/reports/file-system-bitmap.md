<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  for(bi = 0; bi < BPB &&
      b + bi < sb.size; bi++){
    m = 1 << (bi % 8);
    if((bp->data[bi/8] & m)==0){
      printf("tested %d bits\n",
             bi + 1);
      bp->data[bi/8] |= m;
      log_write(bp);
      brelse(bp);
      bzero(dev, b + bi);
      return b + bi;
    }
  }
```

- Output: `"tested 257 bits\ntested 258 bits\n"` · The kernel started, and the program ran. The shell came back.
- Request: `d1e781da384a03f6eb4daa3635dedadcd8ba1376b03a1c58428e1ba35e568ec7`

### the program to fix, unchanged

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"x\n\u0000"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `b` shows `x`: `c` was given `b`’s block. `bfree()` cleared every bit of the byte but block `b`’s own, so `b`’s block, 257, was marked free, while `a`’s, 256, stayed used. [expects "hi"]

### the answer

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### line 1 deleted

```c
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"scause 0x000000000000000f\nsepc=0x00000000800043a8 stval=0x00000000800026fe\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 5 of these lines. The kernel stopped. Keep the lines of `bfree()` as they were, and change only line 6, so that it clears the bit `m` of byte `bi/8`, and no other.

### line 2 deleted

```c
  bp = bread(dev, BBLOCK(b, sb));
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep `bi = b % BPB;`: it is the place of block `b`’s bit in its bitmap block. Without it, `bi` holds whatever was there before. (general)

### line 3 deleted

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"panic: freeing free block\n"` · End: The kernel stopped with a panic: `freeing free block`.
- Hint (panic): The kernel stopped with a panic. It says `freeing free block`: a block’s bit was 0 when it was given back. `bfree()` cleared other blocks’ bits too. Clear only `m`: `bp->data[bi/8] &= ~m;`.

### line 4 deleted

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"panic: freeing free block\n"` · End: The kernel stopped with a panic: `freeing free block`.
- Hint (panic): The kernel stopped with a panic. It says `freeing free block`: a block’s bit was 0 when it was given back. `bfree()` cleared other blocks’ bits too. Clear only `m`: `bp->data[bi/8] &= ~m;`.

### line 6 deleted

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `bfree()` should clear exactly the bit of block `b`, in its byte: `bp->data[bi/8] &= ~m;`. Another bit cleared marks a used block free; a bit left at 1 keeps a free block from ever being used again. (general)

### line 7 deleted

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the end of `bfree()` as it was: `log_write(bp);`, which puts the changed bitmap block in the log, and then `brelse(bp);`. A block that is not logged never reaches the disk, and one that is given back first may already hold another block. (general)

### line 8 deleted

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
```

- Output: `""` · End: `rm a` did not end, so the page stopped it.
- Hint (run): `rm a` did not end. A process waits for the bitmap block’s buffer: it is still locked. Does `bfree()` read the block once, with `bread()`, and give it back once, with `brelse(bp)`?

### line 1 twice

```c
  bp = bread(dev, BBLOCK(b, sb));
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `""` · End: `rm a` did not end, so the page stopped it.
- Hint (run): `rm a` did not end. A process waits for the bitmap block’s buffer: it is still locked. Does `bfree()` read the block once, with `bread()`, and give it back once, with `brelse(bp)`?

### line 2 twice

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### line 3 twice

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### line 4 twice

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### line 6 twice

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### line 7 twice

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### line 8 twice

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
  brelse(bp);
```

- Output: `"panic: brelse\n"` · End: The kernel stopped with a panic: `brelse`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines of `bfree()` as they were, and change only line 6, so that it clears the bit `m` of byte `bi/8`, and no other.

### lines 1 and 2 swapped

```c
  bi = b % BPB;
  bp = bread(dev, BBLOCK(b, sb));
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### lines 2 and 3 swapped

```c
  bp = bread(dev, BBLOCK(b, sb));
  m = 1 << (bi % 8);
  bi = b % BPB;
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"panic: freeing free block\n"` · End: The kernel stopped with a panic: `freeing free block`.
- Hint (panic): The kernel stopped with a panic. It says `freeing free block`: a block’s bit was 0 when it was given back. `bfree()` cleared other blocks’ bits too. Clear only `m`: `bp->data[bi/8] &= ~m;`.

### lines 3 and 4 swapped

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  if((bp->data[bi/8] & m) == 0)
  m = 1 << (bi % 8);
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"panic: freeing free block\n"` · End: The kernel stopped with a panic: `freeing free block`.
- Hint (panic): The kernel stopped with a panic. It says `freeing free block`: a block’s bit was 0 when it was given back. `bfree()` cleared other blocks’ bits too. Clear only `m`: `bp->data[bi/8] &= ~m;`.

### lines 4 and 5 swapped

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
    panic("freeing free block");
  if((bp->data[bi/8] & m) == 0)
  bp->data[bi/8] &= ~m; // clear
  log_write(bp);
  brelse(bp);
```

- Output: `"panic: freeing free block\n"` · End: The kernel stopped with a panic: `freeing free block`.
- Hint (panic): The kernel stopped with a panic. It says `freeing free block`: a block’s bit was 0 when it was given back. `bfree()` cleared other blocks’ bits too. Clear only `m`: `bp->data[bi/8] &= ~m;`.

### lines 6 and 7 swapped

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  log_write(bp);
  bp->data[bi/8] &= ~m; // clear
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### lines 7 and 8 swapped

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m; // clear
  brelse(bp);
  log_write(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the end of `bfree()` as it was: `log_write(bp);`, which puts the changed bitmap block in the log, and then `brelse(bp);`. A block that is not logged never reaches the disk, and one that is given back first may already hold another block. (general)

### ^= m

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] ^= m;
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### written out

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] =
    bp->data[bi/8] & ~m;
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### ~(m)

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~(m);
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### ~(1 << (bi % 8))

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~(1 << (bi % 8));
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### ~bi

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~bi;
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `bfree()` should clear exactly the bit of block `b`, in its byte: `bp->data[bi/8] &= ~m;`. Another bit cleared marks a used block free; a bit left at 1 keeps a free block from ever being used again. (general)

### the whole byte cleared

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] = 0;
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `bfree()` should clear exactly the bit of block `b`, in its byte: `bp->data[bi/8] &= ~m;`. Another bit cleared marks a used block free; a bit left at 1 keeps a free block from ever being used again. (general)

### the wrong byte

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi] &= ~m;
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `bfree()` should clear exactly the bit of block `b`, in its byte: `bp->data[bi/8] &= ~m;`. Another bit cleared marks a used block free; a bit left at 1 keeps a free block from ever being used again. (general)

### |= ~m

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] |= ~m;
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `bfree()` should clear exactly the bit of block `b`, in its byte: `bp->data[bi/8] &= ~m;`. Another bit cleared marks a used block free; a bit left at 1 keeps a free block from ever being used again. (general)

### -= m

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] -= m;
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `bfree()` clears one bit, so only the removed file’s block is free again.

### ! in place of ~

```c
  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= !m;
  log_write(bp);
  brelse(bp);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `bfree()` should clear exactly the bit of block `b`, in its byte: `bp->data[bi/8] &= ~m;`. Another bit cleared marks a used block free; a bit left at 1 keeps a free block from ever being used again. (general)

