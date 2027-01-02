<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
    virtio_disk_init(); // disk
    pci_init(); // network card
    userinit(); // first process
    printf("main: process %p\n",
           myproc());
```

- Output: `"main: process 0x0000000000000000\ninit: starting sh\n"` · The kernel started, and the program ran. The shell came back.
- Request: `8f921b245ea9089e3c339e9b9a90c45768109a059f79991b98615e061dfc8919`

### the program to fix, unchanged

```c
    virtio_disk_init(); // disk
    // read the file system's
    // first blocks now
    fsinit(ROOTDEV);
    pci_init(); // network card
    userinit(); // first process
```

- Output: `"scause 0x000000000000000d\nsepc=0x000000008000583e stval=0x0000000000000038\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquiresleep()`, on its way to read the disk for `fsinit()`. A block of the disk is locked with a sleep lock, which notes the process that holds it: `myproc()->pid`. In `main()`, `myproc()` is 0, and `stval` 0x38 is where `pid` lies in a process’s entry, counted from 0. What else could read the disk, if not `main()`?

### the answer

```c
    virtio_disk_init(); // disk
    pci_init(); // network card
    userinit(); // first process
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel sets itself up with no process, and leaves the disk to the first one.

### virtio_disk_init deleted

```c
    pci_init(); // network card
    userinit(); // first process
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Keep `virtio_disk_init()`, which sets up the disk, `pci_init()` and `userinit()`.

### pci_init deleted

```c
    virtio_disk_init(); // disk
    userinit(); // first process
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep `pci_init();`: it sets up the network card, which `echo hi` does not need, but later chapters do. (general)

### userinit deleted

```c
    virtio_disk_init(); // disk
    pci_init(); // network card
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: no process ran. Keep `userinit();`, which makes the first process.

### userinit twice

```c
    virtio_disk_init(); // disk
    pci_init(); // network card
    userinit(); // first process
    userinit(); // first process
```

- Output: `"panic: ilock: no type\n"` · End: The kernel stopped with a panic: `ilock: no type`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped as it started. Keep the other lines as they were: `virtio_disk_init()`, `pci_init()` and `userinit()`.

### userinit first

```c
    userinit(); // first process
    virtio_disk_init(); // disk
    pci_init(); // network card
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel sets itself up with no process, and leaves the disk to the first one.

### fsinit kept, the comment gone

```c
    virtio_disk_init(); // disk
    fsinit(ROOTDEV);
    pci_init(); // network card
    userinit(); // first process
```

- Output: `"scause 0x000000000000000d\nsepc=0x000000008000583e stval=0x0000000000000038\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquiresleep()`, on its way to read the disk for `fsinit()`. A block of the disk is locked with a sleep lock, which notes the process that holds it: `myproc()->pid`. In `main()`, `myproc()` is 0, and `stval` 0x38 is where `pid` lies in a process’s entry, counted from 0. What else could read the disk, if not `main()`?

### fsinit after userinit

```c
    virtio_disk_init(); // disk
    pci_init(); // network card
    userinit(); // first process
    fsinit(ROOTDEV);
```

- Output: `"scause 0x000000000000000d\nsepc=0x000000008000583e stval=0x0000000000000038\npanic: kerneltrap\n"` · End: The kernel stopped with a panic: `kerneltrap`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquiresleep()`, on its way to read the disk for `fsinit()`. A block of the disk is locked with a sleep lock, which notes the process that holds it: `myproc()->pid`. In `main()`, `myproc()` is 0, and `stval` 0x38 is where `pid` lies in a process’s entry, counted from 0. What else could read the disk, if not `main()`?

### fsinit only in a comment

```c
    virtio_disk_init(); // disk
    // fsinit(ROOTDEV);
    pci_init(); // network card
    userinit(); // first process
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The kernel sets itself up with no process, and leaves the disk to the first one.

### fsinit that never runs

```c
    virtio_disk_init(); // disk
    if(0)
      fsinit(ROOTDEV);
    pci_init(); // network card
    userinit(); // first process
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but `main()` still calls `fsinit()`. Take that line out: xv6 reads its file system later, when the first process runs. (general)

