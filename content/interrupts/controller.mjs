// SPDX-License-Identifier: MIT
// Lesson 10.2: the interrupt controller names the device. Every device's interrupt comes in with the
// same scause; plic_claim() gives the device's number. The PLIC passes on only the devices whose bit
// is set in its enable register.
import {CLAIM, ENABLE} from './parts.mjs';

// The fix: the enable bits, as given.
const given = `  // let the serial port (10)
  // and the disk (1) interrupt
  *(uint32*)PLIC_SENABLE(hart) =
    UART0_IRQ | VIRTIO0_IRQ;
`;
// The enable word of plicinithart() in kernel/plic.c, from its `=` to its `;`.
const WORD = String.raw`\bPLIC_SENABLE\s*\(\s*hart\s*\)\s*=([^;]*);`;
// A word without a bit for the device `name` (number `n`): no `1 << name` or `1 << n` in it.
const lacks = (name, n) => WORD.replace('([^;]*)', String.raw`(?![^;]*\b1\s*<<\s*\(?\s*(?:${name}|${n})\b)([^;]*)`);

export default {
  id: 'controller',
  title: 'Which device?',
  objective: 'Say how the kernel learns which device interrupted.',
  intro: [
    'The timer is not the only one that interrupts the kernel. A device does it too, when it has something to say: the serial port, when a key comes in or a byte has gone out, and the disk, when it has done a request. All of them come to `devintr()` in `kernel/trap.c`.',
    'These lines are in `devintr()`, where it handles a device\u2019s interrupt. Line 1 asks the interrupt controller, the PLIC, for a number. The new lines 2 to 8 print `scause` and that number the first time each number comes. They print only once for each, because printing sends bytes, and each byte sent makes the serial port interrupt again.',
    {strong: 'The C here:', text: '`static char seen[64]` is one array that stays from call to call, and starts as zeros. `!seen[irq]` is true while `seen[irq]` is 0.'},
  ],
  focus: [1],
  program: `    int irq = plic_claim();
    // once for each number
    static char seen[64];
    if(irq && !seen[irq]){
      seen[irq] = 1;
      printf("%p irq %d\\n",
             r_scause(), irq);
    }
`,
  kernel: {file: 'kernel/trap.c', from: CLAIM, commands: [], limit: 100, boot: true},
  output: true,
  question: {
    text: 'As xv6 starts, two devices interrupt: the serial port and the disk. What will the two lines show?',
    choices: [
      {value: 'A', label: 'Two different `scause` numbers: the processor gives each device its own cause',
        mistake: '`scause` names the device',
        head: 'You chose A, but `scause` was the same twice.',
        text: '`scause` 0x8000000000000009 only says that some device interrupted. The number from the PLIC says which.'},
      {value: 'B', label: 'The same `irq` twice: there is one interrupt for all devices, so the kernel must then ask each device',
        mistake: 'The kernel finds the device by asking each one',
        head: 'You chose B, but the numbers differ: 10, then 1.',
        text: 'The PLIC knows which device asked. `plic_claim()` gives its number, so the kernel asks no device.'},
      {value: 'C', output: '0x8000000000000009 irq 10\n0x8000000000000009 irq 1', right: true,
        head: 'You chose C. Your guess is right.',
        text: '`scause` is the same for every device. The number from the PLIC says which device it was: 10, then 1.'},
    ],
    none: {head: '`scause` was the same twice, and the numbers were 10, then 1.',
      text: '`scause` is the same for every device. The number from the PLIC says which device it was.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output.',
  why: [
    '`scause` 0x8000000000000009: the top bit says that it is an interrupt, and 9 that it came from outside the processor. The processor has one such cause for all devices, so `scause` cannot say which.',
    'The devices are wired to the PLIC, the interrupt controller, and the PLIC to the processor. `plic_claim()` reads the PLIC\u2019s claim register, which gives the number of the device that asked: 10 is the serial port, `UART0_IRQ`, and 1 the disk, `VIRTIO0_IRQ`. The next lines of `devintr()` call that device\u2019s code: `uartintr()` or `virtio_disk_intr()`. Then `plic_complete(irq)` tells the PLIC that the device may interrupt again.',
    '10 came first: as soon as interrupts were on, the serial port said that it had sent the bytes of xv6\u2019s first lines, and could take more. 1 came when the disk had done the first request: a read of block 1, as `fsinit()` starts the file system. Then the first process printed `init: starting sh`.',
    'The PLIC passes on only the devices that the kernel let in. `plicinithart()` in `kernel/plic.c` sets one bit for each in the PLIC\u2019s enable register: bit 10 for the serial port, bit 1 for the disk.',
  ],
  tries: ['Change line 4 to `if(irq == 1){`, so that every interrupt of the disk prints. Guess first: how many lines show as xv6 starts?'],
  takeaway: 'Every interrupt of a device behind the PLIC comes in with the same `scause`. The interrupt controller, the PLIC, says which device it was: `plic_claim()` gives its number, and the kernel calls the code of that device.',
  fix: {
    lang: 'c',
    focus: [3, 4],
    goal: ['These lines of `plicinithart()` tell the PLIC which devices may interrupt this processor: one bit for each device, at its number, in the enable register. With them, xv6 starts, but `echo hi` never ends. Mend them, so that both devices can interrupt. Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`1 << 10` is a 1 moved 10 places to the left: the number with only bit 10 set. `|` joins the bits of two numbers.'}],
    program: given,
    lab: {file: 'kernel/plic.c', from: ENABLE, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/plic.c', source: WORD.replace('([^;]*)', String.raw`(?=[^;]*\b1\s*<<\s*\(?\s*(?:UART0_IRQ|10)\b)(?=[^;]*\b1\s*<<\s*\(?\s*(?:VIRTIO0_IRQ|1)\b)([^;]*)`), text: 'Output is right. Still, give the PLIC each device\u2019s bit with a shift, as xv6 does: `(1 << UART0_IRQ) | (1 << VIRTIO0_IRQ)`, so that the line says which devices it lets in.'},
      ],
      hints: [
        {stage: 'endless', file: 'kernel/plic.c', source: WORD.replace('([^;]*)', String.raw`\s*\(?\s*UART0_IRQ\s*\|\s*VIRTIO0_IRQ\s*\)?\s*`), text: 'The page typed it, but the serial port\u2019s interrupt never reached the kernel, so `uartintr()` never took the keys. `UART0_IRQ | VIRTIO0_IRQ` is 10 | 1, which is 11: bits 0, 1 and 3. The disk\u2019s bit 1 is there by chance. Which bit is the serial port\u2019s?',
          more: 'The serial port\u2019s bit is bit 10: `1 << UART0_IRQ`. Join it to the disk\u2019s, `1 << VIRTIO0_IRQ`, with `|`.'},
        {stage: 'endless', file: 'kernel/plic.c', source: lacks('UART0_IRQ', 10), text: 'The page typed it, but the serial port\u2019s interrupt never reached the kernel: its bit, bit 10, is not set. Set it with `1 << UART0_IRQ`, and join it to the disk\u2019s with `|`.'},
        {stage: 'endless', text: 'The page typed it, but the serial port\u2019s interrupt never reached the kernel. Set bit 10, `1 << UART0_IRQ`, and bit 1, `1 << VIRTIO0_IRQ`, and nothing else.'},
        {stage: 'boot', file: 'kernel/plic.c', source: lacks('VIRTIO0_IRQ', 1), text: 'It did not reach the shell: the first disk read never ended, because the disk\u2019s interrupt does not reach the kernel. Its bit is bit 1: `1 << VIRTIO0_IRQ`.'},
        {stage: 'boot', text: 'It did not reach the shell. Set bit 10, `1 << UART0_IRQ`, and bit 1, `1 << VIRTIO0_IRQ`.'},
        {stage: 'panic', text: 'The kernel stopped. Change only the value after `=`: `(1 << UART0_IRQ) | (1 << VIRTIO0_IRQ)`.'},
      ]},
    solution: {change: [['    UART0_IRQ | VIRTIO0_IRQ;\n', '    (1 << UART0_IRQ) |\n    (1 << VIRTIO0_IRQ);\n']],
      why: 'Each device has one bit, at its number, so the serial port is `1 << UART0_IRQ` and the disk `1 << VIRTIO0_IRQ`.'},
    pass: 'Bits 10 and 1 are set, so the PLIC passes on both the serial port and the disk.',
  },
};
