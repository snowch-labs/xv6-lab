<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  for(i = 0; i < NDIRECT; i++){
    if(ip->addrs[i]){
      printf("free %d\n",
             ip->addrs[i]);
      bfree(ip->dev,
            ip->addrs[i]);
      ip->addrs[i] = 0;
    }
  }
```

- Output: `"free 256\nfree 256\n"` · The kernel started, and the program ran. The shell came back.
- Request: `cc35a561b4bf4011a9562b008a2d359f0bef1111c806ad17a0caa33524332bed`

### the program to fix, unchanged

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
  }
```

- Output: `"panic: freeing free block\n"` · End: The kernel stopped with a panic: `freeing free block`.
- Hint (panic): The kernel stopped with a panic. It says `freeing free block`. `echo hi > f` freed the list block, but `addrs[NDIRECT]` kept its number. So the second `big f` used that old list, without `balloc()`, and `rm f` freed its blocks a second time.

### the answer

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
    ip->addrs[NDIRECT] = 0;
  }
```

- Output: `""` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `itrunc()` frees the list and forgets it, so the file’s next write makes a new one.

### line 1 deleted

```c
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
    ip->addrs[NDIRECT] = 0;
  }
```

- Did not build. Line 0. Compiler: `kernel/fs.c:439: error: ';' expected (got '->')`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 16 deleted

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
    ip->addrs[NDIRECT] = 0;
```

- Did not build. Line 0. Compiler: `kernel/fs.c:447: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 1 twice

```c
  if(ip->addrs[NDIRECT]){
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
    ip->addrs[NDIRECT] = 0;
  }
```

- Did not build. Line 0. Compiler: `kernel/fs.c:449: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 16 twice

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
    ip->addrs[NDIRECT] = 0;
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/fs.c:441: error: ';' expected (got '->')`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 1 and 2 swapped

```c
    // free the list's blocks
  if(ip->addrs[NDIRECT]){
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
    ip->addrs[NDIRECT] = 0;
  }
```

- Output: `""` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `itrunc()` frees the list and forgets it, so the file’s next write makes a new one.

### forgotten before it is freed

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    ip->addrs[NDIRECT] = 0;
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
  }
```

- Output: `""` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but free the list block first, and then forget its number: `bfree(ip->dev, ip->addrs[NDIRECT]);`, then `ip->addrs[NDIRECT] = 0;`. (general)

### forgotten after the inner }

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
  }
  ip->addrs[NDIRECT] = 0;
```

- Output: `""` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `itrunc()` frees the list and forgets it, so the file’s next write makes a new one.

### through a variable

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    uint l = ip->addrs[NDIRECT];
    ip->addrs[NDIRECT] = 0;
    bfree(ip->dev, l);
  }
```

- Output: `""` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `itrunc()` frees the list and forgets it, so the file’s next write makes a new one.

### a[j] = 0, the number kept

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
      a[j] = 0;
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
  }
```

- Output: `"panic: freeing free block\n"` · End: The kernel stopped with a panic: `freeing free block`.
- Hint (panic): The kernel stopped with a panic. It says `freeing free block`. `echo hi > f` freed the list block, but `addrs[NDIRECT]` kept its number. So the second `big f` used that old list, without `balloc()`, and `rm f` freed its blocks a second time.

### the list never freed, its number forgotten

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    ip->addrs[NDIRECT] = 0;
  }
```

- Output: `""` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but free the list block itself too, after the blocks in it: `bfree(ip->dev, ip->addrs[NDIRECT]);`. Forgetting its number alone leaves it used in the bitmap for ever, though no file has it. (general)

### == in place of =

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
    ip->addrs[NDIRECT] == 0;
  }
```

- Output: `"panic: freeing free block\n"` · End: The kernel stopped with a panic: `freeing free block`.
- Hint (panic): The kernel stopped with a panic. It says `freeing free block`. `echo hi > f` freed the list block, but `addrs[NDIRECT]` kept its number. So the second `big f` used that old list, without `balloc()`, and `rm f` freed its blocks a second time.

### addrs[0] forgotten

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
    ip->addrs[0] = 0;
  }
```

- Output: `"panic: freeing free block\n"` · End: The kernel stopped with a panic: `freeing free block`.
- Hint (panic): The kernel stopped with a panic. It says `freeing free block`. `echo hi > f` freed the list block, but `addrs[NDIRECT]` kept its number. So the second `big f` used that old list, without `balloc()`, and `rm f` freed its blocks a second time.

### no brelse

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
    ip->addrs[NDIRECT] = 0;
  }
```

- Output: `""` · End: `big f` did not end, so the page stopped it.
- Hint (run): `big f` did not end. A process waits for a buffer that is never given back. Does the part call `brelse(bp)` once, after the loop?

### the list freed, its blocks not

```c
  if(ip->addrs[NDIRECT]){
    // free the list's blocks
    bp = bread(ip->dev,
          ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT;
        j++){
      if(a[j])
        ;
    }
    brelse(bp);
    // and the list itself
    bfree(ip->dev,
          ip->addrs[NDIRECT]);
    ip->addrs[NDIRECT] = 0;
  }
```

- Output: `""` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the loop that frees each block in the list: `bfree(ip->dev, a[j]);`. Without it, those blocks stay used in the bitmap for ever, though no file has them. (general)

