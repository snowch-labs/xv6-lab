<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
    int irq = plic_claim();
    // once for each number
    static char seen[64];
    if(irq && !seen[irq]){
      seen[irq] = 1;
      printf("%p irq %d\n",
             r_scause(), irq);
    }
```

- Output: `"0x8000000000000009 irq 10\n0x8000000000000009 irq 1\ninit: starting sh\n"` · The kernel started, and the program ran. The shell came back.
- Request: `8156734d9521d7e4621a00333644061a8d984f03a800fe290b3b03fc62c27f7c`

### the program to fix, unchanged

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    UART0_IRQ | VIRTIO0_IRQ;
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. The page typed it, but the serial port’s interrupt never reached the kernel, so `uartintr()` never took the keys. `UART0_IRQ | VIRTIO0_IRQ` is 10 | 1, which is 11: bits 0, 1 and 3. The disk’s bit 1 is there by chance. Which bit is the serial port’s?

### the answer

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << UART0_IRQ) |
    (1 << VIRTIO0_IRQ);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.

### line 1 deleted

```c
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << UART0_IRQ) |
    (1 << VIRTIO0_IRQ);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.

### line 2 deleted

```c
  // let the serial port (10)
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << UART0_IRQ) |
    (1 << VIRTIO0_IRQ);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.

### line 3 deleted

```c
  // let the serial port (10)
  // and the disk (1) interrupt
    (1 << UART0_IRQ) |
    (1 << VIRTIO0_IRQ);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell. Set bit 10, `1 << UART0_IRQ`, and bit 1, `1 << VIRTIO0_IRQ`.

### line 1 twice

```c
  // let the serial port (10)
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << UART0_IRQ) |
    (1 << VIRTIO0_IRQ);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.

### line 2 twice

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << UART0_IRQ) |
    (1 << VIRTIO0_IRQ);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.

### line 3 twice

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << UART0_IRQ) |
    (1 << VIRTIO0_IRQ);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.

### lines 1 and 2 swapped

```c
  // and the disk (1) interrupt
  // let the serial port (10)
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << UART0_IRQ) |
    (1 << VIRTIO0_IRQ);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.

### lines 2 and 3 swapped

```c
  // let the serial port (10)
  *(uint32*)PLIC_SENABLE(hart) =
  // and the disk (1) interrupt
    (1 << UART0_IRQ) |
    (1 << VIRTIO0_IRQ);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.

### only the serial port

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << UART0_IRQ);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: the first disk read never ended, because the disk’s interrupt does not reach the kernel. Its bit is bit 1: `1 << VIRTIO0_IRQ`.

### only the disk

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << VIRTIO0_IRQ);
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. The page typed it, but the serial port’s interrupt never reached the kernel: its bit, bit 10, is not set. Set it with `1 << UART0_IRQ`, and join it to the disk’s with `|`.

### numbers

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << 10) | (1 << 1);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.

### hex

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    0x402;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right. Still, give the PLIC each device’s bit with a shift, as xv6 does: `(1 << UART0_IRQ) | (1 << VIRTIO0_IRQ)`, so that the line says which devices it lets in. (general)

### every bit

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    0xffffffff;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right. Still, give the PLIC each device’s bit with a shift, as xv6 does: `(1 << UART0_IRQ) | (1 << VIRTIO0_IRQ)`, so that the line says which devices it lets in. (general)

### + for |

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << UART0_IRQ) +
    (1 << VIRTIO0_IRQ);
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.

### shift by one too many

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << (UART0_IRQ + 1)) |
    (1 << VIRTIO0_IRQ);
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. The page typed it, but the serial port’s interrupt never reached the kernel. Set bit 10, `1 << UART0_IRQ`, and bit 1, `1 << VIRTIO0_IRQ`, and nothing else.

### without brackets

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    1 << UART0_IRQ | 1 << VIRTIO0_IRQ;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.

### the disk shift left out

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    (1 << UART0_IRQ) |
    VIRTIO0_IRQ;
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell: the first disk read never ended, because the disk’s interrupt does not reach the kernel. Its bit is bit 1: `1 << VIRTIO0_IRQ`.

### the serial port shift left out

```c
  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    UART0_IRQ |
    (1 << VIRTIO0_IRQ);
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. The page typed it, but the serial port’s interrupt never reached the kernel: its bit, bit 10, is not set. Set it with `1 << UART0_IRQ`, and join it to the disk’s with `|`.

