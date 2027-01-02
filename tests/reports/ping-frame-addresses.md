<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  // to: left as it came
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\n"` · The kernel started, and the program ran. The shell came back.
- Request: `39766e70fc42716cbbae6d7bfafe3d715eaa41ea1e5fe3a5e9ed634fe8a048fe`

### the program to fix, unchanged

```c
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56 (it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The ARP reply went to 52:54:00:12:34:56, xv6’s own address. The first `memmove` writes the card’s address into "from", so the second copies that into "to". Which must be copied first? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the answer

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each answer now goes back to the card that asked, from this card.

### line 1 deleted

```c
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each answer now goes back to the card that asked, from this card.

### line 2 deleted

```c
  // to: where it came from
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Did not build. Line 2. Compiler: `kernel/net.c:50: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 4 deleted

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each answer now goes back to the card that asked, from this card.

### line 5 deleted

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Did not build. Line 2. Compiler: `kernel/net.c:53: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 7 deleted

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
                 len);
```

- Did not build. Line 2. Compiler: `kernel/net.c:55: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 1 twice

```c
  // to: where it came from
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each answer now goes back to the card that asked, from this card.

### line 2 twice

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Did not build. Line 2. Compiler: `kernel/net.c:52: error: ',' expected (got ';')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 4 twice

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each answer now goes back to the card that asked, from this card.

### line 5 twice

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Did not build. Line 2. Compiler: `kernel/net.c:55: error: ',' expected (got ';')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 7 twice

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
  e1000_transmit((char *)eth,
                 len);
```

- Did not build. Line 2. Compiler: `kernel/net.c:57: error: ',' expected (got ';')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### lines 1 and 2 swapped

```c
  memmove(eth->dhost, eth->shost,
  // to: where it came from
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each answer now goes back to the card that asked, from this card.

### lines 2 and 3 swapped

```c
  // to: where it came from
          ETHADDR_LEN);
  memmove(eth->dhost, eth->shost,
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Did not build. Line 2. Compiler: `kernel/net.c:50: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 4 and 5 swapped

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  memmove(eth->shost, local_mac,
  // from: this card
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each answer now goes back to the card that asked, from this card.

### lines 5 and 6 swapped

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
          ETHADDR_LEN);
  memmove(eth->shost, local_mac,
  e1000_transmit((char *)eth,
                 len);
```

- Did not build. Line 5. Compiler: `kernel/net.c:53: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### as the example: no "to"

```c
  // to: where it came from
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The ARP reply arrived, but the ping reply went to xv6’s own address: nothing sets "to", so it is still the ping’s own "to". Set `eth->dhost` from the question’s "from", before "from" changes. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### "to" from local_mac

```c
  // to: where it came from
  memmove(eth->dhost, local_mac,
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56 (it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host did not take an answer: the brackets say which address it went to. "To" must be the question’s "from", copied before `local_mac` is written into "from". [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### "to" set to every card

```c
  // to: where it came from
  memset(eth->dhost, 0xff,
         ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (it is for the hardware address ff:ff:ff:ff:ff:ff, not the host's 52:55:0a:00:02:02)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host did not take an answer: the brackets say which address it went to. "To" must be the question’s "from", copied before `local_mac` is written into "from". [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### "from" left as it came

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56 (the reply says 52:54:00:12:34:56, but the frame is from 52:55:0a:00:02:02)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host did not get both answers. Copy `eth->shost` into `eth->dhost`, then `local_mac` into `eth->shost`, and send the frame with `e1000_transmit()`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the two memmoves swapped

```c
  // to: where it came from
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56 (it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The ARP reply went to 52:54:00:12:34:56, xv6’s own address. The first `memmove` writes the card’s address into "from", so the second copies that into "to". Which must be copied first? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### "to" kept in a copy first

```c
  // to: where it came from
  uint8 to[ETHADDR_LEN];
  memmove(to, eth->shost, 6);
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  memmove(eth->dhost, to, 6);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each answer now goes back to the card that asked, from this card.

### 6 for ETHADDR_LEN

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost, 6);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  e1000_transmit((char *)eth,
                 len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each answer now goes back to the card that asked, from this card.

### swapped, and no e1000_transmit

```c
  // to: where it came from
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host did not get both answers. Copy `eth->shost` into `eth->dhost`, then `local_mac` into `eth->shost`, and send the frame with `e1000_transmit()`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no e1000_transmit

```c
  // to: where it came from
  memmove(eth->dhost, eth->shost,
          ETHADDR_LEN);
  // from: this card
  memmove(eth->shost, local_mac,
          ETHADDR_LEN);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host did not get both answers. Copy `eth->shost` into `eth->dhost`, then `local_mac` into `eth->shost`, and send the frame with `e1000_transmit()`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

