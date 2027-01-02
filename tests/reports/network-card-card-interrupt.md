<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  // ICR is left as it is
  // take the frames
  e1000_recv();
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · `echo hi` did not end, so the page stopped it.
- Request: `6652b468b7f2e1a70ed0cbc488236d66f2f9e81d691b1ab4a7429d7da5346aff`

### the program to fix, unchanged

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_TXDW;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. The card put the question in the receive ring, but it interrupts only for the causes in IMS. xv6 sends nothing until it has received. Which cause should interrupt? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### the answer

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### line 1 deleted

```c
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### line 2 deleted

```c
  // interrupt at once
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### line 3 deleted

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### line 4 deleted

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### line 5 deleted

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Not every frame got a reply. The card must interrupt when a frame was received: `regs[E1000_IMS] = E1000_ICR_RXT0;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### line 1 twice

```c
  // interrupt at once
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### line 2 twice

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### line 3 twice

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### line 4 twice

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### line 5 twice

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### lines 1 and 2 swapped

```c
  regs[E1000_RDTR] = 0;
  // interrupt at once
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### lines 2 and 3 swapped

```c
  // interrupt at once
  regs[E1000_RADV] = 0;
  regs[E1000_RDTR] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### lines 3 and 4 swapped

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  // the causes that interrupt
  regs[E1000_RADV] = 0;
  regs[E1000_IMS] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### lines 4 and 5 swapped

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  regs[E1000_IMS] =
  // the causes that interrupt
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### both causes

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] =
    E1000_ICR_TXDW | E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### RXT0 as 0x80

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] = 0x80;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card interrupts for each frame received, and the driver takes it.

### no cause

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] = 0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. The card put the question in the receive ring, but it interrupts only for the causes in IMS. xv6 sends nothing until it has received. Which cause should interrupt? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### RXT0 into ICR

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_ICR] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Not every frame got a reply. The card must interrupt when a frame was received: `regs[E1000_IMS] = E1000_ICR_RXT0;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### RXT0 into IMC

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMC] =
    E1000_ICR_RXT0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Not every frame got a reply. The card must interrupt when a frame was received: `regs[E1000_IMS] = E1000_ICR_RXT0;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### all causes

```c
  // interrupt at once
  regs[E1000_RDTR] = 0;
  regs[E1000_RADV] = 0;
  // the causes that interrupt
  regs[E1000_IMS] = 0xffffffff;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right here. But ask for the cause that the driver handles by its name: `regs[E1000_IMS] = E1000_ICR_RXT0;`. A cause that no code looks at would interrupt for nothing. (general)

