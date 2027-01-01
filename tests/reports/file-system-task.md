<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the files as given

- Shown: `"free: 0\n12 blocks: 0 used\n13 blocks: 0 used\nrm: 0 back\nfree: 0\n12 blocks: 0 used\n13 blocks: 0 used\nrm: 0 back\nhi\n"`
- Hint (run): Not right yet. `freeblocks()` gives back 0, as at the start of the task. Read the bitmap block, count the bits that are 0, and give back the count. [expects "free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back"]

### the answer

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nfree: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nhi\n"`
- PASS: Done. You counted the disk’s free blocks from its bitmap. The 13th block of `f` cost two, its list and itself, and `rm` gave all 14 back.

### no brelse

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 727\n"`
- Hint (run): `blocks` did not end. `freeblocks()` reads the bitmap with `bread()`, and never gives its buffer back with `brelse()`, so the buffer stays locked. The next `bread()` of the bitmap, by `freeblocks()` or by `balloc()`, waits for ever.

### brelse twice

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"panic: brelse\n"`
- Hint (panic): The kernel stopped with a panic. It says `brelse`: a buffer was given back that this process did not hold. Does `freeblocks()` call `brelse(bp)` once for each `bread()`, after the count?

### counts the used blocks

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) != 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 273\n12 blocks: -12 used\n13 blocks: -14 used\nrm: -14 back\nfree: 273\n12 blocks: -12 used\n13 blocks: -14 used\nrm: -14 back\nhi\n"`
- Hint (run): Not right yet. `free: 273` is the number of used blocks: 273 and 727 make 1000. Count the bits that are 0, `(bp->data[bi/8] & m) == 0`. [expects "free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back"]

### counts all 8192 bits

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 7919\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nfree: 7919\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nhi\n"`
- Hint (run): Not right yet. The count is larger than the disk, which has 1000 blocks. The bitmap block has 8192 bits, but only the first `sb.size` stand for blocks. Stop at `sb.size`. [expects "free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back"]

### counts to nblocks

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.nblocks; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 681\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nfree: 681\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nhi\n"`
- Hint (run): Not right yet. `free: 681` counts 46 blocks too few. `sb.nblocks`, 954, is the number of blocks for files, but the bitmap has a bit for every block of the disk, from 0 to `sb.size - 1`, 999. [expects "free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back"]

### the wrong byte

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 966\n12 blocks: 2 used\n13 blocks: 2 used\nrm: 2 back\nfree: 966\n12 blocks: 2 used\n13 blocks: 2 used\nrm: 2 back\nhi\n"`
- Hint (run): Not right yet. The count is not right: the disk has 727 free blocks at the start. Block `bi`’s bit is bit `bi % 8` of byte `bi / 8`, `bp->data[bi/8] & (1 << (bi % 8))`, and the block is free when it is 0. Count it for each `bi` from 0 to `sb.size - 1`. [expects "free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back"]

### the bit and the byte swapped

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi%8] &
+           (1 << (bi / 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 744\n12 blocks: 0 used\n13 blocks: 0 used\nrm: 0 back\nfree: 744\n12 blocks: 0 used\n13 blocks: 0 used\nrm: 0 back\nhi\n"`
- Hint (run): Not right yet. The count is not right: the disk has 727 free blocks at the start. Block `bi`’s bit is bit `bi % 8` of byte `bi / 8`, `bp->data[bi/8] & (1 << (bi % 8))`, and the block is free when it is 0. Count it for each `bi` from 0 to `sb.size - 1`. [expects "free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back"]

### the place, not the bit

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (bi % 8)) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 758\n12 blocks: 10 used\n13 blocks: 10 used\nrm: 10 back\nfree: 758\n12 blocks: 10 used\n13 blocks: 10 used\nrm: 10 back\nhi\n"`
- Hint (run): Not right yet. The count is not right: the disk has 727 free blocks at the start. Block `bi`’s bit is bit `bi % 8` of byte `bi / 8`, `bp->data[bi/8] & (1 << (bi % 8))`, and the block is free when it is 0. Count it for each `bi` from 0 to `sb.size - 1`. [expects "free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back"]

### the superblock read in place of the bitmap

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev, 1);
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 969\n12 blocks: 0 used\n13 blocks: 0 used\nrm: 0 back\nfree: 969\n12 blocks: 0 used\n13 blocks: 0 used\nrm: 0 back\nhi\n"`
- Hint (run): Not right yet. The count is not right. Which block does `freeblocks()` read? The bitmap is at `sb.bmapstart`, block 45: `BBLOCK(b, sb)` gives it for block `b`. [expects "free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back"]

### the first inode block read

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev, sb.inodestart);
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 993\n12 blocks: 0 used\n13 blocks: 0 used\nrm: 0 back\nfree: 993\n12 blocks: 0 used\n13 blocks: 0 used\nrm: 0 back\nhi\n"`
- Hint (run): Not right yet. The count is not right. Which block does `freeblocks()` read? The bitmap is at `sb.bmapstart`, block 45: `BBLOCK(b, sb)` gives it for block `b`. [expects "free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back"]

### block 45 by number

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev, 45);
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nfree: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nhi\n"`
- Hint (require, general): Almost. Output is right, but find the bitmap from the superblock: `bread(dev, BBLOCK(b, sb))`, or `bread(dev, sb.bmapstart)`. A number such as 45 is right only for this disk. (goes to kernel/fs.c)

### sb.bmapstart

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev, sb.bmapstart);
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nfree: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nhi\n"`
- PASS: Done. You counted the disk’s free blocks from its bitmap. The 13th block of `f` cost two, its list and itself, and `rm` gave all 14 back.

### 1000 by number

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < 1000;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < 1000; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nfree: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nhi\n"`
- Hint (require, general): Almost. Output is right, but stop at the size that the superblock gives, `sb.size`, and not at a number such as 1000: that is right only for this disk. (goes to kernel/fs.c)

### one block, no outer loop

`kernel/fs.c`:

```diff
+   int bi, n = 0;
+   bp = bread(dev, sb.bmapstart);
+   for(bi = 0; bi < sb.size; bi++)
+     if((bp->data[bi/8] & (1 << (bi % 8))) == 0)
+       n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nfree: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nhi\n"`
- PASS: Done. You counted the disk’s free blocks from its bitmap. The 13th block of `f` cost two, its list and itself, and `rm` gave all 14 back.

### the count not started at 0

`kernel/fs.c`:

```diff
+   int b, bi;
+   static int n;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 727\n12 blocks: -715 used\n13 blocks: -1428 used\nrm: 727 back\nfree: 3609\n12 blocks: -715 used\n13 blocks: -1428 used\nrm: 727 back\nhi\n"`
- Hint (run): Not right yet. The first count is right, but not the next ones. Does `freeblocks()` start its count at 0 on each call? A count that is `static`, or kept outside the function, goes on from the last call. [expects "free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back"]

### no struct buf

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"kernel/fs.c:116: error: 'bp' undeclared"`
- Hint (kernel): The kernel did not build. Declare the buffer first, at the start of the body, as `balloc()` does: `struct buf *bp;`. (goes to kernel/fs.c:116)

### larger disk not handled: inner bi < sb.size

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nfree: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nhi\n"`
- PASS: Done. You counted the disk’s free blocks from its bitmap. The 13th block of `f` cost two, its list and itself, and `rm` gave all 14 back.

### outer loop with b++

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b++){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 264628\n"`
- Hint (run): `blocks` did not end. `freeblocks()` never gave back its count: a loop that does not end, or a buffer that is not given back, so that the next `bread()` of it waits for ever. Do the loops stop at `sb.size`, and does each `bread()` have its `brelse(bp)`?

### for(int b = 0

`kernel/fs.c`:

```diff
+   int bi, n = 0;
+   for(int b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nfree: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nhi\n"`
- PASS: Done. You counted the disk’s free blocks from its bitmap. The 13th block of `f` cost two, its list and itself, and `rm` gave all 14 back.

### b = b + BPB

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b = b + BPB){
+     bp = bread(dev,
+           BBLOCK(b, sb));
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nfree: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nhi\n"`
- PASS: Done. You counted the disk’s free blocks from its bitmap. The 13th block of `f` cost two, its list and itself, and `rm` gave all 14 back.

### b/BPB + sb.bmapstart

`kernel/fs.c`:

```diff
+   int b, bi, n = 0;
+   for(b = 0; b < sb.size;
+       b += BPB){
+     bp = bread(dev,
+           b/BPB + sb.bmapstart);
+     for(bi = 0; bi < BPB &&
+         b + bi < sb.size; bi++)
+       if((bp->data[bi/8] &
+           (1 << (bi % 8))) == 0)
+         n++;
+   return n;
-   // Count them here.
```

- Shown: `"free: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nfree: 727\n12 blocks: 12 used\n13 blocks: 14 used\nrm: 14 back\nhi\n"`
- PASS: Done. You counted the disk’s free blocks from its bitmap. The 13th block of `f` cost two, its list and itself, and `rm` gave all 14 back.

