<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    // the tail stays where it is
    rx_ring[i].status = 0;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\n"` · The kernel started, and the program ran. The shell came back.
- Request: `10c73b5283265a586441ca0c4a1a02229cd6dcd168910b25c576cc2db6974238`

### the program to fix, unchanged

```c
  while(1){
    // the next the card fills
    int i = regs[E1000_RDT];
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. Line 3 looks at the descriptor at the tail. Does the card ever fill that one? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### the answer

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The loop takes each frame from the descriptor after the tail, and gives it back.

### line 1 deleted

```c
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Did not build. Line 0. Compiler: `kernel/e1000.c:135: error: cannot break`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 13 deleted

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
```

- Did not build. Line 0. Compiler: `kernel/e1000.c:146: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 1 twice

```c
  while(1){
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Did not build. Line 0. Compiler: `kernel/e1000.c:148: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 13 twice

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/e1000.c:144: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 1 and 2 swapped

```c
    // the next the card fills
  while(1){
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The loop takes each frame from the descriptor after the tail, and gives it back.

### the one at the tail

```c
  while(1){
    // the next the card fills
    int i = regs[E1000_RDT];
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. Line 3 looks at the descriptor at the tail. Does the card ever fill that one? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### after the tail, without %

```c
  while(1){
    // the next the card fills
    int i = regs[E1000_RDT] + 1;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. The tail starts at 15, so `regs[E1000_RDT] + 1` is 16: there is no descriptor 16. The ring has 16 places, 0 to 15, and after 15 comes 0: `% RX_RING_SIZE`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### after the tail, & 15

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            & 15;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The loop takes each frame from the descriptor after the tail, and gives it back.

### by the head, RDH

```c
  while(1){
    // the next the card fills
    int i = regs[E1000_RDH];
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Not every frame got a reply. Take the descriptor after the tail, `(regs[E1000_RDT] + 1) % RX_RING_SIZE`; after `net_rx()`, clear its `status`, and give it back: `regs[E1000_RDT] = i;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### two after the tail

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 2)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Not every frame got a reply. Take the descriptor after the tail, `(regs[E1000_RDT] + 1) % RX_RING_SIZE`; after `net_rx()`, clear its `status`, and give it back: `regs[E1000_RDT] = i;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no store to the tail

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Not every frame got a reply. Take the descriptor after the tail, `(regs[E1000_RDT] + 1) % RX_RING_SIZE`; after `net_rx()`, clear its `status`, and give it back: `regs[E1000_RDT] = i;`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### tail moved one past

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] =
      (i + 1) % RX_RING_SIZE;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Not every frame got a reply. Take the descriptor after the tail, `(regs[E1000_RDT] + 1) % RX_RING_SIZE`; after `net_rx()`, clear its `status`, and give it back: `regs[E1000_RDT] = i;`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no status = 0

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because here only three frames came, fewer than the 16 descriptors. Clear each descriptor’s `status` before you give it back: when the card comes round the ring to it again, DD must say whether it holds a new frame. (general)

### no DD test

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right here. Still, stop the loop at a descriptor whose DD bit is clear: the card has not written a frame there, and the loop would take one that is not there. (general)

### DD test turned round

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) != 0)
      break;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Not every frame got a reply. Take the descriptor after the tail, `(regs[E1000_RDT] + 1) % RX_RING_SIZE`; after `net_rx()`, clear its `status`, and give it back: `regs[E1000_RDT] = i;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no net_rx

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Not every frame got a reply. Take the descriptor after the tail, `(regs[E1000_RDT] + 1) % RX_RING_SIZE`; after `net_rx()`, clear its `status`, and give it back: `regs[E1000_RDT] = i;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### net_rx of BUFSZ bytes

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    net_rx(rx_bufs[i],
           BUFSZ);
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because `net_rx()` finds each packet’s length in its own header. Still, give it the length that the card wrote: `rx_ring[i].length`. (general)

### tail moved before net_rx

```c
  while(1){
    // the next the card fills
    int i = (regs[E1000_RDT] + 1)
            % RX_RING_SIZE;
    if((rx_ring[i].status &
        E1000_RXD_STAT_DD) == 0)
      break;
    rx_ring[i].status = 0;
    __sync_synchronize();
    regs[E1000_RDT] = i;
    net_rx(rx_bufs[i],
           rx_ring[i].length);
  }
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because here the card writes nothing more while `net_rx()` runs. But once the tail has moved, the descriptor is the card’s, and it may write a new frame over this one: give it back after `net_rx()`. (general)

