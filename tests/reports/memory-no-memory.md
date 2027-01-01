<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1)
    printf("no memory\n");
  else
    printf("got it\n");
  exit(0);
}
```

- Output: `"no memory\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `""` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (crash): xv6 stopped the program at `p[0] = 'a';`: `sbrk` failed and gave back -1, which is not an address of the process. Check `p` before you use it.
- Again: Under the line of `sbrk`, add `if (p == (char *)-1) {`, then `printf("no memory\n");` and `exit(1);`, and then `}`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- PASS (pass): The program checks what `sbrk` gave back before it uses the memory.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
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
  char *p = sbrk(100000000);
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:11: error: a character is missing here`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:15: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- Hint (without): Keep `p[0] = 'a';`: when `sbrk` works, the program should use its memory.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  exit(0);
}
```

- Output: `"no memory\n"`
- Hint (also): Output is right here, but with `sbrk(4096)`, which works, the program shows nothing. Is the `printf` of `done` still there, and does `exit(0);` stand below it, as the last line?

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
}
```

- Output: `"no memory\n"`
- Hint (also): Output is right here, but with `sbrk(4096)`, which works, the program shows `done` and then runs on past the end of `main`, and xv6 stops it. Keep `exit(0);` as its last line.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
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
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:17: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:13: error: a character is missing here`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- PASS (pass): The program checks what `sbrk` gave back before it uses the memory.

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- Hint (also): Output is right here, but with `sbrk(4096)`, which works, the program should go on, use `p`, and show `done` once, as it did before. Keep `p[0] = 'a';` and the `printf` of `done` after the check.

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
  exit(0);
}
```

- Output: `"no memory\n"`
- PASS (pass): The program checks what `sbrk` gave back before it uses the memory.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (p == (char *)-1) {
  char *p = sbrk(100000000);
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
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
  char *p = sbrk(100000000);
    printf("no memory\n");
  if (p == (char *)-1) {
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- Hint (also): Output is right here, but with `sbrk(4096)`, which works, the program still says `no memory`. Say it only when `p` is -1: is the test `p == (char *)-1`, and is the `printf` of `no memory` in the braces of the `if`?

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  p[0] = 'a';
  }
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- Hint (without): `p[0] = 'a';` stands after `exit(1);` in the braces of the `if`, so it never runs. Put it after the `}`, where the program goes on when `sbrk` works.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  printf("done\n");
  p[0] = 'a';
  exit(0);
}
```

- Output: `"no memory\n"`
- PASS (pass): The program checks what `sbrk` gave back before it uses the memory.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  exit(0);
  printf("done\n");
}
```

- Output: `"no memory\n"`
- Hint (also): Output is right here, but with `sbrk(4096)`, which works, the program shows nothing. Is the `printf` of `done` still there, and does `exit(0);` stand below it, as the last line?

### the check against 0

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == 0) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `""` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (crash): xv6 stopped the program at `p[0] = 'a';`. `sbrk` gives back -1 when it fails, not 0. Compare `p == (char *)-1`.

### the check p < 0

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p < 0) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `""` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (crash): xv6 stopped the program at `p[0] = 'a';`. An address is never less than 0, so the check did not see -1. Compare `p == (char *)-1`.

### the check p == -1

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == -1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- PASS (pass): The program checks what `sbrk` gave back before it uses the memory.

### the check (int)p < 0, no exit(1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if ((int)p < 0)
    printf("no memory\n");
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (crash): xv6 stopped the program at `p[0] = 'a';`. The check saw -1, but the program went on to use `p`. When `p` is -1, end the program with `exit(1);` after the `printf`: put the two lines in braces under the `if`.

### the check p <= -1

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p <= -1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- Hint (also): Output is right here, but with `sbrk(4096)`, which works, the program still says `no memory`. Say it only when `p` is -1: is the test `p == (char *)-1`, and is the `printf` of `no memory` in the braces of the `if`?

### the check (int)p == -1

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if ((int)p == -1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- PASS (pass): The program checks what `sbrk` gave back before it uses the memory.

### no exit(1) in the check

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (crash): xv6 stopped the program at `p[0] = 'a';`. The check saw -1, but the program went on to use `p`. When `p` is -1, end the program with `exit(1);` after the `printf`: put the two lines in braces under the `if`.

### exit(0) in the check

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(0);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- Hint (status): Output is right, but the program ends with the wrong exit status. After the line, end it with `exit(1);`.

### the check below p[0]

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  p[0] = 'a';
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  printf("done\n");
  exit(0);
}
```

- Output: `""` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (crash): xv6 stopped the program at `p[0] = 'a';`, before it came to the check. Put the check right under the line of `sbrk`.

### no braces: exit(1) always

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1)
    printf("no memory\n");
  exit(1);
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- Hint (also): Output is right here, but with `sbrk(4096)`, which works, the program ends with exit status 1 and shows nothing. Let only the lines of the check run when `p` is -1: put them in the braces of the `if`.

### done in the check

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("done\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"done\n"`
- Hint (output): Output shows `done`, but `sbrk` failed. When `p` is -1, the program should say `no memory` and end there, with `exit(1);`.

### sbrk(4096) in place of 100000000

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"done\n"`
- Hint (without): Keep `sbrk(100000000)`: the check also runs your program with a size that fits.

### No memory in capitals

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("No memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"No memory\n"`
- Hint (output): Look at the words in Output. It should show exactly `no memory`.

### exit(1) before printf

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    exit(1);
    printf("no memory\n");
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. When `p` is -1, the program should show `no memory` with `printf`, and then end with `exit(1);`.

### else around the rest

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  } else {
    p[0] = 'a';
    printf("done\n");
  }
  exit(0);
}
```

- Output: `"no memory\n"`
- PASS (pass): The program checks what `sbrk` gave back before it uses the memory.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(1);
}
```

- Output: `"no memory\n"`
- Hint (also): Output is right here, but with `sbrk(4096)`, which works, the program should show `done` and end with exit status 0. Keep `exit(0);` as its last line.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:16: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  exit(0);
}
```

- Output: `"no memory\n"`
- PASS (pass): The program checks what `sbrk` gave back before it uses the memory.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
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
  char *p = sbrk(100000000);
  if (p == (char *)-1) {
    printf("no memory\n");
    exit(1);
  }
  p[0] = 'a';
  printf("done\n");
  return 0;
}
```

- Output: `"no memory\n"`
- Hint (also): Output is right here, but with `sbrk(4096)`, which works, the program shows `done` and then runs on past the end of `main`, and xv6 stops it. Keep `exit(0);` as its last line.

