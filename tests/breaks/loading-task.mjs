// SPDX-License-Identifier: MIT
// The breaks of the Chapter 15 task's answer (tests/break-lab.mjs): each is the answer's files with
// one change, as [name, files].
const E = 'kernel/exec.c';
const edit = (files, from, to) => {
  if (!files[E].includes(from)) throw Error(`${E}: no ${JSON.stringify(from)}`);
  return {...files, [E]: files[E].replace(from, to)};
};
const MAGIC = '  if(elf.magic != ELF_MAGIC)\n    goto bad;\n';
const HEAD = '  for(i = 0, off = elf.phoff; i < elf.phnum;\n      i++, off += sizeof(ph)){\n';
const SIZE = '    if(ph.memsz < ph.filesz)\n      goto bad;\n';
const WRAP = '    if(ph.vaddr + ph.memsz < ph.vaddr)\n      goto bad;\n';
const ALIGN = '    if(ph.vaddr % PGSIZE != 0)\n      goto bad;\n';
const TYPE = '    if(ph.type != ELF_PROG_LOAD)\n      continue;\n';
const ALLOC = '    uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);\n';
const KEEP = '    sz = sz1;\n';
const LOAD = 'loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz)';

export default answer => [
  ['no magic test', edit(answer, MAGIC, '')],
  ['the magic test inverted', edit(answer, 'elf.magic != ELF_MAGIC', 'elf.magic == ELF_MAGIC')],
  ['the magic test after proc_pagetable', edit(edit(answer, MAGIC, ''), HEAD, MAGIC + HEAD)],
  ['no size test', edit(answer, SIZE, '')],
  ['the size test inverted', edit(answer, 'ph.memsz < ph.filesz', 'ph.memsz > ph.filesz')],
  ['the size test as filesz > memsz', edit(answer, 'ph.memsz < ph.filesz', 'ph.filesz > ph.memsz')],
  ['no wrap test', edit(answer, WRAP, '')],
  ['no alignment test', edit(answer, ALIGN, '')],
  ['alignment with & 0xfff', edit(answer, 'ph.vaddr % PGSIZE != 0', '(ph.vaddr & 0xfff) != 0')],
  ['the tests after uvmalloc', edit(answer, SIZE + WRAP + ALIGN + ALLOC + '    if(sz1 == 0)\n      goto bad;\n' + KEEP, ALLOC + '    if(sz1 == 0)\n      goto bad;\n' + KEEP + SIZE + WRAP + ALIGN)],
  ['no type test', edit(answer, TYPE, '')],
  ['type test with break', edit(answer, '      continue;\n', '      break;\n')],
  ['off never steps', edit(answer, HEAD, '  for(i = 0, off = elf.phoff; i < elf.phnum; i++){\n')],
  ['the offset from i', edit(edit(answer, HEAD, '  for(i = 0; i < elf.phnum; i++){\n'), 'off, sizeof(ph)) != sizeof(ph)', 'elf.phoff + i*sizeof(ph), sizeof(ph)) != sizeof(ph)')],
  ['one header only', edit(answer, 'i < elf.phnum;', 'i < 1;')],
  ['uvmalloc to filesz', edit(answer, 'ph.vaddr + ph.memsz);\n', 'ph.vaddr + ph.filesz);\n')],
  ['loadseg of memsz', edit(answer, LOAD, 'loadseg(pagetable, ph.vaddr, ip, ph.off, ph.memsz)')],
  ['loadseg from offset 0', edit(answer, LOAD, 'loadseg(pagetable, ph.vaddr, ip, 0, ph.filesz)')],
  ['sz not kept', edit(answer, KEEP, '')],
  ['sz = memsz', edit(answer, KEEP, '    sz = ph.memsz;\n')],
  ['no uvmalloc', edit(answer, ALLOC + '    if(sz1 == 0)\n      goto bad;\n' + KEEP, '')],
  ['no loadseg', edit(answer, '    if(' + LOAD + ' < 0)\n      goto bad;\n', '')],
  ['loadseg result ignored', edit(answer, '    if(' + LOAD + ' < 0)\n      goto bad;\n', '    ' + LOAD + ';\n')],
  ['uvmalloc from 0 each time', edit(answer, 'uvmalloc(pagetable, sz,', 'uvmalloc(pagetable, 0,')],
  ['returns -1 in place of goto bad for size', edit(answer, SIZE, '    if(ph.memsz < ph.filesz)\n      return -1;\n')],
  ['loadseg from the header offset', edit(answer, LOAD, 'loadseg(pagetable, ph.vaddr, ip, off, ph.filesz)')],
  ['uvmalloc to memsz alone', edit(answer, 'ph.vaddr + ph.memsz);\n', 'ph.memsz);\n')],
  ['loadseg at address 0', edit(answer, LOAD, 'loadseg(pagetable, 0, ip, ph.off, ph.filesz)')],
  ['readi result ignored', edit(answer, '    if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))\n      goto bad;\n', '    readi(ip, 0, (uint64)&ph, off, sizeof(ph));\n')],
  ['uvmalloc result not tested', edit(answer, '    if(sz1 == 0)\n      goto bad;\n', '')],
  ['the size test with <=', edit(answer, 'ph.memsz < ph.filesz', 'ph.memsz <= ph.filesz')],
  ['return -1 for the magic', edit(answer, MAGIC, '  if(elf.magic != ELF_MAGIC)\n    return -1;\n')],
  ['the end computed first', edit(answer, '    uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);\n', '    uint64 end = ph.vaddr + ph.memsz;\n    uint64 sz1 = uvmalloc(pagetable, sz, end);\n')],
  ['while loop form', edit(answer, HEAD, '  off = elf.phoff;\n  i = 0;\n  for(; i < elf.phnum; i++, off += sizeof(ph)){\n')],
];
