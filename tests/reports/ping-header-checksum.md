<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  // back where it came from
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // ip->ip_sum: as it came
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · The kernel started, and the program ran. The shell came back.
- Request: `599cf46571ed40a7c29293dc9a61754ac1b7b7971c9fb9cd85cd50bfafd6a8a0`

### the program to fix, unchanged

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the reply’s IP header checksum is wrong. `in_cksum()` sums the whole header, and `ip_sum` still holds the host’s old checksum. What must that field hold while the new one is made? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the answer

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### line 1 deleted

```c
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Did not build. Line 2. Compiler: `kernel/net.c:95: error: 'from' undeclared`
- Hint (build): The compiler does not know a name: its words below say which. `uint32 from = ip->ip_src;` makes `from`, the checksum field is `ip->ip_sum`, and `in_cksum((uint8 *)ip, hlen)` sums the header.

### line 2 deleted

```c
  uint32 from = ip->ip_src;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.2 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6’s reply says that it comes from 10.0.2.2, the host itself: its source must be xv6, 10.0.2.15. Keep the three lines that swap `ip_src` and `ip_dst` as they were given. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### line 3 deleted

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.15, id 1 seq 1 (it is for 10.0.2.15, not the host's 10.0.2.2)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The reply went to the wrong address: the brackets say which. Keep the three lines that swap `ip_src` and `ip_dst`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### line 4 deleted

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### line 5 deleted

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because the host does not check the TTL. But keep `ip->ip_ttl = 64;`: a reply is a new packet, and starts with hops of its own. (general)

### line 6 deleted

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### line 7 deleted

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the reply’s IP header checksum is wrong. `in_cksum()` sums the whole header, and `ip_sum` still holds the host’s old checksum. What must that field hold while the new one is made? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### line 8 deleted

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
    (uint8 *)ip, hlen);
```

- Did not build. Line 8. Compiler: `kernel/net.c:101: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 1 twice

```c
  uint32 from = ip->ip_src;
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Did not build. Line 2. Compiler: `kernel/net.c:95: error: redeclaration of 'from'`
- Hint (build): This line makes the variable `from` again, but the program already has it. Make each variable once.

### line 2 twice

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### line 3 twice

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### line 4 twice

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### line 5 twice

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### line 6 twice

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### line 7 twice

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### line 8 twice

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Did not build. Line 8. Compiler: `kernel/net.c:103: error: ',' expected (got ';')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### lines 1 and 2 swapped

```c
  ip->ip_src = ip->ip_dst;
  uint32 from = ip->ip_src;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.15, id 1 seq 1 (it is for 10.0.2.15, not the host's 10.0.2.2)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The reply went to the wrong address: the brackets say which. Keep the three lines that swap `ip_src` and `ip_dst`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### lines 2 and 3 swapped

```c
  uint32 from = ip->ip_src;
  ip->ip_dst = from;
  ip->ip_src = ip->ip_dst;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.2 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6’s reply says that it comes from 10.0.2.2, the host itself: its source must be xv6, 10.0.2.15. Keep the three lines that swap `ip_src` and `ip_dst` as they were given. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### lines 3 and 4 swapped

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  // a new packet: TTL 64
  ip->ip_dst = from;
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### lines 4 and 5 swapped

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  ip->ip_ttl = 64;
  // a new packet: TTL 64
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### lines 5 and 6 swapped

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  // its new checksum
  ip->ip_ttl = 64;
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### lines 6 and 7 swapped

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  ip->ip_sum = 0;
  // its new checksum
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### lines 7 and 8 swapped

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = in_cksum(
  ip->ip_sum = 0;
    (uint8 *)ip, hlen);
```

- Did not build. Line 8. Compiler: `kernel/net.c:101: error: ',' expected (got ';')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### as given: no ip_sum = 0

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the reply’s IP header checksum is wrong. `in_cksum()` sums the whole header, and `ip_sum` still holds the host’s old checksum. What must that field hold while the new one is made? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### ip_sum = 0 after the sum

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
  ip->ip_sum = 0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the reply’s IP header checksum is wrong. `in_cksum()` sums the whole header, and `ip_sum` still holds the host’s old checksum. What must that field hold while the new one is made? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### TTL after the sum

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
  ip->ip_ttl = 64;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the reply’s IP header checksum is wrong. The TTL changes after the checksum is made, so the checksum is the old header’s. Make the checksum last. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no TTL

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because the host does not check the TTL. But keep `ip->ip_ttl = 64;`: a reply is a new packet, and starts with hops of its own. (general)

### TTL 128

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 128;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because the host does not check the TTL. But keep `ip->ip_ttl = 64;`: a reply is a new packet, and starts with hops of its own. (general)

### no new checksum

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the reply’s IP header checksum is wrong. The TTL changed, and nothing makes a new checksum: store `in_cksum((uint8 *)ip, hlen)` in `ip->ip_sum`, after `ip->ip_sum = 0;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### TTL 0x40

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 0x40;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### through a variable

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  uint16 c = in_cksum(
    (uint8 *)ip, hlen);
  ip->ip_sum = c;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### through a variable, no ip_sum = 0

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  uint16 c = in_cksum(
    (uint8 *)ip, hlen);
  ip->ip_sum = c;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the reply’s IP header checksum is wrong. `in_cksum()` sums the whole header, and `ip_sum` still holds the host’s old checksum. What must that field hold while the new one is made? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### through a variable, TTL after it

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  // its new checksum
  ip->ip_sum = 0;
  uint16 c = in_cksum(
    (uint8 *)ip, hlen);
  ip->ip_sum = c;
  ip->ip_ttl = 64;
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the reply’s IP header checksum is wrong. The TTL changes after the checksum is made, so the checksum is the old header’s. Make the checksum last. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no checksum lines at all

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the reply’s IP header checksum is wrong. The TTL changed, and nothing makes a new checksum: store `in_cksum((uint8 *)ip, hlen)` in `ip->ip_sum`, after `ip->ip_sum = 0;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the sum over sizeof(struct ip)

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, sizeof(struct ip));
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### the sum over 10 bytes

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, 10);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the reply’s IP header checksum is wrong. Change every field first, then set `ip->ip_sum = 0;`, and store `in_cksum((uint8 *)ip, hlen)` in `ip->ip_sum` last. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### ip_sum = 0 first of all

```c
  ip->ip_sum = 0;
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = from;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The checksum is now made over the new header, with its own field at 0, and the host takes the reply.

### addresses not swapped

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.15, id 1 seq 1 (it is for 10.0.2.15, not the host's 10.0.2.2)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The reply went to the wrong address: the brackets say which. Keep the three lines that swap `ip_src` and `ip_dst`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the swap without from

```c
  uint32 from = ip->ip_src;
  ip->ip_src = ip->ip_dst;
  ip->ip_dst = ip->ip_src;
  // a new packet: TTL 64
  ip->ip_ttl = 64;
  // its new checksum
  ip->ip_sum = 0;
  ip->ip_sum = in_cksum(
    (uint8 *)ip, hlen);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.15, id 1 seq 1 (it is for 10.0.2.15, not the host's 10.0.2.2)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The reply went to the wrong address: the brackets say which. Keep the three lines that swap `ip_src` and `ip_dst`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

