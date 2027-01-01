<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the files as given

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"`
- Hint (run): Not right yet. The host asked who has 10.0.2.15, and xv6 sent nothing back. Make the reply in `arp_rx()`, then send it with `reply(eth, len);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### the answer

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- PASS: Done. xv6 now answers the other machine: its ARP request with xv6’s hardware address, and each ping with an echo reply that the host takes.

### only the ARP reply written

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\n"`
- Hint (run): Not right yet. The host pinged xv6, and xv6 sent nothing back. Make the answer in `icmp_rx()`, then send it with `reply(eth, len);`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### only the echo reply written

`kernel/net.c`:

```diff
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"`
- Hint (run): Not right yet. The host asked who has 10.0.2.15, and xv6 sent nothing back. Make the reply in `arp_rx()`, then send it with `reply(eth, len);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### op without htons

`kernel/net.c`:

```diff
+   arp->op = ARP_OP_REPLY;
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP operation 512\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP operation 512\n"`
- Hint (run): Not right yet. xv6 sent an ARP message with the operation 512, 0x0200: the 2 bytes of 2, the other way round. Store `htons(ARP_OP_REPLY)` in `arp->op`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### op with htonl

`kernel/net.c`:

```diff
+   arp->op = htonl(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP operation 0\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP operation 0\n"`
- Hint (run): Not right yet. xv6 sent an ARP message whose operation is not a reply. Store `htons(ARP_OP_REPLY)` in `arp->op`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### op left as the request’s

`kernel/net.c`:

```diff
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP request: who has 10.0.2.2? tell 10.0.2.15\nhost: ARP reply: 10.0.2.2 is at 52:55:0a:00:02:02\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- Hint (run): Not right yet. xv6 sent a request, not a reply: `arp->op` is still 1. Store `htons(ARP_OP_REPLY)` in it. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### sip without htonl

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = local_ip;
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 15.2.0.10 is at 52:54:00:12:34:56\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 15.2.0.10 is at 52:54:00:12:34:56\n"`
- Hint (run): Not right yet. xv6’s reply says 15.2.0.10, its own address with the bytes the other way round. Store `htonl(local_ip)` in `arp->sip`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### sip left as the asker’s

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.2 is at 52:54:00:12:34:56\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.2 is at 52:54:00:12:34:56\n"`
- Hint (run): Not right yet. xv6’s reply gives another IP address than its own. The sender of the reply is xv6: store `htonl(local_ip)` in `arp->sip`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### sha not set

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:55:0a:00:02:02 (the reply says 52:55:0a:00:02:02, but the frame is from 52:54:00:12:34:56)\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:55:0a:00:02:02 (the reply says 52:55:0a:00:02:02, but the frame is from 52:54:00:12:34:56)\n"`
- Hint (run): Not right yet. The host says that the reply names another hardware address than the frame’s own. Copy `local_mac` into `arp->sha`: `memmove(arp->sha, local_mac, ETHADDR_LEN);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### sha from tha, the asker

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, arp->tha, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:55:0a:00:02:02 (the reply says 52:55:0a:00:02:02, but the frame is from 52:54:00:12:34:56)\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:55:0a:00:02:02 (the reply says 52:55:0a:00:02:02, but the frame is from 52:54:00:12:34:56)\n"`
- Hint (run): Not right yet. The host says that the reply names another hardware address than the frame’s own. Copy `local_mac` into `arp->sha`: `memmove(arp->sha, local_mac, ETHADDR_LEN);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no reply() in arp_rx()

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\n"`
- Hint (run): Not right yet. The host asked who has 10.0.2.15, and xv6 sent nothing back. Make the reply in `arp_rx()`, then send it with `reply(eth, len);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### sha set with a loop

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   for(int i = 0; i < ETHADDR_LEN; i++)
+     arp->sha[i] = local_mac[i];
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- PASS: Done. xv6 now answers the other machine: its ARP request with xv6’s hardware address, and each ping with an echo reply that the host takes.

### no type

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping reply 10.0.2.2 > 10.0.2.15, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping 10.0.2.15 > 10.0.2.2, id 7 seq 3\nhost: ping reply 10.0.2.2 > 10.0.2.15, id 7 seq 3\n"`
- Hint (run): Not right yet. xv6 sent the host a ping of its own, and the host answered it: the message went back as a request, type 8. Set `icmp->type = ICMP_ECHOREPLY;` before its checksum is made. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### type after the ICMP checksum

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   icmp->type = ICMP_ECHOREPLY;
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the ICMP checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. The type changes after the checksum is made, and the type is in the sum. Set the type first. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### type left a request

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREQUEST;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping reply 10.0.2.2 > 10.0.2.15, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping 10.0.2.15 > 10.0.2.2, id 7 seq 3\nhost: ping reply 10.0.2.2 > 10.0.2.15, id 7 seq 3\n"`
- Hint (run): Not right yet. xv6 sent the host a ping of its own, and the host answered it: the message went back as a request, type 8. Set `icmp->type = ICMP_ECHOREPLY;` before its checksum is made. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no icmp->sum = 0

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the ICMP checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. `in_cksum()` sums the whole message, and `icmp->sum` still holds the ping’s checksum. Set `icmp->sum = 0;` before the new one is made. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no new ICMP checksum

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the ICMP checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. The type changed, and nothing makes a new checksum: set `icmp->sum = 0;`, then store `in_cksum((uint8 *)icmp, n)` in `icmp->sum`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the ICMP checksum over its header alone

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, sizeof(struct icmp));
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the ICMP checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. The checksum covers the whole message, data too, not only its header: sum all `n` bytes, `in_cksum((uint8 *)icmp, n)`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the ICMP checksum over 8 bytes

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, 8);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the ICMP checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. Set the type, then `icmp->sum = 0;`, then store `in_cksum((uint8 *)icmp, n)` in `icmp->sum`, before anything else in the message changes. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### addresses not swapped

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.2 > 10.0.2.15, id 1 seq 1 (it is for 10.0.2.15, not the host's 10.0.2.2)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.2 > 10.0.2.15, id 7 seq 3 (it is for 10.0.2.15, not the host's 10.0.2.2)\n"`
- Hint (run): Not right yet. The reply is for 10.0.2.15, xv6 itself: the packet still goes where the ping went. Swap `ip->ip_src` and `ip->ip_dst`, with `from` to keep one of them. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the swap without from

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = ip->ip_src;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.15, id 1 seq 1 (it is for 10.0.2.15, not the host's 10.0.2.2)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.15, id 7 seq 3 (it is for 10.0.2.15, not the host's 10.0.2.2)\n"`
- Hint (run): Not right yet. The reply is for 10.0.2.15, xv6 itself. Keep the old `ip->ip_src` in `from` before it changes: `uint32 from = ip->ip_src;`, then `ip->ip_src = ip->ip_dst;` and `ip->ip_dst = from;`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### only the destination changed

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   ip->ip_dst = ip->ip_src;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.2 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.2 > 10.0.2.2, id 7 seq 3\n"`
- Hint (run): Not right yet. xv6’s reply says that it comes from 10.0.2.2, the host itself: its source must be xv6, 10.0.2.15. Swap `ip->ip_src` and `ip->ip_dst`, with `from` to keep the old source. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### src from local_ip

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   ip->ip_dst = ip->ip_src;
+   ip->ip_src = htonl(local_ip);
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- PASS: Done. xv6 now answers the other machine: its ARP request with xv6’s hardware address, and each ping with an echo reply that the host takes.

### no TTL

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- Hint (require, general): Almost. Output is right, because the host does not check the TTL. But the reply is a new packet, and starts with hops of its own: set `ip->ip_ttl = 64;` before the header checksum is made. (goes to kernel/net.c)

### TTL 128

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 128;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- Hint (require, general): Almost. Output is right, because the host does not check the TTL. But the reply is a new packet, and starts with hops of its own: set `ip->ip_ttl = 64;` before the header checksum is made. (goes to kernel/net.c)

### TTL after the IP checksum

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   ip->ip_ttl = 64;
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the IP header checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the IP header checksum is wrong. Make the checksum last, after the addresses and the TTL: `ip->ip_sum = 0;`, then `ip->ip_sum = in_cksum((uint8 *)ip, hlen);`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no ip->ip_sum = 0

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the IP header checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the IP header checksum is wrong. `ip->ip_sum` still holds the host’s old checksum while the new one is made. Set `ip->ip_sum = 0;` first. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no new IP checksum

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the IP header checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the IP header checksum is wrong. The TTL changed, so the header needs a new checksum: `ip->ip_sum = 0;`, then `ip->ip_sum = in_cksum((uint8 *)ip, hlen);`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the IP checksum before the swap

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- PASS: Done. xv6 now answers the other machine: its ARP request with xv6’s hardware address, and each ping with an echo reply that the host takes.

### the IP lines before the ICMP lines

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- PASS: Done. xv6 now answers the other machine: its ARP request with xv6’s hardware address, and each ping with an echo reply that the host takes.

### no reply() in icmp_rx()

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\n"`
- Hint (run): Not right yet. The host pinged xv6, and xv6 sent nothing back. Make the answer in `icmp_rx()`, then send it with `reply(eth, len);`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no ICMP checksum lines at all

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the ICMP checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. The type changed, and nothing makes a new checksum: set `icmp->sum = 0;`, then store `in_cksum((uint8 *)icmp, n)` in `icmp->sum`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the TTL, and no IP checksum lines

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the IP header checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the IP header checksum is wrong. The TTL changed, so the header needs a new checksum: `ip->ip_sum = 0;`, then `ip->ip_sum = in_cksum((uint8 *)ip, hlen);`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no type, and no icmp->sum = 0

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the ICMP checksum is wrong)\n"`
- Hint (run): Not right yet. xv6 sent the host a ping of its own: the message went back as a request, type 8. Set `icmp->type = ICMP_ECHOREPLY;` before its checksum is made. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### no type, and no ip->ip_sum = 0

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the IP header checksum is wrong)\n"`
- Hint (run): Not right yet. xv6 sent the host a ping of its own: the message went back as a request, type 8. Set `icmp->type = ICMP_ECHOREPLY;` before its checksum is made. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### reply() twice in arp_rx()

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56 (it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- Hint (run): Not right yet. The host took xv6’s first answer, and then xv6 sent a second one, to its own address: `reply()` had already swapped the addresses. Call `reply(eth, len);` once in each function. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### reply() twice in icmp_rx()

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\n"`
- Hint (run): Not right yet. The host took xv6’s first answer, and then xv6 sent a second one, to its own address: `reply()` had already swapped the addresses. Call `reply(eth, len);` once in each function. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### TTL 0x40

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 0x40;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- PASS: Done. xv6 now answers the other machine: its ARP request with xv6’s hardware address, and each ping with an echo reply that the host takes.

### reply() twice, the first with a wrong sha

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:55:0a:00:02:02 (the reply says 52:55:0a:00:02:02, but the frame is from 52:54:00:12:34:56)\nxv6: ARP reply: 10.0.2.15 is at 52:55:0a:00:02:02 (the reply says 52:55:0a:00:02:02, but the frame is from 52:54:00:12:34:56; it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:55:0a:00:02:02 (the reply says 52:55:0a:00:02:02, but the frame is from 52:54:00:12:34:56)\nxv6: ARP reply: 10.0.2.15 is at 52:55:0a:00:02:02 (the reply says 52:55:0a:00:02:02, but the frame is from 52:54:00:12:34:56; it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)\n"`
- Hint (run): Not right yet. The host says that the reply names another hardware address than the frame’s own. Copy `local_mac` into `arp->sha`: `memmove(arp->sha, local_mac, ETHADDR_LEN);`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### the ICMP checksum through a variable

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   uint16 s = in_cksum((uint8 *)icmp, n);
+   icmp->sum = s;
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- PASS: Done. xv6 now answers the other machine: its ARP request with xv6’s hardware address, and each ping with an echo reply that the host takes.

### the ICMP checksum through a variable, the type after it

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->sum = 0;
+   uint16 s = in_cksum((uint8 *)icmp, n);
+   icmp->sum = s;
+   icmp->type = ICMP_ECHOREPLY;
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   ip->ip_sum = in_cksum((uint8 *)ip, hlen);
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the ICMP checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the ICMP checksum is wrong. The type changes after the checksum is made, and the type is in the sum. Set the type first. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### the IP checksum through a variable

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   ip->ip_sum = 0;
+   uint16 c = in_cksum((uint8 *)ip, hlen);
+   ip->ip_sum = c;
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3\n"`
- PASS: Done. xv6 now answers the other machine: its ARP request with xv6’s hardware address, and each ping with an echo reply that the host takes.

### the IP checksum through a variable, no ip->ip_sum = 0

`kernel/net.c`:

```diff
+   arp->op = htons(ARP_OP_REPLY);
+   memmove(arp->sha, local_mac, ETHADDR_LEN);
+   arp->sip = htonl(local_ip);
+   reply(eth, len);
+   // the message: an echo reply, with a new checksum
+   icmp->type = ICMP_ECHOREPLY;
+   icmp->sum = 0;
+   icmp->sum = in_cksum((uint8 *)icmp, n);
+   // the packet: back to its sender, a new TTL, a new checksum
+   uint32 from = ip->ip_src;
+   ip->ip_src = ip->ip_dst;
+   ip->ip_dst = from;
+   ip->ip_ttl = 64;
+   uint16 c = in_cksum((uint8 *)ip, hlen);
+   ip->ip_sum = c;
+   reply(eth, len);
-   // Make the request an echo reply, in a packet back to its sender. Then send it back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)\nhost: ping 10.0.2.2 > 10.0.2.15, id 7 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 7 seq 3 (the IP header checksum is wrong)\n"`
- Hint (run): Not right yet. The host says that the IP header checksum is wrong. `ip->ip_sum` still holds the host’s old checksum while the new one is made. Set `ip->ip_sum = 0;` first. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

