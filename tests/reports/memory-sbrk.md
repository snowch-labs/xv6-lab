<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *old = sbrk(0);
  char *p = sbrk(4096);
  char *now = sbrk(0);
  int a = p - old;
  int b = now - old;
  printf("%d %d\n", a, b);
  exit(0);
}
```

- Output: `"0 4096\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  sbrk(4096);
  char *p = sbrk(0);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `""` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (crash): xv6 stopped the program at `p[0] = 'h';`. `sbrk(0)` comes after `sbrk(4096)`, so it gives back the new end, and `p[0]` is the first byte past the end. Which call gives back where the new bytes start?
- Again: Delete `sbrk(4096);`, and change `sbrk(0)` to `sbrk(4096)`: then `p` holds the address that `sbrk(4096)` gives back.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): `p` holds the address that `sbrk` gave back: the first of the new bytes.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: 'p' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `p`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"␀i\n"`
- Hint (without): Keep `p[0] = 'h';` and the lines under it: the program should write the letters into the new memory.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"h␀\n"`
- Hint (output): Look at the letters in Output. It should show exactly `hi`. Put back the lines that write the letters as they were.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi␀"`
- Hint (output): Look at the letters in Output. It should show exactly `hi`. Put back the lines that write the letters as they were.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. Is `write(1, p, 3);` still there, after the three letters?

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
}
```

- Output: `"hi\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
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
  p[0] = 'h';
  p[1] = 'i';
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
  p[0] = 'h';
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): `p` holds the address that `sbrk` gave back: the first of the new bytes.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): `p` holds the address that `sbrk` gave back: the first of the new bytes.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): `p` holds the address that `sbrk` gave back: the first of the new bytes.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\nhi\n"`
- Hint (output): Look at the letters in Output. It should show exactly `hi`. Put back the lines that write the letters as they were.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): `p` holds the address that `sbrk` gave back: the first of the new bytes.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  p[0] = 'h';
  char *p = sbrk(4096);
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: 'p' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `p`. Check the spelling: small and large letters count.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[1] = 'i';
  p[0] = 'h';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): `p` holds the address that `sbrk` gave back: the first of the new bytes.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[2] = '\n';
  p[1] = 'i';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): `p` holds the address that `sbrk` gave back: the first of the new bytes.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  write(1, p, 3);
  p[2] = '\n';
  exit(0);
}
```

- Output: `"hi␀"`
- Hint (output): Look at the letters in Output. It should show exactly `hi`. Put back the lines that write the letters as they were.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  exit(0);
  write(1, p, 3);
}
```

- Output: `""`
- Hint (output): `write` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### sbrk(0) above sbrk(4096), p from sbrk(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(0);
  sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): `p` holds the address that `sbrk` gave back: the first of the new bytes.

### sbrk(4096) kept, p from sbrk(4096) too

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  sbrk(4096);
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): Right, but the program now asks for 4096 bytes twice, and uses only the second ones. One line, `char *p = sbrk(4096);`, is enough.

### sbrk(0) only

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(0);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `""` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (crash): xv6 stopped the program at `p[0] = 'h';`. The program asks for no bytes now, so `p[0]` is past the end of its memory. Keep `sbrk(4096)`, and let `p` hold what it gives back.

### sbrk(3)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(3);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): `p` holds the address that `sbrk` gave back: the first of the new bytes.

### p from sbrk(0) minus 4096

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  sbrk(4096);
  char *p = sbrk(0) - 4096;
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): `p` holds the address that `sbrk` gave back: the first of the new bytes.

### write of 1 byte

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 1);
  exit(0);
}
```

- Output: `"h"`
- Hint (output): Only `h` showed. `write` writes as many bytes as its last number says: 3, for `h`, `i` and the new line.

### write of a text

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, "hi\n", 3);
  exit(0);
}
```

- Output: `"hi\n"`
- Hint (without): Write the bytes at `p` with `write(1, p, 3)`, not a text in quotation marks: the program should show what it put into its new memory.

### printf of the bytes

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  printf("%c%c\n", p[0], p[1]);
  exit(0);
}
```

- Output: `"hi\n"`
- Hint (without): Keep `write(1, p, 3)`: the program should show what it put into its new memory.

### h in capitals

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'H';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"Hi\n"`
- Hint (without): Keep `p[0] = 'h';` and the lines under it: the program should write the letters into the new memory.

### p[3] in place of p[2]

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[3] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi␀"`
- Hint (output): Look at the letters in Output. It should show exactly `hi`. Put back the lines that write the letters as they were.

### write below exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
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
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(1);
}
```

- Output: `"hi\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
```

- Did not build. Line 0. Compiler: `workbench.c:14: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"hi\n"`
- PASS (pass): `p` holds the address that `sbrk` gave back: the first of the new bytes.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'h';
  p[1] = 'i';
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
  p[0] = 'h';
  p[1] = 'i';
  p[2] = '\n';
  write(1, p, 3);
  return 0;
}
```

- Output: `"hi\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

