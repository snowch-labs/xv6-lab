// SPDX-License-Identifier: MIT
// The breaks of the Chapter 9 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const P = 'kernel/proc.c', V = 'kernel/vm.c';
const UVM = '  uvminit(p->pagetable, initcode, sizeof(initcode));\n', SZ = '  p->sz = PGSIZE;\n';
const EPC = '  p->trapframe->epc = 0;\n', SP = '  p->trapframe->sp = PGSIZE;\n';
const CWD = '  p->cwd = namei("/");\n', STATE = '  p->state = RUNNABLE;\n';
const MEM = '  char *mem = kalloc();\n', SET = '  memset(mem, 0, PGSIZE);\n', MOVE = '  memmove(mem, src, sz);\n';
const BITS = '           PTE_R | PTE_W | PTE_X | PTE_U);\n';
const MAP = '  mappages(pagetable, 0, PGSIZE, (uint64)mem,\n';

export default (answer, given) => [
  ['only the state, in userinit', edit(given, P, '  // Make the rest of the first process here.\n', '  p->state = RUNNABLE;\n')],
  ['only userinit, uvminit as given', {...answer, [V]: given[V]}],
  // userinit()
  ['no uvminit', edit(answer, P, UVM, '')],
  ['no sz', edit(answer, P, SZ, '')],
  ['sz the size of initcode', edit(answer, P, SZ, '  p->sz = sizeof(initcode);\n')],
  ['sz two pages', edit(answer, P, SZ, '  p->sz = 2 * PGSIZE;\n')],
  ['sz 4096', edit(answer, P, SZ, '  p->sz = 4096;\n')],
  ['no epc', edit(answer, P, EPC, '')],
  ['epc PGSIZE', edit(answer, P, EPC, '  p->trapframe->epc = PGSIZE;\n')],
  ['epc 4', edit(answer, P, EPC, '  p->trapframe->epc = 4;\n')],
  ['no sp', edit(answer, P, SP, '')],
  ['sp 0', edit(answer, P, SP, '  p->trapframe->sp = 0;\n')],
  ['sp from p->sz', edit(answer, P, SP, '  p->trapframe->sp = p->sz;\n')],
  ['no cwd', edit(answer, P, CWD, '')],
  ['cwd of /init', edit(answer, P, CWD, '  p->cwd = namei("/init");\n')],
  ['no state', edit(answer, P, STATE, '')],
  ['state RUNNING', edit(answer, P, STATE, '  p->state = RUNNING;\n')],
  ['state first', edit(edit(answer, P, STATE, ''), P, UVM, STATE + UVM)],
  ['no release', edit(answer, P, '  release(&p->lock);\n}\n\n// Grow', '}\n\n// Grow')],
  ['uvminit after sz and the registers', edit(edit(answer, P, UVM, ''), P, CWD, UVM + CWD)],
  ['no epc and no sp', edit(answer, P, EPC + SP, '')],
  ['as in xv6, with comments', edit(answer, P, UVM + SZ, '  // its one page, with initcode\n  uvminit(p->pagetable, initcode, sizeof(initcode));\n  p->sz = PGSIZE; // one page\n')],
  // uvminit()
  ['no kalloc', edit(answer, V, MEM, '  char *mem = 0;\n')],
  ['no memset', edit(answer, V, SET, '')],
  ['memset of initcode\'s bytes only', edit(answer, V, SET, '  memset(mem, 0, sz);\n')],
  ['memset after memmove', edit(edit(answer, V, SET, ''), V, MOVE, MOVE + SET)],
  ['no mappages', edit(answer, V, MAP + BITS, '')],
  ['mapped at PGSIZE', edit(answer, V, MAP, '  mappages(pagetable, PGSIZE, PGSIZE, (uint64)mem,\n')],
  ['no U', edit(answer, V, BITS, '           PTE_R | PTE_W | PTE_X);\n')],
  ['no X', edit(answer, V, BITS, '           PTE_R | PTE_W | PTE_U);\n')],
  ['no W', edit(answer, V, BITS, '           PTE_R | PTE_X | PTE_U);\n')],
  ['no R', edit(answer, V, BITS, '           PTE_W | PTE_X | PTE_U);\n')],
  ['only U', edit(answer, V, BITS, '           PTE_U);\n')],
  ['the bits as in xv6', edit(answer, V, BITS, '           PTE_W|PTE_R|PTE_X|PTE_U);\n')],
  ['no memmove', edit(answer, V, MOVE, '')],
  ['memmove of one page', edit(answer, V, MOVE, '  memmove(mem, src, PGSIZE);\n')],
  ['memmove the wrong way', edit(answer, V, MOVE, '  memmove(src, mem, sz);\n')],
  ['memmove before memset', edit(edit(answer, V, MOVE, ''), V, SET, MOVE + SET)],
  ['the page given back', edit(answer, V, MOVE, MOVE + '  kfree(mem);\n')],
  ['the bits in a variable perm', edit(answer, V, MAP + BITS, '  int perm = PTE_R | PTE_W | PTE_X | PTE_U;\n  mappages(pagetable, 0, PGSIZE, (uint64)mem, perm);\n')],
  ['perm without U, and no memmove', edit(edit(answer, V, MAP + BITS, '  int perm = PTE_R | PTE_W | PTE_X;\n  mappages(pagetable, 0, PGSIZE, (uint64)mem, perm);\n'), V, MOVE, '')],
  ['the bits in a variable, and no memmove', edit(edit(answer, V, MAP + BITS, '  int perm = PTE_R | PTE_W | PTE_X | PTE_U;\n  mappages(pagetable, 0, PGSIZE, (uint64)mem, perm);\n'), V, MOVE, '')],
  ['no memset and no memmove', edit(edit(answer, V, SET, ''), V, MOVE, '')],
  ['sizes in hex', edit(edit(edit(answer, P, SZ, '  p->sz = 0x1000;\n'), P, SP, '  p->trapframe->sp = 0x1000;\n'), V, SET, '  memset(mem, 0, 0x1000);\n')],
  ['mem declared first, as in xv6', edit(edit(answer, V, MEM, '  mem = kalloc();\n'), V, '  if(sz >= PGSIZE)\n', '  char *mem;\n\n  if(sz >= PGSIZE)\n')],
];
