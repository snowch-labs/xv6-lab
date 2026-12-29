// SPDX-License-Identifier: MIT
// What the kernel lessons of Chapter 9 share: xv6's lines that a lesson's part stands in for. The
// course's copy is the same code in lines of at most 33 characters, with shorter comments. The
// examples print from main() as xv6 starts, so their parts have `boot: true`: Output then shows
// what the kernel printed before the shell.

// In main() in kernel/main.c, as xv6 starts on processor 0.
export const KINIT = '    kinit();         // physical page allocator\n';
export const PAGING = '    kvminit();       // create kernel page table\n    kvminithart();   // turn on paging\n';
export const BANNER = '    printf("\\n");\n    kinit();         // physical page allocator\n';
export const LAST = '    virtio_disk_init(); // emulated hard disk\n    pci_init();      // network card\n    userinit();      // first user process\n';

// The first code that runs, in kernel/entry.S: it points sp at the stack of its processor.
export const ENTRY = '        la sp, stack0\n        li a0, 1024*4\n\tcsrr a1, mhartid\n        addi a1, a1, 1\n        mul a0, a0, a1\n        add sp, sp, a0\n';

// In kvmmake() in kernel/vm.c: the mapping of the kernel's code.
export const CODE = '  // map kernel text executable and read-only.\n  kvmmap(kpgtbl, KERNBASE, KERNBASE, (uint64)etext-KERNBASE, PTE_R | PTE_X);\n';

// In freerange() in kernel/kalloc.c: every whole page from pa_start to pa_end goes to kfree().
export const FREERANGE = '  p = (char*)PGROUNDUP((uint64)pa_start);\n  for(; p + PGSIZE <= (char*)pa_end; p += PGSIZE)\n    kfree(p);\n';

// The end of userinit() in kernel/proc.c, and the first registers of the first process.
export const USERINIT_END = '  safestrcpy(p->name, "initcode", sizeof(p->name));\n  p->cwd = namei("/");\n\n  p->state = RUNNABLE;\n\n  release(&p->lock);\n';
export const REGISTERS = '  // prepare for the very first "return" from kernel to user.\n  p->trapframe->epc = 0;      // user program counter\n  p->trapframe->sp = PGSIZE;  // user stack pointer\n';
