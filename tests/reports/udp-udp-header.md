<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  printf("udp %d > %d,",
    ntohs(udp->sport),
    ntohs(udp->dport));
  printf(" %d bytes\n",
    ntohs(udp->ulen));
  struct port *pt =
    findport(ntohs(udp->dport));
```

- Output: `"udp 7 > 2000, 10 bytes\ngot hi\n"` · The kernel started, and the program ran. The shell came back.
- Request: `e4d089403c678e816b05b6e55dd2c3dc4cd2e0d219be8065c4805ab1e0a118fb`

### the program to fix, unchanged

```c
  udp->sport = htons(dport);
  udp->dport = htons(sport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the echo never came. Look at the two ports. The datagram went from this machine’s port 7 to the host’s port 2000, where no echo service is. Which field is the port that the datagram comes from?

### the answer

```c
  udp->sport = htons(sport);
  udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `"got hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The datagram goes from port 2000 to the host’s port 7, and the echo comes back to port 2000.

### line 1 deleted

```c
  udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the host’s echo service never answered. Put `htons(sport)` into `udp->sport` and `htons(dport)` into `udp->dport`. `udp->ulen` counts the header too, `htons(sizeof(*udp) + n)`, and `udp->sum` stays 0.

### line 2 deleted

```c
  udp->sport = htons(sport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the host’s echo service never answered. Put `htons(sport)` into `udp->sport` and `htons(dport)` into `udp->dport`. `udp->ulen` counts the header too, `htons(sizeof(*udp) + n)`, and `udp->sum` stays 0.

### line 3 deleted

```c
  udp->sport = htons(sport);
  udp->dport = htons(dport);
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the host’s echo service never answered. Put `htons(sport)` into `udp->sport` and `htons(dport)` into `udp->dport`. `udp->ulen` counts the header too, `htons(sizeof(*udp) + n)`, and `udp->sum` stays 0.

### line 5 deleted

```c
  udp->sport = htons(sport);
  udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
```

- Output: `"got hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The datagram goes from port 2000 to the host’s port 7, and the echo comes back to port 2000.

### line 1 twice

```c
  udp->sport = htons(sport);
  udp->sport = htons(sport);
  udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `"got hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The datagram goes from port 2000 to the host’s port 7, and the echo comes back to port 2000.

### line 2 twice

```c
  udp->sport = htons(sport);
  udp->dport = htons(dport);
  udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `"got hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The datagram goes from port 2000 to the host’s port 7, and the echo comes back to port 2000.

### line 3 twice

```c
  udp->sport = htons(sport);
  udp->dport = htons(dport);
  udp->ulen =
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `"got hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The datagram goes from port 2000 to the host’s port 7, and the echo comes back to port 2000.

### line 5 twice

```c
  udp->sport = htons(sport);
  udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
  udp->sum = 0;  // no checksum
```

- Output: `"got hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The datagram goes from port 2000 to the host’s port 7, and the echo comes back to port 2000.

### lines 1 and 2 swapped

```c
  udp->dport = htons(dport);
  udp->sport = htons(sport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `"got hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The datagram goes from port 2000 to the host’s port 7, and the echo comes back to port 2000.

### lines 2 and 3 swapped

```c
  udp->sport = htons(sport);
  udp->ulen =
  udp->dport = htons(dport);
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the host dropped the datagram, because its length is wrong. `udp->ulen` counts the 8 bytes of the header and the n bytes of data, in the network’s byte order: `htons(sizeof(*udp) + n)`.

### lines 3 and 4 swapped

```c
  udp->sport = htons(sport);
  udp->dport = htons(dport);
    htons(sizeof(*udp) + n);
  udp->ulen =
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the host dropped the datagram, because its length is wrong. `udp->ulen` counts the 8 bytes of the header and the n bytes of data, in the network’s byte order: `htons(sizeof(*udp) + n)`.

### sport without htons

```c
  udp->sport = sport;
  udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the echo never came. A port in the header is in the network’s byte order: keep `htons()` around `sport` and `dport`.

### dport without htons

```c
  udp->sport = htons(sport);
  udp->dport = dport;
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the echo never came. A port in the header is in the network’s byte order: keep `htons()` around `sport` and `dport`.

### both without htons

```c
  udp->sport = sport;
  udp->dport = dport;
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the echo never came. A port in the header is in the network’s byte order: keep `htons()` around `sport` and `dport`.

### ntohs for htons

```c
  udp->sport = ntohs(sport);
  udp->dport = ntohs(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `"got hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The datagram goes from port 2000 to the host’s port 7, and the echo comes back to port 2000.

### the length of the data only

```c
  udp->sport = htons(sport);
  udp->dport = htons(dport);
  udp->ulen =
    htons(n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the host dropped the datagram, because its length is wrong. `udp->ulen` counts the 8 bytes of the header and the n bytes of data, in the network’s byte order: `htons(sizeof(*udp) + n)`.

### the length without htons

```c
  udp->sport = htons(sport);
  udp->dport = htons(dport);
  udp->ulen = sizeof(*udp) + n;
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the host dropped the datagram, because its length is wrong. `udp->ulen` counts the 8 bytes of the header and the n bytes of data, in the network’s byte order: `htons(sizeof(*udp) + n)`.

### both ports 7

```c
  udp->sport = htons(7);
  udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the host’s echo service never answered. Put `htons(sport)` into `udp->sport` and `htons(dport)` into `udp->dport`. `udp->ulen` counts the header too, `htons(sizeof(*udp) + n)`, and `udp->sum` stays 0.

### the port to 2000

```c
  udp->sport = htons(sport);
  udp->dport = htons(2000);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the host’s echo service never answered. Put `htons(sport)` into `udp->sport` and `htons(dport)` into `udp->dport`. `udp->ulen` counts the header too, `htons(sizeof(*udp) + n)`, and `udp->sum` stays 0.

### a checksum of 1

```c
  udp->sport = htons(sport);
  udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 1;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the host dropped the datagram, because its checksum is wrong. A checksum of 0 means "none": keep `udp->sum = 0;`.

### only sport fixed

```c
  udp->sport = htons(sport);
  udp->dport = htons(sport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the datagram went to the host’s port 2000, the port that it came from, where no echo service is. `udp->dport` is the port that it goes to: `htons(dport)`.

### only dport fixed

```c
  udp->sport = htons(dport);
  udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `""` · End: `ask` did not end, so the page stopped it.
- Hint (run): `ask` did not end. `ask` waits for ever: the datagram came from this machine’s port 7, so the echo went back to port 7, which no program bound. `udp->sport` is the port that it comes from: `htons(sport)`.

### on one line

```c
  udp->sport = htons(sport); udp->dport = htons(dport);
  udp->ulen =
    htons(sizeof(*udp) + n);
  udp->sum = 0;  // no checksum
```

- Output: `"got hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The datagram goes from port 2000 to the host’s port 7, and the echo comes back to port 2000.

