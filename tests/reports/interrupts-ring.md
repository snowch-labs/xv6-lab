<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
      // into the ring
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart(); // send
      if(c == '\n')
        printf("w %d r %d\n",
          uart_tx_w, uart_tx_r);
      release(&uart_tx_lock);
      return;
```

- Output: `"hi\nw 23 r 23\n"` · The kernel started, and the program ran. The shell came back.
- Request: `fb658e8a03ddb0125ceb90f5b6322fd55f8520ce1ab5d929cf230b374195b1ee`

### the program to fix, unchanged

```c
  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: the first process’s first byte never got out. When `w` and `r` are equal, the ring is empty, and the test of the `if` takes that for full: `uartputc()` sleeps, and nothing wakes it, because the ring has no byte for `uartstart()` to send.

### the answer

```c
  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `uartputc()` waits only when the ring is full, 32 bytes ahead, and puts the byte in otherwise.

### line 1 deleted

```c
    // is the ring full?
    if(uart_tx_w == uart_tx_r +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Did not build. Line 0. Compiler: `kernel/uart.c:111: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 16 deleted

```c
  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
```

- Did not build. Line 0. Compiler: `kernel/uart.c:119: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 1 twice

```c
  while(1){
  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Did not build. Line 0. Compiler: `kernel/uart.c:121: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 16 twice

```c
  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/uart.c:113: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 1 and 2 swapped

```c
    // is the ring full?
  while(1){
    if(uart_tx_w == uart_tx_r +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `uartputc()` waits only when the ring is full, 32 bytes ahead, and puts the byte in otherwise.

### 32 for the size

```c
  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r + 32){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `uartputc()` waits only when the ring is full, 32 bytes ahead, and puts the byte in otherwise.

### w - r

```c
  while(1){
    // is the ring full?
    if(uart_tx_w - uart_tx_r ==
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `uartputc()` waits only when the ring is full, 32 bytes ahead, and puts the byte in otherwise.

### >=

```c
  while(1){
    // is the ring full?
    if(uart_tx_w >= uart_tx_r +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): `uartputc()` waits only when the ring is full, 32 bytes ahead, and puts the byte in otherwise.

### one less

```c
  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r +
       UART_TX_BUF_SIZE - 1){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because here the ring never fills. But it is full exactly when `w` is the size of the ring ahead of `r`: test `uart_tx_w == uart_tx_r + UART_TX_BUF_SIZE`. (general)

### r and w the other way

```c
  while(1){
    // is the ring full?
    if(uart_tx_r == uart_tx_w +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because here the ring never fills. But it is full exactly when `w` is the size of the ring ahead of `r`: test `uart_tx_w == uart_tx_r + UART_TX_BUF_SIZE`. (general)

### never full

```c
  while(1){
    // is the ring full?
    if(0){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, because here the ring never fills. But it is full exactly when `w` is the size of the ring ahead of `r`: test `uart_tx_w == uart_tx_r + UART_TX_BUF_SIZE`. (general)

### % for the place left out

```c
  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but keep the place of the byte as it was: `uart_tx_buf[uart_tx_w % UART_TX_BUF_SIZE]`. `uart_tx_w` counts every byte, and the ring has 32 places. (general)

### w not counted

```c
  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: the first process’s first byte never got out. Keep the lines after `else` as they were: they put the byte in, count it, and send it. Change only the test of the `if`, which must be true only when the ring is full.

### no uartstart

```c
  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      release(&uart_tx_lock);
      return;
    }
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: the first process’s first byte never got out. Keep the lines after `else` as they were: they put the byte in, count it, and send it. Change only the test of the `if`, which must be true only when the ring is full.

### no release

```c
  while(1){
    // is the ring full?
    if(uart_tx_w == uart_tx_r +
       UART_TX_BUF_SIZE){
      // wait for room
      sleep(&uart_tx_r,
            &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w %
        UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      return;
    }
  }
```

- Output: `"ipanic: acquire\n"` · End: The kernel stopped with a panic: `acquire`.
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `acquire()`: the lock of the ring was taken while it was still held. Keep `release(&uart_tx_lock);` before `return`.

