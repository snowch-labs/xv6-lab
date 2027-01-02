<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
    // registers at E1000_REGS
    config[4] = E1000_REGS;
    volatile uint32 *r =
      (uint32 *)E1000_REGS;
    printf("%x\n", r[0x5400/4]);
    // memory, bus master
    config[1] = (1<<1) | (1<<2);
    printf("%x\n", r[0x5400/4]);
    e1000_init((uint32 *)r);
```

- Output: `"0\n12005452\ninit: starting sh\n"` · The kernel started, and the program ran. The shell came back.
- Request: `7df5c0e036918363054df02ba2c7280f277290a8d30a04c914d35b87b1430fdd`

### the program to fix, unchanged

```c
    // registers at E1000_REGS
    config[4] = E1000_REGS;
    __sync_synchronize();
    // the command register
    config[1] = (1 << 1);
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. The card answers at its registers now. But the question and the reply both pass through RAM: the card must store the question in the receive ring, and load the reply from the transmit ring, by itself. Which bit of the command register lets it? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### the answer

```c
    // registers at E1000_REGS
    config[4] = E1000_REGS;
    __sync_synchronize();
    // the command register
    config[1] =
      (1 << 1) | (1 << 2);
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card answers at its registers, and it can use RAM: the reply went out.

### bus master alone

```c
    // registers at E1000_REGS
    config[4] = E1000_REGS;
    __sync_synchronize();
    // the command register
    config[1] = (1 << 2);
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. Store where the registers go in BAR0, `config[4] = E1000_REGS;`, and both bits in the command register: memory, `1 << 1`, so that the card answers at its registers, and bus master, `1 << 2`, so that it can use RAM: `config[1] = (1 << 1) | (1 << 2);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### memory alone, as 2

```c
    // registers at E1000_REGS
    config[4] = E1000_REGS;
    __sync_synchronize();
    // the command register
    config[1] = 2;
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. The card answers at its registers now. But the question and the reply both pass through RAM: the card must store the question in the receive ring, and load the reply from the transmit ring, by itself. Which bit of the command register lets it? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### both bits as 6

```c
    // registers at E1000_REGS
    config[4] = E1000_REGS;
    __sync_synchronize();
    // the command register
    config[1] = 6;
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card answers at its registers, and it can use RAM: the reply went out.

### both bits as 0x6, with |=

```c
    // registers at E1000_REGS
    config[4] = E1000_REGS;
    __sync_synchronize();
    // the command register
    config[1] |= 0x6;
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card answers at its registers, and it can use RAM: the reply went out.

### bits 0 and 1

```c
    // registers at E1000_REGS
    config[4] = E1000_REGS;
    __sync_synchronize();
    // the command register
    config[1] = (1 << 0) | (1 << 1);
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. Store where the registers go in BAR0, `config[4] = E1000_REGS;`, and both bits in the command register: memory, `1 << 1`, so that the card answers at its registers, and bus master, `1 << 2`, so that it can use RAM: `config[1] = (1 << 1) | (1 << 2);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no store to the command register

```c
    // registers at E1000_REGS
    config[4] = E1000_REGS;
    __sync_synchronize();
    // the command register
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. Store where the registers go in BAR0, `config[4] = E1000_REGS;`, and both bits in the command register: memory, `1 << 1`, so that the card answers at its registers, and bus master, `1 << 2`, so that it can use RAM: `config[1] = (1 << 1) | (1 << 2);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no BAR0

```c
    // registers at E1000_REGS
    __sync_synchronize();
    // the command register
    config[1] =
      (1 << 1) | (1 << 2);
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. Store where the registers go in BAR0, `config[4] = E1000_REGS;`, and both bits in the command register: memory, `1 << 1`, so that the card answers at its registers, and bus master, `1 << 2`, so that it can use RAM: `config[1] = (1 << 1) | (1 << 2);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### the command before BAR0

```c
    // registers at E1000_REGS
    // the command register
    config[1] =
      (1 << 1) | (1 << 2);
    config[4] = E1000_REGS;
    __sync_synchronize();
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The card answers at its registers, and it can use RAM: the reply went out.

### memory alone, and no BAR0

```c
    // registers at E1000_REGS
    __sync_synchronize();
    // the command register
    config[1] = (1 << 1);
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. Store where the registers go in BAR0, `config[4] = E1000_REGS;`, and both bits in the command register: memory, `1 << 1`, so that the card answers at its registers, and bus master, `1 << 2`, so that it can use RAM: `config[1] = (1 << 1) | (1 << 2);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### BAR0 into config[5]

```c
    // registers at E1000_REGS
    config[5] = E1000_REGS;
    __sync_synchronize();
    // the command register
    config[1] =
      (1 << 1) | (1 << 2);
    __sync_synchronize();
    e1000_init(
      (uint32 *)E1000_REGS);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host asked, and no reply came. Store where the registers go in BAR0, `config[4] = E1000_REGS;`, and both bits in the command register: memory, `1 << 1`, so that the card answers at its registers, and bus master, `1 << 2`, so that it can use RAM: `config[1] = (1 << 1) | (1 << 2);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

