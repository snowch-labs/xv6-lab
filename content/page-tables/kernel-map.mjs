// SPDX-License-Identifier: MIT
// Lesson 8.4: the kernel's own page table maps the devices' registers and all of RAM at the addresses
// that they have in the machine. Parts of kvmmake() in kernel/vm.c.

const DEVICES = `  // uart registers
  kvmmap(kpgtbl, UART0, UART0, PGSIZE, PTE_R | PTE_W);

  // virtio mmio disk interface
  kvmmap(kpgtbl, VIRTIO0, VIRTIO0, PGSIZE, PTE_R | PTE_W);
`;
const RAM = `  // map kernel data and the physical RAM we'll make use of.
  kvmmap(kpgtbl, (uint64)etext, (uint64)etext, PHYSTOP-(uint64)etext, PTE_R | PTE_W);
`;

export default {
  id: 'kernel-map',
  title: 'The kernel\u2019s own page table',
  objective: 'Say what the kernel\u2019s page table maps, and why.',
  intro: [
    'The kernel uses a page table too: `kernel_pagetable`, which `kvmmake()` in `kernel/vm.c` makes as xv6 starts. Most of its `kvmmap()` calls map a range of addresses to the same addresses in the machine: the registers of each device that the kernel drives, the kernel\u2019s code, and the RAM.',
    'These lines are part of `kvmmake()`. One `kvmmap()` is gone: the one for the registers of the disk, at `VIRTIO0`, which is 0x10001000.',
    {strong: 'The C here:', text: '`kvmmap(kpgtbl, va, pa, size, perm)` maps `size` bytes from `va` to `pa`, with the bits in `perm`. `PTE_R | PTE_W` has both R and W.'},
  ],
  focus: [5],
  program: `  // the serial port's registers
  kvmmap(kpgtbl, UART0, UART0,
         PGSIZE, PTE_R | PTE_W);

  // the disk's registers: gone
`,
  kernel: {file: 'kernel/vm.c', from: DEVICES, commands: ['echo hi'], limit: 100},
  output: true,
  question: {
    text: 'xv6 starts with this page table, and reads `/init` from the disk. What happens?',
    choices: [
      {value: 'A', label: 'It starts as before, and `echo hi` shows `hi`',
        mistake: 'The kernel reaches a device at its physical address, without its page table',
        head: 'You chose A, but the kernel stopped.',
        text: 'Once its page table is on, the kernel too uses every address through it, also the address of a device\u2019s register. This one was not mapped.'},
      {value: 'B', label: 'It stops with a panic the first time it uses a register of the disk', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The kernel uses every address through its page table, also a device\u2019s, and the disk\u2019s registers were not in it.'},
      {value: 'C', label: 'It starts, but `/init` cannot be read, so it waits for ever',
        mistake: 'A missing mapping makes a device fail quietly',
        head: 'You chose C, but the kernel stopped at once.',
        text: 'The processor refused the kernel\u2019s first use of a register of the disk, and the kernel stopped with a panic.'},
    ],
    none: {head: 'The kernel stopped with a panic, at an address of the disk.',
      text: 'The kernel uses every address through its page table, also a device\u2019s, and the disk\u2019s registers were not in it.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output.',
  why: [
    'The kernel stopped in `virtio_disk_init()`, which reads the disk\u2019s first register as xv6 starts. `scause` 0xd is a load that the page table does not allow, and `stval` is the address: 0x10001000, `VIRTIO0`.',
    'Once `kvminithart()` has put `kernel_pagetable` into the register `satp`, every address that the kernel uses goes through it. The registers of each device that the kernel drives are at fixed physical addresses, so the kernel maps them at the same addresses, with R and W, but not X or U.',
    'The RAM is mapped the same way, from `KERNBASE`, 0x80000000, to `PHYSTOP`. So in the kernel, a physical address that a walk finds is also an address that the kernel can use. That is how `copyout()` writes into a program\u2019s page, in lesson {copy}. Two kinds of page are mapped at other addresses as well: the trampoline, at `TRAMPOLINE` (lesson {trampoline}), and each process\u2019s kernel stack, high up, with an unmapped page below it.',
  ],
  tries: ['Add the disk\u2019s line again below line 5, as `kvmmap(kpgtbl, VIRTIO0, VIRTIO0,` and `PGSIZE, PTE_R | PTE_W);` on two lines, and run it to see the shell come back.'],
  takeaway: 'The kernel uses its own page table too. It maps the registers of each device that it drives, and all the RAM, at the addresses that they have in the machine, so that a physical address of RAM is also an address that the kernel can use.',
  fix: {
    lang: 'c',
    focus: [3, 4, 5, 6, 7],
    goal: ['These lines map the RAM after the kernel\u2019s code, which ends at `etext`. The kernel gives out pages from all of the RAM, up to `PHYSTOP`, but these lines map it only up to `KERNBASE + 0x800000`, 8 MB above its start. xv6 stops as it starts. Mend the size, so that the page can type `echo hi` at the shell, and Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`(uint64)etext` is the address where the kernel\u2019s code ends, as a number.'}],
    program: `  // the kernel's data, and
  // the RAM it gives out
  kvmmap(kpgtbl, (uint64)etext,
         (uint64)etext,
         KERNBASE + 0x800000
           - (uint64)etext,
         PTE_R | PTE_W);
`,
    lab: {file: 'kernel/vm.c', from: RAM, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/vm.c', source: String.raw`\bPHYSTOP\s*-\s*\(\s*uint64\s*\)\s*etext\b`, text: 'Output is right, but the size should make the mapping end where the RAM ends, at `PHYSTOP`: `PHYSTOP - (uint64)etext`.'},
      ],
      hints: [
        {stage: 'panic', where: '^kalloc', file: 'kernel/vm.c', source: String.raw`KERNBASE\s*\+\s*0x800000`, text: 'The kernel stopped in `kalloc()`, which takes free pages from the top of the RAM first. `stval` shows the address: above the end of this mapping, so the kernel could not use it. Map the RAM up to where it ends, `PHYSTOP`.',
          more: 'The size is `PHYSTOP - (uint64)etext`: from the end of the code to the end of the RAM.'},
        {stage: 'panic', where: '^kalloc', text: 'The kernel stopped in `kalloc()`, at an address that `stval` shows: RAM that this mapping does not cover. Does it run from `etext` to `PHYSTOP`?'},
        {stage: 'panic', text: 'It happened as xv6 started. Does the mapping start at `etext`, for both addresses, and is its size `PHYSTOP - (uint64)etext`?'},
        {stage: 'boot', text: 'It did not reach the shell. Does the mapping run from `etext` to `PHYSTOP`, with `PTE_R | PTE_W`?'},
      ]},
    solution: {change: [['         KERNBASE + 0x800000\n           - (uint64)etext,\n', '         PHYSTOP - (uint64)etext,\n']],
      why: 'The kernel uses every page of the RAM, up to `PHYSTOP`, through its page table, so the mapping must reach that far.'},
    pass: 'The kernel\u2019s page table maps all the RAM it gives out.',
  },
};
