### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `""` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (crash): xv6 stopped the program at `p[5000] = 'z';`. The program asked for 4096 bytes, `p[0]` to `p[4095]`, so `p[5000]` is past the end. Ask for more on the line of `sbrk`.
- Again: Change `sbrk(4096)` to `sbrk(8192)`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- PASS (pass): The process asked for every byte that it uses.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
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
  char *p = sbrk(8192);
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- PASS (pass): The process asked for every byte that it uses.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"␀\n"`
- Hint (without): Keep `p[5000] = 'z';`: the program needs that byte. Ask for enough memory that it has it.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. Is `printf("%c\n", p[5000]);` still there?

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
}
```

- Output: `"z\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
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
  char *p = sbrk(8192);
  p[0] = 'a';
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- PASS (pass): The process asked for every byte that it uses.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- PASS (pass): The process asked for every byte that it uses.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\nz\n"`
- Hint (output): Output should show only `z`, the byte at `p[5000]`. Put back the lines under `sbrk` as they were.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
  exit(0);
}
```

- Output: `"z\n"`
- PASS (pass): The process asked for every byte that it uses.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  p[0] = 'a';
  char *p = sbrk(8192);
  p[5000] = 'z';
  printf("%c\n", p[5000]);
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
  char *p = sbrk(8192);
  p[5000] = 'z';
  p[0] = 'a';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- PASS (pass): The process asked for every byte that it uses.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  printf("%c\n", p[5000]);
  p[5000] = 'z';
  exit(0);
}
```

- Output: `"␀\n"`
- Hint (output): Output should show only `z`, the byte at `p[5000]`. Put back the lines under `sbrk` as they were.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  exit(0);
  printf("%c\n", p[5000]);
}
```

- Output: `""`
- Hint (output): Nothing showed. Is `printf("%c\n", p[5000]);` still there?

### sbrk(5000), one byte too few

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(5000);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- Hint (without): Output is right, but `p[5000]` is past the bytes that the program asked for: `sbrk(n)` gives `p[0]` to `p[n - 1]`. The kernel gave a whole page, so xv6 did not stop the program this time. Ask for at least 5001 bytes.

### sbrk(4097)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4097);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- Hint (without): Output is right, but `p[5000]` is past the bytes that the program asked for: `sbrk(n)` gives `p[0]` to `p[n - 1]`. The kernel gave a whole page, so xv6 did not stop the program this time. Ask for at least 5001 bytes.

### sbrk(4096 + 1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096 + 1);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- Hint (without): Output is right, but `p[5000]` is past the bytes that the program asked for: `sbrk(n)` gives `p[0]` to `p[n - 1]`. The kernel gave a whole page, so xv6 did not stop the program this time. Ask for at least 5001 bytes.

### sbrk(4096 + 905), just enough

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096 + 905);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- PASS (pass): The process asked for every byte that it uses.

### sbrk(5001), just enough

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(5001);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- PASS (pass): The process asked for every byte that it uses.

### sbrk(4096) as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `""` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (crash): xv6 stopped the program at `p[5000] = 'z';`. The program asked for 4096 bytes, `p[0]` to `p[4095]`, so `p[5000]` is past the end. Ask for more on the line of `sbrk`.
- Again: Change `sbrk(4096)` to `sbrk(8192)`.

### sbrk(4096) twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  sbrk(4096);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- PASS (pass): The process asked for every byte that it uses.

### p[4095] in place of p[5000]

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[4095] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"␀\n"`
- Hint (without): Keep `p[5000] = 'z';`: the program needs that byte. Ask for enough memory that it has it.

### p[0] shown

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[0]);
  exit(0);
}
```

- Output: `"a\n"`
- Hint (output): Output shows `a`, the byte at `p[0]`. Show `p[5000]`, where the program put `z`.

### p[9000] written, p[5000] shown

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[9000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `""` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (without): Keep `p[5000] = 'z';`: the program needs that byte. Ask for enough memory that it has it.

### sbrk(100000)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- PASS (pass): The process asked for every byte that it uses.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(1);
}
```

- Output: `"z\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
```

- Did not build. Line 0. Compiler: `workbench.c:13: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  exit(0);
}
```

- Output: `"z\n"`
- PASS (pass): The process asked for every byte that it uses.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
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
  char *p = sbrk(8192);
  p[0] = 'a';
  p[5000] = 'z';
  printf("%c\n", p[5000]);
  return 0;
}
```

- Output: `"z\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

