<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "hi", 2);
    exit(0);
  }
  int n = read(fds[0], buf, 10);
  printf("read %d\n", n);
  n = read(fds[0], buf, 10);
  printf("then %d\n", n);
  exit(0);
}
```

- Output: `"read 2\n"` · The program was still running after 60 million steps of the simulated computer, so it was stopped.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: the parent’s second `read` waits. The pipe is empty, but a write end is still open. Which process still has a write end that it does not use?
- Again: The parent has its own `fds[1]`, a copy from `fork`. Add `close(fds[1]);` in the parent: after the `}` of the child’s block, and before the parent reads.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: 'fds' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `fds`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 14. Compiler: `workbench.c:14: error: 'buf' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `buf`. Check the spelling: small and large letters count.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"-1 then -1\nabc"`
- Hint (output): The program does not call `pipe(fds);` before `fork()`, so parent and child do not share one pipe. Call `pipe(fds);` first: `fork` copies its two ends into the child.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:13: error: a character is missing here`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:19: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: the parent’s second `read` waits. The pipe is empty, but a write end is still open. Which process still has a write end that it does not use?
- Again: The parent has its own `fds[1]`, a copy from `fork`. Add `close(fds[1]);` in the parent: after the `}` of the child’s block, and before the parent reads.

### line 15 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 16. Compiler: `workbench.c:16: error: 'a' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `a`. Check the spelling: small and large letters count.

### line 16 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 16. Compiler: `workbench.c:16: error: 'b' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `b`. Check the spelling: small and large letters count.

### line 17 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  exit(0);
}
```

- Output: `""`
- Hint (without): Keep the line `printf("%d then %d\n", a, b);` as it is: it shows what the two `read`s gave back.

### line 18 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
}
```

- Output: `"3 then 0\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: redeclaration of 'fds'`
- Hint (build): This line makes the variable `fds` again, but the program already has it. Make each variable once.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: redeclaration of 'buf'`
- Hint (build): This line makes the variable `buf` again, but the program already has it. Make each variable once.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:21: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:15: error: a character is missing here`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### line 15 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 16. Compiler: `workbench.c:16: error: redeclaration of 'a'`
- Hint (build): This line makes the variable `a` again, but the program already has it. Make each variable once.

### line 16 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Did not build. Line 17. Compiler: `workbench.c:17: error: redeclaration of 'b'`
- Hint (build): This line makes the variable `b` again, but the program already has it. Make each variable once.

### line 17 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n3 then 0\n"`
- Hint (output): Output should show exactly this:

### line 18 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[10];
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  pipe(fds);
  char buf[10];
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  if (fork() == 0) {
  pipe(fds);
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"-1 then -1\n"`
- Hint (output): The program does not call `pipe(fds);` before `fork()`, so parent and child do not share one pipe. Call `pipe(fds);` first: `fork` copies its two ends into the child.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
    write(fds[1], "abc", 3);
  if (fork() == 0) {
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  close(fds[1]);
  }
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program still does not end. A `close(fds[1])` in the child’s block could close only the child’s write end. The parent has its own, a copy from `fork`, and its second `read` waits while that one is open.
- Again: Add `close(fds[1]);` in the parent: after the `}` of the child’s block, and before the parent reads.

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  int a = read(fds[0], buf, 10);
  close(fds[1]);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### lines 15 and 16 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int b = read(fds[0], buf, 10);
  int a = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"0 then 3\n"`
- Hint (output): Output should show exactly this:

### lines 16 and 17 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  int b = read(fds[0], buf, 10);
  exit(0);
}
```

- Did not build. Line 16. Compiler: `workbench.c:16: error: 'b' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `b`. Check the spelling: small and large letters count.

### lines 17 and 18 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  exit(0);
  printf("%d then %d\n", a, b);
}
```

- Output: `""`
- Hint (output): Output should show exactly this:

### the close in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    close(fds[1]);
    exit(0);
  }
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program still does not end. A `close(fds[1])` in the child’s block could close only the child’s write end. The parent has its own, a copy from `fork`, and its second `read` waits while that one is open.
- Again: Add `close(fds[1]);` in the parent: after the `}` of the child’s block, and before the parent reads.

### the close in the child, after the write

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    close(fds[1]);
    exit(0);
  }
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program still does not end. A `close(fds[1])` in the child’s block could close only the child’s write end. The parent has its own, a copy from `fork`, and its second `read` waits while that one is open.
- Again: Add `close(fds[1]);` in the parent: after the `}` of the child’s block, and before the parent reads.

### the close before fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  close(fds[1]);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"0 then 0\n"`
- Hint (output): The child’s `write` put nothing into the pipe. `close(fds[1])` comes before `fork`, so the child has no write end either, and its `write` gave back -1. Close the parent’s write end after `fork`, in the parent.

### the close after the second read

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  close(fds[1]);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program still does not end. The parent closes `fds[1]` only after its second `read`, and that `read` waits while the write end is open. Close it before the parent reads.

### the close between the reads

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  int a = read(fds[0], buf, 10);
  close(fds[1]);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### close(fds[0]) in place of close(fds[1])

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[0]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"-1 then -1\n"`
- Hint (output): The parent closed `fds[0]`, its read end, so both of its `read`s gave back -1. Close `fds[1]`, the write end, which the parent does not use.

### close of the read end in the child too

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    close(fds[0]);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### b typed as 0

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = 0;
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- Hint (without): Keep `int b = read(fds[0], buf, 10);`: the second `read` is the one that should give back 0.

### the printf typed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("3 then 0\n");
  exit(0);
}
```

- Output: `"3 then 0\n"`
- Hint (without): Keep the line `printf("%d then %d\n", a, b);` as it is: it shows what the two `read`s gave back.

### close with spaces

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close( fds[1] );
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### the close below exit

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
  close(fds[1]);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program still does not end. The parent’s `close(fds[1])` stands after its `exit(0);`, and nothing after `exit` runs, because the process ends there. Close it before the parent reads.

### the brace of the if on its own line

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0)
  {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### a comment holding close(fds[1]) in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0); // close(fds[1]);
  }
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: the parent’s second `read` waits. The pipe is empty, but a write end is still open. Which process still has a write end that it does not use?
- Again: The parent has its own `fds[1]`, a copy from `fork`. Add `close(fds[1]);` in the parent: after the `}` of the child’s block, and before the parent reads.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(1);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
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
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  exit(0);
}
```

- Output: `"3 then 0\n"`
- PASS (pass): The parent closed the write end that it did not use, so its second `read` saw the end of the pipe.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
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
  int fds[2];
  char buf[10];
  pipe(fds);
  if (fork() == 0) {
    write(fds[1], "abc", 3);
    exit(0);
  }
  close(fds[1]);
  int a = read(fds[0], buf, 10);
  int b = read(fds[0], buf, 10);
  printf("%d then %d\n", a, b);
  return 0;
}
```

- Output: `"3 then 0\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

