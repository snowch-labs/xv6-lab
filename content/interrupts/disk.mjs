// SPDX-License-Identifier: MIT
// Lesson 10.6: descriptors tell the disk which memory to use, and an interrupt says it is done. The
// disk writes a block into b->data itself; the process sleeps until virtio_disk_intr() wakes it.
import {WAIT, DATA} from './parts.mjs';

// The fix: the descriptor of the data, without the flag that says which way the bytes go.
const given = `  // the data: BSIZE bytes
  // at b->data
  disk.desc[idx[1]].addr =
    (uint64) b->data;
  disk.desc[idx[1]].len = BSIZE;
  disk.desc[idx[1]].flags = 0;
  disk.desc[idx[1]].flags |=
    VRING_DESC_F_NEXT;
  disk.desc[idx[1]].next =
    idx[2];
`;
// The flags of the data's descriptor depend on `write`: an `if` on it, or a `?:`.
const BY_WRITE = String.raw`(?:\bif\s*\(\s*!?\s*write\s*\)|\bwrite\s*\?|\bwrite\s*[!=]=|[!=]=\s*write\b)`;

export default {
  id: 'disk',
  title: 'A disk request',
  objective: 'Say how the disk learns where a block goes in memory, and how the process that asked learns that it is done.',
  intro: [
    'To read a block, `virtio_disk_rw()` in `kernel/virtio_disk.c` fills in three descriptors for the disk: what to do and where on the disk, the memory for the data, and one byte for the disk\u2019s answer. It tells the disk, with a store to one of its registers, and waits. The descriptors are in a table in memory, `disk.desc`, and `idx[1]` is the number of the one for the data.',
    'These lines are where `virtio_disk_rw()` waits. The new lines print, for block 1, the address in the data\u2019s descriptor, the address of the buffer `b->data`, and its first byte; then, after the wait, that byte again.',
    {strong: 'The C here:', text: '`b` points to a buffer of the kernel: `b->blockno` is the number of its block, and `b->data` its 1024 bytes.'},
  ],
  focus: [1, 9],
  program: `  if(b->blockno == 1)
    printf("%p %p %d\\n",
      disk.desc[idx[1]].addr,
      b->data, b->data[0]);
  // wait for the interrupt
  while(b->disk == 1)
    sleep(b, &disk.vdisk_lock);
  if(b->blockno == 1)
    printf("%d\\n", b->data[0]);
`,
  kernel: {file: 'kernel/virtio_disk.c', from: WAIT, commands: [], limit: 100, boot: true},
  output: true,
  question: {
    text: 'As xv6 starts, it reads block 1, the first block of the file system. On the disk, its first byte is 64. No line here copies a byte into `b->data`. What will line 9 print?',
    choices: [
      {value: 'A', label: '0: the kernel still has to copy the block out of a register of the disk, as `uartgetc()` takes each byte from RHR',
        mistake: 'The kernel moves every byte of a device itself',
        head: 'You chose A, but line 9 printed 64.',
        text: 'Nothing here copied a byte. The disk wrote the block into `b->data` itself, at the address in the descriptor.'},
      {value: 'B', label: '64, as line 2 does: the disk read the block as soon as it was told',
        mistake: 'A device does its work at once',
        head: 'You chose B, but line 2 printed 0.',
        text: 'When line 2 ran, the disk had not done the read yet. The process slept until the disk said that it was done.'},
      {value: 'C', label: '64, while line 2 printed 0: the disk wrote the block into `b->data` while the process waited', right: true,
        head: 'You chose C. Your guess is right.',
        text: 'The disk wrote the block into `b->data` itself, at the address in the descriptor, and then said that it was done.'},
    ],
    none: {head: 'Line 2 printed 0 as the first byte, and line 9 printed 64.',
      text: 'The disk wrote the block into `b->data` itself, at the address in the descriptor, and then said that it was done.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines and starts it. Then read Output.',
  why: [
    'The two addresses on the first line are the same: the descriptor of the data holds the address of `b->data`, and its length, 1024. The disk writes the block there itself, straight into memory. No line of the kernel copies it.',
    'One request is three descriptors, joined by their `next`: the first says read or write, and the place on the disk; the second is the data; the third is one byte where the disk writes 0 when it is done. A descriptor with the flag `VRING_DESC_F_WRITE` is memory that the disk writes; without it, memory that the disk reads.',
    'The disk takes time, so the process sleeps (line 7) until `b->disk` is 0. When the disk is done, it interrupts: irq 1 (lesson {controller}). `virtio_disk_intr()` sets `b->disk = 0` and wakes the process. Then line 9 printed 64, the first byte of block 1. Block 1 starts with 0x10203040, the number that marks an xv6 file system, and its first byte is 0x40, 64.',
  ],
  tries: ['Change both tests to `b->blockno == 2`. Guess first: will the address be the same as before?'],
  takeaway: 'The kernel tells the disk, with descriptors, which memory to read or write, and the disk moves the bytes itself. The process that asked sleeps, and the disk\u2019s interrupt says that the request is done.',
  fix: {
    lang: 'c',
    focus: [6],
    goal: ['These lines of `virtio_disk_rw()` fill in the descriptor of the data, for a read and for a write: `write` is 1 for a write, and 0 for a read. With them, xv6 stops with `panic: invalid file system` as it starts. Mend them, so that the page can type `echo hi` at its shell. Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`flags |= VRING_DESC_F_NEXT` adds the bit that says that another descriptor follows, and keeps the bits that `flags` has.'}],
    program: given,
    lab: {file: 'kernel/virtio_disk.c', from: DATA, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/virtio_disk.c', source: String.raw`\bdisk\s*\.\s*desc\s*\[\s*idx\s*\[\s*1\s*\]\s*\]\s*\.\s*len\b[^]*?${BY_WRITE}[^]*?(?:\bVRING_DESC_F_WRITE\b|\b2\b)[^]*?\bdisk\s*\.\s*desc\s*\[\s*idx\s*\[\s*1\s*\]\s*\]\s*\.\s*next\b`, text: 'Output is right. But a write must not have `VRING_DESC_F_WRITE`: for a write, the disk reads `b->data`. Set it only when `write` is 0.'},
      ],
      hints: [
        {stage: 'panic', message: 'invalid file system', file: 'kernel/virtio_disk.c', source: String.raw`(?<![^])(?![^]*\bdisk\s*\.\s*desc\s*\[\s*idx\s*\[\s*1\s*\]\s*\][^;]*\bVRING_DESC_F_WRITE\b)`, text: '`fsinit()` read block 1, and found no xv6 file system in `b->data`. The data\u2019s descriptor never has `VRING_DESC_F_WRITE`, so for a read too the disk took the bytes in `b->data` and wrote them to the disk, the wrong way.',
          more: 'For a read, the disk must write `b->data`: `flags = VRING_DESC_F_WRITE` when `write` is 0, and `flags = 0` when it is 1.'},
        {stage: 'panic', file: 'kernel/virtio_disk.c', source: String.raw`\bif\s*\(\s*write\s*\)\s*disk\s*\.\s*desc\s*\[\s*idx\s*\[\s*1\s*\]\s*\]\s*\.\s*flags\s*=\s*VRING_DESC_F_WRITE\b`, text: 'The kernel stopped as it started. `VRING_DESC_F_WRITE` is on the write\u2019s side: with it, the disk writes `b->data`, which is what a read needs. For a write, the disk reads `b->data`: 0.'},
        {stage: 'panic', text: 'The kernel stopped as it started. Keep the address, `b->data`, and the length, `BSIZE`, as they were. For a read, the data\u2019s descriptor needs `VRING_DESC_F_WRITE`, and for a write 0; then `|=` adds `VRING_DESC_F_NEXT` to both.'},
        {stage: 'boot', text: 'It did not reach the shell. Keep the address, the length, `VRING_DESC_F_NEXT` and `next` as they were, and set `VRING_DESC_F_WRITE` only for a read.'},
        {stage: 'endless', text: 'Set `VRING_DESC_F_WRITE` only for a read, and keep the other lines as they were.'},
      ]},
    solution: {change: [['  disk.desc[idx[1]].flags = 0;\n', '  if(write) // the disk reads\n    disk.desc[idx[1]].flags = 0;\n  else // the disk writes\n    disk.desc[idx[1]].flags =\n      VRING_DESC_F_WRITE;\n']],
      why: 'For a read the disk writes the block into `b->data`, so the descriptor needs `VRING_DESC_F_WRITE`; for a write it reads `b->data`, and needs 0.'},
    pass: 'A read lets the disk write `b->data`, and a write lets it read `b->data`.',
  },
};
