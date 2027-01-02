<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  int op = ntohs(arp->op);
  uint32 tip = ntohl(arp->tip);
  // a request?
  if(op != ARP_OP_REQUEST)
    return;
  // for this machine?
  if(tip != local_ip)
    return;
```

- Output: `"host: ARP request: who has 10.0.2.16? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · The kernel started, and the program ran. The shell came back.
- Request: `d4e7c842864ed7167c2e75eca2b46452a90cc3b31fbbd61a6be0de0b7df9d942`

### the program to fix, unchanged

```c
  // a reply, to the asker
  arp->op = ARP_OP_REPLY;
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP operation 512\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent an ARP message with the operation 512, not a reply. 512 is 0x0200: the 2 bytes of 2, the other way round. Which line stores a 2-byte field without turning it into the wire’s order? [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### the answer

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### line 1 deleted

```c
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### line 2 deleted

```c
  // a reply, to the asker
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP request: who has 10.0.2.2? tell 10.0.2.15\nhost: ARP reply: 10.0.2.2 is at 52:55:0a:00:02:02\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent a request, not a reply: its `op` is still 1. Set `arp->op = htons(ARP_OP_REPLY);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### line 3 deleted

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Did not build. Line 3. Compiler: `kernel/net.c:70: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 5 deleted

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56 (it answers 10.0.2.15, not the host's 10.0.2.2)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host did not get its reply. Keep the lines as they were given, but for the operation: the asker becomes the target, xv6 the sender, `reply(eth, len)` sends it, and `arp->op` is `htons(ARP_OP_REPLY)`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### line 6 deleted

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### line 7 deleted

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### line 8 deleted

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Did not build. Line 3. Compiler: `kernel/net.c:75: error: ';' expected (got ')')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 10 deleted

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.2 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host did not get its reply. Keep the lines as they were given, but for the operation: the asker becomes the target, xv6 the sender, `reply(eth, len)` sends it, and `arp->op` is `htons(ARP_OP_REPLY)`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### line 11 deleted

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent nothing back. Keep `reply(eth, len);` at the end: it sends the reply. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### line 1 twice

```c
  // a reply, to the asker
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### line 2 twice

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### line 3 twice

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Did not build. Line 3. Compiler: `kernel/net.c:72: error: ',' expected (got ';')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 5 twice

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### line 6 twice

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### line 7 twice

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### line 8 twice

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Did not build. Line 3. Compiler: `kernel/net.c:77: error: ',' expected (got ';')`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 10 twice

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### line 11 twice

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56 (it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host took the first reply, and then xv6 sent a second one, to its own address: `reply()` had already swapped the addresses. Call `reply(eth, len);` once. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### lines 1 and 2 swapped

```c
  arp->op = htons(ARP_OP_REPLY);
  // a reply, to the asker
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### lines 2 and 3 swapped

```c
  // a reply, to the asker
  memmove(arp->tha, arp->sha,
  arp->op = htons(ARP_OP_REPLY);
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Did not build. Line 3. Compiler: `kernel/net.c:70: error: ',' expected (got ';')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 3 and 4 swapped

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
          ETHADDR_LEN);
  memmove(arp->tha, arp->sha,
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Did not build. Line 3. Compiler: `kernel/net.c:70: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 5 and 6 swapped

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  // that says: local_ip is at
  arp->tip = arp->sip;
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### lines 6 and 7 swapped

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // local_mac
  // that says: local_ip is at
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### lines 7 and 8 swapped

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  memmove(arp->sha, local_mac,
  // local_mac
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### lines 8 and 9 swapped

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
          ETHADDR_LEN);
  memmove(arp->sha, local_mac,
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Did not build. Line 8. Compiler: `kernel/net.c:75: error: ';' expected (got ')')`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 10 and 11 swapped

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  reply(eth, len);
  arp->sip = htonl(local_ip);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.2 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host did not get its reply. Keep the lines as they were given, but for the operation: the asker becomes the target, xv6 the sender, `reply(eth, len)` sends it, and `arp->op` is `htons(ARP_OP_REPLY)`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### htonl for htons

```c
  // a reply, to the asker
  arp->op = htonl(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP operation 0\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent an ARP message whose operation is not a reply. The reply’s `op` is 2, `ARP_OP_REPLY`, in the wire’s byte order: `htons(ARP_OP_REPLY)`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### ntohs for htons

```c
  // a reply, to the asker
  arp->op = ntohs(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### 2 in the wire’s order by hand

```c
  // a reply, to the asker
  arp->op = 0x0200;
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### htons(2)

```c
  // a reply, to the asker
  arp->op = htons(2);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The reply now says "2" in the wire’s order, and the host takes it.

### op left as the request’s

```c
  // a reply, to the asker
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP request: who has 10.0.2.2? tell 10.0.2.15\nhost: ARP reply: 10.0.2.2 is at 52:55:0a:00:02:02\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent a request, not a reply: its `op` is still 1. Set `arp->op = htons(ARP_OP_REPLY);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### op set to a request

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REQUEST);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP request: who has 10.0.2.2? tell 10.0.2.15\nhost: ARP reply: 10.0.2.2 is at 52:55:0a:00:02:02\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent a request, not a reply: its `op` is still 1. Set `arp->op = htons(ARP_OP_REPLY);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### sip without htonl

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = local_ip;
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 15.2.0.10 is at 52:54:00:12:34:56\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6’s reply says 15.2.0.10: its own address, 10.0.2.15, with the bytes the other way round. Store `htonl(local_ip)` in `arp->sip`, as it was given. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### sha not set to local_mac

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  arp->sip = htonl(local_ip);
  reply(eth, len);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:55:0a:00:02:02 (the reply says 52:55:0a:00:02:02, but the frame is from 52:54:00:12:34:56)\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The host says that the reply names another hardware address than the frame’s own. Copy `local_mac` into `arp->sha`, as it was given. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no reply()

```c
  // a reply, to the asker
  arp->op = htons(ARP_OP_REPLY);
  memmove(arp->tha, arp->sha,
          ETHADDR_LEN);
  arp->tip = arp->sip;
  // that says: local_ip is at
  // local_mac
  memmove(arp->sha, local_mac,
          ETHADDR_LEN);
  arp->sip = htonl(local_ip);
```

- Output: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. xv6 sent nothing back. Keep `reply(eth, len);` at the end: it sends the reply. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

