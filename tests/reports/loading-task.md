<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the files as given

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 stopped at its first instruction, address 0, because nothing was loaded there. Your kernel starts by loading `/init` with your loop. Write the test of the magic number, and the loop over the program headers.

### the answer

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- PASS: Done. Your `exec` loads a program: it trusts only a file with the magic number, loads each segment with its BSS as zeros, and refuses a broken one before the process changes.

### no magic test

`kernel/exec.c`:

```diff
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nran\n"`
- Hint (run): Not right yet. `mk` printed `ran`: the copy whose first byte is X ran as `echo`, and `mk` was gone. Nothing tests the magic number, so `exec` took the file for a program. Go to `bad` if `elf.magic != ELF_MAGIC`. [expects "magic -1\nsize -1\nalign -1\nwrap -1\nran"]

### the magic test inverted

`kernel/exec.c`:

```diff
+   if(elf.magic == ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: `exec("/init")` failed. The magic test goes to `bad` when the magic number is right, so it refuses every program. Go to `bad` only if `elf.magic != ELF_MAGIC`.

### the magic test after proc_pagetable

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- PASS: Done. Your `exec` loads a program: it trusts only a file with the magic number, loads each segment with its BSS as zeros, and refuses a broken one before the process changes.

### no size test

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\npanic: loadseg: address should exist\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `loadseg()`, after `magic -1`: the copy says `memsz` 0x800, less than its `filesz`, so `uvmalloc()` made one page, and `loadseg()` went on to read into a second. Go to `bad` if `ph.memsz < ph.filesz`.

### the size test inverted

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz > ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: `exec("/init")` failed. The size test refuses a segment whose `memsz` is more than its `filesz`, but that is a segment with a BSS, as `/init` has (lesson 15.2). Refuse only `ph.memsz < ph.filesz`.

### the size test as filesz > memsz

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.filesz > ph.memsz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- PASS: Done. Your `exec` loads a program: it trusts only a file with the magic number, loads each segment with its BSS as zeros, and refuses a broken one before the process changes.

### no wrap test

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\npanic: loadseg: address should exist\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `loadseg()`, after `align -1`: the copy’s segment starts at 0x1000, and `vaddr + memsz` wraps round to 0x800, so `uvmalloc()` made memory only below the segment. Go to `bad` if `ph.vaddr + ph.memsz < ph.vaddr`.

### no alignment test

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\npanic: loadseg: va must be page aligned\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `loadseg()`, after `size -1`: the copy’s segment starts at 0x10, not at the start of a page, and `loadseg()` copies whole pages. Go to `bad` if `ph.vaddr % PGSIZE != 0`.

### alignment with & 0xfff

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if((ph.vaddr & 0xfff) != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- PASS: Done. Your `exec` loads a program: it trusts only a file with the magic number, loads each segment with its BSS as zeros, and refuses a broken one before the process changes.

### the tests after uvmalloc

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- PASS: Done. Your `exec` loads a program: it trusts only a file with the magic number, loads each segment with its BSS as zeros, and refuses a broken one before the process changes.

### no type test

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: `exec("/init")` failed. `/init`’s first program header is not a segment: it holds information for other tools, with `memsz` 0, so the tests of a segment refuse it. Skip a header whose `type` is not `ELF_PROG_LOAD`, with `continue`.

### type test with break

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       break;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: `exec("/init")` failed, or `/init` stopped at once. Read `scause` and `sepc` in Output, if they are there. Does the magic test refuse only `elf.magic != ELF_MAGIC`? Does the loop read each header in turn, skip those that are not `ELF_PROG_LOAD`, and for a segment call `uvmalloc()` up to `vaddr + memsz`, keep the new `sz`, and `loadseg()` its `filesz` bytes?

### off never steps

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum; i++){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 stopped at its first instruction, where nothing was loaded. `off` never moves on, so the loop reads the first header each time, and that one is not a segment. Step `off` by `sizeof(ph)` each round, also a round that ends at `continue`.

### the offset from i

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0; i < elf.phnum; i++){
+     if(readi(ip, 0, (uint64)&ph, elf.phoff + i*sizeof(ph), sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- PASS: Done. Your `exec` loads a program: it trusts only a file with the magic number, loads each segment with its BSS as zeros, and refuses a broken one before the process changes.

### one header only

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < 1;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: `exec("/init")` failed, or `/init` stopped at once. Read `scause` and `sepc` in Output, if they are there. Does the magic test refuse only `elf.magic != ELF_MAGIC`? Does the loop read each header in turn, skip those that are not `ELF_PROG_LOAD`, and for a segment call `uvmalloc()` up to `vaddr + memsz`, keep the new `sz`, and `loadseg()` its `filesz` bytes?

### uvmalloc to filesz

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.filesz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nusertrap(): unexpected scause 0x000000000000000d pid=5\n            sepc=0x000000000000007c stval=0x0000000000006000\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- Hint (run): Not right yet. The copy of `zeros` stopped at 0x6000, in its BSS: that page was never made. `uvmalloc()` goes only to `vaddr + filesz`, but the segment takes `memsz` bytes in memory. Make it up to `ph.vaddr + ph.memsz`. [expects "bss 0"]

### loadseg of memsz

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.memsz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"usertrap(): unexpected scause 0x000000000000000d pid=3\n            sepc=0x0000000000001906 stval=0x7663736972000000\nusertrap(): unexpected scause 0x000000000000000d pid=4\n            sepc=0x0000000000001906 stval=0x7663736972000000\nusertrap(): unexpected scause 0x000000000000000d pid=5\n            sepc=0x0000000000001906 stval=0x7663736972000000\nusertrap(): unexpected scause 0x000000000000000d pid=6\n            sepc=0x0000000000001906 stval=0x7663736972000000\n"`
- Hint (run): Not right yet. The shell’s child stopped at a load from 0x7663736972000000: the bytes of the word `riscv`, which come after the segment in the shell’s file. `loadseg()` reads `memsz` bytes, so the BSS got bytes of the file in place of zeros (lesson 15.2). Read only `ph.filesz` bytes. [expects "hi"]

### loadseg from offset 0

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, 0, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x0000000000000002 pid=1\n            sepc=0x0000000000000000 stval=0x00000000464c457f\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 met an instruction that it does not have (`scause` 0x2) at address 0, and `stval` is 0x464c457f, the magic number. `loadseg()` read from the start of the file, the ELF header, not from where the segment is: `ph.off`.

### sz not kept

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: remap\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `mappages()` with `remap`: a page was mapped twice. `sz` stays 0, so the two pages of the stack were put at address 0, over the program. Keep the size that `uvmalloc()` gives back: `sz = sz1;`.

### sz = memsz

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = ph.memsz;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- Hint (require, general): Almost. Output is right, but `sz` must be the size that `uvmalloc()` gave back, the end of the memory made so far: `sz = sz1;`. A segment that does not start at 0 ends past its `memsz`. (goes to kernel/exec.c)

### no uvmalloc

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: loadseg: address should exist\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `loadseg()` as it loaded the first program: the segment’s pages are not there. Nothing calls `uvmalloc()`; make the memory up to `ph.vaddr + ph.memsz` before `loadseg()`.

### no loadseg

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x0000000000000002 pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 could not run `/init`. Nothing calls `loadseg()`, so no bytes of the file reached its memory. Read `filesz` bytes of each segment, from `ph.off` in the file to `ph.vaddr`.

### loadseg result ignored

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz);
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- Hint (require, general): Almost. Output is right, but `loadseg()` can fail, when the file is shorter than its header says. Test what it gives back, and go to `bad` if it is less than 0. (goes to kernel/exec.c)

### uvmalloc from 0 each time

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, 0, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- Hint (require, general): Almost. Output is right, because these programs have one segment. A program with two would lose the first: `uvmalloc()` grows the memory from its size so far, `uvmalloc(pagetable, sz, ph.vaddr + ph.memsz)`. (goes to kernel/exec.c)

### returns -1 in place of goto bad for size

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\n"`
- Hint (run): `mk` did not end. `mk` waited for ever at its next copy. A failure in your code returns -1 at once, so `iunlockput(ip)` and `end_op()` at `bad` never ran: the file `x` stayed locked, and the next `open` of `x` waits for it. Every failure goes to `bad`.

### loadseg from the header offset

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"\nxv6 kernel is booting\n\nusertrap(): unexpected scause 0x0000000000000002 pid=1\n            sepc=0x0000000000000002 stval=0x0000000000000000\npanic: init exiting\n"`
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: `/init` could not run. `loadseg()` reads from `off`, but `off` is where a program header is in the file (the one just read into `ph`), not the segment. The segment’s bytes start at `ph.off`.

### uvmalloc to memsz alone

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- Hint (require, general): Almost. Output is right, because every segment here starts at address 0. A segment’s memory ends at `ph.vaddr + ph.memsz`: `uvmalloc(pagetable, sz, ph.vaddr + ph.memsz)`. (goes to kernel/exec.c)

### loadseg at address 0

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, 0, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- Hint (require, general): Almost. Output is right, because every segment here starts at address 0. `loadseg()` puts the bytes where the segment goes in memory: `loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz)`. (goes to kernel/exec.c)

### readi result ignored

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     readi(ip, 0, (uint64)&ph, off, sizeof(ph));
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- Hint (require, general): Almost. Output is right, but `readi()` can read less than a whole header, when the file ends too soon. Go to `bad` if it gives back less than `sizeof(ph)`. (goes to kernel/exec.c)

### uvmalloc result not tested

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- Hint (require, general): Almost. Output is right, but `uvmalloc()` gives back 0 when there is no memory left. Go to `bad` then. (goes to kernel/exec.c)

### the size test with <=

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz <= ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nequal -1\n"`
- Hint (run): Not right yet. `exec` refused the last copy, whose `memsz` equals its `filesz`: a segment with no BSS, which is right. Refuse only `ph.memsz < ph.filesz`. [expects "magic -1\nsize -1\nalign -1\nwrap -1\nran"]

### return -1 for the magic

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\n"`
- Hint (run): `mk` did not end. `mk` waited for ever at its next copy. A failure in your code returns -1 at once, so `iunlockput(ip)` and `end_op()` at `bad` never ran: the file `x` stayed locked, and the next `open` of `x` waits for it. Every failure goes to `bad`.

### the end computed first

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   for(i = 0, off = elf.phoff; i < elf.phnum;
+       i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 end = ph.vaddr + ph.memsz;
+     uint64 sz1 = uvmalloc(pagetable, sz, end);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- PASS: Done. Your `exec` loads a program: it trusts only a file with the magic number, loads each segment with its BSS as zeros, and refuses a broken one before the process changes.

### while loop form

`kernel/exec.c`:

```diff
+   if(elf.magic != ELF_MAGIC)
+   off = elf.phoff;
+   i = 0;
+   for(; i < elf.phnum; i++, off += sizeof(ph)){
+     if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
+     if(ph.type != ELF_PROG_LOAD)
+       continue;
+     if(ph.memsz < ph.filesz)
+     if(ph.vaddr + ph.memsz < ph.vaddr)
+     if(ph.vaddr % PGSIZE != 0)
+     uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
+     if(sz1 == 0)
+     sz = sz1;
+     if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
-   // Test the magic number here.
-   // Load each segment here.
```

- Shown: `"hi\nBSS byte=0\nbss 0\nmagic -1\nsize -1\nalign -1\nwrap -1\nran\n"`
- PASS: Done. Your `exec` loads a program: it trusts only a file with the magic number, loads each segment with its BSS as zeros, and refuses a broken one before the process changes.

