// SPDX-License-Identifier: MIT
// The breaks of the Chapter 10 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const V = 'kernel/virtio_disk.c';
const ACK = '  *R(VIRTIO_MMIO_INTERRUPT_ACK) =\n    *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;\n';
const LOOP = '  while(disk.used_idx != disk.used->idx){\n';
const ID = '    int id = disk.used->ring[disk.used_idx % NUM].id;\n';
const STATUS = '    if(disk.info[id].status != 0)\n      panic("virtio_disk_intr status");\n';
const B = '    struct buf *b = disk.info[id].b;\n', DONE = '    b->disk = 0;\n', WAKE = '    wakeup(b);\n', NEXT = '    disk.used_idx += 1;\n';
const SYNC = '  __sync_synchronize();\n';

export default (answer, given) => [
  ['only the ACK', edit(given, V, '  // each request that it has done.\n', '  // each request that it has done.\n' + ACK)],
  ['no ACK', edit(answer, V, ACK, '')],
  ['ACK of 1, not STATUS', edit(answer, V, ACK, '  *R(VIRTIO_MMIO_INTERRUPT_ACK) = 1;\n')],
  ['ACK without & 0x3', edit(answer, V, ACK, '  *R(VIRTIO_MMIO_INTERRUPT_ACK) =\n    *R(VIRTIO_MMIO_INTERRUPT_STATUS);\n')],
  ['STATUS stored into itself', edit(answer, V, ACK, '  *R(VIRTIO_MMIO_INTERRUPT_STATUS) =\n    *R(VIRTIO_MMIO_INTERRUPT_STATUS) & 0x3;\n')],
  ['ACK after the loop', edit(edit(answer, V, ACK, ''), V, '    disk.used_idx += 1;\n  }\n', '    disk.used_idx += 1;\n  }\n' + ACK)],
  ['no __sync_synchronize', edit(answer, V, SYNC, '')],
  ['if for while', edit(answer, V, LOOP, '  if(disk.used_idx != disk.used->idx){\n')],
  ['for loop', edit(edit(answer, V, LOOP, '  for(; disk.used_idx != disk.used->idx; disk.used_idx++){\n'), V, NEXT, '')],
  ['< for !=', edit(answer, V, LOOP, '  while(disk.used_idx < disk.used->idx){\n')],
  ['no % NUM', edit(answer, V, ID, '    int id = disk.used->ring[disk.used_idx].id;\n')],
  ['& (NUM - 1)', edit(answer, V, ID, '    int id = disk.used->ring[disk.used_idx & (NUM - 1)].id;\n')],
  ['ring read at used->idx', edit(answer, V, ID, '    int id = disk.used->ring[disk.used->idx % NUM].id;\n')],
  ['ring read at used->idx - 1', edit(answer, V, ID, '    int id = disk.used->ring[(disk.used->idx - 1) % NUM].id;\n')],
  ['ring read one ahead', edit(answer, V, ID, '    int id = disk.used->ring[(disk.used_idx + 1) % NUM].id;\n')],
  ['id from used_idx', edit(answer, V, ID, '    int id = disk.used_idx % NUM;\n')],
  ['id 0', edit(answer, V, ID, '    int id = 0;\n')],
  ['no status check', edit(answer, V, STATUS, '')],
  ['status == 0 panics', edit(answer, V, STATUS, '    if(disk.info[id].status == 0)\n      panic("virtio_disk_intr status");\n')],
  ['no b->disk = 0', edit(answer, V, DONE, '')],
  ['b->disk = 1', edit(answer, V, DONE, '    b->disk = 1;\n')],
  ['no wakeup', edit(answer, V, WAKE, '')],
  ['wakeup before b->disk = 0', edit(answer, V, DONE + WAKE, WAKE + DONE)],
  ['wakeup of the wrong channel', edit(answer, V, WAKE, '    wakeup(&disk);\n')],
  ['no used_idx += 1', edit(answer, V, NEXT, '')],
  ['used_idx++', edit(answer, V, NEXT, '    disk.used_idx++;\n')],
  ['used_idx += 1 before the id', edit(edit(answer, V, NEXT, ''), V, ID, ID.replace('].id;\n', '].id;\n') + NEXT)],
  ['used_idx += 1 at the top of the loop', edit(edit(answer, V, NEXT, ''), V, LOOP, LOOP + NEXT)],
  ['used_idx++ at the top of the loop', edit(edit(answer, V, NEXT, ''), V, LOOP, LOOP + '    disk.used_idx++;\n')],
  ['b from info[0]', edit(answer, V, B, '    struct buf *b = disk.info[0].b;\n')],
  ['used->idx counted by the kernel', edit(answer, V, NEXT, '    disk.used->idx -= 1;\n')],
];
