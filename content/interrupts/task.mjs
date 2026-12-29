// SPDX-License-Identifier: MIT
// The task of Chapter 10: finish the disk driver. The body of virtio_disk_intr() in
// kernel/virtio_disk.c, between its acquire and its release, is taken out for the learner to write: tell
// the disk that its interrupt was seen, and finish each request that it has done. Our own task, not
// one of MIT's.

// virtio_disk_intr() in kernel/virtio_disk.c, between acquire() and release().
const INTR = `  // the device won't raise another interrupt until we tell it
  // we've seen this interrupt, which the following line does.
  // this may race with the device writing new entries to
  // the "used" ring, in which case we may process the new
  // completion entries in this interrupt, and have nothing to do
  // in the next interrupt, which is harmless.
  *R(VIRTIO_MMIO_INTERRUPT_ACK) = *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;

  __sync_synchronize();

  // the device increments disk.used->idx when it
  // adds an entry to the used ring.

  while(disk.used_idx != disk.used->idx){
    __sync_synchronize();
    int id = disk.used->ring[disk.used_idx % NUM].id;

    if(disk.info[id].status != 0)
      panic("virtio_disk_intr status");

    struct buf *b = disk.info[id].b;
    b->disk = 0;   // disk is done with buf
    wakeup(b);

    disk.used_idx += 1;
  }
`;
const GIVEN = `  // Tell the disk that its interrupt was seen. Then finish
  // each request that it has done.
`;
const ANSWER = `  // the disk interrupts again only once it is told
  *R(VIRTIO_MMIO_INTERRUPT_ACK) =
    *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;
  __sync_synchronize();

  // each request that the disk has done
  while(disk.used_idx != disk.used->idx){
    int id = disk.used->ring[disk.used_idx % NUM].id;
    if(disk.info[id].status != 0)
      panic("virtio_disk_intr status");
    struct buf *b = disk.info[id].b;
    b->disk = 0;
    wakeup(b);
    disk.used_idx += 1;
  }
`;
// The body as the learner has it: from the function's own `{` to the `}` that starts a line.
const IN = String.raw`(?:(?!\n\})[^])*`;
const START = String.raw`\bvirtio_disk_intr\s*\(\s*(?:void\s*)?\)\s*\{`;
const BODY = START + IN;
// A body without `code`, a pattern: it is nowhere between the function's `{` and its `}`.
const lacks = code => String.raw`${START}(?!${IN}${code})`;
// The parts of the answer, as patterns.
const ACK = String.raw`\bR\s*\(\s*VIRTIO_MMIO_INTERRUPT_ACK\s*\)\s*=(?!=)`;
const DONE = String.raw`->\s*disk\s*=\s*0\s*;`;
const WAKE = String.raw`\bwakeup\s*\(`;
const NEXT = String.raw`(?:\bdisk\s*\.\s*used_idx\s*(?:\+=\s*1\b|\+\+|=\s*disk\s*\.\s*used_idx\s*\+\s*1\b)|\+\+\s*disk\s*\.\s*used_idx\b)`;
const LOOP = String.raw`\b(?:while|for)\s*\(`;

export default {
  id: 'task',
  title: 'Finish the disk driver',
  objective: 'Write the part of the disk driver that runs at the disk\u2019s interrupt: say that it was seen, and finish each request that the disk has done.',
  intro: [
    'In this chapter you followed interrupts from the timer, the serial port and the disk, through the interrupt controller, to the code of each device: its registers, its rings, and the process that waits. Here you write that code for the disk.',
    '`virtio_disk_rw()` sends the disk a request, and sleeps until `b->disk` is 0 (lesson {disk}). `virtio_disk_intr()` in `kernel/virtio_disk.c` runs when the disk interrupts, and has lost its lines. Without them, no request ends.',
  ],
  lab: {
    goal: [
      'Write the body of `virtio_disk_intr()`, between its `acquire()` and its `release()`:',
      {list: [
        'tell the disk that the kernel has seen its interrupt, or it never interrupts again: load its register `VIRTIO_MMIO_INTERRUPT_STATUS`, which says why it interrupted, and store those bits, `& 0x3`, into its register `VIRTIO_MMIO_INTERRUPT_ACK` (lesson {register}). `*R(x)` is the disk\u2019s register `x`;',
        'then finish each request that the disk has done. The disk keeps a ring of them, the used ring: `disk.used->idx` counts the requests that it has done, and `disk.used_idx` the ones that the kernel has finished. Like the counters of lesson {ring}, both only grow, and `% NUM` turns a count into a place in the ring, of `NUM` places;',
        'for each one: `disk.used->ring[disk.used_idx % NUM].id` is the number of its first descriptor, and `disk.info[id]` holds its answer byte, `status`, and its buffer, `b`. If `status` is not 0, the disk failed: call `panic("virtio_disk_intr status")`. Otherwise mark the buffer done, `b->disk = 0`, wake the process that waits for it, `wakeup(b)`, and add 1 to `disk.used_idx`.',
      ]},
      'The page builds your kernel, starts it, and types three commands: one writes a file, one reads it, and one reads all of `README`. It should show this:',
      {code: '$ echo hi > f\n$ cat f\nhi\n$ wc README\n45 295 2059 README'},
      {strong: 'The C here:', text: '`__sync_synchronize()` makes the processor finish every load and store before it and start none after it: put it after the store to ACK, as xv6 does, so that the disk\u2019s writes to the used ring are seen. `struct buf *b = disk.info[id].b;` keeps the buffer\u2019s address in `b`.'},
    ],
    files: ['kernel/virtio_disk.c'],
    start: {'kernel/virtio_disk.c': [[INTR, GIVEN]]},
    commands: ['echo hi > f', 'cat f', 'wc README'],
    expect: ['', 'hi', '45 295 2059 README'],
    limit: 100,
    require: [
      {file: 'kernel/virtio_disk.c', source: String.raw`${BODY}${LOOP}`, text: 'Output is right, because here the disk does one request at a time. It can finish more than one before it interrupts, so go through them with a loop: `while(disk.used_idx != disk.used->idx)`.'},
      {file: 'kernel/virtio_disk.c', source: String.raw`${BODY}\bused\s*->\s*ring\s*\[\s*disk\s*\.\s*used_idx\s*(?:%\s*(?:NUM|8)|&\s*(?:\(\s*NUM\s*-\s*1\s*\)|7))\s*\]`, text: 'Output is right, because here the first descriptor of a request is always the same. But the next request to finish is the one at the kernel\u2019s own count, `disk.used_idx`, and the used ring has `NUM` places: read `disk.used->ring[disk.used_idx % NUM]`.'},
      {file: 'kernel/virtio_disk.c', source: String.raw`${BODY}${NEXT}`, text: 'Output is right here. But the kernel keeps its own count of finished requests, `disk.used_idx`, and leaves the disk\u2019s, `disk.used->idx`, alone: add 1 to `disk.used_idx` for each request.'},
      {file: 'kernel/virtio_disk.c', source: String.raw`${BODY}\b(?:int|uint|uint16|uint32)\s+(\w+)\s*=\s*disk\s*\.\s*used\s*->\s*ring\s*\[[^\]]*\]\s*\.\s*id\s*;${IN}\bdisk\s*\.\s*info\s*\[\s*\1\s*\]\s*\.\s*b\b`, text: 'Output is right, because here the first descriptor of a request is always 0. But each request has its own buffer: keep the number from the used ring in `id`, `int id = disk.used->ring[disk.used_idx % NUM].id;`, and take `disk.info[id].b`.'},
      {file: 'kernel/virtio_disk.c', source: String.raw`${BODY}${ACK}\s*\*\s*R\s*\(\s*VIRTIO_MMIO_INTERRUPT_STATUS\s*\)`, text: 'Output is right, because this disk sets only bit 0. Still, acknowledge exactly what the disk says, as xv6 does: `*R(VIRTIO_MMIO_INTERRUPT_ACK) = *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;`.'},
      {file: 'kernel/virtio_disk.c', source: String.raw`${BODY}${ACK}${IN}${LOOP}`, text: 'Output is right here. But acknowledge first, before the loop: a request that the disk finishes after the loop and before the acknowledgement would raise no interrupt of its own, and its process would sleep for ever.'},
      {file: 'kernel/virtio_disk.c', source: String.raw`${START}(?!(?:(?!\bused\s*->\s*ring\b)(?!\n\})[^])*${NEXT}\s*;)`, text: 'Output is right, because here every request\u2019s first descriptor is 0. But `disk.used_idx` must still point at the request that you finish: read the ring at `disk.used_idx % NUM` first, and add 1 to `disk.used_idx` at the end of the loop.'},
      {file: 'kernel/virtio_disk.c', source: String.raw`${BODY}\bstatus\b`, text: 'Output is right, because the disk did each request. Still, check the answer byte, `disk.info[id].status`, and call `panic("virtio_disk_intr status")` if it is not 0, so that a failed request does not pass as done.'},
    ],
    hints: [
      {stage: 'boot', file: 'kernel/virtio_disk.c', source: lacks(String.raw`(?:${WAKE}|${ACK})`), text: 'It did not reach the shell: the first disk read, of block 1, never ended. The disk did it and interrupted, but `virtio_disk_intr()` does not finish a request yet, so the process that asked sleeps on. Write its body, as the goal says.'},
      {stage: 'kernel', message: 'undeclared|not declared|unknown', text: 'The compiler does not know a name. The disk\u2019s registers are `*R(VIRTIO_MMIO_INTERRUPT_STATUS)` and `*R(VIRTIO_MMIO_INTERRUPT_ACK)`; the ring is `disk.used->ring`, its count `disk.used->idx`, and the kernel\u2019s count `disk.used_idx`.'},
      {stage: 'boot', file: 'kernel/virtio_disk.c', source: lacks(WAKE), text: 'It did not reach the shell: the first disk read, of block 1, never ended. The process that asked sleeps in `virtio_disk_rw()` until it is woken, and nothing wakes it. Call `wakeup(b)` for each request that the disk has done.'},
      {stage: 'boot', file: 'kernel/virtio_disk.c', source: lacks(DONE), text: 'It did not reach the shell: the first disk read never ended. The process woke, but `b->disk` was still 1, so its loop in `virtio_disk_rw()` sent it back to sleep. Set `b->disk = 0;` before `wakeup(b)`.'},
      {stage: 'boot', file: 'kernel/virtio_disk.c', source: lacks(LOOP), text: 'It did not reach the shell. Go through each request that the disk has done with a loop, `while(disk.used_idx != disk.used->idx)`, and finish each one.'},
      {stage: 'boot', file: 'kernel/virtio_disk.c', source: lacks(NEXT), text: 'It did not reach the shell: `virtio_disk_intr()` never ended. Its loop runs while `disk.used_idx != disk.used->idx`, and `disk.used_idx` never grows, so the kernel finished the same request again and again. Add 1 to `disk.used_idx` at the end of each one.'},
      {stage: 'boot', file: 'kernel/virtio_disk.c', source: lacks(ACK), text: 'It did not reach the shell: the first disk read ended, and the next never did. The disk interrupts again only once the kernel has said that it saw the last interrupt. Store `*R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3` into `*R(VIRTIO_MMIO_INTERRUPT_ACK)` first.'},
      {stage: 'boot', file: 'kernel/virtio_disk.c', source: String.raw`${BODY}${ACK}\s*\*?\s*R\s*\(\s*VIRTIO_MMIO_INTERRUPT_ACK\b`, text: 'It did not reach the shell: the first disk read ended, and the next never did. ACK takes the bits from STATUS: `*R(VIRTIO_MMIO_INTERRUPT_ACK) = *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;`.'},
      {stage: 'boot', text: 'It did not reach the shell: a disk read never ended. For each request, from `disk.used_idx` up to `disk.used->idx`: check its status, set `b->disk = 0`, call `wakeup(b)`, and add 1 to `disk.used_idx`. And tell the disk first that its interrupt was seen.'},
      {stage: 'panic', message: '^virtio_disk_intr status', text: 'The kernel stopped with your panic: the status of a request was not 0. Is `id` the number from the used ring, `disk.used->ring[disk.used_idx % NUM].id`, and is the test `status != 0`?'},
      {stage: 'panic', text: 'The kernel stopped as it started. Read the function and the line in Output. Is `id` the number from the used ring, `disk.used->ring[disk.used_idx % NUM].id`, and `b` the buffer of that request, `disk.info[id].b`?'},
      {stage: 'endless', text: 'A command never ended: a disk request did not finish. For each request that the disk has done, set `b->disk = 0`, call `wakeup(b)`, and add 1 to `disk.used_idx`.'},
      {stage: 'run', text: 'A command showed something else. Each request must end once, with its own buffer: `b` is `disk.info[id].b`, for the `id` in the used ring at `disk.used_idx % NUM`.'},
    ],
    solution: {
      why: 'The disk interrupts again only once the kernel has acknowledged the last interrupt. Then each request in the used ring, from `disk.used_idx` up to `disk.used->idx`, ends: its buffer is marked done, and the process that waits for it wakes.',
      changes: {'kernel/virtio_disk.c': [[GIVEN, ANSWER]]},
    },
    pass: 'The disk\u2019s interrupt now ends each request: the disk is told, the buffer is done, and the process that waited goes on.',
  },
};
