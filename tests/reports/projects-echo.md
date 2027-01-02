<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

## Step 1: Answer each datagram

### the files that the step begins with

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\n"`
- Hint (run): Not right yet. No answer came: `echod` did not bind port 2000, so the kernel dropped `hello`, as lesson 18.4 showed. Call `bind(2000)` first, once. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### the answer

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: line 10 deleted

`user/echod.c`:

```diff
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:17: error: 'buf' undeclared"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: line 12 deleted

`user/echod.c`:

```diff
+   char buf[64];
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:15: error: declaration expected"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: line 13 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: line 14 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: line 15 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/echod.c:6: error: expression expected before '<eof>'"`
- Hint (program): The program echod did not build. `echod` did not build: the compiler reached the end of `user/echod.c` inside a block. A `{` has no `}` that closes it. Count them: each `{` of `main`, of the `if` and of the loop needs its own `}`.

### user/echod.c: line 16 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:20: error: cannot break"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: line 17 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: line 18 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:18: error: ';' expected (got ')')"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: line 19 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:19: error: expression expected before 'if'"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: line 20 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\n"`
- Hint (run): Not right yet. No answer came to `hello`. `echod` should bind port 2000, take the datagram with `recv()`, and send its n bytes back with `send(2000, 5000, buf, n)`. Does it reach the `send()`? A program that ends, or faults, before it answers sends nothing. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: line 21 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\n"`
- Hint (run): Not right yet. No answer came to `hello`. `echod` should bind port 2000, take the datagram with `recv()`, and send its n bytes back with `send(2000, 5000, buf, n)`. Does it reach the `send()`? A program that ends, or faults, before it answers sends nothing. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: line 22 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: line 23 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\n"`
- Hint (run): Not right yet. No answer came to `hello`. `echod` should bind port 2000, take the datagram with `recv()`, and send its n bytes back with `send(2000, 5000, buf, n)`. Does it reach the `send()`? A program that ends, or faults, before it answers sends nothing. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: line 24 deleted

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
```

- Shown: `"user/echod.c:6: error: expression expected before '<eof>'"`
- Hint (program): The program echod did not build. `echod` did not build: the compiler reached the end of `user/echod.c` inside a block. A `{` has no `}` that closes it. Count them: each `{` of `main`, of the `if` and of the loop needs its own `}`.

### user/echod.c: line 10 twice

`user/echod.c`:

```diff
+   char buf[64];
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:11: error: redeclaration of 'buf'"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: line 12 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/echod.c:6: error: expression expected before '<eof>'"`
- Hint (program): The program echod did not build. `echod` did not build: the compiler reached the end of `user/echod.c` inside a block. A `{` has no `}` that closes it. Count them: each `{` of `main`, of the `if` and of the loop needs its own `}`.

### user/echod.c: line 13 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: line 14 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: line 15 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:17: error: declaration expected"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: line 16 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/echod.c:6: error: expression expected before '<eof>'"`
- Hint (program): The program echod did not build. `echod` did not build: the compiler reached the end of `user/echod.c` inside a block. A `{` has no `}` that closes it. Count them: each `{` of `main`, of the `if` and of the loop needs its own `}`.

### user/echod.c: line 17 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: line 18 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:19: error: expression expected before 'int'"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: line 19 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:20: error: ';' expected (got ')')"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: line 20 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: line 21 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\n"`
- Hint (run): Not right yet. No answer came to `hello`. `echod` should bind port 2000, take the datagram with `recv()`, and send its n bytes back with `send(2000, 5000, buf, n)`. Does it reach the `send()`? A program that ends, or faults, before it answers sends nothing. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: line 22 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: line 23 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- Hint (run): Not right yet. Two datagrams went out for one that came. Send one answer for each datagram that `recv()` takes, with all its bytes. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: line 24 twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
+   }
```

- Shown: `"user/user/echod.c:26: error: identifier expected"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: lines 12 and 13 swapped

`user/echod.c`:

```diff
+   char buf[64];
+     printf("echod: no port\n");
+   if(bind(2000) < 0){
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"echod: no port\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- Hint (run): Not right yet. `echod` printed something while `sleep 5` ran. It runs in the background, and prints nothing: what it prints would land in the middle of other commands’ output. Take out its `printf`s.

### user/echod.c: lines 13 and 14 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     exit(1);
+     printf("echod: no port\n");
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: lines 14 and 15 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+   }
+     exit(1);
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\n"`
- Hint (run): Not right yet. No answer came to `hello`. `echod` should bind port 2000, take the datagram with `recv()`, and send its n bytes back with `send(2000, 5000, buf, n)`. Does it reach the `send()`? A program that ends, or faults, before it answers sends nothing. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: lines 15 and 16 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   for(;;){
+   }
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:21: error: cannot break"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: lines 16 and 17 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+     // one datagram, of n bytes
+   for(;;){
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: lines 17 and 18 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     int n = recv(2000, buf,
+     // one datagram, of n bytes
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: lines 18 and 19 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+                  sizeof(buf));
+     int n = recv(2000, buf,
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:18: error: ';' expected (got ')')"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: lines 19 and 20 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+     if(n < 0)
+                  sizeof(buf));
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:19: error: expression expected before 'if'"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: lines 20 and 21 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+       break;
+     if(n < 0)
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\n"`
- Hint (run): Not right yet. No answer came to `hello`. `echod` should bind port 2000, take the datagram with `recv()`, and send its n bytes back with `send(2000, 5000, buf, n)`. Does it reach the `send()`? A program that ends, or faults, before it answers sends nothing. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: lines 21 and 22 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+     // the same n bytes, back
+       break;
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: lines 22 and 23 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     send(2000, 5000, buf, n);
+     // the same n bytes, back
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### user/echod.c: lines 23 and 24 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+   }
+     send(2000, 5000, buf, n);
```

- Shown: `"user/user/echod.c:24: error: 'n' undeclared"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### user/echod.c: lines 24 and 25 swapped

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\n"`
- Hint (run): Not right yet. `echod` answered `hello`, but not `hi`: it took one datagram, and then ended or stopped taking them. Take and answer them in a loop that never ends, `for(;;)`. [expects "host: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\""]

### no bind()

`user/echod.c`:

```diff
+   char buf[64];
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\n"`
- Hint (run): Not right yet. No answer came: `echod` did not bind port 2000, so the kernel dropped `hello`, as lesson 18.4 showed. Call `bind(2000)` first, once. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### one answer, no loop

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   {
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:21: error: cannot break"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

### the loop ends after one answer

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+     break;
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\n"`
- Hint (run): Not right yet. `echod` answered `hello`, but not `hi`: it took one datagram, and then ended or stopped taking them. Take and answer them in a loop that never ends, `for(;;)`. [expects "host: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\""]

### the whole buffer sent back

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, sizeof(buf));
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 0x68656c6c6f0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 0x68696c6c6f0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000\n"`
- Hint (run): Not right yet. The answer is not `hello`, all 5 bytes of it, and nothing more. `recv(2000, buf, sizeof(buf))` takes up to 64 bytes of a datagram, and gives back how many it took, n. Send back those n bytes: `send(2000, 5000, buf, n)`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### strlen(buf) sent back

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, strlen(buf));
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hillo\"\n"`
- Hint (run): Not right yet. The answer to `hi` is not `hi` alone. `buf` still holds the bytes of `hello` after the first 2: send only the n bytes that this `recv()` gave back. [expects "host: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\""]

### sent from port 2001

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2001, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2001 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2001 > 10.0.2.2:5000 \"hi\"\n"`
- Hint (run): Not right yet. The answer came from another port than 2000. `send()`’s first argument is the port that it is sent from: send from 2000, the port that the host sent to, so that the host knows which service answered. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### sent to the host's port 2000

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 2000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:2000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:2000 \"hi\"\n"`
- Hint (run): Not right yet. The answer went to another port of the host than 5000, where no program waits for it. In this step the host’s program waits on port 5000: `send(2000, 5000, buf, n)`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### sent to the echo service, port 7

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 7, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"hello\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"hello\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"hello\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"hello\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"hello\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"h…"`
- Hint (run): Not right yet. The answer went to the host’s echo service, port 7. The echo service answered back with the same bytes, `echod` answered that, and so on, for as long as the host listened. In this step the host’s program waits on port 5000: `send(2000, 5000, buf, n)`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### the ports the other way round

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(5000, 2000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:5000 > 10.0.2.2:2000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:5000 > 10.0.2.2:2000 \"hi\"\n"`
- Hint (run): Not right yet. The answer came from another port than 2000. `send()`’s first argument is the port that it is sent from: send from 2000, the port that the host sent to, so that the host knows which service answered. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### each answer sent twice

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- Hint (run): Not right yet. Two datagrams went out for one that came. Send one answer for each datagram that `recv()` takes, with all its bytes. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### a printf for each datagram

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+     printf("echod: %d bytes\n", n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- Hint (require, general): Almost. Output is right, but `echod` prints as it works. It runs in the background, and what it prints lands in the middle of other commands’ output. Take out the `printf` after `recv()`. (goes to user/echod.c)

### a printf as it starts

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   printf("echod: ready\n");
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"echod: ready\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- Hint (run): Not right yet. `echod` printed something while `sleep 5` ran. It runs in the background, and prints nothing: what it prints would land in the middle of other commands’ output. Take out its `printf`s.

### recv() of 1 byte

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf, 1);
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"h\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"h\"\n"`
- Hint (run): Not right yet. The answer is not `hello`, all 5 bytes of it, and nothing more. `recv(2000, buf, sizeof(buf))` takes up to 64 bytes of a datagram, and gives back how many it took, n. Send back those n bytes: `send(2000, 5000, buf, n)`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### recv() of the wrong port

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(5000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\n"`
- Hint (run): Not right yet. No answer came to `hello`. `echod` should bind port 2000, take the datagram with `recv()`, and send its n bytes back with `send(2000, 5000, buf, n)`. Does it reach the `send()`? A program that ends, or faults, before it answers sends nothing. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### a call with too few arguments

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, buf, n);
+   }
```

- Shown: `"user/user/echod.c:23: error: too few arguments to function"`
- Hint (program): The program echod did not build. `echod` calls `bind`, `send` or `recv` with another number of arguments than `user/user.h` gives it: `bind(port)`, `send(sport, dport, buf, n)` and `recv(port, buf, n)`.

### a loop of two turns

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(int i = 0; i < 2; i++){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- Hint (require, general): Almost. Output is right, but `echod` answers only as many datagrams as its lines or its loop count. Take and answer them in a loop that never ends, `for(;;)`, so that it answers every one that comes. (goes to user/echod.c)

### while(1)

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   while(1){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### a while loop on recv()

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   int n;
+   while((n = recv(2000, buf,
+                   sizeof(buf))) >= 0)
+     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n"`
- PASS: Done. `echod` answers each datagram with the same bytes, while the shell goes on.

### the port in a variable, and the whole buffer sent

`user/echod.c`:

```diff
+   char buf[64];
+   int port = 2000;
+   if(bind(port) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(port, 5000, buf, sizeof(buf));
+   }
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 0x68656c6c6f0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 0x68696c6c6f0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000\n"`
- Hint (run): Not right yet. The answer is not `hello`, all 5 bytes of it, and nothing more. `recv(2000, buf, sizeof(buf))` takes up to 64 bytes of a datagram, and gives back how many it took, n. Send back those n bytes: `send(2000, 5000, buf, n)`. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### the last } missing

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n);
+   }
- }
```

- Shown: `"user/echod.c:6: error: expression expected before '<eof>'"`
- Hint (program): The program echod did not build. `echod` did not build: the compiler reached the end of `user/echod.c` inside a block. A `{` has no `}` that closes it. Count them: each `{` of `main`, of the `if` and of the loop needs its own `}`.

### a syntax error

`user/echod.c`:

```diff
+   char buf[64];
+   if(bind(2000) < 0){
+     printf("echod: no port\n");
+     exit(1);
+   }
+   for(;;){
+     // one datagram, of n bytes
+     int n = recv(2000, buf,
+                  sizeof(buf));
+     if(n < 0)
+       break;
+     // the same n bytes, back
+     send(2000, 5000, buf, n)
+   }
```

- Shown: `"user/user/echod.c:24: error: ';' expected (got '}')"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give. The page builds the program `echod` from that file.

## Step 2: Say who sent it

### the files that the step begins with

- Shown: `"user/who.c:12: error: too many arguments to function"`
- Hint (program): The program who did not build. `who` calls `recv` with four arguments, but `user/user.h` still says three. Give it the fourth there: `int recv(int, char*, int, int*);`.

### the answer

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 7\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 5000\n2 from 6000\n"`
- PASS: Done. `recv()` now says which port each datagram came from.

### kernel/net.c: line 121 deleted

`kernel/net.c`:

```diff
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:174: error: field not found: sport"`
- Hint (kernel): The kernel did not build. The compiler does not know a field. Give `struct dgram` in `kernel/net.c` the field `int sport;`, and use it as `d->sport`. (goes to kernel/net.c:174)

### kernel/net.c: line 175 deleted

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 0\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 0\n2 from 0\n"`
- Hint (run): Not right yet. `who` got port 0: either nothing was copied to `from`, which `who` set to 0, or the port that was copied is not this datagram’s. `udp_rx()` keeps each datagram’s port, `d->sport = ntohs(udp->sport);`, and `sys_recv()` reads `from` with `argaddr(3, &from)` and copies `d->sport` of the datagram that it takes, before `pt->r += 1`. [expects "2 bytes from port 7"]

### kernel/net.c: line 270 deleted

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:272: error: 'buf' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:272)

### kernel/net.c: line 275 deleted

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"-1 bytes from port 0\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n-1 from 0\n-1 from 0\n"`
- Hint (run): Not right yet. `recv()` gave back -1: a `copyout()` failed. Is `from` read with `argaddr(3, &from)` before the copy? Without it, `from` holds whatever was there, which is no address of the program’s, and `copyout()` fails there. [expects "2 bytes from port 7"]

### kernel/net.c: line 299 deleted

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 7\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 5000\n2 from 6000\n"`
- PASS: Done. `recv()` now says which port each datagram came from.

### kernel/net.c: line 300 deleted

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:301: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:301)

### kernel/net.c: line 301 deleted

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:301: error: too few arguments to function"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:301)

### kernel/net.c: line 302 deleted

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:302: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:302)

### kernel/net.c: line 121 twice

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:124: error: duplicate member 'sport'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:124)

### kernel/net.c: line 175 twice

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 7\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 5000\n2 from 6000\n"`
- PASS: Done. `recv()` now says which port each datagram came from.

### kernel/net.c: line 270 twice

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:271: error: redeclaration of 'buf'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:271)

### kernel/net.c: line 275 twice

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 7\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 5000\n2 from 6000\n"`
- PASS: Done. `recv()` now says which port each datagram came from.

### kernel/net.c: line 299 twice

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 7\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 5000\n2 from 6000\n"`
- PASS: Done. `recv()` now says which port each datagram came from.

### kernel/net.c: line 300 twice

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:301: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:301)

### kernel/net.c: line 301 twice

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:303: error: too many arguments to function"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:303)

### kernel/net.c: line 302 twice

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:303: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:303)

### kernel/net.c: lines 121 and 122 swapped

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 7\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 5000\n2 from 6000\n"`
- PASS: Done. `recv()` now says which port each datagram came from.

### kernel/net.c: lines 175 and 176 swapped

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 7\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 5000\n2 from 6000\n"`
- PASS: Done. `recv()` now says which port each datagram came from.

### kernel/net.c: lines 275 and 276 swapped

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"-1 bytes from port 0\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n-1 from 0\n-1 from 0\n"`
- Hint (run): Not right yet. `recv()` gave back -1: a `copyout()` failed. Is `from` read with `argaddr(3, &from)` before the copy? Without it, `from` holds whatever was there, which is no address of the program’s, and `copyout()` fails there. [expects "2 bytes from port 7"]

### kernel/net.c: lines 299 and 300 swapped

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   if(copyout(p->pagetable, from,
+   // the sender's port, to *from
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 7\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 5000\n2 from 6000\n"`
- PASS: Done. `recv()` now says which port each datagram came from.

### kernel/net.c: lines 300 and 301 swapped

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+              (char *)&d->sport,
+   if(copyout(p->pagetable, from,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:301: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:301)

### kernel/net.c: lines 301 and 302 swapped

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              sizeof(d->sport)) < 0)
+              (char *)&d->sport,
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:301: error: too few arguments to function"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:301)

### kernel/net.c: lines 302 and 303 swapped

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"kernel/net.c:302: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:302)

### no ntohs()

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = udp->sport;
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 1792\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 34835\n2 from 28695\n"`
- Hint (run): Not right yet. `who` got 1792, which is 0x0700: the bytes of 7 the other way round. The header holds the port in the network’s byte order, the high byte first. Turn it with `ntohs()`: `d->sport = ntohs(udp->sport);`. [expects "2 bytes from port 7"]

### the destination port kept

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->dport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 2003\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 2001\n2 from 2001\n"`
- Hint (run): Not right yet. `who` got 2003, its own port: the datagram’s destination port, `dport`. The sender’s port is `sport`: `d->sport = ntohs(udp->sport);`. [expects "2 bytes from port 7"]

### the port never kept

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 0\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 0\n2 from 0\n"`
- Hint (run): Not right yet. `who` got port 0: either nothing was copied to `from`, which `who` set to 0, or the port that was copied is not this datagram’s. `udp_rx()` keeps each datagram’s port, `d->sport = ntohs(udp->sport);`, and `sys_recv()` reads `from` with `argaddr(3, &from)` and copies `d->sport` of the datagram that it takes, before `pt->r += 1`. [expects "2 bytes from port 7"]

### no copyout() of the port

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 0\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 0\n2 from 0\n"`
- Hint (run): Not right yet. `who` got port 0: either nothing was copied to `from`, which `who` set to 0, or the port that was copied is not this datagram’s. `udp_rx()` keeps each datagram’s port, `d->sport = ntohs(udp->sport);`, and `sys_recv()` reads `from` with `argaddr(3, &from)` and copies `d->sport` of the datagram that it takes, before `pt->r += 1`. [expects "2 bytes from port 7"]

### the port written as if from were the kernel's

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   *(int *)from = d->sport;
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"scause 0x000000000000000f\nsepc=0x000000008000929c stval=0x0000000000005fc4\npanic: kerneltrap\n"`
- Hint (panic): The kernel stopped with a panic, at line 299 of `kernel/net.c`. The kernel stopped in `sys_recv()`. `from` is an address in the program’s memory, which the kernel cannot write as its own. Copy the port there with `copyout(p->pagetable, from, (char *)&d->sport, sizeof(d->sport))`. (goes to kernel/net.c:299)

### a uint16 sport, copied as an int

`kernel/net.c`:

```diff
+   uint16 sport;         // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(int)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 1768423431\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 6361992\n2 from 1650595696\n"`
- Hint (run): Not right yet. `who` got a large number. Were more bytes copied than `sport` has? Give `struct dgram` an `int sport`, and copy `sizeof(d->sport)` bytes of it. [expects "2 bytes from port 7"]

### the port of the next datagram copied

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   d = &pt->q[pt->r % NQ];
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 0\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 6000\n2 from 0\n"`
- Hint (run): Not right yet. `who` got port 0: either nothing was copied to `from`, which `who` set to 0, or the port that was copied is not this datagram’s. `udp_rx()` keeps each datagram’s port, `d->sport = ntohs(udp->sport);`, and `sys_recv()` reads `from` with `argaddr(3, &from)` and copies `d->sport` of the datagram that it takes, before `pt->r += 1`. [expects "2 bytes from port 7"]

### n set to the copy's result

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
+   n = sizeof(d->sport);
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"4 bytes from port 7\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n4 from 5000\n4 from 6000\n"`
- Hint (run): Not right yet. `who` should get the 2 bytes of `hi`, as before: `recv()` gives back how many bytes of data it copied. Copy the port to `from` besides, and keep n as it was. [expects "2 bytes from port 7"]

### the port kept per port, not per datagram

`kernel/net.c`:

```diff
+   int sport;
+   pt->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&pt->sport,
+              sizeof(pt->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 7\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 6000\n2 from 6000\n"`
- Hint (run): Not right yet. `keep` got the same port for both datagrams, though they came from 5000 and 6000. The port is kept in one place for the whole port, not with each datagram, so the second overwrote the first while both waited. Keep it in the datagram’s place in the queue: an `int sport` in `struct dgram`, set as `d->sport` in `udp_rx()`. [expects "1 from 5000\n2 from 6000"]

### the address of d copied

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d,
+              sizeof(d->sport)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port -2147167668\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from -2147167368\n2 from -2147167296\n"`
- Hint (run): Not right yet. `who` got a negative number: the bytes copied to `from` are not a port. Copy from the field itself, `(char *)&d->sport`, the address of `sport` in the datagram’s place, `sizeof(d->sport)` bytes. [expects "2 bytes from port 7"]

### the port turned in sys_recv(), not in udp_rx()

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = udp->sport;
+   uint64 buf, from;
+   argaddr(3, &from);
+   int s = ntohs(d->sport);
+   if(copyout(p->pagetable, from,
+              (char *)&s, sizeof(s)) < 0)
```

`user/user.h`:

```diff
+ int recv(int, char*, int, int*);
- int recv(int, char*, int);
```

- Shown: `"2 bytes from port 7\nhost: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"a\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2001 \"bb\"\n1 from 5000\n2 from 6000\n"`
- PASS: Done. `recv()` now says which port each datagram came from.

### user.h not changed

`kernel/net.c`:

```diff
+   int sport;            // the sender's port
+   d->sport = ntohs(udp->sport);
+   uint64 buf, from;
+   argaddr(3, &from);
+   // the sender's port, to *from
+   if(copyout(p->pagetable, from,
+              (char *)&d->sport,
+              sizeof(d->sport)) < 0)
```

- Shown: `"user/who.c:12: error: too many arguments to function"`
- Hint (program): The program who did not build. `who` calls `recv` with four arguments, but `user/user.h` still says three. Give it the fourth there: `int recv(int, char*, int, int*);`.

## Step 3: Answer whoever sent it

### the files that the step begins with

- Shown: `"user/user/echod.c:19: error: too few arguments to function"`
- Hint (program): The program echod did not build. `echod` calls `recv` with three arguments, but `user/user.h` now says four: `recv(2000, buf, sizeof(buf), &from)`.

### the answer

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: line 11 deleted

`user/echod.c`:

```diff
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"user/user/echod.c:19: error: 'from' undeclared"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give.

### user/echod.c: line 20 deleted

`user/echod.c`:

```diff
+   int from;  // the sender's port
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"user/user/echod.c:20: error: expression expected before 'if'"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give.

### user/echod.c: line 23 deleted

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: line 24 deleted

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: line 25 deleted

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\n"`
- Hint (run): Not right yet. No answer came to `hello`. Does `echod` still answer each datagram, as in step 1? Answer the port that `recv()` wrote to `from`, unless it is 7. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: line 26 deleted

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"loop\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"loop\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"loop\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"loop\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv…"`
- Hint (run): Not right yet. No answer came to `hello`. Does `echod` still answer each datagram, as in step 1? Answer the port that `recv()` wrote to `from`, unless it is 7. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: line 27 deleted

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: line 28 deleted

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: line 29 deleted

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\n"`
- Hint (run): Not right yet. No answer came to `hello`. Does `echod` still answer each datagram, as in step 1? Answer the port that `recv()` wrote to `from`, unless it is 7. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: line 11 twice

`user/echod.c`:

```diff
+   int from;  // the sender's port
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"user/user/echod.c:12: error: redeclaration of 'from'"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give.

### user/echod.c: line 20 twice

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"user/user/echod.c:21: error: ';' expected (got ')')"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give.

### user/echod.c: line 23 twice

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: line 24 twice

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: line 25 twice

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: line 26 twice

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\n"`
- Hint (run): Not right yet. No answer came to `hello`. Does `echod` still answer each datagram, as in step 1? Answer the port that `recv()` wrote to `from`, unless it is 7. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: line 27 twice

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: line 28 twice

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: line 29 twice

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- Hint (run): Not right yet. Two datagrams went out for one that came. Send one answer for each datagram that `recv()` takes. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: lines 20 and 21 swapped

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"user/user/echod.c:20: error: expression expected before 'if'"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give.

### user/echod.c: lines 23 and 24 swapped

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // would answer back for ever
+     // not an echo service: it
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: lines 24 and 25 swapped

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     if(from == 7)
+     // would answer back for ever
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: lines 25 and 26 swapped

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+       continue;
+     if(from == 7)
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\n"`
- Hint (run): Not right yet. No answer came to `hello`. Does `echod` still answer each datagram, as in step 1? Answer the port that `recv()` wrote to `from`, unless it is 7. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

### user/echod.c: lines 26 and 27 swapped

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+     // the same n bytes, back to
+       continue;
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: lines 27 and 28 swapped

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the port they came from
+     // the same n bytes, back to
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: lines 28 and 29 swapped

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     send(2000, from, buf, n);
+     // the port they came from
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- PASS: Done. `echod` answers each datagram to the port that it came from, and leaves the host’s echo service alone.

### user/echod.c: lines 29 and 30 swapped

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"user/user/echod.c:30: error: 'n' undeclared"`
- Hint (program): The program echod did not build. `echod` did not build: the error is in your `user/echod.c`, at the line whose number the words below give.

### echod still calls recv() with three arguments

`user/echod.c`:

```diff
+   int from;  // the sender's port
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"user/user/echod.c:20: error: too few arguments to function"`
- Hint (program): The program echod did not build. `echod` calls `recv` with three arguments, but `user/user.h` now says four: `recv(2000, buf, sizeof(buf), &from)`.

### echod still answers port 5000

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
-                  sizeof(buf));
-     // the same n bytes, back
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- Hint (run): Not right yet. `hi` came from port 6000, but `echod` answered port 5000, as in step 1. Answer the port that `recv()` gave: `send(2000, from, buf, n);`. [expects "host: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\""]

### echod answers port 7 too

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"loop\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"loop\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"loop\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop…"`
- Hint (run): Not right yet. `echod` answered the host’s echo service, port 7. The echo service answered back with the same bytes, `echod` answered that, and so on, for as long as the host listened. Do not answer a datagram from port 7: `if(from == 7) continue;`, before the `send()`. [expects "host: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\""]

### echod skips port 7 with break

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\n"`
- Hint (run): Not right yet. `echod` did not answer `more`, which came after `loop`: it stopped at the datagram from port 7. `break` leaves the loop, and `echod` ends; `continue` skips only this datagram, and goes on with the next. [expects "host: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\""]

### the test of port 7 after the send

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
+     if(from == 7)
+       continue;
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"loop\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"loop\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:7 \"loop\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop…"`
- Hint (run): Not right yet. `echod` answered the host’s echo service, port 7. The echo service answered back with the same bytes, `echod` answered that, and so on, for as long as the host listened. Do not answer a datagram from port 7: `if(from == 7) continue;`, before the `send()`. [expects "host: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\""]

### a loop of three turns

`user/echod.c`:

```diff
+   int from;  // the sender's port
+   for(int i = 0; i < 3; i++){
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-   for(;;){
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\n"`
- Hint (run): Not right yet. `echod` did not answer `more`, which came after the others: it stopped taking datagrams. Its loop must go on for ever, `for(;;)`, and skip a datagram from port 7 with `continue`. [expects "host: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\""]

### a printf for each datagram

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
+     printf("echod: %d\n", from);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:6000 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"more\"\n"`
- Hint (require, general): Almost. Output is right, but `echod` prints as it works. It runs in the background, and what it prints lands in the middle of other commands’ output. Take out the `printf` after `recv()`. (goes to user/echod.c)

### the last } missing

`user/echod.c`:

```diff
+   int from;  // the sender's port
+       sizeof(buf), &from);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
- }
```

- Shown: `"user/echod.c:6: error: expression expected before '<eof>'"`
- Hint (program): The program echod did not build. `echod` did not build: the compiler reached the end of `user/echod.c` inside a block. A `{` has no `}` that closes it. Count them: each `{` of `main`, of the `if` and of the loop needs its own `}`.

### recv() given 0 for from

`user/echod.c`:

```diff
+   int from;  // the sender's port
+                  sizeof(buf), 0);
+     // not an echo service: it
+     // would answer back for ever
+     if(from == 7)
+       continue;
+     // the same n bytes, back to
+     // the port they came from
+     send(2000, from, buf, n);
-                  sizeof(buf));
-     // the same n bytes, back
-     send(2000, 5000, buf, n);
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:0 \"hello\"\nhost: UDP 10.0.2.2:6000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:0 \"hi\"\nhost: UDP 10.0.2.2:7 > 10.0.2.15:2000 \"loop\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:0 \"loop\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"more\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:0 \"more\"\n"`
- Hint (run): Not right yet. The answer went to port 0: `from` was never written. Give `recv()` the address of `from`, `&from`, as its fourth argument, so that the kernel can write the port there. [expects "host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hello\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hello\""]

## Step 4: Count what is lost

### the files that the step begins with

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n-1\n-1\n-1\n-1\n-1\n"`
- Hint (run): Not right yet. `drops 2001` gave back -1, though `hold` bound port 2001. Write the body of `sys_drops()`: find the port’s entry with `findport(port)`, and give back its `drops`; -1 only when there is none. [expects "2"]

### the answer

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\n-1\n0\n"`
- PASS: Done. The kernel counts what each port lost, and a program can ask: a datagram that finds its queue full is no longer lost without a trace.

### kernel/net.c: line 129 deleted

`kernel/net.c`:

```diff
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"kernel/net.c:169: error: field not found: drops"`
- Hint (kernel): The kernel did not build. The compiler does not know a field. Give `struct port` in `kernel/net.c` the field `int drops;`, and use it as `pt->drops`. (goes to kernel/net.c:169)

### kernel/net.c: line 170 deleted

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n0\n0\n0\n-1\n0\n"`
- Hint (run): Not right yet. `drops 2001` gave back 0: no drop was counted. In `udp_rx()`, in the test of a full queue, add 1 to `pt->drops` before `return`. [expects "2"]

### kernel/net.c: line 238 deleted

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\n-1\n2\n"`
- Hint (run): Not right yet. `again` should show 0: binding port 2001 again starts its queue afresh, and its count too. In `sys_bind()`, set `pt->drops` to 0 with `pt->r` and `pt->w`. [expects "0"]

### kernel/net.c: line 323 deleted

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"kernel/net.c:325: error: expression expected before 'else'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:325)

### kernel/net.c: line 324 deleted

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"kernel/net.c:325: error: expression expected before 'else'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:325)

### kernel/net.c: line 325 deleted

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\nscause 0x000000000000000d\nsepc=0x000000008000939c stval=0x000000000000012c\npanic: kern…"`
- Hint (panic): The kernel stopped with a panic, at line 325 of `kernel/net.c`. The kernel stopped in `sys_drops()` for port 2002, which no program bound: `findport()` gave back 0, and the code read a field at an address near 0. Test `pt == 0` first, and give back -1 then. (goes to kernel/net.c:325)

### kernel/net.c: line 326 deleted

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n-2147317368\n-2147317368\n-2147317368\n-1\npanic: sched locks\n"`
- Hint (run): Not right yet. `drops 2001` should give back 2: the queue holds 4 of the 6 datagrams. Add 1 to `pt->drops` once for each datagram that finds the queue full, and give back `pt->drops` for a port that a program bound. [expects "2"]

### kernel/net.c: line 129 twice

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"kernel/net.c:131: error: duplicate member 'drops'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:131)

### kernel/net.c: line 170 twice

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n4\n4\n0\n-1\n0\n"`
- Hint (run): Not right yet. `drops 2001` gave back 4: the datagrams that went into the queue were counted. Count those that find the queue full, in its test in `udp_rx()`. [expects "2"]

### kernel/net.c: line 238 twice

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\n-1\n0\n"`
- PASS: Done. The kernel counts what each port lost, and a program can ask: a datagram that finds its queue full is no longer lost without a trace.

### kernel/net.c: line 323 twice

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n-2147317368\n-2147317368\n-2147317368\n-1\n-2147317368\n"`
- Hint (run): Not right yet. `drops 2001` should give back 2: the queue holds 4 of the 6 datagrams. Add 1 to `pt->drops` once for each datagram that finds the queue full, and give back `pt->drops` for a port that a program bound. [expects "2"]

### kernel/net.c: line 324 twice

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"kernel/net.c:327: error: expression expected before 'else'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:327)

### kernel/net.c: line 325 twice

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"kernel/net.c:327: error: expression expected before 'else'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:327)

### kernel/net.c: line 326 twice

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\nscause 0x000000000000000d\nsepc=0x00000000800093b0 stval=0x000000000000012c\npanic: kern…"`
- Hint (panic): The kernel stopped with a panic, at line 327 of `kernel/net.c`. The kernel stopped in `sys_drops()` for port 2002, which no program bound: `findport()` gave back 0, and the code read a field at an address near 0. Test `pt == 0` first, and give back -1 then. (goes to kernel/net.c:327)

### kernel/net.c: lines 170 and 171 swapped

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\n-1\n0\n"`
- Hint (require, general): Almost. Output is right, but `udp_rx()` counts the drop after `release(&netlock)`. Then `sys_drops()` or `sys_bind()` may use the port’s entry at the same moment, and a count can be lost. Add 1 to `pt->drops` before `release(&netlock)`, in the test of a full queue. (goes to kernel/net.c)

### kernel/net.c: lines 238 and 239 swapped

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\n-1\n0\n"`
- PASS: Done. The kernel counts what each port lost, and a program can ask: a datagram that finds its queue full is no longer lost without a trace.

### kernel/net.c: lines 323 and 324 swapped

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+     n = -1;  // not bound
+   if(pt == 0)
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"kernel/net.c:326: error: expression expected before 'else'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:326)

### kernel/net.c: lines 324 and 325 swapped

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+   else
+     n = -1;  // not bound
+     n = pt->drops;
-   return -1;
```

- Shown: `"kernel/net.c:325: error: expression expected before 'else'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:325)

### kernel/net.c: lines 325 and 326 swapped

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+     n = pt->drops;
+   else
-   return -1;
```

- Shown: `"kernel/net.c:327: error: expression expected before 'else'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/net.c:327)

### kernel/net.c: lines 326 and 327 swapped

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\nscause 0x000000000000000d\nsepc=0x00000000800093b0 stval=0x000000000000012c\npanic: kern…"`
- Hint (panic): The kernel stopped with a panic, at line 327 of `kernel/net.c`. The kernel stopped in `sys_drops()` for port 2002, which no program bound: `findport()` gave back 0, and the code read a field at an address near 0. Test `pt == 0` first, and give back -1 then. (goes to kernel/net.c:327)

### no count

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n0\n0\n0\n-1\n0\n"`
- Hint (run): Not right yet. `drops 2001` gave back 0: no drop was counted. In `udp_rx()`, in the test of a full queue, add 1 to `pt->drops` before `return`. [expects "2"]

### the count set to 1, not added

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops = 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n1\n1\n0\n-1\n0\n"`
- Hint (run): Not right yet. `drops 2001` should give back 2: the queue holds 4 of the 6 datagrams. Add 1 to `pt->drops` once for each datagram that finds the queue full, and give back `pt->drops` for a port that a program bound. [expects "2"]

### the count where no program bound the port

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\n"`
- Hint (panic): The kernel stopped with a panic, at line 165 of `kernel/net.c`. The kernel stopped in `udp_rx()` when a datagram came to port 2002, which no program bound: there `pt` is 0. Count only in the test of a full queue, where `pt` is a port’s entry, not in the test of `pt == 0`. (goes to kernel/net.c:165)

### every datagram counted

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+   pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n6\n6\n1\n-1\n0\n"`
- Hint (run): Not right yet. `drops 2001` gave back 6: every datagram that came was counted. Count only those that find the queue full, in its test in `udp_rx()`. [expects "2"]

### the datagrams that went in counted

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+   pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n4\n4\n1\n-1\n0\n"`
- Hint (run): Not right yet. `drops 2001` gave back 4: the datagrams that went into the queue were counted. Count those that find the queue full, in its test in `udp_rx()`. [expects "2"]

### the count after release()

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\n-1\n0\n"`
- Hint (require, general): Almost. Output is right, but `udp_rx()` counts the drop after `release(&netlock)`. Then `sys_drops()` or `sys_bind()` may use the port’s entry at the same moment, and a count can be lost. Add 1 to `pt->drops` before `release(&netlock)`, in the test of a full queue. (goes to kernel/net.c)

### read and clear, no 0 in bind()

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
+   if(pt)
+     pt->drops = 0;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n0\n0\n-1\n0\n"`
- Hint (run): Not right yet. `drops 2001` gave back 0: `sys_drops()` sets the count to 0. The count is of the datagrams lost since the port was bound; only `sys_bind()` sets it to 0. [expects "2"]

### no 0 in bind()

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\n-1\n2\n"`
- Hint (run): Not right yet. `again` should show 0: binding port 2001 again starts its queue afresh, and its count too. In `sys_bind()`, set `pt->drops` to 0 with `pt->r` and `pt->w`. [expects "0"]

### sys_drops() without netlock

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\n-1\n0\n"`
- Hint (require, general): Almost. Output is right, but `sys_drops()` reads the ports without `netlock`. `udp_rx()` may change a port’s entry at any moment, in the card’s interrupt, and `sys_bind()` may give it to another port. Take `netlock` around `findport()` and the read of `pt->drops`. (goes to kernel/net.c)

### sys_drops() without a test of pt

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\nscause 0x000000000000000d\nsepc=0x0000000080009388 stval=0x000000000000012c\npanic: kern…"`
- Hint (panic): The kernel stopped with a panic, at line 323 of `kernel/net.c`. The kernel stopped in `sys_drops()` for port 2002, which no program bound: `findport()` gave back 0, and the code read a field at an address near 0. Test `pt == 0` first, and give back -1 then. (goes to kernel/net.c:323)

### sys_drops() gives 0 for a port that no program bound

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = 0;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\n0\n0\n"`
- Hint (run): Not right yet. `drops 2002` gave back 0, but no program bound port 2002. Give back -1 when `findport()` gives back 0, so that a program can tell the two apart. [expects "-1"]

### sys_drops() returns -1 with netlock held

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     return -1;  // not bound
+   n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n2\n2\n0\n-1\npanic: sched locks\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped: `netlock` was let go of when it was not held, or kept as the process went on. In `sys_drops()`, take it once, and let go of it once on each way out, also before `return -1`.

### sys_drops() takes netlock twice

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->drops += 1;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\npanic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquire()`: a lock was taken while this processor held it already. `udp_rx()` holds `netlock` already where it counts, and `sys_drops()` takes it once. Or a `return` in `sys_drops()` left it held, and the next call that takes it stopped: let go of it on every way out.

### the count in another field

`kernel/net.c`:

```diff
+   int drops;            // datagrams that found it full
+     pt->r += 0;
+   pt->drops = 0;
+   if(pt == 0)
+     n = -1;  // not bound
+   else
+     n = pt->drops;
-   return -1;
```

- Shown: `"host: ARP request: who has 10.0.2.15? tell 10.0.2.2\nxv6: ARP reply: 10.0.2.15 is at 52:54:00:12:34:56\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"1\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"2\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"3\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"4\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"5\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2001 \"6\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2002 \"x\"\nhost: UDP 10.0.2.2:5000 > 10.0.2.15:2000 \"hi\"\nxv6: UDP 10.0.2.15:2000 > 10.0.2.2:5000 \"hi\"\n0\n0\n0\n-1\n0\n"`
- Hint (run): Not right yet. `drops 2001` gave back 0: no drop was counted. In `udp_rx()`, in the test of a full queue, add 1 to `pt->drops` before `return`. [expects "2"]

