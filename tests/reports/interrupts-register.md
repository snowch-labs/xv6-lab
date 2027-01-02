<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  // the serial port's first
  // register, at 0x10000000
  volatile char *r =
    (volatile char *)0x10000000;
  *r = 'A';
  char x = *r;
  printf(" %d\n", x);
  xticks = ticks;
```

- Output: `"A 0\n"` · The kernel started, and the program ran. The shell came back.
- Request: `6156718aafc396594df9962ba8cd5903e4acca5187f157d1086713ef7f85e234`

### the program to fix, unchanged

```c
  // has a byte come in?
  if(ReadReg(RHR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. `echo hi` never arrived. The test of the `if` loads RHR, and that load takes the key: the `return` then loads 0, or the test finds bit 0 clear and gives back -1. Either way the key is gone. Which register says whether a byte has come in, without taking it?

### the answer

```c
  // has a byte come in?
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): LSR says when a byte has come in, and RHR gives it, once.

### line 1 deleted

```c
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): LSR says when a byte has come in, and RHR gives it, once.

### line 2 deleted

```c
  // has a byte come in?
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Did not build. Line 0. Compiler: `kernel/uart.c:171: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 5 deleted

```c
  // has a byte come in?
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
    return -1;
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Test `ReadReg(LSR) & 0x01`, give back `ReadReg(RHR)` when it is set, and -1 when it is not.

### line 7 deleted

```c
  // has a byte come in?
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
```

- Did not build. Line 0. Compiler: `kernel/uart.c:181: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 1 twice

```c
  // has a byte come in?
  // has a byte come in?
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): LSR says when a byte has come in, and RHR gives it, once.

### line 2 twice

```c
  // has a byte come in?
  if(ReadReg(LSR) & 0x01){
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Did not build. Line 0. Compiler: `kernel/uart.c:183: error: cannot use local functions`
- Hint (build): A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.

### line 5 twice

```c
  // has a byte come in?
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
  } else {
    return -1;
  }
```

- Did not build. Line 6. Compiler: `kernel/uart.c:173: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 7 twice

```c
  // has a byte come in?
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
  }
```

- Did not build. Line 0. Compiler: `kernel/uart.c:176: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 1 and 2 swapped

```c
  if(ReadReg(LSR) & 0x01){
  // has a byte come in?
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): LSR says when a byte has come in, and RHR gives it, once.

### lines 2 and 3 swapped

```c
  // has a byte come in?
    // yes: take it
  if(ReadReg(LSR) & 0x01){
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): LSR says when a byte has come in, and RHR gives it, once.

### lines 5 and 6 swapped

```c
  // has a byte come in?
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
    return -1;
  } else {
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Test `ReadReg(LSR) & 0x01`, give back `ReadReg(RHR)` when it is set, and -1 when it is not.

### bit 5 of LSR

```c
  // has a byte come in?
  if(ReadReg(LSR) & 0x20){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Test `ReadReg(LSR) & 0x01`, give back `ReadReg(RHR)` when it is set, and -1 when it is not.

### LSR without the bit

```c
  // has a byte come in?
  if(ReadReg(LSR)){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Test `ReadReg(LSR) & 0x01`, give back `ReadReg(RHR)` when it is set, and -1 when it is not.

### LSR by its number

```c
  // has a byte come in?
  if(ReadReg(5) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): LSR says when a byte has come in, and RHR gives it, once.

### with LSR_RX_READY

```c
  // has a byte come in?
  if(ReadReg(LSR) & LSR_RX_READY){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): LSR says when a byte has come in, and RHR gives it, once.

### ISR for LSR

```c
  // has a byte come in?
  if(ReadReg(ISR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. `echo hi` never arrived. Test bit 0 of LSR, `ReadReg(LSR) & 0x01`, and only then load RHR, once.

### gives back LSR

```c
  // has a byte come in?
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    return ReadReg(LSR);
  } else {
    return -1;
  }
```

- Output: `"!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!"` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. `echo hi` never arrived. Test bit 0 of LSR, `ReadReg(LSR) & 0x01`, and only then load RHR, once.

### gives back 0 for none

```c
  // has a byte come in?
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    return ReadReg(RHR);
  } else {
    return 0;
  }
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Test `ReadReg(LSR) & 0x01`, give back `ReadReg(RHR)` when it is set, and -1 when it is not.

### RHR loaded twice

```c
  // has a byte come in?
  if(ReadReg(LSR) & 0x01){
    // yes: take it
    ReadReg(RHR);
    return ReadReg(RHR);
  } else {
    return -1;
  }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right here. But each load of RHR takes a byte, so load it only once, in the `return`, after the test of LSR. (general)

