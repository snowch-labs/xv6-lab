<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  // too short for an echo?
  if(n < sizeof(struct icmp))
    return;
  // a ping?
  int type = icmp->type;
  if(type != ICMP_ECHOREQUEST)
    return;
  // damaged on the way?
  if(in_cksum((uint8 *)icmp, n))
    return;
```

- Output: `"host: ping reply 10.0.2.2 > 10.0.2.15, id 1 seq 9\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · The kernel started, and the program ran. The shell came back.
- Request: `f4306886a636c1f54925655f76e12328bf766527fb7dbc458f35ba1eb2787d66`

### the program to fix, unchanged

```c
  // the same message comes back
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping reply 10.0.2.2 > 10.0.2.15, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent the host a ping of its own, and the host answered it. The message went back with type 8, a request, as it came. What type does an answer have? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the answer

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The ping now comes back as an echo reply, with its own id, seq and data, and a checksum that fits.

### line 1 deleted

```c
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The ping now comes back as an echo reply, with its own id, seq and data, and a checksum that fits.

### line 2 deleted

```c
  // the same message comes back
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping reply 10.0.2.2 > 10.0.2.15, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent the host a ping of its own, and the host answered it. The message went back with type 8, a request, as it came. What type does an answer have? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### line 3 deleted

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. Set the type first, then `icmp->sum = 0;`, then store `in_cksum((uint8 *)icmp, n)`, the sum of all `n` bytes, data too. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### line 4 deleted

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
    (uint8 *)icmp, n);
```

- Did not build. Line 4. Compiler: `kernel/net.c:93: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 1 twice

```c
  // the same message comes back
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The ping now comes back as an echo reply, with its own id, seq and data, and a checksum that fits.

### line 2 twice

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The ping now comes back as an echo reply, with its own id, seq and data, and a checksum that fits.

### line 3 twice

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The ping now comes back as an echo reply, with its own id, seq and data, and a checksum that fits.

### line 4 twice

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
  icmp->sum = in_cksum(
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Did not build. Line 4. Compiler: `kernel/net.c:95: error: ',' expected (got ';')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### lines 1 and 2 swapped

```c
  icmp->type = ICMP_ECHOREPLY;
  // the same message comes back
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The ping now comes back as an echo reply, with its own id, seq and data, and a checksum that fits.

### lines 2 and 3 swapped

```c
  // the same message comes back
  icmp->sum = 0;
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The ping now comes back as an echo reply, with its own id, seq and data, and a checksum that fits.

### lines 3 and 4 swapped

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = in_cksum(
  icmp->sum = 0;
    (uint8 *)icmp, n);
```

- Did not build. Line 4. Compiler: `kernel/net.c:93: error: ',' expected (got ';')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### as given: no type

```c
  // the same message comes back
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping reply 10.0.2.2 > 10.0.2.15, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent the host a ping of its own, and the host answered it. The message went back with type 8, a request, as it came. What type does an answer have? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### type after the checksum

```c
  // the same message comes back
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
  icmp->type = ICMP_ECHOREPLY;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. The type changes after the checksum is made, and the type is in the sum. Set the type first. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### type 0

```c
  // the same message comes back
  icmp->type = 0;
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The ping now comes back as an echo reply, with its own id, seq and data, and a checksum that fits.

### type left a request

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREQUEST;
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping reply 10.0.2.2 > 10.0.2.15, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent the host a ping of its own: the message still has type 8, a request. An answer has type 0, `ICMP_ECHOREPLY`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### type 8 - 8

```c
  // the same message comes back
  icmp->type -= 8;
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The ping now comes back as an echo reply, with its own id, seq and data, and a checksum that fits.

### the sum over the header alone

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, sizeof(struct icmp));
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. Set the type first, then `icmp->sum = 0;`, then store `in_cksum((uint8 *)icmp, n)`, the sum of all `n` bytes, data too. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no sum = 0

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. Set the type first, then `icmp->sum = 0;`, then store `in_cksum((uint8 *)icmp, n)`, the sum of all `n` bytes, data too. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no new checksum

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. Set the type first, then `icmp->sum = 0;`, then store `in_cksum((uint8 *)icmp, n)`, the sum of all `n` bytes, data too. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no type, and no sum = 0

```c
  // the same message comes back
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent the host a ping of its own: the message still has type 8, a request. An answer has type 0, `ICMP_ECHOREPLY`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### reply() added

```c
  // the same message comes back
  icmp->type = ICMP_ECHOREPLY;
  icmp->sum = 0;
  icmp->sum = in_cksum(
    (uint8 *)icmp, n);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.2 > 10.0.2.15, id 1 seq 1 (it is for 10.0.2.15, not the host's 10.0.2.2)\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent two answers: one from these lines, before the IP header was turned around, and then the one at the end of `icmp_rx()`, after `reply()` had already swapped the hardware addresses. These lines only make the message: take out your `reply()`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

