<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  if((ip = namei(path)) == 0){
    end_op();
    return -1;
  }
  if(path[0] == 'R')
    printf("valid %d size %d\n",
      ip->valid, ip->size);
  ilock(ip);
  if(path[0] == 'R')
    printf("valid %d size %d\n",
      ip->valid, ip->size);
```

- Output: `"valid 0 size 7688\nvalid 1 size 2059\n45 295 2059 README\n"` · The kernel started, and the program ran. The shell came back.
- Request: `5984126cc908c9f45f929afc7ed504cc6af5f1aa6e282e7c6d204f59d6ceb10c`

### the program to fix, unchanged

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  release(&icache.lock);

  return ip;
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. A free slot still says `valid 1` from the inode that used it before, so `ilock()` does not read the new inode: the kernel works with another file’s type, size and blocks. Mark the slot as not read.

### the answer

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### line 1 deleted

```c
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### line 2 deleted

```c
  // not in the table: take the
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### line 3 deleted

```c
  // not in the table: take the
  // free slot
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"panic: iget: no inodes\n"` · End: The kernel stopped with a panic: `iget: no inodes`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines of `iget()` as they were, and add only the line that marks the slot as not read.

### line 6 deleted

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does the new slot get all four fields: `dev`, `inum`, `ref = 1` and `valid = 0`?

### line 7 deleted

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but after `ip = empty;`, keep all the fields that the slot gets as they were: `ip->dev = dev;`, `ip->inum = inum;` and `ip->ref = 1;`. Here every inode is on one device, so a lost `dev` does not show, but it would on a machine with two disks. (general)

### line 8 deleted

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"panic: ilock: no type\n"` · End: The kernel stopped with a panic: `ilock: no type`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines of `iget()` as they were, and add only the line that marks the slot as not read.

### line 9 deleted

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"panic: ilock\n"` · End: The kernel stopped with a panic: `ilock`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines of `iget()` as they were, and add only the line that marks the slot as not read.

### line 10 deleted

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  release(&icache.lock);

  return ip;
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. A free slot still says `valid 1` from the inode that used it before, so `ilock()` does not read the new inode: the kernel works with another file’s type, size and blocks. Mark the slot as not read.

### line 11 deleted

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;

  return ip;
```

- Output: `"panic: sched locks\n"` · End: The kernel stopped with a panic: `sched locks`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines of `iget()` as they were, and add only the line that marks the slot as not read.

### line 13 deleted

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);
```

- Output: `"scause 0x000000000000000d\nsepc=0x00000000800049a0 stval=0x000000000000002a\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines of `iget()` as they were, and add only the line that marks the slot as not read.

### line 1 twice

```c
  // not in the table: take the
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### line 2 twice

```c
  // not in the table: take the
  // free slot
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### line 3 twice

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### line 6 twice

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### line 7 twice

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### line 8 twice

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### line 9 twice

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### line 10 twice

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### line 11 twice

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);
  release(&icache.lock);

  return ip;
```

- Output: `"panic: release\n"` · End: The kernel stopped with a panic: `release`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines of `iget()` as they were, and add only the line that marks the slot as not read.

### line 13 twice

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### lines 1 and 2 swapped

```c
  // free slot
  // not in the table: take the
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### lines 2 and 3 swapped

```c
  // not in the table: take the
  if(empty == 0)
  // free slot
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### lines 3 and 4 swapped

```c
  // not in the table: take the
  // free slot
    panic("iget: no inodes");
  if(empty == 0)

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"panic: iget: no inodes\n"` · End: The kernel stopped with a panic: `iget: no inodes`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines of `iget()` as they were, and add only the line that marks the slot as not read.

### lines 6 and 7 swapped

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip->dev = dev;
  ip = empty;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but after `ip = empty;`, keep all the fields that the slot gets as they were: `ip->dev = dev;`, `ip->inum = inum;` and `ip->ref = 1;`. Here every inode is on one device, so a lost `dev` does not show, but it would on a machine with two disks. (general)

### lines 7 and 8 swapped

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->inum = inum;
  ip->dev = dev;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### lines 8 and 9 swapped

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->ref = 1;
  ip->inum = inum;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### lines 9 and 10 swapped

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->valid = 0;
  ip->ref = 1;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### lines 10 and 11 swapped

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  release(&icache.lock);
  ip->valid = 0;

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but mark the slot as not read before `release(&icache.lock);`. Once the lock is given back, another process may find the slot with `iget()` and lock it. (general)

### lines 11 and 12 swapped

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;

  release(&icache.lock);
  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### valid set after the lock is given back

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  release(&icache.lock);
  ip->valid = 0;

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but mark the slot as not read before `release(&icache.lock);`. Once the lock is given back, another process may find the slot with `iget()` and lock it. (general)

### valid set first

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  empty->valid = 0;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  release(&icache.lock);

  return ip;
```

- Output: `"45 295 2059 README\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): A slot that changes inode is marked not read, so `ilock()` reads the new inode from the disk.

### valid = 0 on the old ip, before ip = empty

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip->valid = 0;
  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  release(&icache.lock);

  return ip;
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Does the new slot get all four fields: `dev`, `inum`, `ref = 1` and `valid = 0`?

### valid 1

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 1;
  release(&icache.lock);

  return ip;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped. Keep the lines of `iget()` as they were, and add only the line that marks the slot as not read.

### the size cleared in its place

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->size = 0;
  release(&icache.lock);

  return ip;
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. A free slot still says `valid 1` from the inode that used it before, so `ilock()` does not read the new inode: the kernel works with another file’s type, size and blocks. Mark the slot as not read.

### the type cleared in its place

```c
  // not in the table: take the
  // free slot
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->type = 0;
  release(&icache.lock);

  return ip;
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. A free slot still says `valid 1` from the inode that used it before, so `ilock()` does not read the new inode: the kernel works with another file’s type, size and blocks. Mark the slot as not read.

