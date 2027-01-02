<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a = (char *)0x40000000;
  int n = write(1, a, 5);
  printf("%d\n", n);
  exit(0);
}
```

- Output: `"0\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, end, 3);
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. `end` holds the end of the memory, the address right after the 4096 bytes. The kernel found no bytes of the process there, so `write` wrote nothing. Which variable holds the address of the letters?
- Again: Change `end` to `p` in the `write`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: 'p' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `p`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"␀k\n"`
- Hint (without): Keep `p[0] = 'o';` and the lines under it: the program should write the letters into its memory.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"o␀\n"`
- Hint (output): Output should show exactly `ok`. Put back the lines that write the letters as they were, and give `write` the address `p`.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok␀"`
- Hint (output): Output should show exactly `ok`. Put back the lines that write the letters as they were, and give `write` the address `p`.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed: no line writes the letters any more. Keep `write(1, p, 3);`, with the address where the letters are, as the line before `exit(0);`.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
}
```

- Output: `"ok\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: redeclaration of 'p'`
- Hint (build): This line makes the variable `p` again, but the program already has it. Make each variable once.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: redeclaration of 'end'`
- Hint (build): This line makes the variable `end` again, but the program already has it. Make each variable once.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\nok\n"`
- Hint (output): Output should show exactly `ok`. Put back the lines that write the letters as they were, and give `write` the address `p`.

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *end = sbrk(0);
  char *p = sbrk(4096);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'o';
  char *end = sbrk(0);
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[1] = 'k';
  p[0] = 'o';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[2] = '\n';
  p[1] = 'k';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  write(1, p, 3);
  p[2] = '\n';
  exit(0);
}
```

- Output: `"ok␀"`
- Hint (output): Output should show exactly `ok`. Put back the lines that write the letters as they were, and give `write` the address `p`.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  exit(0);
  write(1, p, 3);
}
```

- Output: `""`
- Hint (output): `write` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### end, as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, end, 3);
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. `end` holds the end of the memory, the address right after the 4096 bytes. The kernel found no bytes of the process there, so `write` wrote nothing. Which variable holds the address of the letters?
- Again: Change `end` to `p` in the `write`.

### end - 4096

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, end - 4096, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### p + 4096

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p + 4096, 3);
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. Does `write` get the address where the letters are, `p`?

### the address 0x40000000

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, (char *)0x40000000, 3);
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. Does `write` get the address where the letters are, `p`?

### write of a text

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, "ok\n", 3);
  exit(0);
}
```

- Output: `"ok\n"`
- Hint (without): Keep `write(1, ..., 3)` with an address: the program should show the bytes that it put into its memory.

### write of 1 byte

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 1);
  exit(0);
}
```

- Output: `"o"`
- Hint (output): Only `o` showed. `write` writes as many bytes as its last number says: 3, for `o`, `k` and the new line.

### sbrk(0) only

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(0);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `""` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (without): Keep `sbrk(4096)`: the program should write the letters into the memory that it asked for.

### write below exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  exit(0);
  write(1, p, 3);
}
```

- Output: `""`
- Hint (output): `write` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(1);
}
```

- Output: `"ok\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
```

- Did not build. Line 0. Compiler: `workbench.c:15: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The kernel copied the bytes from an address in the process’s memory, and wrote them.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Did not build. Line 2. Compiler: `workbench.c:2: unsupported header stdio.h. Use the xv6 headers, not the host C library.`
- Hint (build): This page has only the headers of xv6. Use the two `#include` lines of the example.

### return 0 in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  char *end = sbrk(0);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  return 0;
}
```

- Output: `"ok\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

