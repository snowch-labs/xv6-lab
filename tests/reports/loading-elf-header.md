<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  // Read the ELF header
  if(readi(ip, 0, (uint64)&elf,
           0, sizeof(elf))
     != sizeof(elf))
    goto bad;
  printf("%s: %x\n", path,
         elf.magic);
  if(elf.magic != ELF_MAGIC)
    goto bad;
```

- Output: `"README: 20367678\nexec README failed\necho: 464c457f\nhi\n"` · The kernel started, and the program ran. The shell came back.
- Request: `5a6751987d5bae3aada73d1a6e5e1b2a5637d618ea5f869ab1fed349c8ff55d0`

### the program to fix, unchanged

```c
  off = elf.phoff;
  for(i = 0; i < elf.phnum; i++){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1, `init`, stopped at its first instruction, address 0 (`sepc` 0, `scause` 0xc), because nothing was loaded there. `off` never changes, so the loop read the first header three times. That one is not a segment, so each time it went on to the next round.

### the answer

```c
  off = elf.phoff;
  for(i = 0; i < elf.phnum;
      i++, off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The loop now reads each program header in turn, and loads the one segment of `init`, of the shell and of `echo`.

### line 1 deleted

```c
  for(i = 0; i < elf.phnum;
      i++, off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 never ran `/init`, because its segment was not loaded. Does the first round read the header at `elf.phoff`, and each next round the one `sizeof(ph)` bytes further on, also after a round that ends at `continue`?

### line 2 deleted

```c
  off = elf.phoff;
      i++, off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Did not build. Line 0. Compiler: `kernel/exec.c:43: error: ';' expected (got ')')`
- Hint (build): The kernel did not build. These lines start the loop: keep its head whole, `for(i = 0; i < elf.phnum; ...){`, with its `{`. The loop’s `}` is further down in `exec()`, below these lines. Change only what happens at the end of each round.

### line 1 twice

```c
  off = elf.phoff;
  off = elf.phoff;
  for(i = 0; i < elf.phnum;
      i++, off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The loop now reads each program header in turn, and loads the one segment of `init`, of the shell and of `echo`.

### line 2 twice

```c
  off = elf.phoff;
  for(i = 0; i < elf.phnum;
  for(i = 0; i < elf.phnum;
      i++, off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Did not build. Line 0. Compiler: `kernel/exec.c:44: error: expression expected before 'for'`
- Hint (build): The kernel did not build. These lines start the loop: keep its head whole, `for(i = 0; i < elf.phnum; ...){`, with its `{`. The loop’s `}` is further down in `exec()`, below these lines. Change only what happens at the end of each round.

### lines 1 and 2 swapped

```c
  for(i = 0; i < elf.phnum;
  off = elf.phoff;
      i++, off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Did not build. Line 0. Compiler: `kernel/exec.c:43: error: ')' expected (got ';')`
- Hint (build): The kernel did not build. These lines start the loop: keep its head whole, `for(i = 0; i < elf.phnum; ...){`, with its `{`. The loop’s `}` is further down in `exec()`, below these lines. Change only what happens at the end of each round.

### the step as its own line after readi

```c
  off = elf.phoff;
  for(i = 0; i < elf.phnum; i++){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    off += sizeof(ph);
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The loop now reads each program header in turn, and loads the one segment of `init`, of the shell and of `echo`.

### the offset from i

```c
  off = elf.phoff;
  for(i = 0; i < elf.phnum; i++){
    if(readi(ip, 0, (uint64)&ph,
             elf.phoff + i * sizeof(ph), sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): The loop now reads each program header in turn, and loads the one segment of `init`, of the shell and of `echo`.

### the step only after the type test

```c
  off = elf.phoff;
  for(i = 0; i < elf.phnum; i++){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
    off += sizeof(ph);
```

- Output: `"usertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 never ran `/init`, because its segment was not loaded. Does the first round read the header at `elf.phoff`, and each next round the one `sizeof(ph)` bytes further on, also after a round that ends at `continue`?

### a comma missing in the head

```c
  off = elf.phoff;
  for(i = 0; i < elf.phnum;
      i++ off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Did not build. Line 0. Compiler: `kernel/exec.c:44: error: ')' expected (got 'off')`
- Hint (build): The kernel did not build. Read the compiler’s words and the line they name. The loop’s `}` is further down in `exec()`, below these lines, so none is missing here: look for a missing `;` or `,`, or a bracket.

### a semicolon missing after off

```c
  off = elf.phoff
  for(i = 0; i < elf.phnum;
      i++, off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Did not build. Line 0. Compiler: `kernel/exec.c:43: error: ';' expected (got 'for')`
- Hint (build): The kernel did not build. Read the compiler’s words and the line they name. The loop’s `}` is further down in `exec()`, below these lines, so none is missing here: look for a missing `;` or `,`, or a bracket.

### a misspelt name in the head

```c
  off = elf.phoff;
  for(i = 0; i < elf.phnum;
      i++, of += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Did not build. Line 3. Compiler: `kernel/exec.c:44: error: 'of' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `of`. Check the spelling: small and large letters count.

### a step of 1 byte

```c
  off = elf.phoff;
  for(i = 0; i < elf.phnum;
      i++, off += 1){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 never ran `/init`, because its segment was not loaded. Does the first round read the header at `elf.phoff`, and each next round the one `sizeof(ph)` bytes further on, also after a round that ends at `continue`?

### one header only

```c
  off = elf.phoff;
  for(i = 0; i < 1;
      i++, off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Output: `"usertrap(): unexpected scause 0x000000000000000c pid=1\n            sepc=0x0000000000000000 stval=0x0000000000000000\npanic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 never ran `/init`, because its segment was not loaded. Does the first round read the header at `elf.phoff`, and each next round the one `sizeof(ph)` bytes further on, also after a round that ends at `continue`?

### off from 0

```c
  off = 0;
  for(i = 0; i < elf.phnum;
      i++, off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Output: `"panic: init exiting\n"` · End: The kernel stopped with a panic: `init exiting`.
- Hint (panic): The kernel stopped with a panic. `panic: init exiting`: process 1 never ran `/init`, because its segment was not loaded. Does the first round read the header at `elf.phoff`, and each next round the one `sizeof(ph)` bytes further on, also after a round that ends at `continue`?

### the offset hard-coded at 64

```c
  off = 64;
  for(i = 0; i < elf.phnum;
      i++, off += sizeof(ph)){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right, but the program headers start where the ELF header says: at `elf.phoff`. A program whose headers are elsewhere in its file would not load. (general)

