<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  sbrk(10000000);
  int pid = fork();
  printf("fork gave %d\n", pid);
  exit(0);
}
```

- Output: `"fork gave -1\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
  }
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"no memory\nno memory\n"`
- Hint (output): `no memory` showed. The parent makes both children before it waits, so both are alive at the same time, and two of 10 MB do not fit in 16 MB. Let the parent wait for the first child before it makes the second.
- Again: Move one `wait(0);` into the loop, right under the `}` of the `if`, and delete the other.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- PASS (pass): The first child’s memory came back when the parent waited for it, so the second child could have it.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:17: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 17 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:19: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 18 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
}
```

- Output: `"got it\ngot it\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:21: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 17 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:19: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 18 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  exit(0);
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- PASS (pass): The first child’s memory came back when the parent waited for it, so the second child could have it.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
    if (fork() == 0) {
  for (int i = 0; i < 2; i++) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\n"`
- Hint (output): Only one child said `got it`. Two should: does the loop still run twice, and does each child still reach its `printf`?

### lines 17 and 18 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  exit(0);
  }
}
```

- Output: `"got it\n"`
- Hint (output): Only one child said `got it`. Two should: does the loop still run twice, and does each child still reach its `printf`?

### wait in the loop and twice after it

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- PASS (pass): The first child’s memory came back when the parent waited for it, so the second child could have it.

### wait above the if

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    wait(0);
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- PASS (pass): The first child’s memory came back when the parent waited for it, so the second child could have it.

### wait(0) in the child too, the parent waits in the loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      wait(0);
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- PASS (pass): The first child’s memory came back when the parent waited for it, so the second child could have it.

### wait in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      wait(0);
      exit(0);
    }
  }
  exit(0);
}
```

- Output: `"got it\nno memory\n"`
- Hint (output): `no memory` showed: the first child’s 10 MB were not back yet when the second child asked. The memory of a child comes back once it has ended and the parent has waited for it. Wait for the first child before the second is made.

### sbrk(5000000)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(5000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- Hint (without): Keep `sbrk(10000000)`: each child should get its 10 MB.

### the loop runs once

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 1; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\n"`
- Hint (output): Only one child said `got it`. Two should: does the loop still run twice, and does each child still reach its `printf`?

### the child gives the memory back

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      sbrk(-10000000);
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- Hint (without): Keep the children as they are: each takes its 10 MB and ends. Change when the parent makes the second child.

### no exit in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- Hint (without): Keep `exit(0);` as the last line of the child: without it, the child goes on with the loop after its `printf`, and calls `fork` and `wait` itself, as the parent does.

### if and else with braces in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1) {
        printf("no memory\n");
      } else {
        printf("got it\n");
      }
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- PASS (pass): The first child’s memory came back when the parent waited for it, so the second child could have it.

### the children end with exit(1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(1);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- Hint (without): Keep `exit(0);` as the last line of each child: a child that got its memory ends well, and says so with exit status 0.

### exit(1) in the no-memory branch, exit(0) last

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1) {
        printf("no memory\n");
        exit(1);
      }
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- PASS (pass): The first child’s memory came back when the parent waited for it, so the second child could have it.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(1);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- Hint (without): Keep `exit(0);` as the last line of each child: a child that got its memory ends well, and says so with exit status 0.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    
    wait(0);
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:20: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  exit(0);
}
```

- Output: `"got it\ngot it\n"`
- PASS (pass): The first child’s memory came back when the parent waited for it, so the second child could have it.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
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
  for (int i = 0; i < 2; i++) {
    if (fork() == 0) {
      char *p = sbrk(10000000);
      if (p == (char *)-1)
        printf("no memory\n");
      else
        printf("got it\n");
      exit(0);
    }
    wait(0);
  }
  return 0;
}
```

- Output: `"got it\ngot it\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

