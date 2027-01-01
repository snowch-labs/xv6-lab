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
    sleep(5);
    write(fds[1], "hi", 2);
    exit(0);
  }
  close(fds[1]);
  int n = read(fds[0], buf, 10);
  printf("read %d\n", n);
  exit(0);
}
```

- Output: `"read 2\n"` · The program ran to its end.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  total = total + n;
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2 bytes\n"`
- Hint (output): Output shows 2 bytes: the parent read once, and got only the 2 bytes that were in the pipe then. The child writes the rest later. Read again, until `read` gives back 0.
- Again: Put line 20 in a loop that reads again: `while (n > 0) {`, then `total = total + n;` and `n = read(fds[0], buf, 10);`, then `}`.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 18. Compiler: `workbench.c:18: error: 'buf' undeclared`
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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"0 bytes\nababab"`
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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:16: error: a character is missing here`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:26: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent no longer closes its own write end before it reads, so its last `read` waits for ever. Keep `close(fds[1]);` above the parent’s first `read`.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 20. Compiler: `workbench.c:20: error: 'total' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `total`. Check the spelling: small and large letters count.

### line 19 deleted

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 19. Compiler: `workbench.c:19: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

### line 20 deleted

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:23: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 23 deleted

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:26: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 24 deleted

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  exit(0);
}
```

- Output: `""`
- Hint (output): Output should show exactly this:

### line 25 deleted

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
}
```

- Output: `"6 bytes\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:28: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:18: error: a character is missing here`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 19. Compiler: `workbench.c:19: error: redeclaration of 'total'`
- Hint (build): This line makes the variable `total` again, but the program already has it. Make each variable once.

### line 19 twice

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 20. Compiler: `workbench.c:20: error: redeclaration of 'n'`
- Hint (build): This line makes the variable `n` again, but the program already has it. Make each variable once.

### line 20 twice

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:28: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 23 twice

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:25: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 24 twice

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n6 bytes\n"`
- Hint (output): Output should show exactly this:

### line 25 twice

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"0 bytes\n"`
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
    for (int i = 0; i < 3; i++) {
  if (fork() == 0) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `""`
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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  close(fds[1]);
  }
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent no longer closes its own write end before it reads, so its last `read` waits for ever. Keep `close(fds[1]);` above the parent’s first `read`.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  int total = 0;
  close(fds[1]);
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

### lines 18 and 19 swapped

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int n = read(fds[0], buf, 10);
  int total = 0;
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

### lines 19 and 20 swapped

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  while (n > 0) {
  int n = read(fds[0], buf, 10);
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 19. Compiler: `workbench.c:19: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

### lines 20 and 21 swapped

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
    total = total + n;
  while (n > 0) {
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2 bytes\n"`
- Hint (output): The count is not 6. Add what each `read` gives back to `total` once, read again until `read` gives back 0, and then show `total`.

### lines 23 and 24 swapped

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  printf("%d bytes\n", total);
  }
  exit(0);
}
```

- Output: `"2 bytes\n4 bytes\n6 bytes\n"`
- Hint (output): Output should show exactly this:

### lines 24 and 25 swapped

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  exit(0);
  printf("%d bytes\n", total);
}
```

- Output: `""`
- Hint (output): The `printf` stands after the parent’s `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### no read in the loop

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: the loop goes round for ever. Does it read again in each round, `n = read(fds[0], buf, 10);`, and does its test stop it when `read` gives back 0, as `n > 0` does?

### read in the loop above the add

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    n = read(fds[0], buf, 10);
    total = total + n;
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"4 bytes\n"`
- Hint (output): The count is not 6. Add what each `read` gives back to `total` once, read again until `read` gives back 0, and then show `total`.

### the add after the loop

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    n = read(fds[0], buf, 10);
  }
  total = total + n;
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): Output shows 0 bytes. Does `total = total + n;` stand inside the braces of the loop, so that each round adds what `read` gave back?

### three reads, no loop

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  total = total + n;
  n = read(fds[0], buf, 10);
  total = total + n;
  n = read(fds[0], buf, 10);
  total = total + n;
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- Hint (also): Output is right here, but when the child writes 5 times, with `i < 5`, the parent should count 10 bytes, and it does not. Read until `read` gives back 0, and add up what each `read` gives back.

### a for loop of 3 reads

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  for (int j = 0; j < 3; j++) {
    int n = read(fds[0], buf, 10);
    total = total + n;
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- Hint (without): The parent reads a fixed number of times, with a `for` loop that counts. It should read until `read` gives back 0, however many pieces come: use `while (n > 0) { ... }`.

### a for loop of 3 reads, with the child's i < 3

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  for (int i = 0; i < 3; i++) {
    int n = read(fds[0], buf, 10);
    total = total + n;
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- Hint (without): The parent reads a fixed number of times, with a `for` loop that counts. It should read until `read` gives back 0, however many pieces come: use `while (n > 0) { ... }`.

### a loop that reads but adds once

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  total = total + n;
  while (n > 0) {
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2 bytes\n"`
- Hint (output): The count is not 6. Add what each `read` gives back to `total` once, read again until `read` gives back 0, and then show `total`.

### while (n >= 0)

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n >= 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: the loop goes round for ever. Does it read again in each round, `n = read(fds[0], buf, 10);`, and does its test stop it when `read` gives back 0, as `n > 0` does?

### while (n == 2)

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n == 2) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- Hint (also): Output is right here, but when the child writes 3 bytes each time, with `"abc", 3`, the parent should count 9 bytes, and it does not. Let the loop stop only when `read` gives back 0, whatever the size of each piece.

### no close of the write end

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent no longer closes its own write end before it reads, so its last `read` waits for ever. Keep `close(fds[1]);` above the parent’s first `read`.

### the close after the loop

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  close(fds[1]);
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent no longer closes its own write end before it reads, so its last `read` waits for ever. Keep `close(fds[1]);` above the parent’s first `read`.

### a read of 100 bytes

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

### the number typed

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("6 bytes\n");
  exit(0);
}
```

- Output: `"6 bytes\n"`
- Hint (without): Let the program count the bytes that `read` gives back, and not show a number that you typed.

### total += n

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total += n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

### the read in the test of the while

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n;
  while ((n = read(fds[0], buf, 10)) > 0)
    total = total + n;
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

### printf below exit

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  exit(0);
  printf("%d bytes\n", total);
}
```

- Output: `""`
- Hint (output): The `printf` stands after the parent’s `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### i < 4 in the child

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
    for (int i = 0; i < 4; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- Hint (without): Keep the child’s loop as it is, `for (int i = 0; i < 3; i++)`, indented by 4 spaces: the check also runs your program with another number there.

### the brace of the while on its own line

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0)
  {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

### a comment after the brace of the child's loop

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
    for (int i = 0; i < 3; i++) { // three pieces
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

### a for loop of 3 reads at the child's indent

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
    for (int i = 0; i < 3; i++) {
    int n = read(fds[0], buf, 10);
    total = total + n;
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- Hint (without): The parent reads a fixed number of times, with a `for` loop that counts. It should read until `read` gives back 0, however many pieces come: use `while (n > 0) { ... }`.

### a for loop of 3 reads in a block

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  {
    for (int i = 0; i < 3; i++) {
      int n = read(fds[0], buf, 10);
      total = total + n;
    }
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- Hint (without): The parent reads a fixed number of times, with a `for` loop that counts. It should read until `read` gives back 0, however many pieces come: use `while (n > 0) { ... }`.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(1);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:27: error: expression expected before the end of the file`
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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"6 bytes\n"`
- PASS (pass): The loop read on, waiting each time for the child’s next bytes, until `read` gave back 0.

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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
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
    for (int i = 0; i < 3; i++) {
      write(fds[1], "ab", 2);
      sleep(1);
    }
    exit(0);
  }
  close(fds[1]);
  int total = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    total = total + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", total);
  return 0;
}
```

- Output: `"6 bytes\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

