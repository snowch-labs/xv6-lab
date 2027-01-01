<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the files as given

- Shown: `"ram 0\noffset 0\npages 0\nstack 0\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 0\n"`
- Hint (run): Not right yet. `phys` gives back 0 for every address, as the start of the task does. Follow the page table from `myproc()->pagetable`, and give back the address of the page plus the offset. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### the answer

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- PASS: Done. `phys` follows the page table as the processor does: three indices, V at each level, U at the last, and the offset added to the page’s address.

### no test of MAXVA

`kernel/sysproc.c`:

```diff
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 0\nchild 1\n"`
- Hint (run): Not right yet. `phys(p + 2^39)` was not 0: its three indices are those of `p`, as `PX` keeps only 9 bits of each. Give back 0 first for every address at `MAXVA` or above. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### MAXVA tested with >

`kernel/sysproc.c`:

```diff
+   if(va > MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- PASS: Done. `phys` follows the page table as the processor does: three indices, V at each level, U at the last, and the offset added to the page’s address.

### two levels

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 1;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 0\noffset 0\npages 0\nstack 0\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 0\n"`
- Hint (run): Not right yet. No address that `phys` gave was in RAM. Does the walk go down from levels 2 and 1, and then take the entry that `PX(0, va)` picks? Test U only in that last entry: the entries on the way have no U. And is the result `PTE2PA` of that entry plus `(va & 0xfff)`? [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### four levels

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level >= 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 0\noffset 0\npages 0\nstack 0\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 0\n"`
- Hint (run): Not right yet. No address that `phys` gave was in RAM. Does the walk go down from levels 2 and 1, and then take the entry that `PX(0, va)` picks? Test U only in that last entry: the entries on the way have no U. And is the result `PTE2PA` of that entry plus `(va & 0xfff)`? [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### the levels upward

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 0; level < 2;
+       level++){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(2, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 0\noffset 0\npages 0\nstack 0\nnone 0\nguard 1\ntop 1\nhigh 1\nchild 0\n"`
- Hint (run): Not right yet. The address that `phys` gave for `p` is not in RAM. Does the walk go down from levels 2 and 1, and give back `PTE2PA` of the last entry, the one that the index for level 0 picks, plus the offset? The entry itself is not an address. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### no offset

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 0\npages 1\nstack 0\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- Hint (run): Not right yet. `offset 0`: the byte at the address that `phys` gave for `p + 100` is not the program’s byte there. To the address of the page, add only the offset of `va` in its page: its lowest 12 bits, `va & 0xfff`. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### the offset of 9 bits

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) + (va & 0x1ff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 0\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- Hint (run): Not right yet. `stack 0`: the byte at the address that `phys` gave for `&x` is not `x`. `x` is far into its page, unlike `p + 100`. Is the offset all of the lowest 12 bits of `va`, `va & 0xfff`, and only them? [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### the offset with %

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) + va % 4096;
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- PASS: Done. `phys` follows the page table as the processor does: three indices, V at each level, U at the last, and the offset added to the page’s address.

### the entry itself

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return pte;
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 0\noffset 0\npages 1\nstack 0\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- Hint (run): Not right yet. The address that `phys` gave for `p` is not in RAM. Does the walk go down from levels 2 and 1, and give back `PTE2PA` of the last entry, the one that the index for level 0 picks, plus the offset? The entry itself is not an address. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### the entry plus the offset

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return pte + (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 0\noffset 0\npages 1\nstack 0\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- Hint (run): Not right yet. The address that `phys` gave for `p` is not in RAM. Does the walk go down from levels 2 and 1, and give back `PTE2PA` of the last entry, the one that the index for level 0 picks, plus the offset? The entry itself is not an address. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### the offset not masked

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) + va;
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 0\npages 1\nstack 0\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- Hint (run): Not right yet. `offset 0`: the byte at the address that `phys` gave for `p + 100` is not the program’s byte there. To the address of the page, add only the offset of `va` in its page: its lowest 12 bits, `va & 0xfff`. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### the offset without brackets

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) + va & 0xfff;
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 0\noffset 0\npages 0\nstack 0\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 0\n"`
- Hint (run): Not right yet. In `PTE2PA(pte) + va & 0xfff`, C adds first and then keeps 12 bits of the sum, so `phys` gives back only a small number. Put brackets round the offset: `PTE2PA(pte) + (va & 0xfff)`. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### the offset joined with |

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) | va;
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 0\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- Hint (run): Not right yet. `offset 0`: the byte at the address that `phys` gave for `p + 100` is not the program’s byte there. To the address of the page, add only the offset of `va` in its page: its lowest 12 bits, `va & 0xfff`. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### the offset of 16 bits

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) + (va & 0xffff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 0\npages 1\nstack 0\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- Hint (run): Not right yet. `offset 0`: the byte at the address that `phys` gave for `p + 100` is not the program’s byte there. To the address of the page, add only the offset of `va` in its page: its lowest 12 bits, `va & 0xfff`. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### no PTE2PA on the way

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)pte;
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"scause 0x000000000000000d\nsepc=0x00000000800041bc stval=0x00000000203e2c01\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic, at line 113 of `kernel/sysproc.c`. The kernel stopped inside `sys_phys`: it read at an address that its own page table does not map. Does each level test V before it goes down? An entry without V holds no page, and `PTE2PA` of it is 0. And does it go down to `PTE2PA(pte)`, the address in the entry, not to the entry itself? (goes to kernel/sysproc.c:113)

### a helper that calls walkaddr

`kernel/sysproc.c`:

```diff
+ static uint64
+ find(uint64 va)
+   uint64 pa = walkaddr(myproc()->pagetable, va);
+   return pa ? pa + (va & 0xfff) : 0;
+   if(va >= MAXVA)
+     return 0;
+   return find(va);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- Hint (require, general): Almost. Output is right, but `kernel/sysproc.c` calls `walk()` or `walkaddr()`. Follow the three levels yourself, with `PX`, `PTE_V` and `PTE2PA`, as in lesson 8.2. (goes to kernel/sysproc.c)

### no V on the way

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nscause 0x000000000000000d\nsepc=0x00000000800041bc stval=0x0000000000000000\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic, at line 113 of `kernel/sysproc.c`. The kernel stopped inside `sys_phys`: it read at an address that its own page table does not map. Does each level test V before it goes down? An entry without V holds no page, and `PTE2PA` of it is 0. And does it go down to `PTE2PA(pte)`, the address in the entry, not to the entry itself? (goes to kernel/sysproc.c:113)

### no U at the end

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 0\ntop 0\nhigh 1\nchild 1\n"`
- Hint (run): Not right yet. `phys` of the guard page was not 0. Its last entry has V but no U, so the program may not use it: give back 0 when the last entry has no U. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### no V at the end

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- PASS: Done. `phys` follows the page table as the processor does: three indices, V at each level, U at the last, and the offset added to the page’s address.

### U tested on the way too

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0 ||
+        (pte & PTE_U) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 0\noffset 0\npages 0\nstack 0\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 0\n"`
- Hint (run): Not right yet. No address that `phys` gave was in RAM. Does the walk go down from levels 2 and 1, and then take the entry that `PX(0, va)` picks? Test U only in that last entry: the entries on the way have no U. And is the result `PTE2PA` of that entry plus `(va & 0xfff)`? [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### -1 in place of 0

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+   pagetable_t pt =
+     myproc()->pagetable;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nnone 0\nguard 1\ntop 1\nhigh 0\nchild 1\n"`
- Hint (run): Not right yet. `phys` of 0x40000000 was not 0, but the program has no page there: the root’s entry for it has no V. Give back 0, and nothing else, when an entry on the way has no V. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### the root of the first caller

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   static pagetable_t first;
+   if(first == 0)
+     first = myproc()->pagetable;
+   pagetable_t pt = first;
+   for(int level = 2; level > 0;
+       level--){
+     pte_t pte =
+       pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     pt = (pagetable_t)
+       PTE2PA(pte);
+   pte_t pte = pt[PX(0, va)];
+   if((pte & PTE_V) == 0 ||
+      (pte & PTE_U) == 0)
+     return 0;
+   return PTE2PA(pte) +
+     (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 0\n"`
- Hint (run): Not right yet. The child got the same page for `p` as its parent. Follow the page table of the process that called, `myproc()->pagetable`, each time. [expects "ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1"]

### with walkaddr

`kernel/sysproc.c`:

```diff
+   if(va >= MAXVA)
+     return 0;
+   uint64 pa = walkaddr(myproc()->pagetable, va);
+   if(pa == 0)
+     return 0;
+   return pa + (va & 0xfff);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- Hint (require, general): Almost. Output is right, but `kernel/sysproc.c` calls `walk()` or `walkaddr()`. Follow the three levels yourself, with `PX`, `PTE_V` and `PTE2PA`, as in lesson 8.2. (goes to kernel/sysproc.c)

### with a helper of its own

`kernel/sysproc.c`:

```diff
+ static uint64
+ find(pagetable_t pt, uint64 va)
+   for(int level = 2; level >= 0; level--){
+     pte_t pte = pt[PX(level, va)];
+     if((pte & PTE_V) == 0)
+       return 0;
+     if(level == 0)
+       return (pte & PTE_U) ? PTE2PA(pte) + (va & 0xfff) : 0;
+     pt = (pagetable_t)PTE2PA(pte);
+   if(va >= MAXVA)
+     return 0;
+   return find(myproc()->pagetable, va);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"ram 1\noffset 1\npages 1\nstack 1\nnone 1\nguard 1\ntop 1\nhigh 1\nchild 1\n"`
- PASS: Done. `phys` follows the page table as the processor does: three indices, V at each level, U at the last, and the offset added to the page’s address.

### sys_phys deleted

`kernel/sysproc.c`:

```diff
- sys_phys(void)
-   uint64 va;
-   argaddr(0, &va);
-   // Follow the page table of
-   // myproc() here.
```

- Shown: `"undefined reference to `sys_phys' (syscall.o)"`
- Hint (kernel, general): The kernel did not link. Each file built, but the linker could not join them. Its words below name the function or variable.

