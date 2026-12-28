// SPDX-License-Identifier: MIT
// The breaks of the Chapter 3 task's answer (tests/break-lab.mjs): each is the answer's files with
// one or more changes, as [name, files].
const edit = (files, file, from, to) => {
  if (!files[file].includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return {...files, [file]: files[file].replace(from, to)};
};
const LOOP = '  acquire(&kmem.lock);\n  for(r = kmem.freelist; r; r = r->next)\n    n += PGSIZE;\n  release(&kmem.lock);\n';
const FUNCTION = '// Returns how many bytes of memory are free.\nuint64\nkfreemem(void)\n{\n  struct run *r;\n  uint64 n = 0;\n\n' + LOOP + '  return n;\n}\n\n';
// A right answer of another kind: a count that kalloc() and kfree() keep, under the lock.
const counted = answer => {
  let files = edit(answer, 'kernel/kalloc.c', FUNCTION, '// Returns how many bytes of memory are free.\nuint64\nkfreemem(void)\n{\n  return (uint64)kmem.nfree * PGSIZE;\n}\n\n');
  files = edit(files, 'kernel/kalloc.c', '  struct run *freelist;\n', '  struct run *freelist;\n  int nfree;\n');
  files = edit(files, 'kernel/kalloc.c', '  kmem.freelist = r;\n', '  kmem.freelist = r;\n  kmem.nfree++;\n');
  return edit(files, 'kernel/kalloc.c', '  if(r)\n    kmem.freelist = r->next;\n', '  if(r){\n    kmem.freelist = r->next;\n    kmem.nfree--;\n  }\n');
};

export default (answer, given) => [
  ['no declaration in defs.h', {...answer, 'kernel/defs.h': given['kernel/defs.h']}],
  ['no kfreemem in kalloc.c', {...answer, 'kernel/kalloc.c': given['kernel/kalloc.c']}],
  ['the loop in sys_freemem, with kmem', edit({...answer, 'kernel/kalloc.c': given['kernel/kalloc.c'], 'kernel/defs.h': given['kernel/defs.h']}, 'kernel/sysproc.c', '  return kfreemem();\n', '  struct run *r;\n  uint64 n = 0;\n\n' + LOOP + '  return n;\n')],
  ['pages counted, not bytes', edit(answer, 'kernel/kalloc.c', '    n += PGSIZE;\n', '    n++;\n')],
  ['no lock', edit(edit(answer, 'kernel/kalloc.c', '  acquire(&kmem.lock);\n  for(', '  for('), 'kernel/kalloc.c', '    n += PGSIZE;\n  release(&kmem.lock);\n', '    n += PGSIZE;\n')],
  ['no lock, a while loop', edit(answer, 'kernel/kalloc.c', LOOP, '  r = kmem.freelist;\n  while(r){\n    n += PGSIZE;\n    r = r->next;\n  }\n')],
  ['the lock taken after the loop', edit(answer, 'kernel/kalloc.c', LOOP, '  for(r = kmem.freelist; r; r = r->next)\n    n += PGSIZE;\n  acquire(&kmem.lock);\n  release(&kmem.lock);\n')],
  ['a comment with "while" above acquire', edit(answer, 'kernel/kalloc.c', '  acquire(&kmem.lock);\n  for(', '  // hold the lock while counting\n  acquire(&kmem.lock);\n  for(')],
  ['a comment with "for" on the line of n', edit(answer, 'kernel/kalloc.c', '  uint64 n = 0;\n', '  uint64 n = 0;  // 4096 bytes for each free page\n')],
  ['no lock, the brace on the line of kfreemem', edit(edit(edit(answer, 'kernel/kalloc.c', 'kfreemem(void)\n{\n', 'kfreemem(void) {\n'), 'kernel/kalloc.c', '  acquire(&kmem.lock);\n  for(', '  for('), 'kernel/kalloc.c', '    n += PGSIZE;\n  release(&kmem.lock);\n', '    n += PGSIZE;\n')],
  ['int kfreemem(void); in defs.h', edit(answer, 'kernel/defs.h', 'uint64          kfreemem(void);', 'int             kfreemem(void);')],
  ['uint64 freemem(void); in user.h', edit(answer, 'user/user.h', 'int freemem(void);', 'uint64 freemem(void);')],
  ['locked, a while loop in an if block', edit(answer, 'kernel/kalloc.c', '  for(r = kmem.freelist; r; r = r->next)\n    n += PGSIZE;\n', '  if(kmem.freelist) {\n    r = kmem.freelist;\n    while(r) {\n      n += PGSIZE;\n      r = r->next;\n    }\n  }\n')],
  ['no release', edit(answer, 'kernel/kalloc.c', '    n += PGSIZE;\n  release(&kmem.lock);\n', '    n += PGSIZE;\n')],
  ['release without acquire', edit(answer, 'kernel/kalloc.c', '  acquire(&kmem.lock);\n  for(', '  for(')],
  ['the loop stops one page early', edit(answer, 'kernel/kalloc.c', 'for(r = kmem.freelist; r; r = r->next)', 'for(r = kmem.freelist; r->next; r = r->next)')],
  ['the loop never stops', edit(answer, 'kernel/kalloc.c', 'for(r = kmem.freelist; r; r = r->next)', 'for(r = kmem.freelist; ; r = r->next)')],
  ['sys_freemem gives 0', edit(answer, 'kernel/sysproc.c', '  return kfreemem();\n', '  kfreemem();\n  return 0;\n')],
  ['a count kept by kalloc and kfree', counted(answer)],
  ['a count kept by kalloc only', edit(counted(answer), 'kernel/kalloc.c', '  kmem.freelist = r;\n  kmem.nfree++;\n', '  kmem.freelist = r;\n')],
  ['no #define SYS_freemem', {...answer, 'kernel/syscall.h': given['kernel/syscall.h']}],
  ['no extern line', edit(answer, 'kernel/syscall.c', 'extern uint64 sys_freemem(void);\n', '')],
  ['no line in the table', edit(answer, 'kernel/syscall.c', '[SYS_freemem] sys_freemem,\n', '')],
  ['no sys_freemem', {...answer, 'kernel/sysproc.c': given['kernel/sysproc.c']}],
  ['no entry in usys.pl', {...answer, 'user/usys.pl': given['user/usys.pl']}],
  ['no line in user.h', {...answer, 'user/user.h': given['user/user.h']}],
  ['number 21, the number of close', edit(answer, 'kernel/syscall.h', '#define SYS_freemem 22', '#define SYS_freemem 21')],
  ['entry in usys.pl twice', edit(answer, 'user/usys.pl', 'entry("freemem");\n', 'entry("freemem");\nentry("freemem");\n')],
  ['int freemem(); in user.h', edit(answer, 'user/user.h', 'int freemem(void);', 'int freemem();')],
  ['unsigned long kfreemem(void); in defs.h', edit(answer, 'kernel/defs.h', 'uint64          kfreemem(void);', 'unsigned long   kfreemem(void);')],
  ['no lock, a comment with acquire( above the loop', edit(answer, 'kernel/kalloc.c', LOOP, '  // acquire(&kmem.lock);\n  for(r = kmem.freelist; r; r = r->next)\n    n += PGSIZE;\n')],
  ['uint64/* bytes */kfreemem(void); in defs.h', edit(answer, 'kernel/defs.h', 'uint64          kfreemem(void);', 'uint64/* bytes */kfreemem(void);')],
];
