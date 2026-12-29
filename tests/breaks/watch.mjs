// SPDX-License-Identifier: MIT
// The breaks of each step of the kernel project "Watch a page for writes", beyond the lines that the
// step adds, which tests/break-project.mjs deletes, doubles and swaps by itself. Each is
// [name, files]: the step's answer with one or more changes.
const edit = (files, file, ...pairs) => ({...files, [file]: pairs.reduce((text, [from, to]) => {
  if (!text.includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return text.replace(from, () => to);
}, files[file])});
const SYS = 'kernel/sysproc.c', TRAP = 'kernel/trap.c', VM = 'kernel/vm.c', DEFS = 'kernel/defs.h';
const MAX = '  if(va >= MAXVA)\n    return -1;\n';
const ENTRY = '  if(pte == 0 ||\n     (*pte & PTE_V) == 0)\n    return -1;\n';
const BITS = '  if((*pte & PTE_U) == 0)\n    return -1;\n  if((*pte & PTE_W) == 0 &&\n     (*pte & PTE_WATCH) == 0)\n    return -1;\n';
const MARK = '  *pte = (*pte & ~PTE_W) |\n         PTE_WATCH;\n';
const BODY = /uint64\nsys_watch\(void\)\n\{[^]*?\n\}\n/;
const HANDLER = /int\nwatched\(pagetable_t pt, uint64 va\)\n\{[^]*?\n\}\n/;
const CAUGHT = '  } else if(r_scause() == 15 &&\n            watched(p->pagetable, r_stval())){\n    // no epc += 4: the write runs again.\n';
const GIVE = '  *pte = (*pte & ~PTE_WATCH) | PTE_W;\n';
const PRINT = '  printf("watch: pid %d wrote at offset %d\\n",\n         myproc()->pid, (int)(va % PGSIZE));\n';
const CHILD = "    // the child's copy is not watched\n    if(flags & PTE_WATCH)\n      flags = (flags & ~PTE_WATCH) | PTE_W;\n";
const CALL = '    watched(pagetable, dstva);\n';
// The handler written into usertrap() itself, with no function of its own.
const INLINE = `  } else if(r_scause() == 15){
    uint64 va = r_stval();
    pte_t *pte = va < MAXVA ? walk(p->pagetable, va, 0) : 0;
    if(pte && (*pte & PTE_WATCH)){
      printf("watch: pid %d wrote at offset %d\\n", p->pid, (int)(va % PGSIZE));
      *pte = (*pte & ~PTE_WATCH) | PTE_W;
    } else {
      printf("usertrap(): unexpected scause %p pid=%d\\n", r_scause(), p->pid);
      printf("            sepc=%p stval=%p\\n", r_sepc(), r_stval());
      p->killed = 1;
    }
`;

export default {
  arm: answer => [
    ['no test of MAXVA', edit(answer, SYS, [MAX, ''])],
    ['MAXVA tested with >', edit(answer, SYS, ['va >= MAXVA', 'va > MAXVA'])],
    ['no test for a missing entry', edit(answer, SYS, [ENTRY, '  if((*pte & PTE_V) == 0)\n    return -1;\n'])],
    ['no test of V', edit(answer, SYS, [ENTRY, '  if(pte == 0)\n    return -1;\n'])],
    ['no test of U', edit(answer, SYS, [BITS, '  if((*pte & PTE_W) == 0 &&\n     (*pte & PTE_WATCH) == 0)\n    return -1;\n'])],
    ['no test of W', edit(answer, SYS, [BITS, '  if((*pte & PTE_U) == 0)\n    return -1;\n'])],
    ['W asked for, also of a watched page', edit(answer, SYS, [BITS, '  if((*pte & PTE_U) == 0 ||\n     (*pte & PTE_W) == 0)\n    return -1;\n'])],
    ['0 for a page that it may not write', edit(answer, SYS, [MAX, '  if(va >= MAXVA)\n    return 0;\n'], [ENTRY, '  if(pte == 0 ||\n     (*pte & PTE_V) == 0)\n    return 0;\n'], [BITS, BITS.replaceAll('return -1', 'return 0')])],
    ['W kept: only the mark', edit(answer, SYS, [MARK, '  *pte = *pte | PTE_WATCH;\n'])],
    ['W taken away, no mark', edit(answer, SYS, [MARK, '  *pte = *pte & ~PTE_W;\n'])],
    ['& PTE_W in place of & ~PTE_W', edit(answer, SYS, [MARK, '  *pte = (*pte & PTE_W) | PTE_WATCH;\n'])],
    ['&= ~PTE_W | PTE_WATCH: no mark', edit(answer, SYS, [MARK, '  *pte &= ~PTE_W | PTE_WATCH;\n'])],
    ['&= ~(PTE_W | PTE_WATCH)', edit(answer, SYS, [MARK, '  *pte &= ~(PTE_W | PTE_WATCH);\n'])],
    ['the mark in place of the entry', edit(answer, SYS, [MARK, '  *pte = PTE_WATCH;\n'])],
    ['V taken away in place of W', edit(answer, SYS, [MARK, '  *pte = (*pte & ~PTE_V) | PTE_WATCH;\n'])],
    ['the entry changed in a copy', edit(answer, SYS, [MARK, '  pte_t e = *pte;\n  e = (e & ~PTE_W) | PTE_WATCH;\n'])],
    ['walk() that makes missing levels', edit(answer, SYS, ['walk(pt, va, 0)', 'walk(pt, va, 1)'])],
    ['with walkaddr(), and no entry to change', edit(answer, SYS, [answer[SYS].match(BODY)[0], 'uint64\nsys_watch(void)\n{\n  uint64 va;\n\n  if(argaddr(0, &va) < 0)\n    return -1;\n  if(walkaddr(myproc()->pagetable, va) == 0)\n    return -1;\n  return 0;\n}\n'])],
    ['0 given back at the end', edit(answer, SYS, [MARK + '  return 0;\n', MARK + '  return -1;\n'])],
  ],
  catch: answer => [
    ['the handler in usertrap() itself', edit(answer, TRAP, [CAUGHT, INLINE], [answer[TRAP].match(HANDLER)[0], ''])],
    ['the mark tested with != 1', edit(answer, TRAP, ['(*pte & PTE_WATCH) == 0', '(*pte & PTE_WATCH) != 1'])],
    ['step 1 sets no mark (&= ~PTE_W | PTE_WATCH)', edit(answer, SYS, [MARK, '  *pte &= ~PTE_W | PTE_WATCH;\n'])],
    ['epc += 4, as for a system call', edit(answer, TRAP, [CAUGHT, CAUGHT + '    p->trapframe->epc += 4;\n'])],
    ['W not given back', edit(answer, TRAP, [GIVE, '  *pte = *pte & ~PTE_WATCH;\n'])],
    ['the mark kept', edit(answer, TRAP, [GIVE, '  *pte = *pte | PTE_W;\n'])],
    ['every scause 15 gets W', edit(answer, TRAP, ['  if(pte == 0 || (*pte & PTE_WATCH) == 0)\n    return 0;\n', '  if(pte == 0)\n    return 0;\n'])],
    ['no test for a missing entry', edit(answer, TRAP, ['  if(pte == 0 || (*pte & PTE_WATCH) == 0)\n    return 0;\n', '  if((*pte & PTE_WATCH) == 0)\n    return 0;\n'])],
    ['no test of MAXVA', edit(answer, TRAP, ['  if(va >= MAXVA)\n    return 0;\n  pte_t *pte', '  pte_t *pte'])],
    ['scause 13, a load, in place of 15', edit(answer, TRAP, ['r_scause() == 15', 'r_scause() == 13'])],
    ['scause 12 in place of 15', edit(answer, TRAP, ['r_scause() == 15', 'r_scause() == 12'])],
    ['the process is ended after the print', edit(answer, TRAP, [CAUGHT, CAUGHT + '    p->killed = 1;\n'])],
    ['the address with %p', edit(answer, TRAP, [PRINT, '  printf("watch: pid %d wrote at %p\\n",\n         myproc()->pid, va);\n'])],
    ['the whole address as the offset', edit(answer, TRAP, ['(int)(va % PGSIZE)', '(int)va'])],
    ['the offset of the page\'s start', edit(answer, TRAP, ['(int)(va % PGSIZE)', '(int)PGROUNDDOWN(va)'])],
    ['sepc as the address', edit(answer, TRAP, ['watched(p->pagetable, r_stval())', 'watched(p->pagetable, r_sepc())'])],
    ['no pid', edit(answer, TRAP, [PRINT, '  printf("watch: wrote at offset %d\\n",\n         (int)(va % PGSIZE));\n'])],
    ['the branch before the system calls', edit(answer, TRAP, [CAUGHT, ''], ['  if(r_scause() == 8){\n', '  if(r_scause() == 15 &&\n     watched(p->pagetable, r_stval())){\n    // the write runs again\n  } else if(r_scause() == 8){\n'])],
    ['the handler in the last else, before the print', edit(answer, TRAP, [CAUGHT, ''], ['  } else {\n    printf("usertrap(): unexpected', '  } else if(watched(p->pagetable, r_stval())){\n    // the write runs again\n  } else {\n    printf("usertrap(): unexpected'])],
  ],
  fork: (answer, begin) => [
    ['the parent\'s entry changed', edit(begin, VM, ['    flags = PTE_FLAGS(*pte);\n', '    if(*pte & PTE_WATCH)\n      *pte = (*pte & ~PTE_WATCH) | PTE_W;\n    flags = PTE_FLAGS(*pte);\n'])],
    ['the mark taken away, W not given', edit(answer, VM, [CHILD, '    flags = flags & ~PTE_WATCH;\n'])],
    ['W given, the mark kept', edit(answer, VM, [CHILD, '    if(flags & PTE_WATCH)\n      flags = flags | PTE_W;\n'])],
    ['W given to every page of the child', edit(answer, VM, [CHILD, '    flags = (flags & ~PTE_WATCH) | PTE_W;\n'])],
    ['the child\'s page not copied: the parent\'s page mapped', edit(answer, VM, ['    if(mappages(new, i, PGSIZE, (uint64)mem, flags) != 0){', '    if(mappages(new, i, PGSIZE, pa, flags) != 0){'])],
    ['the change after mappages()', edit(answer, VM, [CHILD, ''], ['      goto err;\n    }\n  }\n  return 0;', `      goto err;\n    }\n${CHILD.replace(/^/gm, '').replace(/flags = /, 'flags = ')}  }\n  return 0;`])],
  ],
  copy: (answer, begin) => [
    ['the call once, before the loop', edit(answer, VM, [CALL, ''], ['  uint64 n, va0, pa0;\n\n  while(len > 0){\n    va0 = PGROUNDDOWN(dstva);\n    pa0 = walkaddr(pagetable, va0);', '  uint64 n, va0, pa0;\n\n  watched(pagetable, dstva);\n  while(len > 0){\n    va0 = PGROUNDDOWN(dstva);\n    pa0 = walkaddr(pagetable, va0);'])],
    ['the call with va0', edit(answer, VM, [CALL, '    watched(pagetable, va0);\n'])],
    ['the call with the page\'s start', edit(answer, VM, [CALL, '    watched(pagetable, PGROUNDDOWN(dstva));\n'])],
    ['the call after memmove', edit(answer, VM, [CALL, ''], ['    memmove((void *)(pa0 + (dstva - va0)), src, n);\n', '    memmove((void *)(pa0 + (dstva - va0)), src, n);\n    watched(pagetable, dstva);\n'])],
    ['the call in copyin() in place of copyout()', edit(answer, VM, [CALL, ''], ['    pa0 = walkaddr(pagetable, va0);\n    if(pa0 == 0)\n      return -1;\n    n = PGSIZE - (srcva - va0);', '    pa0 = walkaddr(pagetable, va0);\n    if(pa0 == 0)\n      return -1;\n    watched(pagetable, srcva);\n    n = PGSIZE - (srcva - va0);'])],
    ['no declaration', edit(answer, DEFS, ['int             watched(pagetable_t, uint64);\n', ''])],
    ['declared in vm.c', edit(edit(answer, DEFS, ['int             watched(pagetable_t, uint64);\n', '']), VM, ['#include "fs.h"\n', '#include "fs.h"\n\nint watched(pagetable_t, uint64);\n'])],
    ['the mark kept by the handler', edit(answer, 'kernel/trap.c', [GIVE, '  *pte = *pte | PTE_W;\n'])],
    ['the child keeps the mark (step 3)', edit(answer, VM, [CHILD, '    if(flags & PTE_WATCH)\n      flags = flags | PTE_W;\n'])],
    ['no change in copyout()', edit(answer, VM, [CALL, ''])],
    ['nothing new', begin],
  ],
};
