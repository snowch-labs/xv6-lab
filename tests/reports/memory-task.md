<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"Undefined symbol: freemem. Use the xv6 functions declared in user/user.h or the documented kernel context."`
- Hint (program): The program memtest did not build. The program `memtest` calls `freemem()`, but there is no stub with that name. Add `entry("freemem");` to `user/usys.pl`.

### the answer

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- PASS: Done. The kernel now says how much memory it has left. `sbrk` took pages off its free list and gave them back, and the child’s 100 pages came back when its parent waited for it.

### no declaration in defs.h

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- Hint (require, general): Almost. Output is right, but `kernel/defs.h` does not declare `kfreemem`. The kernel’s files know its functions from `kernel/defs.h`, and a file that calls a function without a declaration guesses that it gives back an `int`, which has room for only 32 of the 64 bits of a `uint64`. Add `uint64 kfreemem(void);` under `// kalloc.c`. (goes to kernel/defs.h)

### no kfreemem in kalloc.c

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"undefined reference to `kfreemem' (sysproc.o)"`
- Hint (kernel): The kernel did not link. `kfreemem` is called, but no file has that function. Write it in `kernel/kalloc.c`.

### the loop in sys_freemem, with kmem

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   struct run *r;
+   uint64 n = 0;
+   acquire(&kmem.lock);
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   release(&kmem.lock);
+   return n;
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"kernel/sysproc.c:92: error: 'kmem' undeclared"`
- Hint (kernel): The kernel did not build. `kmem` is known only in `kernel/kalloc.c`. Count the pages in a function there, `kfreemem`, and let `sys_freemem` call it. (goes to kernel/sysproc.c:92)

### pages counted, not bytes

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n++;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 0 pages\ngave back 0 pages\nchild: 0 pages\nmissing: 0 pages\n"`
- Hint (run): Not right yet. `memtest` shows 0 pages. `kfreemem` counts the pages, but `freemem()` should give bytes: 4096 for each page, as `memtest` divides by 4096. Add `PGSIZE` for each page, or give back the count times `PGSIZE`. [expects "sbrk took 10 pages\ngave back 10 pages"]

### no lock

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- Hint (require, general): Almost. Output is right, but the loop goes through `kmem.freelist` without holding `kmem.lock`. The kernel can switch to another process in the middle of the loop, and that process can take a page off the list, so the loop may follow a page that is no longer free. Call `acquire(&kmem.lock);` before the loop and `release(&kmem.lock);` after it. (goes to kernel/kalloc.c)

### no lock, a while loop

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   while(r){
+     n += PGSIZE;
+     r = r->next;
+   }
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- Hint (require, general): Almost. Output is right, but the loop goes through `kmem.freelist` without holding `kmem.lock`. The kernel can switch to another process in the middle of the loop, and that process can take a page off the list, so the loop may follow a page that is no longer free. Call `acquire(&kmem.lock);` before the loop and `release(&kmem.lock);` after it. (goes to kernel/kalloc.c)

### the lock taken after the loop

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- Hint (require, general): Almost. Output is right, but the loop goes through `kmem.freelist` without holding `kmem.lock`. The kernel can switch to another process in the middle of the loop, and that process can take a page off the list, so the loop may follow a page that is no longer free. Call `acquire(&kmem.lock);` before the loop and `release(&kmem.lock);` after it. (goes to kernel/kalloc.c)

### a comment with "while" above acquire

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   // hold the lock while counting
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- PASS: Done. The kernel now says how much memory it has left. `sbrk` took pages off its free list and gave them back, and the child’s 100 pages came back when its parent waited for it.

### a comment with "for" on the line of n

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;  // 4096 bytes for each free page
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- PASS: Done. The kernel now says how much memory it has left. `sbrk` took pages off its free list and gave them back, and the child’s 100 pages came back when its parent waited for it.

### no lock, the brace on the line of kfreemem

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void) {
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- Hint (require, general): Almost. Output is right, but the loop goes through `kmem.freelist` without holding `kmem.lock`. The kernel can switch to another process in the middle of the loop, and that process can take a page off the list, so the loop may follow a page that is no longer free. Call `acquire(&kmem.lock);` before the loop and `release(&kmem.lock);` after it. (goes to kernel/kalloc.c)

### int kfreemem(void); in defs.h

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ int             kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"kernel/kalloc.c:68: error: incompatible types for redefinition of 'kfreemem'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/kalloc.c:68)

### uint64 freemem(void); in user.h

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ uint64 freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- PASS: Done. The kernel now says how much memory it has left. `sbrk` took pages off its free list and gave them back, and the child’s 100 pages came back when its parent waited for it.

### locked, a while loop in an if block

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   if(kmem.freelist) {
+     r = kmem.freelist;
+     while(r) {
+       n += PGSIZE;
+       r = r->next;
+     }
+   }
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- PASS: Done. The kernel now says how much memory it has left. `sbrk` took pages off its free list and gave them back, and the child’s 100 pages came back when its parent waited for it.

### no release

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"panic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquire`: it tried to take a lock that it already held. Does `kfreemem` call `release(&kmem.lock);` after the loop, also before every `return`, and call `acquire` only once?

### release without acquire

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"panic: release\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `release`: it let go of a lock that it did not hold. Call `acquire(&kmem.lock);` before `release(&kmem.lock);`, once each.

### the loop stops one page early

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r->next; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- PASS: Done. The kernel now says how much memory it has left. `sbrk` took pages off its free list and gave them back, and the child’s 100 pages came back when its parent waited for it.

### the loop never stops

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; ; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"scause 0x000000000000000d\nsepc=0x00000000800016c8 stval=0x0000000000000000\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic, at line 73 of `kernel/kalloc.c`. The kernel stopped inside `kfreemem`: it used an address that it may not use. Does the loop stop when `r` is 0, before it reads `r->next`? (goes to kernel/kalloc.c:73)

### sys_freemem gives 0

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 0 pages\ngave back 0 pages\nchild: 0 pages\nmissing: 0 pages\n"`
- Hint (run): Not right yet. `memtest` shows 0 pages: `freemem()` gave the same number before and after `sbrk` took 10 pages. Does `kfreemem` go through the list each time it is called, and give 4096 bytes for each page? [expects "sbrk took 10 pages\ngave back 10 pages"]

### a count kept by kalloc and kfree

`kernel/kalloc.c`:

```diff
+   int nfree;
+   kmem.nfree++;
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   return (uint64)kmem.nfree * PGSIZE;
+   if(r){
+     kmem.nfree--;
+   }
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- PASS: Done. The kernel now says how much memory it has left. `sbrk` took pages off its free list and gave them back, and the child’s 100 pages came back when its parent waited for it.

### a count kept by kalloc only

`kernel/kalloc.c`:

```diff
+   int nfree;
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   return (uint64)kmem.nfree * PGSIZE;
+   if(r){
+     kmem.nfree--;
+   }
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 0 pages\nchild: 100 pages\nmissing: 112 pages\n"`
- Hint (run): Not right yet. `sbrk` took 10 pages, but when it gave them back, `freemem()` did not grow. `kfree()` puts a page back on the list: `kfreemem` should see those pages too. [expects "sbrk took 10 pages\ngave back 10 pages"]

### no #define SYS_freemem

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"kernel/syscall.c:131: error: 'SYS_freemem' undeclared"`
- Hint (kernel): The kernel did not build. `SYS_freemem` is used, but `kernel/syscall.h` does not define it. Give it the next number that is free: `#define SYS_freemem 22`. (goes to kernel/syscall.c:131)

### no extern line

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"kernel/syscall.c:130: error: 'sys_freemem' undeclared"`
- Hint (kernel): The kernel did not build. `kernel/syscall.c` uses `sys_freemem` before it knows the name. Add `extern uint64 sys_freemem(void);` to the other `extern` lines above the table. (goes to kernel/syscall.c:130)

### no line in the table

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"3 memtest: unknown sys call 22\n3 memtest: unknown sys call 22\n3 memtest: unknown sys call 22\nsbrk took 0 pages\ngave back 0 pages\n4 memchild: unknown sys call 22\n5 memchild: unknown sys call 22\n5 memchild: unknown sys call 22\nchild: 0 pages\n4 memchild: unknown sys call 22\nmissing: 0 pages\n"`
- Hint (run): Not right yet. xv6 says `unknown sys call`: the table `syscalls[]` in `kernel/syscall.c` has no function at the number that the stub put into `a7`. Add `[SYS_freemem] sys_freemem,` to the table. [expects "sbrk took 10 pages\ngave back 10 pages"]

### no sys_freemem

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"undefined reference to `sys_freemem' (syscall.o)"`
- Hint (kernel): The kernel did not link. The table in `kernel/syscall.c` names `sys_freemem`, but no file has that function. Write it in `kernel/sysproc.c`.

### no entry in usys.pl

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

- Shown: `"Undefined symbol: freemem. Use the xv6 functions declared in user/user.h or the documented kernel context."`
- Hint (program): The program memtest did not build. The program `memtest` calls `freemem()`, but there is no stub with that name. Add `entry("freemem");` to `user/usys.pl`.

### no line in user.h

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- Hint (require, general): Almost. Output is right, but `user/user.h` does not declare `freemem`. Programs know the calls from `user/user.h`: add `int freemem(void);` with the others. (goes to user/user.h)

### number 21, the number of close

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 21
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- Hint (require, general): Not right yet. Two calls in `kernel/syscall.h` have the same number now, so the table in `kernel/syscall.c` has one function for both, and the other call is lost. Give `SYS_freemem` a number that no other call has, such as 22. (goes to kernel/syscall.h)

### entry in usys.pl twice

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
+ entry("freemem");
```

- Shown: `"user/memtest.c:20: error: assembler label 'freemem' already defined"`
- Hint (program): The program memtest did not build. `user/usys.pl` has `entry("freemem")` twice, so it would write two stubs with the same name. Keep one.

### int freemem(); in user.h

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem();
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- PASS: Done. The kernel now says how much memory it has left. `sbrk` took pages off its free list and gave them back, and the child’s 100 pages came back when its parent waited for it.

### unsigned long kfreemem(void); in defs.h

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ unsigned long   kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- PASS: Done. The kernel now says how much memory it has left. `sbrk` took pages off its free list and gave them back, and the child’s 100 pages came back when its parent waited for it.

### no lock, a comment with acquire( above the loop

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   // acquire(&kmem.lock);
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64          kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- Hint (require, general): Almost. Output is right, but the loop goes through `kmem.freelist` without holding `kmem.lock`. The kernel can switch to another process in the middle of the loop, and that process can take a page off the list, so the loop may follow a page that is no longer free. Call `acquire(&kmem.lock);` before the loop and `release(&kmem.lock);` after it. (goes to kernel/kalloc.c)

### uint64/* bytes */kfreemem(void); in defs.h

`kernel/kalloc.c`:

```diff
+ // Returns how many bytes of memory are free.
+ uint64
+ kfreemem(void)
+   uint64 n = 0;
+   for(r = kmem.freelist; r; r = r->next)
+     n += PGSIZE;
+   return n;
```

`kernel/defs.h`:

```diff
+ uint64/* bytes */kfreemem(void);
```

`kernel/syscall.h`:

```diff
+ #define SYS_freemem 22
```

`kernel/syscall.c`:

```diff
+ extern uint64 sys_freemem(void);
+ [SYS_freemem] sys_freemem,
```

`kernel/sysproc.c`:

```diff
+ sys_freemem(void)
+   return kfreemem();
```

`user/user.h`:

```diff
+ int freemem(void);
```

`user/usys.pl`:

```diff
+ entry("freemem");
```

- Shown: `"sbrk took 10 pages\ngave back 10 pages\nchild: 100 pages\nmissing: 0 pages\n"`
- PASS: Done. The kernel now says how much memory it has left. `sbrk` took pages off its free list and gave them back, and the child’s 100 pages came back when its parent waited for it.

