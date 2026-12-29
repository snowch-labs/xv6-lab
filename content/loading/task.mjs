// SPDX-License-Identifier: MIT
// The task of Chapter 15: load a program. The test of the magic number and the loop over the program
// headers are taken out of exec() in kernel/exec.c, for the learner to write. Its programs make broken
// copies of echo, and a copy of a program with a larger BSS. Our own task, not one of MIT's.

const MAGIC = `  if(elf.magic != ELF_MAGIC)
    goto bad;
`;
const MAGIC_GIVEN = `
  // Test the magic number here.
`;
const LOOP = `  // Load program into memory.
  for(i=0, off=elf.phoff; i<elf.phnum; i++, off+=sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
    if(ph.memsz < ph.filesz)
      goto bad;
    if(ph.vaddr + ph.memsz < ph.vaddr)
      goto bad;
    uint64 sz1;
    if((sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz)) == 0)
      goto bad;
    sz = sz1;
    if(ph.vaddr % PGSIZE != 0)
      goto bad;
    if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
      goto bad;
  }
`;
const LOOP_GIVEN = `  // Load each segment here.
`;
const MAGIC_ANSWER = `
  if(elf.magic != ELF_MAGIC)
    goto bad;
`;
const LOOP_ANSWER = `  for(i = 0, off = elf.phoff; i < elf.phnum;
      i++, off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph, off, sizeof(ph)) != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
    if(ph.memsz < ph.filesz)
      goto bad;
    if(ph.vaddr + ph.memsz < ph.vaddr)
      goto bad;
    if(ph.vaddr % PGSIZE != 0)
      goto bad;
    uint64 sz1 = uvmalloc(pagetable, sz, ph.vaddr + ph.memsz);
    if(sz1 == 0)
      goto bad;
    sz = sz1;
    if(loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz) < 0)
      goto bad;
  }
`;

// Four broken copies of echo, each run with exec: each should fail.
const mk = `#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "kernel/elf.h"
#include "user/user.h"

char *b;
int n;

// Read echo into b.
void
load(void)
{
  int fd = open("echo",
                O_RDONLY);
  n = read(fd, b, 16384);
  close(fd);
}

// The segment's header in b.
struct proghdr *
seg(void)
{
  struct elfhdr *e =
    (struct elfhdr *) b;
  struct proghdr *p =
    (struct proghdr *)
    (b + e->phoff);
  while (p->type !=
         ELF_PROG_LOAD)
    p++;
  return p;
}

// Write b into x, and run x.
void
run(char *what)
{
  int fd = open("x",
    O_CREATE|O_WRONLY|O_TRUNC);
  write(fd, b, n);
  close(fd);
  char *argv[] = {"x", "ran", 0};
  int r = exec("x", argv);
  printf("%s %d\\n", what, r);
}

int
main(void)
{
  b = sbrk(16384);
  load();
  b[0] = 'X';
  run("magic");
  load();
  seg()->memsz = 0x800;
  run("size");
  load();
  seg()->vaddr = 0x10;
  run("align");
  load();
  seg()->vaddr = 0x1000;
  seg()->memsz = -0x800;
  run("wrap");
  load();
  seg()->memsz = seg()->filesz;
  run("equal");
  exit(0);
}
`;
// A copy of itself with 0x3000 more bytes of BSS, which reads the last page of them.
const zeros = `#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "kernel/elf.h"
#include "user/user.h"

int
main(int argc, char **argv)
{
  if (argc > 1) {
    // The copy: its BSS ends
    // at 0x6060 now.
    char *z = (char *) 0x6000;
    printf("bss %d\\n", *z);
    exit(0);
  }
  char *b = sbrk(16384);
  int fd = open("zeros",
                O_RDONLY);
  int n = read(fd, b, 16384);
  close(fd);
  struct elfhdr *e =
    (struct elfhdr *) b;
  struct proghdr *p =
    (struct proghdr *)
    (b + e->phoff);
  while (p->type !=
         ELF_PROG_LOAD)
    p++;
  p->memsz += 0x3000;
  fd = open("z",
    O_CREATE|O_WRONLY|O_TRUNC);
  write(fd, b, n);
  close(fd);
  char *a[] = {"z", "copy", 0};
  exec("z", a);
  printf("exec z failed\\n");
  exit(1);
}
`;

// exec()'s body as the learner has it, from its `{` to the `}` that starts a line.
const START = String.raw`\bexec\s*\(\s*char\s*\*\s*path\s*,\s*char\s*\*\s*\*\s*argv\s*\)\s*\{`;
const IN = String.raw`(?:(?!\n\})[^])*`;
const BODY = START + IN;
// A body without `code`, a pattern: it is nowhere in exec().
const lacks = code => String.raw`${START}(?!${IN}(?:${code}))`;
// The learner's part: from proc_pagetable() to the first iunlockput(ip), after the loop. The stack's
// lines below it have their own uvmalloc() and `sz = sz1`.
const UPTO = String.raw`${START}(?:(?!\n\})[^])*?\bproc_pagetable\b`, PART = String.raw`(?:(?!\biunlockput\s*\(\s*ip\s*\))[^])*`;
const inLoop = code => String.raw`${UPTO}${PART}(?:${code})`;
const lacksLoop = code => String.raw`${UPTO}(?!${PART}(?:${code}))`;
const PH = name => String.raw`\bph\s*\.\s*${name}\b`;
const SIZE = String.raw`${PH('memsz')}\s*<\s*${PH('filesz')}|${PH('filesz')}\s*>\s*${PH('memsz')}`;
const WRAP = String.raw`${PH('vaddr')}\s*\+\s*${PH('memsz')}\s*<\s*${PH('vaddr')}|${PH('vaddr')}\s*>\s*${PH('vaddr')}\s*\+\s*${PH('memsz')}|${PH('memsz')}\s*\+\s*${PH('vaddr')}\s*<\s*${PH('vaddr')}`;
const ALIGN = String.raw`${PH('vaddr')}\s*%\s*(?:PGSIZE|4096|0x1000)|${PH('vaddr')}\s*&\s*\(?\s*(?:PGSIZE\s*-\s*1|4095|0xfff)`;
const END = String.raw`${PH('vaddr')}\s*\+\s*${PH('memsz')}|${PH('memsz')}\s*\+\s*${PH('vaddr')}`;
const MAGIC_TEST = String.raw`\belf\s*\.\s*magic\s*[!=]=\s*ELF_MAGIC|ELF_MAGIC\s*[!=]=\s*elf\s*\.\s*magic`;
const LOADS_MEMSZ = String.raw`\bloadseg\s*\([^;]*${PH('memsz')}`;
const ALLOCS_FILESZ = String.raw`\buvmalloc\s*\([^;]*${PH('filesz')}`;

export default {
  id: 'task',
  title: 'Load the program',
  objective: 'Write the part of `exec` that tests a program file and loads its segments, refusing a broken file before anything of the old program changes.',
  intro: [
    'In this chapter you followed `exec` as it loads a program: the ELF header and its magic number, the program headers, a segment\u2019s two sizes and its BSS, the arguments on the new stack, and the end, where the process changes only when nothing can fail. Here you write the part that loads.',
    '`exec()` in `kernel/exec.c` has lost two pieces: the test of the magic number, and the loop over the program headers. Everything else is there: the header is read into `elf`, the new page table is made, and after the loop come the stack, the arguments and the commit.',
  ],
  lab: {
    goal: [
      'Where it says `// Test the magic number here.`, go to `bad` if `elf.magic` is not `ELF_MAGIC` (lesson {elf-header}).',
      'Where it says `// Load each segment here.`, write the loop over the `elf.phnum` program headers, the first at `elf.phoff`, each `sizeof(ph)` bytes after the one before. For each one:',
      {list: [
        'read it into `ph` with `readi(ip, 0, (uint64)&ph, off, sizeof(ph))`, and go to `bad` if that gives back less than `sizeof(ph)`;',
        'skip it if its `type` is not `ELF_PROG_LOAD`;',
        'go to `bad` if the segment is broken: `memsz` less than `filesz`, an end, `vaddr + memsz`, that wraps round past the largest number and so is less than `vaddr`, or a `vaddr` that is not at the start of a page;',
        'make its memory with `uvmalloc(pagetable, sz, vaddr + memsz)`, which gives back the new size, or 0 if there is no memory; keep the new size in `sz`;',
        'and read its `filesz` bytes from the file, which start at `ph.off` in it, with `loadseg(pagetable, va, ip, offset, n)`, which gives back -1 if it fails (lesson {bss}). Mind that `off` is where a program header is in the file (the one in `ph`), not the segment.',
      ]},
      'Every failure goes to `bad`, so that the program that called `exec` goes on (lesson {exec-commit}). The page builds your kernel and starts it: `init` and the shell are loaded by your loop. Then it types four commands. `bssprobe` is an xv6 program whose array of 4096 bytes is all BSS. `zeros` runs a copy of itself with 0x3000 more bytes of BSS, and reads the last page of them. `mk` makes four broken copies of `echo`, and runs each one; `exec` should refuse each. Then it runs a fifth copy, which is right, and becomes `echo`. Output should show:',
      {code: '$ echo hi\nhi\n$ bssprobe\nBSS byte=0\n$ zeros\nbss 0\n$ mk\nmagic -1\nsize -1\nalign -1\nwrap -1\nran'},
      {strong: 'How `mk` breaks a copy:', text: 'it reads `echo` into memory, changes a field of the copy\u2019s ELF header or of its segment\u2019s program header, and writes the copy to a new file. For `wrap`, the segment starts at 0x1000 and `memsz` is 0x800 less than 2 to the power 64, so `vaddr + memsz` wraps round to 0x800. Last, `equal` sets `memsz` to `filesz`, a segment with no BSS, which is right: that copy runs as `echo` and prints `ran`.'},
    ],
    files: ['kernel/exec.c'],
    start: {'kernel/exec.c': [[MAGIC, MAGIC_GIVEN], [LOOP, LOOP_GIVEN]]},
    programs: [{name: 'zeros', source: zeros}, {name: 'mk', source: mk}],
    commands: ['echo hi', 'bssprobe', 'zeros', 'mk'],
    limit: 100,
    expect: ['hi', 'BSS byte=0', 'bss 0', 'magic -1\nsize -1\nalign -1\nwrap -1\nran'],
    require: [
      {file: 'kernel/exec.c', source: String.raw`${BODY}\belf\s*\.\s*phoff\b`, text: 'Output is right, but the program headers start where the ELF header says: at `elf.phoff`. A program whose headers are elsewhere in its file would not load.'},
      {file: 'kernel/exec.c', source: String.raw`${BODY}\belf\s*\.\s*phnum\b`, text: 'Output is right, but the loop must read as many program headers as the ELF header says: `elf.phnum`.'},
      {file: 'kernel/exec.c', source: inLoop(String.raw`\buvmalloc\s*\(\s*pagetable\s*,\s*sz\s*,`), text: 'Output is right, because these programs have one segment. A program with two would lose the first: `uvmalloc()` grows the memory from its size so far, `uvmalloc(pagetable, sz, ph.vaddr + ph.memsz)`.'},
      {file: 'kernel/exec.c', source: inLoop(String.raw`\bsz\s*=\s*sz1\b|\bsz\s*=\s*uvmalloc\s*\(`), text: 'Output is right, but `sz` must be the size that `uvmalloc()` gave back, the end of the memory made so far: `sz = sz1;`. A segment that does not start at 0 ends past its `memsz`.'},
      {file: 'kernel/exec.c', source: inLoop(String.raw`\buvmalloc\s*\([^;]*(?:${END})|\b(\w+)\s*=\s*(?:${END})\s*;[^]*\buvmalloc\s*\([^;]*\b\1\b`), text: 'Output is right, because every segment here starts at address 0. A segment\u2019s memory ends at `ph.vaddr + ph.memsz`: `uvmalloc(pagetable, sz, ph.vaddr + ph.memsz)`.'},
      {file: 'kernel/exec.c', source: inLoop(String.raw`\bloadseg\s*\(\s*pagetable\s*,\s*${PH('vaddr')}\s*,`), text: 'Output is right, because every segment here starts at address 0. `loadseg()` puts the bytes where the segment goes in memory: `loadseg(pagetable, ph.vaddr, ip, ph.off, ph.filesz)`.'},
      {file: 'kernel/exec.c', source: inLoop(String.raw`(?:\bif\s*\(\s*readi\s*\(|=\s*readi\s*\()`), text: 'Output is right, but `readi()` can read less than a whole header, when the file ends too soon. Go to `bad` if it gives back less than `sizeof(ph)`.'},
      {file: 'kernel/exec.c', source: inLoop(String.raw`\bsz1\s*==\s*0|!\s*sz1\b|\bsz\s*==\s*0|\buvmalloc\s*\([^;]*\)\s*\)\s*==\s*0`), text: 'Output is right, but `uvmalloc()` gives back 0 when there is no memory left. Go to `bad` then.'},
      {file: 'kernel/exec.c', source: String.raw`${BODY}(?:\bif\s*\(\s*|=\s*)loadseg\s*\(`, text: 'Output is right, but `loadseg()` can fail, when the file is shorter than its header says. Test what it gives back, and go to `bad` if it is less than 0.'},
    ],
    hints: [
      {stage: 'panic', message: '^init exiting', file: 'kernel/exec.c', source: String.raw`${lacksLoop(String.raw`\bloadseg\s*\(`)}(?!${PART}\buvmalloc\s*\()`, text: '`panic: init exiting`: process 1 stopped at its first instruction, address 0, because nothing was loaded there. Your kernel starts by loading `/init` with your loop. Write the test of the magic number, and the loop over the program headers.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/exec.c', source: String.raw`${BODY}(?:\belf\s*\.\s*magic\s*==\s*ELF_MAGIC|ELF_MAGIC\s*==\s*elf\s*\.\s*magic)\s*\)\s*goto\s+bad`, text: '`panic: init exiting`: `exec("/init")` failed. The magic test goes to `bad` when the magic number is right, so it refuses every program. Go to `bad` only if `elf.magic != ELF_MAGIC`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/exec.c', source: String.raw`${BODY}(?:${PH('memsz')}\s*>\s*${PH('filesz')}|${PH('filesz')}\s*<\s*${PH('memsz')})`, text: '`panic: init exiting`: `exec("/init")` failed. The size test refuses a segment whose `memsz` is more than its `filesz`, but that is a segment with a BSS, as `/init` has (lesson {bss}). Refuse only `ph.memsz < ph.filesz`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/exec.c', source: lacks(String.raw`\bELF_PROG_LOAD\b|\bph\s*\.\s*type\b`), text: '`panic: init exiting`: `exec("/init")` failed. `/init`\u2019s first program header is not a segment: it holds information for other tools, with `memsz` 0, so the tests of a segment refuse it. Skip a header whose `type` is not `ELF_PROG_LOAD`, with `continue`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/exec.c', source: String.raw`${BODY}\bloadseg\s*\([^;]*,\s*ip\s*,\s*0\s*,`, text: '`panic: init exiting`: process 1 met an instruction that it does not have (`scause` 0x2) at address 0, and `stval` is 0x464c457f, the magic number. `loadseg()` read from the start of the file, the ELF header, not from where the segment is: `ph.off`.'},
      {stage: 'panic', message: '^remap', file: 'kernel/exec.c', source: lacksLoop(String.raw`\bsz\s*=`), text: 'The kernel stopped in `mappages()` with `remap`: a page was mapped twice. `sz` stays 0, so the two pages of the stack were put at address 0, over the program. Keep the size that `uvmalloc()` gives back: `sz = sz1;`.'},
      {stage: 'endless', command: 'mk', file: 'kernel/exec.c', source: String.raw`${START}(?:(?!\n\})[^])*?\bilock\s*\(\s*ip\s*\)(?:(?!\bbad\s*:)[^])*\breturn\s*\(?\s*-\s*1`, text: '`mk` waited for ever at its next copy. A failure in your code returns -1 at once, so `iunlockput(ip)` and `end_op()` at `bad` never ran: the file `x` stayed locked, and the next `open` of `x` waits for it. Every failure goes to `bad`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/exec.c', source: inLoop(String.raw`\bloadseg\s*\([^;]*,\s*ip\s*,\s*off\s*,`), text: '`panic: init exiting`: `/init` could not run. `loadseg()` reads from `off`, but `off` is where a program header is in the file (the one just read into `ph`), not the segment. The segment\u2019s bytes start at `ph.off`.'},
      {stage: 'panic', message: 'address should exist', file: 'kernel/exec.c', source: lacksLoop(String.raw`\buvmalloc\s*\(`), text: 'The kernel stopped in `loadseg()` as it loaded the first program: the segment\u2019s pages are not there. Nothing calls `uvmalloc()`; make the memory up to `ph.vaddr + ph.memsz` before `loadseg()`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/exec.c', source: lacks(String.raw`\bloadseg\s*\(`), text: '`panic: init exiting`: process 1 could not run `/init`. Nothing calls `loadseg()`, so no bytes of the file reached its memory. Read `filesz` bytes of each segment, from `ph.off` in the file to `ph.vaddr`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/exec.c', source: lacksLoop(String.raw`\buvmalloc\s*\(`), text: '`panic: init exiting`: process 1 could not run `/init`. Nothing calls `uvmalloc()`, so the segment has no memory to go into. Make it, up to `ph.vaddr + ph.memsz`, before `loadseg()`.'},
      {stage: 'panic', message: '^init exiting', file: 'kernel/exec.c', source: lacks(String.raw`\boff\s*(?:\+=\s*sizeof|=\s*off\s*\+\s*sizeof|\+\+)|\belf\s*\.\s*phoff\s*\+`), text: '`panic: init exiting`: process 1 stopped at its first instruction, where nothing was loaded. `off` never moves on, so the loop reads the first header each time, and that one is not a segment. Step `off` by `sizeof(ph)` each round, also a round that ends at `continue`.'},
      {stage: 'panic', message: '^init exiting', text: '`panic: init exiting`: `exec("/init")` failed, or `/init` stopped at once. Read `scause` and `sepc` in Output, if they are there. Does the magic test refuse only `elf.magic != ELF_MAGIC`? Does the loop read each header in turn, skip those that are not `ELF_PROG_LOAD`, and for a segment call `uvmalloc()` up to `vaddr + memsz`, keep the new `sz`, and `loadseg()` its `filesz` bytes?'},
      {stage: 'run', command: 'echo hi', out: '0x7663736972', file: 'kernel/exec.c', source: String.raw`${BODY}${LOADS_MEMSZ}`, text: 'The shell\u2019s child stopped at a load from 0x7663736972000000: the bytes of the word `riscv`, which come after the segment in the shell\u2019s file. `loadseg()` reads `memsz` bytes, so the BSS got bytes of the file in place of zeros (lesson {bss}). Read only `ph.filesz` bytes.'},
      {stage: 'run', command: 'echo hi', out: 'usertrap', text: 'The shell\u2019s child, or `echo`, stopped with a fault. Is every segment loaded whole: memory up to `vaddr + memsz`, and exactly `filesz` bytes from `ph.off` in the file?'},
      {stage: 'run', command: 'zeros', out: 'stval=0x0000000000006000', file: 'kernel/exec.c', source: String.raw`${BODY}${ALLOCS_FILESZ}`, text: 'The copy of `zeros` stopped at 0x6000, in its BSS: that page was never made. `uvmalloc()` goes only to `vaddr + filesz`, but the segment takes `memsz` bytes in memory. Make it up to `ph.vaddr + ph.memsz`.'},
      {stage: 'run', command: 'zeros', out: 'usertrap', text: 'The copy of `zeros` stopped with a fault as it read its BSS at 0x6000. Is all of a segment\u2019s memory made, up to `ph.vaddr + ph.memsz`, with `sz` from `uvmalloc()`?'},
      {stage: 'run', command: 'zeros', out: 'bss [1-9]', text: 'The BSS of the copy of `zeros` does not hold zeros. Read only `filesz` bytes from the file; the rest of the segment\u2019s new pages stays 0.'},
      {stage: 'run', command: 'mk', out: '^ran', file: 'kernel/exec.c', source: lacks(MAGIC_TEST), text: '`mk` printed `ran`: the copy whose first byte is X ran as `echo`, and `mk` was gone. Nothing tests the magic number, so `exec` took the file for a program. Go to `bad` if `elf.magic != ELF_MAGIC`.'},
      {stage: 'run', command: 'mk', out: '^ran', text: '`mk` printed `ran`: the copy whose first byte is X ran as `echo`. Does `exec` go to `bad` when `elf.magic != ELF_MAGIC`, before it loads anything?'},
      {stage: 'panic', message: 'address should exist', file: 'kernel/exec.c', source: lacks(SIZE), text: 'The kernel stopped in `loadseg()`, after `magic -1`: the copy says `memsz` 0x800, less than its `filesz`, so `uvmalloc()` made one page, and `loadseg()` went on to read into a second. Go to `bad` if `ph.memsz < ph.filesz`.'},
      {stage: 'panic', message: 'address should exist', file: 'kernel/exec.c', source: lacks(WRAP), text: 'The kernel stopped in `loadseg()`, after `align -1`: the copy\u2019s segment starts at 0x1000, and `vaddr + memsz` wraps round to 0x800, so `uvmalloc()` made memory only below the segment. Go to `bad` if `ph.vaddr + ph.memsz < ph.vaddr`.'},
      {stage: 'panic', message: 'address should exist', text: 'The kernel stopped in `loadseg()`: a segment\u2019s pages were not all there. Read Output: which copy of `mk` came last? Test `memsz < filesz`, and an end that wraps round, before `uvmalloc()`, and go to `bad`.'},
      {stage: 'panic', message: 'page aligned', file: 'kernel/exec.c', source: lacks(ALIGN), text: 'The kernel stopped in `loadseg()`, after `size -1`: the copy\u2019s segment starts at 0x10, not at the start of a page, and `loadseg()` copies whole pages. Go to `bad` if `ph.vaddr % PGSIZE != 0`.'},
      {stage: 'panic', message: 'page aligned', text: 'The kernel stopped in `loadseg()`: a segment does not start at the start of a page. Test `ph.vaddr % PGSIZE != 0` before `loadseg()`, and go to `bad`.'},
      {stage: 'run', command: 'mk', out: 'wrap -1\nequal -1', file: 'kernel/exec.c', source: String.raw`${BODY}(?:${PH('memsz')}\s*<=\s*${PH('filesz')}|${PH('filesz')}\s*>=\s*${PH('memsz')})`, text: '`exec` refused the last copy, whose `memsz` equals its `filesz`: a segment with no BSS, which is right. Refuse only `ph.memsz < ph.filesz`.'},
      {stage: 'run', command: 'mk', out: 'equal -1', text: '`exec` refused the last copy, which is right: its `memsz` equals its `filesz`, a segment with no BSS. Which test refused it?'},
      {stage: 'run', command: 'mk', text: '`mk` should show `-1` for each broken copy, in order: magic, size, align, wrap, and then `ran` from the right one. Read which line is missing or different, and test that case before anything is loaded, with `goto bad`.'},
      {stage: 'panic', text: 'The kernel stopped. Read the function and the message in Output. Every test of a header must go to `bad` before `uvmalloc()` or `loadseg()` can meet a broken segment.'},
      {stage: 'boot', text: 'It did not reach the shell. `init` and the shell are loaded by your loop: does it read `elf.phnum` headers from `elf.phoff`, and load each segment with `uvmalloc()` and `loadseg()`?'},
    ],
    solution: {
      why: 'The magic number shows that the file is a program. The loop reads each program header in turn, skips those that are not segments, refuses a broken segment with `goto bad`, makes its memory up to `vaddr + memsz`, and reads its `filesz` bytes from the file.',
      changes: {'kernel/exec.c': [[MAGIC_GIVEN, MAGIC_ANSWER], [LOOP_GIVEN, LOOP_ANSWER]]},
    },
    pass: 'Your `exec` loads a program: it trusts only a file with the magic number, loads each segment with its BSS as zeros, and refuses a broken one before the process changes.',
  },
};
