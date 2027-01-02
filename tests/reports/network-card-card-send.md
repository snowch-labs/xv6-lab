<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // the tail stays at i
  regs[E1000_TDT] = i;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · The kernel started, and the program ran. The shell came back.
- Request: `4a07889624820ee6d3c7099c3ce36f3dd4f0ced81c23bdb4eeec434eb28ca60c`

### the program to fix, unchanged

```c
  // give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. The first lines move the tail, and the card sends that descriptor at that moment, as it was: the reply is not in it yet. Which must come first? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### the answer

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### line 1 deleted

```c
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### line 2 deleted

```c
  // fill it
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: an Ethernet frame of type 0x0000 (it is for the hardware address 00:00:00:00:00:00, not the host's 52:55:0a:00:02:02)\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: an Ethernet frame of type 0x0000 (it is for the hardware address 00:00:00:00:00:00, not the host's 52:55:0a:00:02:02)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. A frame got no reply, or a wrong one. Copy the frame and fill in the descriptor: `length`, `cmd` and `status = 0`. Then `__sync_synchronize();`, and last, move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### line 3 deleted

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. A frame got no reply, or a wrong one. Copy the frame and fill in the descriptor: `length`, `cmd` and `status = 0`. Then `__sync_synchronize();`, and last, move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### line 4 deleted

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. A frame got no reply, or a wrong one. Copy the frame and fill in the descriptor: `length`, `cmd` and `status = 0`. Then `__sync_synchronize();`, and last, move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### line 7 deleted

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because this card sets DD again for each frame that it sends. Still, clear the status, `tx_ring[i].status = 0;`, before the tail moves: once the tail has passed, the card may already have sent the frame and set DD, and a later store of 0 would wipe it out. Clear it first, so that DD says again when the card has sent this frame. (general)

### line 8 deleted

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because this machine’s processor does each store in order. Still, put `__sync_synchronize();` just before the store to the tail, so that every store to the descriptor is done before the card can see it. (general)

### line 9 deleted

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### line 10 deleted

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. A frame got no reply, or a wrong one. Copy the frame and fill in the descriptor: `length`, `cmd` and `status = 0`. Then `__sync_synchronize();`, and last, move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### line 1 twice

```c
  // fill it
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### line 2 twice

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### line 3 twice

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### line 4 twice

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### line 7 twice

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### line 8 twice

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### line 9 twice

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### line 10 twice

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### lines 1 and 2 swapped

```c
  memmove(tx_bufs[i], buf, len);
  // fill it
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### lines 2 and 3 swapped

```c
  // fill it
  tx_ring[i].length = len;
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### lines 3 and 4 swapped

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].cmd =
  tx_ring[i].length = len;
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. A frame got no reply, or a wrong one. Copy the frame and fill in the descriptor: `length`, `cmd` and `status = 0`. Then `__sync_synchronize();`, and last, move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### lines 4 and 5 swapped

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
    E1000_TXD_CMD_EOP |
  tx_ring[i].cmd =
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Did not build. Line 5. Compiler: `kernel/e1000.c:115: error: lvalue expected`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 7 and 8 swapped

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  __sync_synchronize();
  tx_ring[i].status = 0;
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because this machine’s processor does each store in order. Still, put `__sync_synchronize();` just before the store to the tail, so that every store to the descriptor is done before the card can see it. (general)

### lines 8 and 9 swapped

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  // then give it to the card
  __sync_synchronize();
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### lines 9 and 10 swapped

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  regs[E1000_TDT] =
  // then give it to the card
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### tail without % TX_RING_SIZE

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] = i + 1;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because here only three frames went out. The tail must go just past the new descriptor, and the ring has 16 places, 0 to 15: after 15 comes 0. Store `(i + 1) % TX_RING_SIZE` in the tail. (general)

### tail & 15

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] = (i + 1) & 15;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The descriptor is whole before the tail moves, and the card sends it.

### tail at i

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] = i;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. A tail at `i`, where the head is, says that there is nothing to send. Move it past the new descriptor: `(i + 1) % TX_RING_SIZE`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### tail two ahead

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 2) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because here only three frames went out. The tail must go just past the new descriptor, and the ring has 16 places, 0 to 15: after 15 comes 0. Store `(i + 1) % TX_RING_SIZE` in the tail. (general)

### tail into the head, TDH

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDH] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. A frame got no reply, or a wrong one. Copy the frame and fill in the descriptor: `length`, `cmd` and `status = 0`. Then `__sync_synchronize();`, and last, move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### tail before the sync

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
  __sync_synchronize();
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because this machine’s processor does each store in order. Still, put `__sync_synchronize();` just before the store to the tail, so that every store to the descriptor is done before the card can see it. (general)

### tail after the length

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. A frame got no reply, or a wrong one. Copy the frame and fill in the descriptor: `length`, `cmd` and `status = 0`. Then `__sync_synchronize();`, and last, move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no sync

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because this machine’s processor does each store in order. Still, put `__sync_synchronize();` just before the store to the tail, so that every store to the descriptor is done before the card can see it. (general)

### no copy

```c
  // fill it
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: an Ethernet frame of type 0x0000 (it is for the hardware address 00:00:00:00:00:00, not the host's 52:55:0a:00:02:02)\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: an Ethernet frame of type 0x0000 (it is for the hardware address 00:00:00:00:00:00, not the host's 52:55:0a:00:02:02)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. A frame got no reply, or a wrong one. Copy the frame and fill in the descriptor: `length`, `cmd` and `status = 0`. Then `__sync_synchronize();`, and last, move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### length 60

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = 60;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: IP 10.0.2.15 > 10.0.2.2 (the IP length says 128 bytes, but the frame holds 46)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The second ping carries 100 bytes, and its reply went out cut: the host says that the frame holds fewer bytes than the packet in it. The card sends `length` bytes: set it to the frame’s own length, `len`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2"]

### no length

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. A frame got no reply, or a wrong one. Copy the frame and fill in the descriptor: `length`, `cmd` and `status = 0`. Then `__sync_synchronize();`, and last, move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### cmd without EOP

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. A frame got no reply, or a wrong one. Copy the frame and fill in the descriptor: `length`, `cmd` and `status = 0`. Then `__sync_synchronize();`, and last, move the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### cmd without RS

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because here only three frames went out. Without RS in `cmd`, the card does not set DD in a descriptor that it has sent, and once round the ring `e1000_transmit()` finds every descriptor busy: keep `E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS`. (general)

### length BUFSZ

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = BUFSZ;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status = 0;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because the host takes a frame of any length up to the buffer’s. But the card sends `length` bytes: set it to the frame’s own length, `len`. (general)

### status cleared after the tail

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
  tx_ring[i].status = 0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because this card sets DD again for each frame that it sends. Still, clear the status, `tx_ring[i].status = 0;`, before the tail moves: once the tail has passed, the card may already have sent the frame and set DD, and a later store of 0 would wipe it out. Clear it first, so that DD says again when the card has sent this frame. (general)

### status = DD

```c
  // fill it
  memmove(tx_bufs[i], buf, len);
  tx_ring[i].length = len;
  tx_ring[i].cmd =
    E1000_TXD_CMD_EOP |
    E1000_TXD_CMD_RS;
  tx_ring[i].status =
    E1000_TXD_STAT_DD;
  __sync_synchronize();
  // then give it to the card
  regs[E1000_TDT] =
    (i + 1) % TX_RING_SIZE;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because this card sets DD again for each frame that it sends. Still, clear the status, `tx_ring[i].status = 0;`, before the tail moves: once the tail has passed, the card may already have sent the frame and set DD, and a later store of 0 would wipe it out. Clear it first, so that DD says again when the card has sent this frame. (general)

