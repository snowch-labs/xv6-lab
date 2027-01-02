<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'a';
  sbrk(-4096);
  p = sbrk(4096);
  printf("%d\n", p[0]);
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
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  sbrk(-4096);
  p = sbrk(4096);
  write(1, p, 3);
  exit(0);
}
```

- Output: `"␀␀␀"`
- Hint (output): Output shows three zero bytes. They come from the new page: the kernel filled it with zeros, so the letters are gone. Write the bytes before the page goes back.
- Again: Move `write(1, p, 3);` up, above `sbrk(-4096);`.

### the answer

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
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The program used its bytes before it gave the page back. A new page would have held only zeros.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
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
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"␀k\n"`
- Hint (without): Keep `p[0] = 'o';` and the lines under it: the program should write the letters into its page.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'o';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"o␀\n"`
- Hint (output): Output should show exactly `ok`. Put back the lines that write the letters as they were, and write them before the page goes back.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'o';
  p[1] = 'k';
  write(1, p, 3);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok␀"`
- Hint (output): Output should show exactly `ok`. Put back the lines that write the letters as they were, and write them before the page goes back.

### line 11 deleted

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
  sbrk(-4096);
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. Is `write(1, p, 3);` still there, and does `p` hold an address in the process’s memory when `write` comes?

### line 12 deleted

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
- Hint (without): Keep `sbrk(-4096);`: the program should give the page back when it no longer needs it.

### line 13 deleted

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
  sbrk(-4096);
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
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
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
  p[0] = 'o';
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The program used its bytes before it gave the page back. A new page would have held only zeros.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'o';
  p[1] = 'k';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The program used its bytes before it gave the page back. A new page would have held only zeros.

### line 10 twice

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
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The program used its bytes before it gave the page back. A new page would have held only zeros.

### line 11 twice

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
  write(1, p, 3);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok\nok\n"`
- Hint (output): Output should show exactly `ok`. Put back the lines that write the letters as they were, and write them before the page goes back.

### line 12 twice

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
  sbrk(-4096);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok\n"`
- Hint (without): The program gives back 4096 bytes twice, but it asked for them only once, so one of the two gives back memory that it had from the start. Give the page back once, after `write`.

### line 13 twice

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
  sbrk(-4096);
  exit(0);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The program used its bytes before it gave the page back. A new page would have held only zeros.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  p[0] = 'o';
  char *p = sbrk(4096);
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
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
  p[1] = 'k';
  p[0] = 'o';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The program used its bytes before it gave the page back. A new page would have held only zeros.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'o';
  p[2] = '\n';
  p[1] = 'k';
  write(1, p, 3);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The program used its bytes before it gave the page back. A new page would have held only zeros.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'o';
  p[1] = 'k';
  write(1, p, 3);
  p[2] = '\n';
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok␀"`
- Hint (output): Output should show exactly `ok`. Put back the lines that write the letters as they were, and write them before the page goes back.

### lines 11 and 12 swapped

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
  sbrk(-4096);
  write(1, p, 3);
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. Is `write(1, p, 3);` still there, and does `p` hold an address in the process’s memory when `write` comes?

### lines 12 and 13 swapped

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
  sbrk(-4096);
}
```

- Output: `"ok\n"`
- Hint (without): `sbrk(-4096);` stands after `exit(0);`, so it never runs, and the page is never given back. Put `exit(0);` back as the last line.

### given back and asked for again, as given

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
  sbrk(-4096);
  p = sbrk(4096);
  write(1, p, 3);
  exit(0);
}
```

- Output: `"␀␀␀"`
- Hint (output): Output shows three zero bytes. They come from the new page: the kernel filled it with zeros, so the letters are gone. Write the bytes before the page goes back.
- Again: Move `write(1, p, 3);` up, above `sbrk(-4096);`.

### sbrk(-4096) deleted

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
- Hint (without): Keep `sbrk(-4096);`: the program should give the page back when it no longer needs it.

### sbrk(-4096) above the letters

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *p = sbrk(4096);
  sbrk(-4096);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
  exit(0);
}
```

- Output: `""` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (without): The program gives back 4096 bytes twice, but it asked for them only once, so one of the two gives back memory that it had from the start. Give the page back once, after `write`.

### the letters put into the new page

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
  sbrk(-4096);
  p = sbrk(4096);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  exit(0);
}
```

- Output: `"ok\n"`
- Hint (without): The program puts the letters into the new page again. Show the letters that it put into the first page: write them before it gives that page back.

### write after sbrk(-4096), no new page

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
  sbrk(-4096);
  write(1, p, 3);
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. Is `write(1, p, 3);` still there, and does `p` hold an address in the process’s memory when `write` comes?

### asked for again after write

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
  sbrk(-4096);
  p = sbrk(4096);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The program used its bytes before it gave the page back. A new page would have held only zeros.

### sbrk(-4096) twice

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
  sbrk(-4096);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok\n"`
- Hint (without): The program gives back 4096 bytes twice, but it asked for them only once, so one of the two gives back memory that it had from the start. Give the page back once, after `write`.

### sbrk(4096) in place of sbrk(-4096)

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
  sbrk(4096);
  exit(0);
}
```

- Output: `"ok\n"`
- Hint (without): Keep `sbrk(-4096);`: the program should give the page back when it no longer needs it.

### printf of a text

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
  printf("ok\n");
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok\n"`
- Hint (without): Keep `write(1, p, 3)`: the program should show the bytes that it put into its page.

### write of 1 byte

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
  write(1, p, 1);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"o"`
- Hint (output): Only `o` showed. `write` writes as many bytes as its last number says: 3, for `o`, `k` and the new line.

### write below exit(0)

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
  sbrk(-4096);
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
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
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
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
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
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The program used its bytes before it gave the page back. A new page would have held only zeros.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *p = sbrk(4096);
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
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
  p[0] = 'o';
  p[1] = 'k';
  p[2] = '\n';
  write(1, p, 3);
  sbrk(-4096);
  return 0;
}
```

- Output: `"ok\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

