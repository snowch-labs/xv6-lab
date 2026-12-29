// SPDX-License-Identifier: MIT
// The breaks of the Chapter 8 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const F = 'kernel/sysproc.c';
const MAX = '  if(va >= MAXVA)\n    return 0;\n';
const MID = '    if((pte & PTE_V) == 0)\n      return 0;\n';
const LAST = '  if((pte & PTE_V) == 0 ||\n     (pte & PTE_U) == 0)\n    return 0;\n';
const RET = '  return PTE2PA(pte) +\n    (va & 0xfff);\n';
const LOOP = '  for(int level = 2; level > 0;\n      level--){\n';

export default (answer, given) => [
  ['no test of MAXVA', edit(answer, F, MAX, '')],
  ['MAXVA tested with >', edit(answer, F, 'va >= MAXVA', 'va > MAXVA')],
  ['two levels', edit(answer, F, LOOP, '  for(int level = 2; level > 1;\n      level--){\n')],
  ['four levels', edit(answer, F, LOOP, '  for(int level = 2; level >= 0;\n      level--){\n')],
  ['the levels upward', edit(edit(answer, F, LOOP, '  for(int level = 0; level < 2;\n      level++){\n'), F, 'pt[PX(0, va)]', 'pt[PX(2, va)]')],
  ['no offset', edit(answer, F, RET, '  return PTE2PA(pte);\n')],
  ['the offset of 9 bits', edit(answer, F, RET, '  return PTE2PA(pte) + (va & 0x1ff);\n')],
  ['the offset with %', edit(answer, F, RET, '  return PTE2PA(pte) + va % 4096;\n')],
  ['the entry itself', edit(answer, F, RET, '  return pte;\n')],
  ['the entry plus the offset', edit(answer, F, RET, '  return pte + (va & 0xfff);\n')],
  ['the offset not masked', edit(answer, F, RET, '  return PTE2PA(pte) + va;\n')],
  ['the offset without brackets', edit(answer, F, RET, '  return PTE2PA(pte) + va & 0xfff;\n')],
  ['the offset joined with |', edit(answer, F, RET, '  return PTE2PA(pte) | va;\n')],
  ['the offset of 16 bits', edit(answer, F, RET, '  return PTE2PA(pte) + (va & 0xffff);\n')],
  ['no PTE2PA on the way', edit(answer, F, '    pt = (pagetable_t)\n      PTE2PA(pte);\n', '    pt = (pagetable_t)pte;\n')],
  ['a helper that calls walkaddr', edit(answer, F, /uint64\nsys_phys[^]*?\n}\n/.exec(answer[F])[0], 'static uint64\nfind(uint64 va)\n{\n  uint64 pa = walkaddr(myproc()->pagetable, va);\n  return pa ? pa + (va & 0xfff) : 0;\n}\n\nuint64\nsys_phys(void)\n{\n  uint64 va;\n\n  argaddr(0, &va);\n  if(va >= MAXVA)\n    return 0;\n  return find(va);\n}\n')],
  ['no V on the way', edit(answer, F, MID, '')],
  ['no U at the end', edit(answer, F, LAST, '  if((pte & PTE_V) == 0)\n    return 0;\n')],
  ['no V at the end', edit(answer, F, LAST, '  if((pte & PTE_U) == 0)\n    return 0;\n')],
  ['U tested on the way too', edit(answer, F, MID, '    if((pte & PTE_V) == 0 ||\n       (pte & PTE_U) == 0)\n      return 0;\n')],
  ['-1 in place of 0', edit(edit(answer, F, MAX, '  if(va >= MAXVA)\n    return -1;\n'), F, MID, '    if((pte & PTE_V) == 0)\n      return -1;\n')],
  ['the root of the first caller', edit(answer, F, '  pagetable_t pt =\n    myproc()->pagetable;\n', '  static pagetable_t first;\n  if(first == 0)\n    first = myproc()->pagetable;\n  pagetable_t pt = first;\n')],
  ['with walkaddr', edit(answer, F, /uint64\nsys_phys[^]*?\n}\n/.exec(answer[F])[0], 'uint64\nsys_phys(void)\n{\n  uint64 va;\n\n  argaddr(0, &va);\n  if(va >= MAXVA)\n    return 0;\n  uint64 pa = walkaddr(myproc()->pagetable, va);\n  if(pa == 0)\n    return 0;\n  return pa + (va & 0xfff);\n}\n')],
  ['with a helper of its own', edit(answer, F, /uint64\nsys_phys[^]*?\n}\n/.exec(answer[F])[0], 'static uint64\nfind(pagetable_t pt, uint64 va)\n{\n  for(int level = 2; level >= 0; level--){\n    pte_t pte = pt[PX(level, va)];\n    if((pte & PTE_V) == 0)\n      return 0;\n    if(level == 0)\n      return (pte & PTE_U) ? PTE2PA(pte) + (va & 0xfff) : 0;\n    pt = (pagetable_t)PTE2PA(pte);\n  }\n  return 0;\n}\n\nuint64\nsys_phys(void)\n{\n  uint64 va;\n\n  argaddr(0, &va);\n  if(va >= MAXVA)\n    return 0;\n  return find(myproc()->pagetable, va);\n}\n')],
  ['sys_phys deleted', edit(answer, F, /uint64\nsys_phys[^]*?\n}\n/.exec(answer[F])[0], '')],
];
