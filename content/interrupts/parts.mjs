// SPDX-License-Identifier: MIT
// What the kernel lessons of Chapter 10 share: xv6's lines that a lesson's part stands in for, and
// the user program that calls into them. The course's copy is the same code in lines of at most 33
// characters, with shorter comments.
import {c} from '../traps/parts.mjs';

// In sys_uptime() in kernel/sysproc.c: the examples of 10.1 and 10.3 stand in for these lines, and
// the program `up` calls uptime() to run them.
export const UPTIME = '  acquire(&tickslock);\n  xticks = ticks;\n  release(&tickslock);\n';
export const up = c('  uptime();\n');

// The body of sys_sleep() in kernel/sysproc.c, after its argument: wait until n ticks have passed.
export const SLEEP = `  acquire(&tickslock);
  ticks0 = ticks;
  while(ticks - ticks0 < n){
    if(myproc()->killed){
      release(&tickslock);
      return -1;
    }
    sleep(&ticks, &tickslock);
  }
  release(&tickslock);
`;

// In devintr() in kernel/trap.c: the interrupt controller says which device interrupted.
export const CLAIM = '    int irq = plic_claim();\n';

// In plicinithart() in kernel/plic.c: the devices that may interrupt this processor.
export const ENABLE = '  *(uint32*)PLIC_SENABLE(hart)= (1 << UART0_IRQ) | (1 << VIRTIO0_IRQ);\n';

// The body of uartgetc() in kernel/uart.c: the byte that has come in, or -1.
export const GETC = `  if(ReadReg(LSR) & 0x01){
    // input data is ready.
    return ReadReg(RHR);
  } else {
    return -1;
  }
`;

// The loop of uartputc() in kernel/uart.c: a byte goes into the ring, once there is room.
export const PUTC = `  while(1){
    if(uart_tx_w == uart_tx_r + UART_TX_BUF_SIZE){
      // buffer is full.
      // wait for uartstart() to open up space in the buffer.
      sleep(&uart_tx_r, &uart_tx_lock);
    } else {
      uart_tx_buf[uart_tx_w % UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
    }
  }
`;
// Its else branch.
export const PUT = `      uart_tx_buf[uart_tx_w % UART_TX_BUF_SIZE] = c;
      uart_tx_w += 1;
      uartstart();
      release(&uart_tx_lock);
      return;
`;

// In consoleintr() in kernel/console.c: Backspace takes back the last key of the line.
export const BACKSPACE = `  case C('H'): // Backspace
  case '\\x7f':
    if(cons.e != cons.w){
      cons.e--;
      consputc(BACKSPACE);
    }
    break;
`;
// And at Enter, the line becomes readable.
export const WAKE = `      if(c == '\\n' || c == C('D') || cons.e == cons.r+INPUT_BUF){
        // wake up consoleread() if a whole line (or end-of-file)
        // has arrived.
        cons.w = cons.e;
        wakeup(&cons.r);
      }
`;

// In virtio_disk_rw() in kernel/virtio_disk.c: the process waits for the disk's interrupt.
export const WAIT = `  // Wait for virtio_disk_intr() to say request has finished.
  while(b->disk == 1) {
    sleep(b, &disk.vdisk_lock);
  }
`;
// And the descriptor of the data: where the disk reads or writes the block.
export const DATA = `  disk.desc[idx[1]].addr = (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  if(write)
    disk.desc[idx[1]].flags = 0; // device reads b->data
  else
    disk.desc[idx[1]].flags = VRING_DESC_F_WRITE; // device writes b->data
  disk.desc[idx[1]].flags |= VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next = idx[2];
`;
