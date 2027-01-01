<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[4096] = 'b';
    exit(0);
  }
  wait(&status);
  printf("parent: %d\n", status);
  exit(0);
}
```

- Output: `"parent: -1\n"` · A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(0);
  printf("child ok\n");
  exit(0);
}
```

- Output: `"child ok\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): The parent still calls `wait(0)`, which gives it no exit status. Call `wait(&status)`, and then test `status`.
- Again: Change `wait(0)` to `wait(&status)`, and put the `printf` lines in `if (status != 0) { ... } else { ... }`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- PASS (pass): The parent found out from the exit status that xv6 had ended the child, and went on.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Did not build. Line 12. Compiler: `workbench.c:12: error: 'status' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `status`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:12: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:20: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child ok\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): The parent does not call `wait(&status)` after the child’s braces, so it does not get the child’s exit status. Put `wait(&status);` right after the `}` of the child, and then test `status`.

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:15: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 16 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\nchild ok\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): Both lines showed. Put the `printf` of `child ok` in the `else` braces, so that only one of them runs.

### line 18 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:20: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 19 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
}
```

- Output: `"child failed\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: redeclaration of 'status'`
- Hint (build): This line makes the variable `status` again, but the program already has it. Make each variable once.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:22: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:14: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- PASS (pass): The parent found out from the exit status that xv6 had ended the child, and went on.

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:22: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 16 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Did not build. Line 17. Compiler: `workbench.c:17: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 18 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:20: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 19 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- PASS (pass): The parent found out from the exit status that xv6 had ended the child, and went on.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
  int status;
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: 'status' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `status`. Check the spelling: small and large letters count.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
    char *p = sbrk(4096);
  if (fork() == 0) {
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- PASS (pass): The parent found out from the exit status that xv6 had ended the child, and went on.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  wait(&status);
  }
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child ok\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): The parent does not call `wait(&status)` after the child’s braces, so it does not get the child’s exit status. Put `wait(&status);` right after the `}` of the child, and then test `status`.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  if (status != 0) {
  wait(&status);
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child ok\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): The parent does not call `wait(&status)` after the child’s braces, so it does not get the child’s exit status. Put `wait(&status);` right after the `}` of the child, and then test `status`.

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
    printf("child failed\n");
  if (status != 0) {
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (also): Output is right here, but when the child writes to `p[100]`, which is in its memory, it ends with `exit(0)`, and the parent should say `child ok`. Say `child failed` only when `status` is not 0.

### lines 16 and 17 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
    printf("child ok\n");
  } else {
  }
  exit(0);
}
```

- Output: `"child failed\nchild ok\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): Both lines showed. Put the `printf` of `child ok` in the `else` braces, so that only one of them runs.

### lines 18 and 19 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  exit(0);
  }
}
```

- Output: `"child failed\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### wait(0), the test kept

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(0);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child ok\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): The parent still calls `wait(0)`, which gives it no exit status. Call `wait(&status)`, and then test `status`.
- Again: Change `wait(0)` to `wait(&status)`, and put the `printf` lines in `if (status != 0) { ... } else { ... }`.

### no else: both lines

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  }
  printf("child ok\n");
  exit(0);
}
```

- Output: `"child failed\nchild ok\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): Both lines showed. Put the `printf` of `child ok` in the `else` braces, so that only one of them runs.

### while in place of if: the parent never ends

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  while (status != 0) {
    printf("child failed\n");
  }
  exit(0);
}
```

- Output: `"child failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild failed\nchild "` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. Does a loop go round for ever, or does a process wait for something that never comes?

### always child failed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  printf("child failed\n");
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (also): Output is right here, but when the child writes to `p[100]`, which is in its memory, it ends with `exit(0)`, and the parent should say `child ok`. Say `child failed` only when `status` is not 0.

### the test status == -1

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status == -1) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- PASS (pass): The parent found out from the exit status that xv6 had ended the child, and went on.

### the test status < 0

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status < 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- PASS (pass): The parent found out from the exit status that xv6 had ended the child, and went on.

### the test status == 0, the lines swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status == 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child ok\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): The parent says `child ok`, but xv6 ended the child with status -1. After `wait(&status)`, say `child failed` when `status` is not 0.

### the test before wait

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  wait(&status);
  exit(0);
}
```

- Output: `"child ok\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): The parent says `child ok`, but xv6 ended the child with status -1. After `wait(&status)`, say `child failed` when `status` is not 0.

### no exit in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (without): Keep `exit(0);` as the last line of the child: a child must end with `exit`, or it goes on where it should not.

### return 0 in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    return 0;
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (without): Keep `exit(0);` as the last line of the child: a child must end with `exit`, or it goes on where it should not.

### sbrk(8192) in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(8192);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child ok\n"`
- Hint (without): Keep `sbrk(4096)` in the child: the child should fail, and the parent should find that out from its exit status.

### sbrk(2 * 4096) in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(2 * 4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child ok\n"`
- Hint (without): Keep `sbrk(4096)` in the child: the child should fail, and the parent should find that out from its exit status.

### p[ 5000 ] with spaces

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[ 5000 ] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (without): Keep the line `p[5000] = 'z';` in the child as it is: the parent should find out that the child failed, and the check also runs your program with another address there.

### p[100] in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[100] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child ok\n"`
- Hint (without): Keep the line `p[5000] = 'z';` in the child as it is: the parent should find out that the child failed, and the check also runs your program with another address there.

### child failed in capitals

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("Child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"Child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): Look at the words in Output. It should show exactly `child failed`.

### int r = wait(&status), a wrong test

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  int r = wait(&status);
  if (r < 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child ok\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (output): The parent says `child ok`, but xv6 ended the child with status -1. After `wait(&status)`, say `child failed` when `status` is not 0.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(1);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (without): Keep `exit(0);` as the last line of the child: a child that ends well says so with exit status 0, and the parent tells the two cases apart by it.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:21: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  exit(0);
}
```

- Output: `"child failed\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- PASS (pass): The parent found out from the exit status that xv6 had ended the child, and went on.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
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
  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(&status);
  if (status != 0) {
    printf("child failed\n");
  } else {
    printf("child ok\n");
  }
  return 0;
}
```

- Output: `"child failed\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

