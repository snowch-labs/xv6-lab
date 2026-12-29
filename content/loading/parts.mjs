// SPDX-License-Identifier: MIT
// What the kernel lessons of Chapter 15 share: their user programs, and xv6's lines that a lesson's
// part stands in for. The course's copy is the same code in lines of at most 33 characters, with
// shorter comments.
export {c} from '../traps/parts.mjs';

// In exec() in kernel/exec.c: the ELF header is read, and its magic number tested.
export const HEADER = `  // Check ELF header
  if(readi(ip, 0, (uint64)&elf, 0, sizeof(elf)) != sizeof(elf))
    goto bad;
  if(elf.magic != ELF_MAGIC)
    goto bad;
`;

// In exec(): the head of the loop over the program headers, and the test of a header's type.
export const LOOP_HEAD = `  for(i=0, off=elf.phoff; i<elf.phnum; i++, off+=sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
`;

// In exec(): the end of that loop, where a segment's memory is made and filled from the file.
export const SEGMENT = `    uint64 sz1;
    if((sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz)) == 0)
      goto bad;
    sz = sz1;
    if(ph.vaddr % PGSIZE != 0)
      goto bad;
    if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
      goto bad;
`;

// In uvmalloc() in kernel/vm.c: each new page of a process.
export const NEW_PAGE = `    mem = kalloc();
    if(mem == 0){
      uvmdealloc(pagetable, a, oldsz);
      return 0;
    }
    memset(mem, 0, PGSIZE);
`;

// In exec(): each argument string is copied onto the new stack.
export const STRINGS = `  for(argc = 0; argv[argc]; argc++) {
    if(argc >= MAXARG)
      goto bad;
    sp -= strlen(argv[argc]) + 1;
    sp -= sp % 16; // riscv sp must be 16-byte aligned
    if(sp < stackbase)
      goto bad;
    if(copyout(pagetable, sp, argv[argc], strlen(argv[argc]) + 1) < 0)
      goto bad;
    ustack[argc] = sp;
  }
`;

// In exec(): where main(argc, argv) will find argv.
export const A1 = `  // arguments to user main(argc, argv)
  // argc is returned via the system call return
  // value, which goes in a0.
  p->trapframe->a1 = sp;
`;

// In exec(): the two pages of the stack.
export const STACK = `  // Allocate two pages at the next page boundary.
  // Use the second as the user stack.
  sz = PGROUNDUP(sz);
  uint64 sz1;
  if((sz1 = uvmalloc(pagetable, sz, sz + 2*PGSIZE)) == 0)
    goto bad;
  sz = sz1;
  uvmclear(pagetable, sz-2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
`;

// In exec(): what a failure does, at its label `bad`.
export const BAD = ` bad:
  if(pagetable)
    proc_freepagetable(pagetable, sz);
  if(ip){
    iunlockput(ip);
    end_op();
  }
  return -1;
`;

// A program that asks exec() for arguments that do not fit on one page of stack.
export const BIG = `  char *s = sbrk(4096);
  memset(s, 'a', 3000);
  s[3000] = 0;
  char *a[] = {"echo", s, s, 0};
  int r = exec("echo", a);
  printf("exec %d\\n", r);
`;
