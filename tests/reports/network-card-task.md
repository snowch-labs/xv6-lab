<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the files as given

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. The host asked, and no reply came: no frame reached the rest of the kernel. The card wrote the question into the receive ring, but `e1000_recv()` does not take it yet. Write its loop. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### the answer

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- PASS: Done. The driver and the card take turns along both rings: every frame went out, and every frame that came in was taken.

### only send written

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. The host asked, and no reply came: no frame reached the rest of the kernel. The card wrote the question into the receive ring, but `e1000_recv()` does not take it yet. Write its loop. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### only receive written

`kernel/e1000.c`:

```diff
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. The host asked, and no reply came: `e1000_transmit()` never moves the tail, so no frame can leave. It must give the descriptor to the card by moving the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no lock

`kernel/e1000.c`:

```diff
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because here nothing else sends while a frame is sent. But two parts of the kernel may call `e1000_transmit()` at once: take `e1000_lock` before you load the tail, and let it go after you move it. (goes to kernel/e1000.c)

### no release before return -1

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because here the ring is never full. But when it is, `e1000_transmit()` returns -1, and the lock must be let go on that way out too: `release(&e1000_lock);` before `return -1;`. (goes to kernel/e1000.c)

### no release at the end

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquire`: `e1000_lock` was taken while it was held. Let it go on each way out of `e1000_transmit()`, also before `return -1;`.

### no ring-full test

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because this card sends each frame the moment the tail moves, so the ring is never full. A real card sends later: test the DD bit of the descriptor at the tail, and return -1 if it is clear. (goes to kernel/e1000.c)

### ring-full test turned round

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) != 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. A frame got no reply. Send: fill the descriptor at the tail, then move the tail past it, `% TX_RING_SIZE`. Receive: take the descriptor after the tail, clear its `status`, and store `i` in the tail. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### the descriptor after the tail

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = (regs[E1000_TDT] + 1) % TX_RING_SIZE;
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because this card sends each frame the moment the tail moves. But the descriptor to fill is the one at the tail, `int i = regs[E1000_TDT];`: the card has sent each one before it, and it stops at the tail. (goes to kernel/e1000.c)

### the descriptor at the head

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDH];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because this card sends each frame the moment the tail moves. But the descriptor to fill is the one at the tail, `int i = regs[E1000_TDT];`: the card has sent each one before it, and it stops at the tail. (goes to kernel/e1000.c)

### no copy

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: an Ethernet frame of type 0x0000 (it is for the hardware address 00:00:00:00:00:00, not the host's 52:55:0a:00:02:02)\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: an Ethernet frame of type 0x0000 (it is for the hardware address 00:00:00:00:00:00, not the host's 52:55:0a:00:02:02)\nhi\n"`
- Hint (run): Not right yet. A frame got no reply. Send: fill the descriptor at the tail, then move the tail past it, `% TX_RING_SIZE`. Receive: take the descriptor after the tail, clear its `status`, and store `i` in the tail. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no length

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. A frame got no reply. Send: fill the descriptor at the tail, then move the tail past it, `% TX_RING_SIZE`. Receive: take the descriptor after the tail, clear its `status`, and store `i` in the tail. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### length 60

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = 60;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: IP 10.0.2.15 > 10.0.2.2 (the IP length says 1028 bytes, but the frame holds 46)\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (run): Not right yet. The ping with 1,000 bytes got no reply, or a cut one. The card sends `length` bytes: set the descriptor’s `length` to `len`, and copy all `len` bytes. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2"]

### cmd without RS

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nhi\n"`
- Hint (run): Not right yet. Sixteen frames went out, then no more: the 17th send found the ring full. The card sets DD in a descriptor that it has sent only when `cmd` asks it to report: add `E1000_TXD_CMD_RS` to `cmd`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16"]

### cmd without EOP

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. A frame got no reply. Send: fill the descriptor at the tail, then move the tail past it, `% TX_RING_SIZE`. Receive: take the descriptor after the tail, clear its `status`, and store `i` in the tail. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no status = 0 in send

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because this card sets DD again for each frame it sends. Still, clear the descriptor’s `status` before you move the tail: once the tail has passed, the card may already have sent the frame and set DD, and a later store of 0 would wipe it out. Clear it first, so that DD says again when the card has sent this frame. (goes to kernel/e1000.c)

### no sync in send

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because this machine’s processor does each store in order. Still, put `__sync_synchronize();` just before the store to the tail, so that the descriptor is whole before the card can see it. (goes to kernel/e1000.c)

### no tail

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. The host asked, and no reply came: `e1000_transmit()` never moves the tail, so no frame can leave. It must give the descriptor to the card by moving the tail past it: `regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### tail without %

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = i + 1;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nhi\n"`
- Hint (run): Not right yet. Sixteen frames went out, then no more. After descriptor 15, the tail went to 16, and the ring has no place 16. After 15 comes 0: `(i + 1) % TX_RING_SIZE`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16"]

### tail & (TX_RING_SIZE - 1)

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) & (TX_RING_SIZE - 1);
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- PASS: Done. The driver and the card take turns along both rings: every frame went out, and every frame that came in was taken.

### tail at i

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = i;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. A frame got no reply. Send: fill the descriptor at the tail, then move the tail past it, `% TX_RING_SIZE`. Receive: take the descriptor after the tail, clear its `status`, and store `i` in the tail. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### tail before the copy

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. The host asked, and no reply came. `e1000_transmit()` moves the tail before it fills the descriptor, and the card sends that descriptor at that moment, as it was. Fill it first, and move the tail last. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### if for while

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   {
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       return;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because this card interrupts for each frame at once. A real card may have written more than one frame by the time it interrupts: take them in a loop, until a descriptor’s DD bit is clear. (goes to kernel/e1000.c)

### the one at the tail

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = regs[E1000_RDT];
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. The host asked, and no reply came. `e1000_recv()` looks at the descriptor at the tail, and the card never fills that one. Take the one after it: `(regs[E1000_RDT] + 1) % RX_RING_SIZE`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### after the tail, without %

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = regs[E1000_RDT] + 1;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. The host asked, and no reply came. The receive tail starts at 15, so `regs[E1000_RDT] + 1` is 16: there is no descriptor 16. After 15 comes 0: `% RX_RING_SIZE`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### by the head

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = regs[E1000_RDH];
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. A frame got no reply. Send: fill the descriptor at the tail, then move the tail past it, `% TX_RING_SIZE`. Receive: take the descriptor after the tail, clear its `status`, and store `i` in the tail. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no DD test

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\n"`
- Hint (run): `echo hi` did not end. Every ping got a reply, then `echo hi` never ended: the kernel is stuck in the loop of `e1000_recv()`, in the interrupt. Nothing stops it: stop at a descriptor whose DD bit, `E1000_RXD_STAT_DD`, is clear, as the card has not written a frame there.

### net_rx of BUFSZ bytes

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], BUFSZ);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because `net_rx()` reads the frame’s length from its own headers. Still, give it the length that the card wrote: `rx_ring[i].length`. (goes to kernel/e1000.c)

### no net_rx

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nhi\n"`
- Hint (run): Not right yet. The host asked, and no reply came: no frame reached the rest of the kernel. The card wrote the question into the receive ring, but `e1000_recv()` does not take it yet. Write its loop. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

### no status = 0 in receive

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\n"`
- Hint (run): `echo hi` did not end. Every ping got a reply, then `echo hi` never ended. After 16 frames the loop came round to descriptors whose DD bit was still set from the time before, and took them again and again, in the interrupt. Clear each descriptor’s `status` before you give it back.

### no store to the receive tail

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nhi\n"`
- Hint (run): Not right yet. The question got a reply, and a ping did not. `e1000_recv()` never gives a descriptor back, so it looks at the first one again and again. Store `i` in `regs[E1000_RDT]` once the frame is taken. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### receive tail one past

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = (i + 1) % RX_RING_SIZE;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nhi\n"`
- Hint (run): Not right yet. A frame got no reply. Send: fill the descriptor at the tail, then move the tail past it, `% TX_RING_SIZE`. Receive: take the descriptor after the tail, clear its `status`, and store `i` in the tail. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

### length BUFSZ

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = BUFSZ;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because the host takes a frame of any length up to the buffer’s. But the card sends `length` bytes: set it to the frame’s own length, `len`. (goes to kernel/e1000.c)

### no copy: the descriptor points at buf

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   tx_ring[i].addr = (uint64)buf;
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because this card sends each frame the moment the tail moves. But the caller may use `buf` again once `e1000_transmit()` returns, and a reply’s `buf` is a receive buffer that goes back to the card at once: copy the frame into the descriptor’s own buffer, `memmove(tx_bufs[i], buf, len);`. (goes to kernel/e1000.c)

### receive tail moved before net_rx

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
+     net_rx(rx_bufs[i], rx_ring[i].length);
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because here the card writes nothing more while `net_rx()` runs. But once the tail has moved, the descriptor is the card’s, and it may write a new frame over this one: give it back after `net_rx()`. (goes to kernel/e1000.c)

### status cleared after the tail

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   tx_ring[i].status = 0;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nhi\n"`
- Hint (run): Not right yet. Sixteen frames went out, then no more: after once round the ring, `e1000_transmit()` found no descriptor that it could use. Set `cmd` to `E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS`, so that the card sets DD; clear `status` before the tail moves, not after; and move the tail with `% TX_RING_SIZE`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16"]

### i declared, then assigned

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- PASS: Done. The driver and the card take turns along both rings: every frame went out, and every frame that came in was taken.

### release without acquire

`kernel/e1000.c`:

```diff
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `release`: `e1000_lock` was let go while it was not held. Take it with `acquire(&e1000_lock);` before you let it go, once on each way out.

### acquire after the load of the tail

`kernel/e1000.c`:

```diff
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   acquire(&e1000_lock);
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (require, general): Almost. Output is right, because here nothing else sends while a frame is sent. But two parts of the kernel may call `e1000_transmit()` at once: take `e1000_lock` before you load the tail, and let it go after you move it. (goes to kernel/e1000.c)

### DD tested with & 1

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & 1) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], rx_ring[i].length);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- PASS: Done. The driver and the card take turns along both rings: every frame went out, and every frame that came in was taken.

### net_rx of 60 bytes

`kernel/e1000.c`:

```diff
+   acquire(&e1000_lock);
+   // the next descriptor to fill
+   int i = regs[E1000_TDT];
+   if((tx_ring[i].status & E1000_TXD_STAT_DD) == 0){
+     // the card has not sent it yet
+     release(&e1000_lock);
+   memmove(tx_bufs[i], buf, len);
+   tx_ring[i].length = len;
+   tx_ring[i].cmd = E1000_TXD_CMD_EOP | E1000_TXD_CMD_RS;
+   tx_ring[i].status = 0;
+   // give it to the card
+   regs[E1000_TDT] = (i + 1) % TX_RING_SIZE;
+   release(&e1000_lock);
+   return 0;
+   while(1){
+     // the next that the card fills
+     int i = (regs[E1000_RDT] + 1) % RX_RING_SIZE;
+     if((rx_ring[i].status & E1000_RXD_STAT_DD) == 0)
+       break;
+     net_rx(rx_bufs[i], 60);
+     // give it back
+     rx_ring[i].status = 0;
+     __sync_synchronize();
+     regs[E1000_RDT] = i;
-   // Take e1000_lock. The descriptor at the tail is the next to fill.
-   // If the card has not sent its frame yet, the ring is full: return -1.
-   // Otherwise copy the frame into its buffer, fill in the descriptor,
-   // give it to the card, and return 0.
-   // Take each frame that the card has written, from the descriptor
-   // after the tail; give it to net_rx(), and give the descriptor back.
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 3\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 3\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 4\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 4\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 5\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 5\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 6\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 6\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 8\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 8\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 10\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 10\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 11\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 11\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 12\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 12\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 13\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 13\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 14\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 14\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 15\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 15\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 16\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 16\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 17\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 17\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 18\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 18\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 19\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 19\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 20\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 20\nhi\n"`
- Hint (run): Not right yet. The ping with 1,000 bytes got no reply. `net_rx()` must get the length that the card wrote: `rx_ring[i].length`. [expects "host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 2"]

