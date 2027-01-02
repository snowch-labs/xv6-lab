<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  while((path = skipelem(
           path, name)) != 0){
    ilock(ip);
    if(ip->type != T_DIR){
      iunlockput(ip);
      return 0;
    }
    if(nameiparent &&
       *path == '\0'){
      iunlock(ip); // stop early
      return ip;
    }
    printf("look up %s in %d\n",
           name, ip->inum);
    next = dirlookup(ip, name,
                     0);
    if(next == 0){
      iunlockput(ip);
      return 0;
    }
    iunlockput(ip);
    ip = next;
  }
```

- Output: `"look up mkdir in 1\nlook up a in 1\nlook up echo in 23\nexec echo failed\nlook up echo in 1\nhi\n"` · The kernel started, and the program ran. The shell came back.
- Request: `7d1ef4af06195b2aa4b5c777ce73c29e7c38cee37c5f08036f9204318c2d0aee`

### the program to fix, unchanged

```c
  // start at the root
  ip = iget(ROOTDEV, ROOTINO);
```

- Output: `"cat: cannot open /a/f\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `/cat /a/f` found no `f` in `a`: `f` was made in the root. Every path starts at the root, also `f`, which should start at the current directory, `a`. [expects "hi"]

### the answer

```c
  if(*path == '/')
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = idup(myproc()->cwd);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Paths start at the root when they begin with `/`, and at the current directory otherwise.

### line 1 deleted

```c
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = idup(myproc()->cwd);
```

- Did not build. Line 3. Compiler: `kernel/fs.c:635: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 3 deleted

```c
  if(*path == '/')
    ip = iget(ROOTDEV, ROOTINO);
    ip = idup(myproc()->cwd);
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080005ab8 stval=0x0000000000000150\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 3 of these lines. The kernel stopped. Is the test `*path == '/'`, so that `/` starts at the root? Before there is any process, xv6 looks up `/`, and `myproc()` is 0 then.

### line 1 twice

```c
  if(*path == '/')
  if(*path == '/')
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = idup(myproc()->cwd);
```

- Output: `"panic: ilock\n"` · End: The kernel stopped with a panic: `ilock`.
- Hint (panic): The kernel stopped with a panic. It says `ilock`: `namex()` locked something that is not a slot in use. Does every path get a start: `iget(ROOTDEV, ROOTINO)` when `*path == '/'`, and `idup(myproc()->cwd)` otherwise, with `else` on the second?

### line 3 twice

```c
  if(*path == '/')
    ip = iget(ROOTDEV, ROOTINO);
  else
  else
    ip = idup(myproc()->cwd);
```

- Did not build. Line 5. Compiler: `kernel/fs.c:637: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 1 and 2 swapped

```c
    ip = iget(ROOTDEV, ROOTINO);
  if(*path == '/')
  else
    ip = idup(myproc()->cwd);
```

- Did not build. Line 4. Compiler: `kernel/fs.c:636: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### the test turned round

```c
  if(*path != '/')
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = idup(myproc()->cwd);
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080005abc stval=0x0000000000000150\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 4 of these lines. The kernel stopped. Is the test `*path == '/'`, so that `/` starts at the root? Before there is any process, xv6 looks up `/`, and `myproc()` is 0 then.

### path[0]

```c
  if(path[0] == '/')
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = idup(myproc()->cwd);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Paths start at the root when they begin with `/`, and at the current directory otherwise.

### a test of the string "/"

```c
  if(path == "/")
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = idup(myproc()->cwd);
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080005abc stval=0x0000000000000150\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 4 of these lines. The kernel stopped. Is the test `*path == '/'`, so that `/` starts at the root? Before there is any process, xv6 looks up `/`, and `myproc()` is 0 then.

### the root in both

```c
  if(*path == '/')
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = iget(ROOTDEV, ROOTINO);
```

- Output: `"cat: cannot open /a/f\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. `/cat /a/f` found no `f` in `a`: `f` was made in the root. Every path starts at the root, also `f`, which should start at the current directory, `a`. [expects "hi"]

### the current directory in both

```c
  if(*path == '/')
    ip = idup(myproc()->cwd);
  else
    ip = idup(myproc()->cwd);
```

- Output: `"scause 0x000000000000000d\nsepc=0x0000000080005aa4 stval=0x0000000000000150\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic, at line 2 of these lines. The kernel stopped as it started. Before there is any process, xv6 looks up `/` for the first one, and `myproc()` is 0. A path that starts with `/` must start at the root, `iget(ROOTDEV, ROOTINO)`.

### cwd without idup

```c
  if(*path == '/')
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = myproc()->cwd;
```

- Output: `"panic: ilock\n"` · End: The kernel stopped with a panic: `ilock`.
- Hint (panic): The kernel stopped with a panic. It says `ilock`: `namex()` locked a slot whose users had all let go of it. It took the current directory without adding a user, and let go of it as it moved on. Take it with `idup(myproc()->cwd)`.

### through a variable p

```c
  struct proc *p = myproc();
  if(*path == '/')
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = idup(p->cwd);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Paths start at the root when they begin with `/`, and at the current directory otherwise.

### a test of myproc() alone

```c
  if(myproc() == 0)
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = idup(myproc()->cwd);
```

- Output: `"exec /echo failed\nexec /cat failed\nexec /cat failed\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. A path that starts with `/` should start at the root, `iget(ROOTDEV, ROOTINO)`, and any other at `idup(myproc()->cwd)`. Is the test `*path == '/'`? [expects ""]

### braces

```c
  if(*path == '/'){
    ip = iget(ROOTDEV, ROOTINO);
  } else {
    ip = idup(myproc()->cwd);
  }
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Paths start at the root when they begin with `/`, and at the current directory otherwise.

### a ?:

```c
  ip = *path == '/' ?
    iget(ROOTDEV, ROOTINO) :
    idup(myproc()->cwd);
```

- Output: `"hi\nhi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Paths start at the root when they begin with `/`, and at the current directory otherwise.

