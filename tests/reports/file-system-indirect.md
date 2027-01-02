<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  for(tot = 0; tot < n;
      tot += m){
    uint a = bmap(ip, off/BSIZE);
    if(ip->type == T_FILE &&
       off % BSIZE == 0)
      printf("block %d at %d\n",
             off/BSIZE, a);
    bp = bread(ip->dev, a);
    m = min(n - tot,
            BSIZE - off%BSIZE);
    if(either_copyin(
         bp->data + off%BSIZE,
         user_src, src, m) < 0){
      brelse(bp);
      break;
    }
    log_write(bp);
    brelse(bp);
    off += m;
    src += m;
  }
```

- Output: `"block 0 at 273\nblock 1 at 274\nblock 2 at 275\nblock 3 at 276\nblock 4 at 277\nblock 5 at 278\nblock 6 at 279\nblock 7 at 280\nblock 8 at 281\nblock 9 at 282\nblock 10 at 283\nblock 11 at 284\nblock 12 at 286\n"` · The kernel started, and the program ran. The shell came back.
- Request: `ae7dde48f3754bbab2b4ac9f61446f02253c9e2b4c1be256cb03ee3e70944fe2`

### the program to fix, unchanged

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0)
      addr = balloc(ip->dev);
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"panic: log_write outside of trans\n"` · End: The kernel stopped with a panic: `log_write outside of trans`.
- Hint (panic): The kernel stopped with a panic. It says `log_write outside of trans`: `bmap()` took a new block while `two` only read the file. `addrs[NDIRECT]` was still 0: the number of the list was never kept there, so each `bmap()` made a new list.

### the answer

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"f: 13000 right\ng: 13000 right\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The list block is kept in the inode, so each file’s 13th block is found again.

### line 1 deleted

```c
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"f: 13000 right\ng: 13000 right\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep `bn -= NDIRECT;` as the first line, before the test `bn < NINDIRECT`: number 0 of the list is for block 12 of the file, and the test must see the place in the list, so that a file stops at 268 blocks, where the list ends. (general)

### line 2 deleted

```c
  bn -= NDIRECT;
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Did not build. Line 0. Compiler: `kernel/fs.c:407: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 19 deleted

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
```

- Did not build. Line 0. Compiler: `kernel/fs.c:414: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 1 twice

```c
  bn -= NDIRECT;
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"panic: bmap: out of range\n"` · End: The kernel stopped with a panic: `bmap: out of range`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines as they were, and add only the line that keeps the list’s number in the inode, `ip->addrs[NDIRECT] = addr;`, where the list is made.

### line 2 twice

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Did not build. Line 0. Compiler: `kernel/fs.c:416: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 19 twice

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/fs.c:409: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 1 and 2 swapped

```c
  if(bn < NINDIRECT){
  bn -= NDIRECT;
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"f: 13000 right\ng: 13000 right\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep `bn -= NDIRECT;` as the first line, before the test `bn < NINDIRECT`: number 0 of the list is for block 12 of the file, and the test must see the place in the list, so that a file stops at 268 blocks, where the list ends. (general)

### lines 2 and 3 swapped

```c
  bn -= NDIRECT;
    // the list: read it, or make
  if(bn < NINDIRECT){
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"f: 13000 right\ng: 13000 right\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The list block is kept in the inode, so each file’s 13th block is found again.

### one line, as xv6 has it

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0)
      ip->addrs[NDIRECT] = addr =
        balloc(ip->dev);
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"f: 13000 right\ng: 13000 right\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The list block is kept in the inode, so each file’s 13th block is found again.

### kept before it is taken

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      ip->addrs[NDIRECT] = addr;
      addr = balloc(ip->dev);
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"panic: log_write outside of trans\n"` · End: The kernel stopped with a panic: `log_write outside of trans`.
- Hint (panic): The kernel stopped with a panic. It says `log_write outside of trans`: `bmap()` took a new block while `two` only read the file. Is the number of the list block kept in `ip->addrs[NDIRECT]` when it is made?

### kept in addrs[bn]

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[bn] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"panic: log_write outside of trans\n"` · End: The kernel stopped with a panic: `log_write outside of trans`.
- Hint (panic): The kernel stopped with a panic. It says `log_write outside of trans`: `bmap()` took a new block while `two` only read the file. `addrs[NDIRECT]` was still 0: the number of the list was never kept there, so each `bmap()` made a new list.

### kept without braces

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0)
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"f: 13000 right\ng: 13000 right\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The list block is kept in the inode, so each file’s 13th block is found again.

### kept in addrs[NDIRECT - 1]

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT-1] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"panic: log_write outside of trans\n"` · End: The kernel stopped with a panic: `log_write outside of trans`.
- Hint (panic): The kernel stopped with a panic. It says `log_write outside of trans`: `bmap()` took a new block while `two` only read the file. `addrs[NDIRECT]` was still 0: the number of the list was never kept there, so each `bmap()` made a new list.

### kept outside the if

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0)
      addr = balloc(ip->dev);
    ip->addrs[NDIRECT] = addr;
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"f: 13000 right\ng: 13000 right\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The list block is kept in the inode, so each file’s 13th block is found again.

### no log_write of the list

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"f: 13000 right\ng: 13000 right\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep `log_write(bp);` after the new number is written into the list: the list block changed, and only a block in the log reaches the disk. Chapter 14 is about the log. (general)

### no brelse

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
      ip->addrs[NDIRECT] = addr;
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    return addr;
  }
```

- Output: `""` · End: `two` did not end, so the page stopped it.
- Hint (run): `two` did not end. A process waits for a buffer that is never given back. Does the second half of `bmap()` call `brelse(bp)` once before it returns?

### kept just after bread

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
    }
    bp = bread(ip->dev, addr);
    ip->addrs[NDIRECT] = addr;
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
```

- Output: `"f: 13000 right\ng: 13000 right\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The list block is kept in the inode, so each file’s 13th block is found again.

### kept after a[bn], before brelse

```c
  bn -= NDIRECT;
  if(bn < NINDIRECT){
    // the list: read it, or make
    // it if there is none yet
    addr = ip->addrs[NDIRECT];
    if(addr == 0){
      addr = balloc(ip->dev);
    }
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr =
        balloc(ip->dev);
      log_write(bp);
    }
    ip->addrs[NDIRECT] = addr;
    brelse(bp);
    return addr;
  }
```

- Output: `""` · End: The simulated computer broke down.
- Hint (run): `two` did not end. The list’s number is kept in `ip->addrs[NDIRECT]` after `addr = a[bn]`, when `addr` already holds the number of a data block: the inode then names a data block as its list. Keep `ip->addrs[NDIRECT] = addr;` right where the list is made.

