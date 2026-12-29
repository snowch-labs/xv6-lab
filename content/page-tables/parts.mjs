// SPDX-License-Identifier: MIT
// What the kernel lessons of Chapter 8 share: xv6's lines that a lesson's part stands in for, with
// the course's own copy of them. The course's copy is the same code in lines of at most 33
// characters, with shorter comments. The user programs are made as in Chapter 7.
export {c} from '../traps/parts.mjs';

// The last line of sys_write() in kernel/sysfile.c, where `p` is the address that the program gave.
export const WRITE = '  return filewrite(f, p, n);\n';

// The body of walk() in kernel/vm.c, below its comment.
export const WALK = `  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; level > 0; level--) {
    pte_t *pte = &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable = (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0, PGSIZE);
      *pte = PA2PTE(pagetable) | PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
`;
// The course's copy, with the loop's test as given.
export const walk = (test = 'level > 0') => `  if(va >= MAXVA)
    panic("walk");

  for(int level = 2; ${test};
      level--) {
    pte_t *pte =
      &pagetable[PX(level, va)];
    if(*pte & PTE_V) {
      pagetable = (pagetable_t)
        PTE2PA(*pte);
    } else {
      if(!alloc || (pagetable =
         (pde_t*)kalloc()) == 0)
        return 0;
      memset(pagetable, 0,
             PGSIZE);
      *pte = PA2PTE(pagetable) |
             PTE_V;
    }
  }
  return &pagetable[PX(0, va)];
`;

// The loop of copyout() in kernel/vm.c: from the kernel to a program's memory.
export const COPYOUT = `  while(len > 0){
    va0 = PGROUNDDOWN(dstva);
    pa0 = walkaddr(pagetable, va0);
    if(pa0 == 0)
      return -1;
    n = PGSIZE - (dstva - va0);
    if(n > len)
      n = len;
    memmove((void *)(pa0 + (dstva - va0)), src, n);

    len -= n;
    src += n;
    dstva = va0 + PGSIZE;
  }
`;
