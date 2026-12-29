// SPDX-License-Identifier: MIT
// The breaks of lesson 9.1's answer beyond the ones that every lesson gets. Its lines are indented by
// four spaces, so the script deletes, doubles and swaps none of them: they are here.
import {edited} from './common.mjs';

const DISK = '    virtio_disk_init(); // disk\n', NET = '    pci_init(); // network card\n', USER = '    userinit(); // first process\n';
export default answer => edited(answer, [
  ['virtio_disk_init deleted', [DISK, '']],
  ['pci_init deleted', [NET, '']],
  ['userinit deleted', [USER, '']],
  ['userinit twice', [USER, USER + USER]],
  ['userinit first', [DISK + NET + USER, USER + DISK + NET]],
  ['fsinit kept, the comment gone', [NET, '    fsinit(ROOTDEV);\n' + NET]],
  ['fsinit after userinit', [USER, USER + '    fsinit(ROOTDEV);\n']],
  ['fsinit only in a comment', [NET, '    // fsinit(ROOTDEV);\n' + NET]],
  ['fsinit that never runs', [NET, '    if(0)\n      fsinit(ROOTDEV);\n' + NET]],
]);
