<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the files as given

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: the first disk read, of block 1, never ended. The disk did it and interrupted, but `virtio_disk_intr()` does not finish a request yet, so the process that asked sleeps on. Write its body, as the goal says.

### the answer

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- PASS: Done. The disk’s interrupt now ends each request: the disk is told, the buffer is done, and the process that waited goes on.

### only the ACK

`kernel/virtio_disk.c`:

```diff
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: the first disk read, of block 1, never ended. The process that asked sleeps in `virtio_disk_rw()` until it is woken, and nothing wakes it. Call `wakeup(b)` for each request that the disk has done.

### no ACK

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: the first disk read ended, and the next never did. The disk interrupts again only once the kernel has said that it saw the last interrupt. Store `*R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3` into `*R(VIRTIO_MMIO_INTERRUPT_ACK)` first.

### ACK of 1, not STATUS

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) = 1;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right, because this disk sets only bit 0. Still, acknowledge exactly what the disk says, as xv6 does: `*R(VIRTIO_MMIO_INTERRUPT_ACK) = *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;`. (goes to kernel/virtio_disk.c)

### ACK without & 0x3

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS);
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- PASS: Done. The disk’s interrupt now ends each request: the disk is told, the buffer is done, and the process that waited goes on.

### STATUS stored into itself

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_STATUS) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: the first disk read ended, and the next never did. The disk interrupts again only once the kernel has said that it saw the last interrupt. Store `*R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3` into `*R(VIRTIO_MMIO_INTERRUPT_ACK)` first.

### ACK after the loop

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right here. But acknowledge first, before the loop: a request that the disk finishes after the loop and before the acknowledgement would raise no interrupt of its own, and its process would sleep for ever. (goes to kernel/virtio_disk.c)

### no __sync_synchronize

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- PASS: Done. The disk’s interrupt now ends each request: the disk is told, the buffer is done, and the process that waited goes on.

### if for while

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   if(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right, because here the disk does one request at a time. It can finish more than one before it interrupts, so go through them with a loop: `while(disk.used_idx != disk.used->idx)`. (goes to kernel/virtio_disk.c)

### for loop

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   for(; disk.used_idx != disk.used->idx; disk.used_idx++){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- PASS: Done. The disk’s interrupt now ends each request: the disk is told, the buffer is done, and the process that waited goes on.

### < for !=

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx < disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- PASS: Done. The disk’s interrupt now ends each request: the disk is told, the buffer is done, and the process that waited goes on.

### no % NUM

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right, because here the first descriptor of a request is always the same. But the next request to finish is the one at the kernel’s own count, `disk.used_idx`, and the used ring has `NUM` places: read `disk.used->ring[disk.used_idx % NUM]`. (goes to kernel/virtio_disk.c)

### & (NUM - 1)

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx & (NUM - 1)].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- PASS: Done. The disk’s interrupt now ends each request: the disk is told, the buffer is done, and the process that waited goes on.

### ring read at used->idx

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used->idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right, because here the first descriptor of a request is always the same. But the next request to finish is the one at the kernel’s own count, `disk.used_idx`, and the used ring has `NUM` places: read `disk.used->ring[disk.used_idx % NUM]`. (goes to kernel/virtio_disk.c)

### ring read at used->idx - 1

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[(disk.used->idx - 1) % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right, because here the first descriptor of a request is always the same. But the next request to finish is the one at the kernel’s own count, `disk.used_idx`, and the used ring has `NUM` places: read `disk.used->ring[disk.used_idx % NUM]`. (goes to kernel/virtio_disk.c)

### ring read one ahead

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[(disk.used_idx + 1) % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right, because here the first descriptor of a request is always the same. But the next request to finish is the one at the kernel’s own count, `disk.used_idx`, and the used ring has `NUM` places: read `disk.used->ring[disk.used_idx % NUM]`. (goes to kernel/virtio_disk.c)

### id from used_idx

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used_idx % NUM;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"\nxv6 kernel is booting\n\nscause 0x000000000000000f\nsepc=0x0000000080007e10 stval=0x0000000000000004\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic, at line 298 of `kernel/virtio_disk.c`. The kernel stopped as it started. Read the function and the line in Output. Is `id` the number from the used ring, `disk.used->ring[disk.used_idx % NUM].id`, and `b` the buffer of that request, `disk.info[id].b`? (goes to kernel/virtio_disk.c:298)

### id 0

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = 0;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right, because here the first descriptor of a request is always the same. But the next request to finish is the one at the kernel’s own count, `disk.used_idx`, and the used ring has `NUM` places: read `disk.used->ring[disk.used_idx % NUM]`. (goes to kernel/virtio_disk.c)

### no status check

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right, because the disk did each request. Still, check the answer byte, `disk.info[id].status`, and call `panic("virtio_disk_intr status")` if it is not 0, so that a failed request does not pass as done. (goes to kernel/virtio_disk.c)

### status == 0 panics

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status == 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"\nxv6 kernel is booting\n\npanic: virtio_disk_intr status\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped with your panic: the status of a request was not 0. Is `id` the number from the used ring, `disk.used->ring[disk.used_idx % NUM].id`, and is the test `status != 0`?

### no b->disk = 0

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: the first disk read never ended. The process woke, but `b->disk` was still 1, so its loop in `virtio_disk_rw()` sent it back to sleep. Set `b->disk = 0;` before `wakeup(b)`.

### b->disk = 1

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 1;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: the first disk read never ended. The process woke, but `b->disk` was still 1, so its loop in `virtio_disk_rw()` sent it back to sleep. Set `b->disk = 0;` before `wakeup(b)`.

### no wakeup

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: the first disk read, of block 1, never ended. The process that asked sleeps in `virtio_disk_rw()` until it is woken, and nothing wakes it. Call `wakeup(b)` for each request that the disk has done.

### wakeup before b->disk = 0

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     wakeup(b);
+     b->disk = 0;
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- PASS: Done. The disk’s interrupt now ends each request: the disk is told, the buffer is done, and the process that waited goes on.

### wakeup of the wrong channel

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(&disk);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: a disk read never ended. For each request, from `disk.used_idx` up to `disk.used->idx`: check its status, set `b->disk = 0`, call `wakeup(b)`, and add 1 to `disk.used_idx`. And tell the disk first that its interrupt was seen.

### no used_idx += 1

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"\nxv6 kernel is booting\n\n"`
- Hint (boot): The kernel did not start. It did not reach the shell: `virtio_disk_intr()` never ended. Its loop runs while `disk.used_idx != disk.used->idx`, and `disk.used_idx` never grows, so the kernel finished the same request again and again. Add 1 to `disk.used_idx` at the end of each one.

### used_idx++

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx++;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- PASS: Done. The disk’s interrupt now ends each request: the disk is told, the buffer is done, and the process that waited goes on.

### used_idx += 1 before the id

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     disk.used_idx += 1;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- PASS: Done. The disk’s interrupt now ends each request: the disk is told, the buffer is done, and the process that waited goes on.

### used_idx += 1 at the top of the loop

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     disk.used_idx += 1;
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right, because here every request’s first descriptor is 0. But `disk.used_idx` must still point at the request that you finish: read the ring at `disk.used_idx % NUM` first, and add 1 to `disk.used_idx` at the end of the loop. (goes to kernel/virtio_disk.c)

### used_idx++ at the top of the loop

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     disk.used_idx++;
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right, because here every request’s first descriptor is 0. But `disk.used_idx` must still point at the request that you finish: read the ring at `disk.used_idx % NUM` first, and add 1 to `disk.used_idx` at the end of the loop. (goes to kernel/virtio_disk.c)

### b from info[0]

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[0].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used_idx += 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right, because here the first descriptor of a request is always 0. But each request has its own buffer: keep the number from the used ring in `id`, `int id = disk.used->ring[disk.used_idx % NUM].id;`, and take `disk.info[id].b`. (goes to kernel/virtio_disk.c)

### used->idx counted by the kernel

`kernel/virtio_disk.c`:

```diff
+   // the disk interrupts again only once it is told
+   *R(VIRTIO_MMIO_INTERRUPT_ACK) =
+     *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
+   // each request that the disk has done
+   while(disk.used_idx != disk.used->idx){
+     int id = disk.used->ring[disk.used_idx % NUM].id;
+     if(disk.info[id].status != 0)
+       panic("virtio_disk_intr status");
+     struct buf *b = disk.info[id].b;
+     b->disk = 0;
+     wakeup(b);
+     disk.used->idx -= 1;
-   // Tell the disk that its interrupt was seen. Then finish
-   // each request that it has done.
```

- Shown: `"hi\n45 295 2059 README\n"`
- Hint (require, general): Almost. Output is right here. But the kernel keeps its own count of finished requests, `disk.used_idx`, and leaves the disk’s, `disk.used->idx`, alone: add 1 to `disk.used_idx` for each request. (goes to kernel/virtio_disk.c)

