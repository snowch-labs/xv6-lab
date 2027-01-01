<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("nosuch", 0);
  printf("%d\n", fd);
  exit(0);
}
```

- Output: `"-1\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == 0) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"notes are open\n"`
- Hint (output): Output says `notes are open`, but xv6 has no file `notes`. `open` gave back -1 here. What does the `if` compare `fd` with?
- Again: Compare with -1: `if (fd == -1)`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- PASS (pass): A failed call gives back -1, and the program checks for it before it goes on.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: 'fd' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `fd`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:11: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  printf("notes are open\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:14: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (without): Keep the line that says `notes are open`. It is for a file that does open.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
}
```

- Output: `"no notes\n"`
- Hint (also): Output is right here, but with a file that xv6 has, such as `README`, the program says `notes are open` and then runs past the end of `main`. Keep `exit(0)` as its last line.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: redeclaration of 'fd'`
- Hint (build): This line makes the variable `fd` again, but the program already has it. Make each variable once.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:16: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  }
  printf("notes are open\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:13: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (also): Output is right here, but with a file that xv6 has, such as `README`, this program should show only `notes are open` and then end with `exit(0)`, and it does not.

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
  exit(0);
}
```

- Output: `"no notes\n"`
- PASS (pass): A failed call gives back -1, and the program checks for it before it goes on.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fd == -1) {
  int fd = open("notes", 0);
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: 'fd' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `fd`. Check the spelling: small and large letters count.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
    printf("no notes\n");
  if (fd == -1) {
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (without): Put the `printf` of `no notes` inside the braces of the `if`, so that it runs only when `open` fails.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  printf("notes are open\n");
  }
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (without): The `printf` of `notes are open` stands right after an `exit(0)`, so it can never run. It belongs after the closing brace of the `if`, above the last `exit(0)`.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  exit(0);
  printf("notes are open\n");
}
```

- Output: `"no notes\n"`
- Hint (without): The `printf` of `notes are open` stands right after an `exit(0)`, so it can never run. It belongs after the closing brace of the `if`, above the last `exit(0)`.

### if (fd < 0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd < 0) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- PASS (pass): A failed call gives back -1, and the program checks for it before it goes on.

### if (fd <= -1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd <= -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- PASS (pass): A failed call gives back -1, and the program checks for it before it goes on.

### if (fd != 0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd != 0) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (without): This check would also say `no notes` for a file that does open, because its number is 3 or more, and that is not 0. Check for the number that means the call failed.

### if (fd == 1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == 1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"notes are open\n"`
- Hint (output): Output says `notes are open`, but `open` failed. Which number does a failed call give back?
- Again: Compare with -1: `if (fd == -1)`.

### if (fd == 3)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == 3) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"notes are open\n"`
- Hint (output): Output says `notes are open`, but `open` failed. Which number does a failed call give back?
- Again: Compare with -1: `if (fd == -1)`.

### if (fd < 1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd < 1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- PASS (pass): A failed call gives back -1, and the program checks for it before it goes on.

### if (fd > 0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd > 0) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"notes are open\n"`
- Hint (output): Output says `notes are open`, but `open` failed. Which number does a failed call give back?
- Again: Compare with -1: `if (fd == -1)`.

### if (fd = -1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd = -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (without): With one `=`, the `if` puts the number into `fd` and does not compare. With -1 it then always runs its lines. Compare with two: `==`.

### if (-1 == fd)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (-1 == fd) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- PASS (pass): A failed call gives back -1, and the program checks for it before it goes on.

### if (fd == - 1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == - 1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- PASS (pass): A failed call gives back -1, and the program checks for it before it goes on.

### if (fd)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (also): Output is right here, but with a file that xv6 has, such as `README`, this program also says `no notes`. Check for the number that means the call failed.

### if (fd != 3)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd != 3) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (without): A file that opens gets a small number, but not always the same one. Check for the number that means the call failed.

### if (1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (also): Output is right here, but with a file that xv6 has, such as `README`, this program also says `no notes`. Check for the number that means the call failed.

### README in place of notes

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("README", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"notes are open\n"`
- Hint (without): Keep the call `open("notes", 0)`. The check is about what it gives back.

### the check deleted, no notes shown always

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  printf("no notes\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (without): Keep the `if`. The program should say `no notes` only when `open` fails.

### notes are open changed to no notes

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("no notes\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (without): Keep the line that says `notes are open`. It is for a file that does open.

### exit(-1) in the braces

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(-1);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no exit in the braces

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\nnotes are open\n"`
- Hint (output): Both lines show: after `no notes` the program went on to the `printf` of `notes are open`. Inside the braces of the `if`, `exit(0)` ends the program after `no notes`.

### no braces

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1)
    printf("no notes\n");
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\nnotes are open\n"`
- Hint (output): Both lines show: after `no notes` the program went on to the `printf` of `notes are open`. Inside the braces of the `if`, `exit(0)` ends the program after `no notes`.

### a quotation mark lost

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes, 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: missing terminating quotation mark`
- Hint (build): A quotation mark is missing on this line. The text needs a `"` before it and another after it.

### the example pasted in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("nosuch", 0);
  printf("%d\n", fd);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"-1\nno notes\n"`
- Hint (without): Keep the call `open("notes", 0)`. The check is about what it gives back.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(1);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  
  printf("notes are open\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:15: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  exit(0);
}
```

- Output: `"no notes\n"`
- PASS (pass): A failed call gives back -1, and the program checks for it before it goes on.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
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
  int fd = open("notes", 0);
  if (fd == -1) {
    printf("no notes\n");
    exit(0);
  }
  printf("notes are open\n");
  return 0;
}
```

- Output: `"no notes\n"`
- Hint (also): Output is right here, but with a file that xv6 has, such as `README`, the program says `notes are open` and then runs past the end of `main`. Keep `exit(0)` as its last line.

