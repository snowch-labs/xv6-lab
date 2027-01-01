<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

## Step 1: Take W away from the page

### the files that the step begins with

- Shown: `"none -1\nguard -1\nhigh -1\nwatch -1\nagain -1\nread 0\nafter\n"`
- Hint (run): Not right yet. `watch -1`: `sys_watch` gave back -1 for `p`, a new page that the program may write, and the write went through. Does it get to the end, where it takes W away and gives back 0? Look at each test that gives back -1. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### the answer

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- PASS: Done. The page of `p` has no W now, and its entry is marked. Its write traps, and the next step catches it.

### kernel/sysproc.c: line 93 deleted

`kernel/sysproc.c`:

```diff
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch -1\nagain -1\nread 0\nafter\n"`
- Hint (run): Not right yet. `watch -1`: `sys_watch` gave back -1 for `p`, a new page that the program may write, and the write went through. Does it get to the end, where it takes W away and gives back 0? Look at each test that gives back -1. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### kernel/sysproc.c: line 95 deleted

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:96: error: 'pt' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:96)

### kernel/sysproc.c: line 96 deleted

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:96: error: 'pte' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:96)

### kernel/sysproc.c: line 97 deleted

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:97: error: 'pte' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:97)

### kernel/sysproc.c: line 98 deleted

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:98: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:98)

### kernel/sysproc.c: line 99 deleted

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:99: error: expression expected before 'return'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:99)

### kernel/sysproc.c: line 101 deleted

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch -1\nagain -1\nread 0\nafter\n"`
- Hint (run): Not right yet. `watch -1`: `sys_watch` gave back -1 for `p`, a new page that the program may write, and the write went through. Does it get to the end, where it takes W away and gives back 0? Look at each test that gives back -1. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### kernel/sysproc.c: line 103 deleted

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:103: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:103)

### kernel/sysproc.c: line 104 deleted

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:104: error: expression expected before 'return'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:104)

### kernel/sysproc.c: line 106 deleted

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nafter\n"`
- Hint (run): Not right yet. `after` shows: the write to `p[100]` went through, so the page still has W. Take W away in the entry itself, through the address that `walk()` gave: `*pte = (*pte & ~PTE_W) | PTE_WATCH;`. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### kernel/sysproc.c: line 107 deleted

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:107: error: expression expected before 'return'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:107)

### kernel/sysproc.c: line 93 twice

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- PASS: Done. The page of `p` has no W now, and its entry is marked. Its write traps, and the next step catches it.

### kernel/sysproc.c: line 95 twice

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:96: error: ';' expected (got 'pt')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:96)

### kernel/sysproc.c: line 96 twice

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- PASS: Done. The page of `p` has no W now, and its entry is marked. Its write traps, and the next step catches it.

### kernel/sysproc.c: line 97 twice

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:98: error: redeclaration of 'pte'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:98)

### kernel/sysproc.c: line 98 twice

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:99: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:99)

### kernel/sysproc.c: line 99 twice

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:100: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:100)

### kernel/sysproc.c: line 101 twice

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- PASS: Done. The page of `p` has no W now, and its entry is marked. Its write traps, and the next step catches it.

### kernel/sysproc.c: line 103 twice

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:104: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:104)

### kernel/sysproc.c: line 104 twice

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:105: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:105)

### kernel/sysproc.c: line 106 twice

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:107: error: lvalue expected"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:107)

### kernel/sysproc.c: line 107 twice

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- PASS: Done. The page of `p` has no W now, and its entry is marked. Its write traps, and the next step catches it.

### kernel/sysproc.c: lines 93 and 94 swapped

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:95: error: ';' expected (got 'pt')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:95)

### kernel/sysproc.c: lines 95 and 96 swapped

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     myproc()->pagetable;
+   pagetable_t pt =
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:97: error: 'pte' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:97)

### kernel/sysproc.c: lines 96 and 97 swapped

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+   pte_t *pte = walk(pt, va, 0);
+     myproc()->pagetable;
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:96: error: 'pte' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:96)

### kernel/sysproc.c: lines 97 and 98 swapped

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   if(pte == 0 ||
+   pte_t *pte = walk(pt, va, 0);
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:97: error: 'pte' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:97)

### kernel/sysproc.c: lines 98 and 99 swapped

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+      (*pte & PTE_V) == 0)
+   if(pte == 0 ||
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:98: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:98)

### kernel/sysproc.c: lines 99 and 100 swapped

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:99: error: expression expected before 'return'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:99)

### kernel/sysproc.c: lines 101 and 102 swapped

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch -1\nagain -1\nread 0\nafter\n"`
- Hint (run): Not right yet. `watch -1`: `sys_watch` gave back -1 for `p`, a new page that the program may write, and the write went through. Does it get to the end, where it takes W away and gives back 0? Look at each test that gives back -1. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### kernel/sysproc.c: lines 103 and 104 swapped

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+      (*pte & PTE_WATCH) == 0)
+   if((*pte & PTE_W) == 0 &&
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:103: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:103)

### kernel/sysproc.c: lines 104 and 105 swapped

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:104: error: expression expected before 'return'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:104)

### kernel/sysproc.c: lines 106 and 107 swapped

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+          PTE_WATCH;
+   *pte = (*pte & ~PTE_W) |
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:108: error: expression expected before 'return'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:108)

### kernel/sysproc.c: lines 107 and 108 swapped

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"kernel/sysproc.c:107: error: expression expected before 'return'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/sysproc.c:107)

### no test of MAXVA

`kernel/sysproc.c`:

```diff
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\npanic: walk\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `walk()`, which panics for an address at `MAXVA` or above. `high` asks about 2^38, which is `MAXVA`. Give back -1 for `va >= MAXVA` before you call `walk()`.

### MAXVA tested with >

`kernel/sysproc.c`:

```diff
+   if(va > MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\npanic: walk\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `walk()`, which panics for an address at `MAXVA` or above. `high` asks about 2^38, which is `MAXVA`. Give back -1 for `va >= MAXVA` before you call `walk()`.

### no test for a missing entry

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if((*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"scause 0x000000000000000d\nsepc=0x0000000080006924 stval=0x0000000000000000\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic, at line 98 of `kernel/sysproc.c`. The kernel stopped in `sys_watch`, with a load from address 0. For 0x40000000, a level of the table is missing, so `walk()` gave back 0, and `*pte` read address 0. Give back -1 when `pte` is 0, before you read `*pte`. (goes to kernel/sysproc.c:98)

### no test of V

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- PASS: Done. The page of `p` has no W now, and its entry is marked. Its write traps, and the next step catches it.

### no test of U

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard 0\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- Hint (run): Not right yet. `guard 0`: the guard page has V and W, but no U, so the program may not use it (lesson 8.3). Give back -1 when the entry has no U. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### no test of W

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- PASS: Done. The page of `p` has no W now, and its entry is marked. Its write traps, and the next step catches it.

### W asked for, also of a watched page

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0 ||
+      (*pte & PTE_W) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain -1\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- Hint (run): Not right yet. `again -1`: the second `watch(p)` did not find the mark. The page has no W now, so only `PTE_WATCH` says that it is watched. Set the bit with `|`, as you take W away: `*pte = (*pte & ~PTE_W) | PTE_WATCH;`. And give back -1 only when the page has neither W nor `PTE_WATCH`. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### 0 for a page that it may not write

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+     return 0;
+   if((*pte & PTE_U) == 0)
+     return 0;
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+     return 0;
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none 0\nguard 0\nhigh 0\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- Hint (run): Not right yet. `none 0`: there is no page at 0x40000000, so `watch` should give back -1. Give back -1 when `walk()` gives back 0, or when the entry has no V. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### W kept: only the mark

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = *pte | PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nafter\n"`
- Hint (run): Not right yet. `after` shows: the write to `p[100]` went through, so the page still has W. Take W away in the entry itself, through the address that `walk()` gave: `*pte = (*pte & ~PTE_W) | PTE_WATCH;`. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### W taken away, no mark

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = *pte & ~PTE_W;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain -1\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- Hint (run): Not right yet. `again -1`: the second `watch(p)` did not find the mark. The page has no W now, so only `PTE_WATCH` says that it is watched. Set the bit with `|`, as you take W away: `*pte = (*pte & ~PTE_W) | PTE_WATCH;`. And give back -1 only when the page has neither W nor `PTE_WATCH`. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### & PTE_W in place of & ~PTE_W

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & PTE_W) | PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain -1\nusertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000000140 stval=0x0000000000006064\npanic: uvmunmap: not mapped\n"`
- Hint (panic): The kernel stopped with a panic. After `watch(p)`, the program could not even read its page: `usertrap()` shows `scause` 0xd, a load. Then xv6 panicked as it freed the page. The entry lost its V or its page’s address. Take only W away: `*pte & ~PTE_W` keeps every other bit, and `| PTE_WATCH` adds the mark.

### &= ~PTE_W | PTE_WATCH: no mark

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte &= ~PTE_W | PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain -1\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- Hint (run): Not right yet. `again -1`: the second `watch(p)` did not find the mark. The page has no W now, so only `PTE_WATCH` says that it is watched. Set the bit with `|`, as you take W away: `*pte = (*pte & ~PTE_W) | PTE_WATCH;`. And give back -1 only when the page has neither W nor `PTE_WATCH`. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### &= ~(PTE_W | PTE_WATCH)

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte &= ~(PTE_W | PTE_WATCH);
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain -1\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- Hint (run): Not right yet. `again -1`: the second `watch(p)` did not find the mark. The page has no W now, so only `PTE_WATCH` says that it is watched. Set the bit with `|`, as you take W away: `*pte = (*pte & ~PTE_W) | PTE_WATCH;`. And give back -1 only when the page has neither W nor `PTE_WATCH`. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### the mark in place of the entry

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain -1\nusertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000000140 stval=0x0000000000006064\npanic: uvmunmap: not mapped\n"`
- Hint (panic): The kernel stopped with a panic. After `watch(p)`, the program could not even read its page: `usertrap()` shows `scause` 0xd, a load. Then xv6 panicked as it freed the page. The entry lost its V or its page’s address. Take only W away: `*pte & ~PTE_W` keeps every other bit, and `| PTE_WATCH` adds the mark.

### V taken away in place of W

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_V) | PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain -1\nusertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000000140 stval=0x0000000000006064\npanic: uvmunmap: not mapped\n"`
- Hint (panic): The kernel stopped with a panic. After `watch(p)`, the program could not even read its page: `usertrap()` shows `scause` 0xd, a load. Then xv6 panicked as it freed the page. The entry lost its V or its page’s address. Take only W away: `*pte & ~PTE_W` keeps every other bit, and `| PTE_WATCH` adds the mark.

### the entry changed in a copy

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   pte_t e = *pte;
+   e = (e & ~PTE_W) | PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nafter\n"`
- Hint (run): Not right yet. `after` shows: the write to `p[100]` went through, so the page still has W. Take W away in the entry itself, through the address that `walk()` gave: `*pte = (*pte & ~PTE_W) | PTE_WATCH;`. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### walk() that makes missing levels

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 1);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- PASS: Done. The page of `p` has no W now, and its entry is marked. Its write traps, and the next step catches it.

### with walkaddr(), and no entry to change

`kernel/sysproc.c`:

```diff
+   if(walkaddr(myproc()->pagetable, va) == 0)
-   // Take W away from the page
-   // of va here.
-   return -1;
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nafter\n"`
- Hint (run): Not right yet. `after` shows: the write to `p[100]` went through, so the page still has W. Take W away in the entry itself, through the address that `walk()` gave: `*pte = (*pte & ~PTE_W) | PTE_WATCH;`. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

### 0 given back at the end

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 ||
+      (*pte & PTE_V) == 0)
+   if((*pte & PTE_U) == 0)
+   if((*pte & PTE_W) == 0 &&
+      (*pte & PTE_WATCH) == 0)
+   *pte = (*pte & ~PTE_W) |
+          PTE_WATCH;
-   // Take W away from the page
-   // of va here.
```

- Shown: `"none -1\nguard -1\nhigh -1\nwatch -1\nagain -1\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064\n"`
- Hint (run): Not right yet. `watch -1`, though the write to `p` was stopped: `sys_watch` took W away, but then gave back -1. Give back 0 when it has watched the page. [expects "none -1\nguard -1\nhigh -1\nwatch 0\nagain 0\nread 0\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x0000000000000160 stval=0x0000000000006064"]

## Step 2: Catch the write, and let it run

### the files that the step begins with

- Shown: `"usertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x00000000000000fc stval=0x0000000000006064\n"`
- Hint (run): Not right yet. xv6 still ends `watch2` at its first write to `p`: the trap did not reach your code. In `usertrap()`, add an `else if` for `r_scause() == 15`, before the last `else`, and look up the address that the write went to, `r_stval()`. That is not `r_sepc()`, the address of the store instruction. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### the answer

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### kernel/trap.c: line 37 deleted

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"usertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x00000000000000fc stval=0x0000000000006064\n"`
- Hint (run): Not right yet. xv6 still ends `watch2` at its first write to `p`: your code did not take it for a watched write. Look at each part: the test of `scause` 15; the address, `r_stval()`, not `r_sepc()`, the address of the store instruction; the test of `PTE_WATCH` in the entry; and in `sys_watch`, from step 1, the line that sets `PTE_WATCH` with `|`. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### kernel/trap.c: line 39 deleted

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:39: error: 'pte' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:39)

### kernel/trap.c: line 40 deleted

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"usertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x00000000000000fc stval=0x0000000000006064\n"`
- Hint (run): Not right yet. xv6 still ends `watch2` at its first write to `p`: your code did not take it for a watched write. Look at each part: the test of `scause` 15; the address, `r_stval()`, not `r_sepc()`, the address of the store instruction; the test of `PTE_WATCH` in the entry; and in `sys_watch`, from step 1, the line that sets `PTE_WATCH` with `|`. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### kernel/trap.c: line 42 deleted

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:42: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:42)

### kernel/trap.c: line 43 deleted

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:43: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:43)

### kernel/trap.c: line 44 deleted

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch:…"`
- Hint (run): `watch2` did not end. The same write is caught again and again. The store runs again, but its page still has no W, so it traps once more. When you catch the write, give the page its W back, and take `PTE_WATCH` away: `*pte = (*pte & ~PTE_WATCH) | PTE_W;`.

### kernel/trap.c: line 45 deleted

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### kernel/trap.c: line 86 deleted

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:86: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:86)

### kernel/trap.c: line 87 deleted

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:88: error: expression expected before '}'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:88)

### kernel/trap.c: line 88 deleted

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### kernel/trap.c: line 37 twice

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### kernel/trap.c: line 39 twice

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:40: error: redeclaration of 'pte'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:40)

### kernel/trap.c: line 40 twice

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### kernel/trap.c: line 42 twice

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:44: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:44)

### kernel/trap.c: line 43 twice

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:44: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:44)

### kernel/trap.c: line 44 twice

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### kernel/trap.c: line 45 twice

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### kernel/trap.c: line 86 twice

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:87: error: expression expected before '}'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:87)

### kernel/trap.c: line 87 twice

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:88: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:88)

### kernel/trap.c: line 88 twice

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### kernel/trap.c: lines 37 and 38 swapped

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:39: error: 'pte' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:39)

### kernel/trap.c: lines 39 and 40 swapped

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   pte_t *pte = walk(pt, va, 0);
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:39: error: 'pte' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:39)

### kernel/trap.c: lines 40 and 41 swapped

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"usertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x00000000000000fc stval=0x0000000000006064\n"`
- Hint (run): Not right yet. xv6 still ends `watch2` at its first write to `p`: your code did not take it for a watched write. Look at each part: the test of `scause` 15; the address, `r_stval()`, not `r_sepc()`, the address of the store instruction; the test of `PTE_WATCH` in the entry; and in `sys_watch`, from step 1, the line that sets `PTE_WATCH` with `|`. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### kernel/trap.c: lines 42 and 43 swapped

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+          myproc()->pid, (int)(va % PGSIZE));
+   printf("watch: pid %d wrote at offset %d\n",
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:42: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:42)

### kernel/trap.c: lines 43 and 44 swapped

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+          myproc()->pid, (int)(va % PGSIZE));
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:43: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:43)

### kernel/trap.c: lines 44 and 45 swapped

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   return 1;
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch: pid 3 wrote at offset 100\nwatch:…"`
- Hint (run): `watch2` did not end. The same write is caught again and again. The store runs again, but its page still has no W, so it traps once more. When you catch the write, give the page its W back, and take `PTE_WATCH` away: `*pte = (*pte & ~PTE_WATCH) | PTE_W;`.

### kernel/trap.c: lines 86 and 87 swapped

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+             watched(p->pagetable, r_stval())){
+   } else if(r_scause() == 15 &&
+     // no epc += 4: the write runs again.
```

- Shown: `"kernel/trap.c:86: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/trap.c:86)

### kernel/trap.c: lines 87 and 88 swapped

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+     // no epc += 4: the write runs again.
+             watched(p->pagetable, r_stval())){
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### kernel/trap.c: lines 88 and 89 swapped

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### the handler in usertrap() itself

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+   } else if(r_scause() == 15){
+     uint64 va = r_stval();
+     pte_t *pte = va < MAXVA ? walk(p->pagetable, va, 0) : 0;
+     if(pte && (*pte & PTE_WATCH)){
+       printf("watch: pid %d wrote at offset %d\n", p->pid, (int)(va % PGSIZE));
+       *pte = (*pte & ~PTE_WATCH) | PTE_W;
+     } else {
+       printf("usertrap(): unexpected scause %p pid=%d\n", r_scause(), p->pid);
+       printf("            sepc=%p stval=%p\n", r_sepc(), r_stval());
+       p->killed = 1;
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### the mark tested with != 1

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) != 1)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"usertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x00000000000000fc stval=0x0000000000006064\n"`
- Hint (run): Not right yet. xv6 still ends `watch2` at its first write to `p`: your code did not take it for a watched write. Look at each part: the test of `scause` 15; the address, `r_stval()`, not `r_sepc()`, the address of the store instruction; the test of `PTE_WATCH` in the entry; and in `sys_watch`, from step 1, the line that sets `PTE_WATCH` with `|`. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### step 1 sets no mark (&= ~PTE_W | PTE_WATCH)

`kernel/sysproc.c`:

```diff
+   *pte &= ~PTE_W | PTE_WATCH;
-   *pte = (*pte & ~PTE_W) |
-          PTE_WATCH;
```

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"usertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x00000000000000fc stval=0x0000000000006064\n"`
- Hint (run): Not right yet. xv6 still ends `watch2` at its first write to `p`: your code did not take it for a watched write. Look at each part: the test of `scause` 15; the address, `r_stval()`, not `r_sepc()`, the address of the store instruction; the test of `PTE_WATCH` in the entry; and in `sys_watch`, from step 1, the line that sets `PTE_WATCH` with `|`. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### epc += 4, as for a system call

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 0 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- Hint (run): Not right yet. `bytes 0 98`: the write to `p[100]` was caught, but it never happened, so the byte is still 0. The program should go on at the store itself, which now may write: no `epc += 4`. That skips the instruction, as it should only for `ecall` (lesson 7.7). [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### W not given back

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = *pte & ~PTE_WATCH;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nusertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x00000000000000fc stval=0x0000000000006064\n"`
- Hint (run): Not right yet. The write was caught, but when it ran again it trapped once more, and xv6 ended `watch2`: the page still has no W. When you catch the write, give the page its W back. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### the mark kept

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = *pte | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### every scause 15 gets W

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at offset 4095\nwatch: pid 5 wrote at…"`
- Hint (run): `watch2` did not end. The child’s write to its guard page is caught, again and again. The guard page has no `PTE_WATCH`, but your code gave it W. It still has no U, so the write traps once more. Catch only a page whose entry has `PTE_WATCH`; any other write that traps ends the process, as before.

### no test for a missing entry

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if((*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nscause 0x000000000000000d\nsepc=0x00000000800056f0 stval=0x0000000000000000\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic, at line 40 of `kernel/trap.c`. The kernel stopped with a load that it may not make. The child that writes to 0x40000000 traps too, and there is no page there, so `walk()` gives back 0. Test the entry for 0 before you read `*pte`. (goes to kernel/trap.c:40)

### no test of MAXVA

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\npanic: walk\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `walk()`, which panics for an address at `MAXVA` or above. The last `try` writes at 2^38, `MAXVA`, and `r_stval()` gives that address. Test `va >= MAXVA` before `walk()`, and let xv6 end the process there, as before.

### scause 13, a load, in place of 15

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 13 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"usertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x00000000000000fc stval=0x0000000000006064\n"`
- Hint (run): Not right yet. xv6 still ends `watch2` at its first write to `p`: the trap did not reach your code. In `usertrap()`, add an `else if` for `r_scause() == 15`, before the last `else`, and look up the address that the write went to, `r_stval()`. That is not `r_sepc()`, the address of the store instruction. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### scause 12 in place of 15

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 12 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"usertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x00000000000000fc stval=0x0000000000006064\n"`
- Hint (run): Not right yet. xv6 still ends `watch2` at its first write to `p`: the trap did not reach your code. In `usertrap()`, add an `else if` for `r_scause() == 15`, before the last `else`, and look up the address that the write went to, `r_stval()`. That is not `r_sepc()`, the address of the store instruction. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### the process is ended after the print

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 100\n"`
- Hint (run): Not right yet. Only the first line shows: the write was caught, and then xv6 ended `watch2`. A caught write is not a fault. Do not set `p->killed` for it, and let `usertrap()` go back to the program. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### the address with %p

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at %p\n",
+          myproc()->pid, va);
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at 0x0000000000006064\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- Hint (run): Not right yet. Look at the first line. It should be `watch: pid 3 wrote at offset 100`. The offset is the address’s place in its page: `va % PGSIZE`, or `va & 0xfff`, as lesson 8.1 shows. Print it with `%d`. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### the whole address as the offset

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)va);
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 24676\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- Hint (run): Not right yet. Look at the first line. It should be `watch: pid 3 wrote at offset 100`. The offset is the address’s place in its page: `va % PGSIZE`, or `va & 0xfff`, as lesson 8.1 shows. Print it with `%d`. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### the offset of the page's start

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)PGROUNDDOWN(va));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: pid 3 wrote at offset 24576\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- Hint (run): Not right yet. Look at the first line. It should be `watch: pid 3 wrote at offset 100`. The offset is the address’s place in its page: `va % PGSIZE`, or `va & 0xfff`, as lesson 8.1 shows. Print it with `%d`. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### sepc as the address

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_sepc())){
+     // no epc += 4: the write runs again.
```

- Shown: `"usertrap(): unexpected scause 0x000000000000000f pid=3\n            sepc=0x00000000000000fc stval=0x0000000000006064\n"`
- Hint (run): Not right yet. xv6 still ends `watch2` at its first write to `p`: your code did not take it for a watched write. Look at each part: the test of `scause` 15; the address, `r_stval()`, not `r_sepc()`, the address of the store instruction; the test of `PTE_WATCH` in the entry; and in `sys_watch`, from step 1, the line that sets `PTE_WATCH` with `|`. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### no pid

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: wrote at offset %d\n",
+          (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(r_scause() == 15 &&
+             watched(p->pagetable, r_stval())){
+     // no epc += 4: the write runs again.
```

- Shown: `"watch: wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- Hint (run): Not right yet. The line should name the process too: `watch: pid 3 wrote at offset 100`, with `p->pid`, or `myproc()->pid`. [expects "watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1"]

### the branch before the system calls

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   if(r_scause() == 15 &&
+      watched(p->pagetable, r_stval())){
+     // the write runs again
+   } else if(r_scause() == 8){
-   if(r_scause() == 8){
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

### the handler in the last else, before the print

`kernel/trap.c`:

```diff
+ // A write to a watched page: say
+ // so, and give the page its W back.
+ watched(pagetable_t pt, uint64 va)
+   if(va >= MAXVA)
+   pte_t *pte = walk(pt, va, 0);
+   if(pte == 0 || (*pte & PTE_WATCH) == 0)
+   printf("watch: pid %d wrote at offset %d\n",
+          myproc()->pid, (int)(va % PGSIZE));
+   *pte = (*pte & ~PTE_WATCH) | PTE_W;
+   return 1;
+   } else if(watched(p->pagetable, r_stval())){
+     // the write runs again
```

- Shown: `"watch: pid 3 wrote at offset 100\nbytes 97 98\nusertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000070 stval=0x0000000040000000\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=5\n            sepc=0x0000000000000070 stval=0x0000000000004fff\nstatus -1\nusertrap(): unexpected scause 0x000000000000000f pid=6\n            sepc=0x0000000000000070 stval=0x0000004000000000\nstatus -1\n"`
- PASS: Done. The kernel caught the write, gave the page its W back, and the store ran again. Other faults still end a process.

## Step 3: Let a child’s copy be its own

### the files that the step begins with

- Shown: `"watch: pid 4 wrote at offset 1\nchild 99\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- Hint (run): Not right yet. `watch: pid 4 wrote at offset 1`: the child’s write to its copy was caught. `uvmcopy()` gave the child’s entry the parent’s bits: `PTE_WATCH`, and no W. Before `mappages()` uses `flags`, give them W, and take `PTE_WATCH` away. [expects "child 99\nwatch: pid 3 wrote at offset 2\nparent 100"]

### the answer

`kernel/vm.c`:

```diff
+     // the child's copy is not watched
+     if(flags & PTE_WATCH)
+       flags = (flags & ~PTE_WATCH) | PTE_W;
```

- Shown: `"child 99\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- PASS: Done. The child writes its own copy freely, and the parent’s watch is still there.

### kernel/vm.c: line 318 deleted

`kernel/vm.c`:

```diff
+     if(flags & PTE_WATCH)
+       flags = (flags & ~PTE_WATCH) | PTE_W;
```

- Shown: `"child 99\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- PASS: Done. The child writes its own copy freely, and the parent’s watch is still there.

### kernel/vm.c: line 319 deleted

`kernel/vm.c`:

```diff
+     // the child's copy is not watched
+       flags = (flags & ~PTE_WATCH) | PTE_W;
```

- Shown: `"child 99\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- PASS: Done. The child writes its own copy freely, and the parent’s watch is still there.

### kernel/vm.c: line 320 deleted

`kernel/vm.c`:

```diff
+     // the child's copy is not watched
+     if(flags & PTE_WATCH)
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\nscause 0x000000000000000f\nsepc=0x0000000080001e42 stval=0x0000003fffffe000\npanic: kerneltrap\n"`
- Hint (panic, general): The kernel stopped with a panic. It says `kerneltrap`: a store to an address that the page table does not map, or does not let it write. It happened in `memmove`.

### kernel/vm.c: line 318 twice

`kernel/vm.c`:

```diff
+     // the child's copy is not watched
+     // the child's copy is not watched
+     if(flags & PTE_WATCH)
+       flags = (flags & ~PTE_WATCH) | PTE_W;
```

- Shown: `"child 99\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- PASS: Done. The child writes its own copy freely, and the parent’s watch is still there.

### kernel/vm.c: line 319 twice

`kernel/vm.c`:

```diff
+     // the child's copy is not watched
+     if(flags & PTE_WATCH)
+     if(flags & PTE_WATCH)
+       flags = (flags & ~PTE_WATCH) | PTE_W;
```

- Shown: `"child 99\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- PASS: Done. The child writes its own copy freely, and the parent’s watch is still there.

### kernel/vm.c: line 320 twice

`kernel/vm.c`:

```diff
+     // the child's copy is not watched
+     if(flags & PTE_WATCH)
+       flags = (flags & ~PTE_WATCH) | PTE_W;
+       flags = (flags & ~PTE_WATCH) | PTE_W;
```

- Shown: `"child 99\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- PASS: Done. The child writes its own copy freely, and the parent’s watch is still there.

### kernel/vm.c: lines 318 and 319 swapped

`kernel/vm.c`:

```diff
+     if(flags & PTE_WATCH)
+     // the child's copy is not watched
+       flags = (flags & ~PTE_WATCH) | PTE_W;
```

- Shown: `"child 99\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- PASS: Done. The child writes its own copy freely, and the parent’s watch is still there.

### kernel/vm.c: lines 319 and 320 swapped

`kernel/vm.c`:

```diff
+     // the child's copy is not watched
+       flags = (flags & ~PTE_WATCH) | PTE_W;
+     if(flags & PTE_WATCH)
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\nscause 0x000000000000000f\nsepc=0x0000000080001e42 stval=0x0000003fffffe000\npanic: kerneltrap\n"`
- Hint (panic, general): The kernel stopped with a panic. It says `kerneltrap`: a store to an address that the page table does not map, or does not let it write. It happened in `memmove`.

### kernel/vm.c: lines 320 and 321 swapped

`kernel/vm.c`:

```diff
+     // the child's copy is not watched
+     if(flags & PTE_WATCH)
+       flags = (flags & ~PTE_WATCH) | PTE_W;
```

- Shown: `"\nxv6 kernel is booting\n\ninit: starting sh\ninit: fork failed\npanic: init exiting\n"`
- Hint (panic, general): The kernel stopped with a panic. It says `init exiting`.

### the parent's entry changed

`kernel/vm.c`:

```diff
+     if(*pte & PTE_WATCH)
+       *pte = (*pte & ~PTE_WATCH) | PTE_W;
```

- Shown: `"child 99\nparent 100\n"`
- Hint (run): Not right yet. The parent’s write was not caught: its watch is gone. Change only the child’s entry, through `flags`, and leave `*pte`, the parent’s entry, as it is. [expects "child 99\nwatch: pid 3 wrote at offset 2\nparent 100"]

### the mark taken away, W not given

`kernel/vm.c`:

```diff
+     flags = flags & ~PTE_WATCH;
```

- Shown: `"usertrap(): unexpected scause 0x000000000000000f pid=4\n            sepc=0x0000000000000090 stval=0x0000000000006001\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- Hint (run): Not right yet. xv6 ended the child at its write: its copy has no W. When the parent’s page is watched, give the child’s copy W, as well as taking `PTE_WATCH` away. [expects "child 99\nwatch: pid 3 wrote at offset 2\nparent 100"]

### W given, the mark kept

`kernel/vm.c`:

```diff
+     if(flags & PTE_WATCH)
+       flags = flags | PTE_W;
```

- Shown: `"child 99\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- PASS: Done. The child writes its own copy freely, and the parent’s watch is still there.

### W given to every page of the child

`kernel/vm.c`:

```diff
+     flags = (flags & ~PTE_WATCH) | PTE_W;
```

- Shown: `"child 99\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- PASS: Done. The child writes its own copy freely, and the parent’s watch is still there.

### the child's page not copied: the parent's page mapped

`kernel/vm.c`:

```diff
+     // the child's copy is not watched
+     if(flags & PTE_WATCH)
+       flags = (flags & ~PTE_WATCH) | PTE_W;
+     if(mappages(new, i, PGSIZE, pa, flags) != 0){
-     if(mappages(new, i, PGSIZE, (uint64)mem, flags) != 0){
```

- Shown: `"child 99\nusertrap(): unexpected scause 0x0000000000000002 pid=3\n            sepc=0x0000000000003000 stval=0x0000000000008000\nusertrap(): unexpected scause 0x000000000000000d pid=2\n            sepc=0x0000000000002000 stval=0x0000000000005000\nusertrap(): unexpected scause 0x0000000000000002 pid=1\n            sepc=0x00000000000005d2 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic, general): The kernel stopped with a panic. It says `init exiting`: the processor met an instruction that it does not have.

### the change after mappages()

`kernel/vm.c`:

```diff
+     // the child's copy is not watched
+     if(flags & PTE_WATCH)
+       flags = (flags & ~PTE_WATCH) | PTE_W;
```

- Shown: `"watch: pid 4 wrote at offset 1\nchild 99\nwatch: pid 3 wrote at offset 2\nparent 100\n"`
- Hint (run): Not right yet. `watch: pid 4 wrote at offset 1`: the child’s write to its copy was caught. `uvmcopy()` gave the child’s entry the parent’s bits: `PTE_WATCH`, and no W. Before `mappages()` uses `flags`, give them W, and take `PTE_WATCH` away. [expects "child 99\nwatch: pid 3 wrote at offset 2\nparent 100"]

## Step 4: Catch the kernel’s writes too

### the files that the step begins with

- Shown: `"watch: pid 3 wrote at offset 0\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 5\nend\n"`
- Hint (run): Not right yet. The `read()` into `p + 10` was not caught, and then the store to `p[0]` was, at offset 0. `copyout()` writes through the kernel’s own map of that page, which has W, so the missing W in the program’s entry does not stop it. In the loop of `copyout()`, call your function from step 2 with `pagetable` and `dstva`. [expects "watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend"]

### the answer

`kernel/vm.c`:

```diff
+     watched(pagetable, dstva);
```

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend\n"`
- PASS: Done. Every write to a watched page is caught now, the program’s and the kernel’s, once.

### kernel/vm.c: line 362 deleted

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 0\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 5\nend\n"`
- Hint (run): Not right yet. The `read()` into `p + 10` was not caught, and then the store to `p[0]` was, at offset 0. `copyout()` writes through the kernel’s own map of that page, which has W, so the missing W in the program’s entry does not stop it. In the loop of `copyout()`, call your function from step 2 with `pagetable` and `dstva`. [expects "watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend"]

### kernel/vm.c: line 362 twice

`kernel/vm.c`:

```diff
+     watched(pagetable, dstva);
+     watched(pagetable, dstva);
```

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend\n"`
- PASS: Done. Every write to a watched page is caught now, the program’s and the kernel’s, once.

### kernel/vm.c: lines 362 and 363 swapped

`kernel/vm.c`:

```diff
+     watched(pagetable, dstva);
```

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend\n"`
- PASS: Done. Every write to a watched page is caught now, the program’s and the kernel’s, once.

### the call once, before the loop

`kernel/vm.c`:

```diff
+   watched(pagetable, dstva);
```

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 5\nend\n"`
- Hint (run): Not right yet. The `read()` into `p + 4094` was not caught. It writes into two pages, and only the second is watched. Call your function in each turn of the loop of `copyout()`, with `dstva`, which is in the page that this turn writes. [expects "watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend"]

### the call with va0

`kernel/vm.c`:

```diff
+     watched(pagetable, va0);
```

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 0\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend\n"`
- Hint (run): Not right yet. The `read()` into `p + 10` was caught at offset 0. Give your function `dstva`, the address where `copyout()` writes in this page, not `va0`, the page’s start. [expects "watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend"]

### the call with the page's start

`kernel/vm.c`:

```diff
+     watched(pagetable, PGROUNDDOWN(dstva));
```

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 0\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend\n"`
- Hint (run): Not right yet. The `read()` into `p + 10` was caught at offset 0. Give your function `dstva`, the address where `copyout()` writes in this page, not `va0`, the page’s start. [expects "watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend"]

### the call after memmove

`kernel/vm.c`:

```diff
+     watched(pagetable, dstva);
```

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend\n"`
- PASS: Done. Every write to a watched page is caught now, the program’s and the kernel’s, once.

### the call in copyin() in place of copyout()

`kernel/vm.c`:

```diff
+     watched(pagetable, srcva);
```

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 0\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 5\nend\n"`
- Hint (run): Not right yet. The `read()` into `p + 10` was not caught, and then the store to `p[0]` was, at offset 0. `copyout()` writes through the kernel’s own map of that page, which has W, so the missing W in the program’s entry does not stop it. In the loop of `copyout()`, call your function from step 2 with `pagetable` and `dstva`. [expects "watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend"]

### no declaration

`kernel/vm.c`:

```diff
+     watched(pagetable, dstva);
```

- Shown: `"watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend\n"`
- PASS: Done. Every write to a watched page is caught now, the program’s and the kernel’s, once.

### declared in vm.c

`kernel/vm.c`:

```diff
+ int watched(pagetable_t, uint64);
+     watched(pagetable, dstva);
```

- Shown: `"watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend\n"`
- PASS: Done. Every write to a watched page is caught now, the program’s and the kernel’s, once.

### the mark kept by the handler

`kernel/trap.c`:

```diff
+   *pte = *pte | PTE_W;
-   *pte = (*pte & ~PTE_WATCH) | PTE_W;
```

`kernel/vm.c`:

```diff
+     watched(pagetable, dstva);
```

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 20\nwatch: pid 3 wrote at offset 4094\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend\n"`
- Hint (run): Not right yet. The `read()` into `p + 20` was caught, though the store to `p[1]` had used that watch. Your function from step 2 gives W back, but keeps `PTE_WATCH`. Take it away too, so that a watch catches one write. [expects "watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend"]

### the child keeps the mark (step 3)

`kernel/vm.c`:

```diff
+       flags = flags | PTE_W;
+     watched(pagetable, dstva);
-     // the child's copy is not watched
-       flags = (flags & ~PTE_WATCH) | PTE_W;
```

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 4 wrote at offset 30\nwatch: pid 3 wrote at offset 5\nend\n"`
- Hint (run): Not right yet. The child’s `read()` into its copy of the page was caught: the child’s entry kept `PTE_WATCH`. In `uvmcopy()`, from step 3, take `PTE_WATCH` away from `flags`, as well as giving W. [expects "watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend"]

### no change in copyout()

`kernel/defs.h`:

```diff
+ int             watched(pagetable_t, uint64);
```

- Shown: `"watch: pid 3 wrote at offset 0\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 5\nend\n"`
- Hint (run): Not right yet. The `read()` into `p + 10` was not caught, and then the store to `p[0]` was, at offset 0. `copyout()` writes through the kernel’s own map of that page, which has W, so the missing W in the program’s entry does not stop it. In the loop of `copyout()`, call your function from step 2 with `pagetable` and `dstva`. [expects "watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend"]

### nothing new

- Shown: `"watch: pid 3 wrote at offset 0\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 5\nend\n"`
- Hint (run): Not right yet. The `read()` into `p + 10` was not caught, and then the store to `p[0]` was, at offset 0. `copyout()` writes through the kernel’s own map of that page, which has W, so the missing W in the program’s entry does not stop it. In the loop of `copyout()`, call your function from step 2 with `pagetable` and `dstva`. [expects "watch: pid 3 wrote at offset 10\nread xv6\nwatch: pid 3 wrote at offset 1\nwatch: pid 3 wrote at offset 0\nwatch: pid 3 wrote at offset 5\nend"]

