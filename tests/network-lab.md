# The network card and the host, on the real runtime

Runtime v0.0.11, features: c, xv6, kernel-lab, network, reboot. Written by `tests/network-lab.mjs`.

## xv6 as built: ARP, two pings, then the shell

- Host: `arp 10.0.2.15` · end: `{"prompt":true,"answered":true}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  xv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56
  ```

- Host: `ping 10.0.2.15` · end: `{"prompt":true,"answered":true}`

  ```
  host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1
  xv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1
  ```

- Host: `ping 10.0.2.15` · end: `{"prompt":true,"answered":true}`

  ```
  host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 7
  xv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 7
  ```

- `$ echo hi` · end: `{"prompt":true}`

  ```
  hi
  ```

- Then, with `send`: Host: `ping 10.0.2.15` · end: `{"prompt":true,"answered":true}`

  ```
  host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 9
  xv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 9
  ```

- Lab check: PASS

## xv6 as built: a first ping asks with ARP first

- Host: `ping 10.0.2.15` · end: `{"prompt":true,"answered":true}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  xv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56
  host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1
  xv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1
  ```

- Lab check: PASS

## UDP: a program sends, the host echoes, the kernel prints; then the host sends

- Host: `arp 10.0.2.15` · end: `{"prompt":true,"answered":true}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  xv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56
  ```

- `$ udpsend hello` · end: `{"prompt":true}`

  ```
  udp from port 7: hello
  ```

  On the wire meanwhile:

  ```
  xv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 "hello"
  host: UDP 10.0.2.2:7 > 10.0.2.15:2000 "hello"
  ```

- Host: `udp 10.0.2.15:2000 "from the host"` · end: `{"prompt":true}`

  ```
  host: UDP 10.0.2.2:7 > 10.0.2.15:2000 "from the host"
  ```

  xv6 printed: `"udp from port 7: from the host\n"`

- Lab check: PASS

## a driver without BAM: the card drops the broadcast ARP request

- Host: `arp 10.0.2.15` · end: `{"prompt":true,"answered":false}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  ```

- Host: `ping 10.0.2.15` · end: `{"prompt":true,"answered":false}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  ```

- Lab check: run: Not right yet. Look at what `arp 10.0.2.15` showed. It should show exactly this: [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56"]

## a driver that never gives a receive descriptor back: one frame, then nothing

- Host: `arp 10.0.2.15` · end: `{"prompt":true,"answered":true}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  xv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56
  ```

- Host: `ping 10.0.2.15` · end: `{"prompt":true,"answered":false}`

  ```
  host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1
  ```

- Host: `ping 10.0.2.15` · end: `{"prompt":true,"answered":false}`

  ```
  host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 2
  ```

## a driver that does not move TDT: nothing is sent

- Host: `arp 10.0.2.15` · end: `{"prompt":true,"answered":false}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  ```

## a ping reply without a new ICMP checksum: the host drops it

- Host: `ping 10.0.2.15` · end: `{"prompt":true,"answered":false}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  xv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56
  host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1
  xv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the ICMP checksum is wrong)
  ```

## a ping reply without a new IP checksum

- Host: `ping 10.0.2.15` · end: `{"prompt":true,"answered":false}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  xv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56
  host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1
  xv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1 (the IP header checksum is wrong)
  ```

## a ping reply to xv6’s own hardware address: the host never gets it

- Host: `ping 10.0.2.15` · end: `{"prompt":true,"answered":false}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  xv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56 (it is for the hardware address 52:54:00:12:34:56, not the host's 52:55:0a:00:02:02)
  ```

- Lab check: run: Not right yet. Look at what `ping 10.0.2.15` showed. It should show exactly this: [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1\nxv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1"]

## an ARP reply that keeps the request’s sender address

- Host: `arp 10.0.2.15` · end: `{"prompt":true,"answered":false}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  xv6: ARP reply: 10.0.2.15 is at 52:55:0a:00:02:02 (the reply says 52:55:0a:00:02:02, but the frame is from 52:54:00:12:34:56)
  ```

## e1000_intr() that does not clear ICR: the interrupt comes again and again

- Host: `ping 10.0.2.15` · end: `{"prompt":true,"answered":true}`

  ```
  host: ARP request: who has 10.0.2.15? tell 10.0.2.2
  xv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56
  host: ping 10.0.2.2 > 10.0.2.15, id 1 seq 1
  xv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1
  ```

- `$ echo hi` · end: `{"timeout":true}`

