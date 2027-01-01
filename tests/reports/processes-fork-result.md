<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am the child\n");
  }
  exit(0);
}
```

- Output: `"I am the child\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  printf("I am %d\n", getpid());
  exit(0);
}
```

- Output: `"I am 3\nI am 4\n"`
- Hint (output): Both processes still show their line. Put the `printf` inside an `if` that is true only in the child.
- Again: Put the `printf` in the braces of `if (pid == 0) { ... }`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `"I am 4\n"`
- PASS (pass): Only the child got 0 from `fork`, so only the child showed its line.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (pid == 0) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: 'pid' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `pid`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:10: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:12: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
  }
}
```

- Output: `"I am 4\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: redeclaration of 'pid'`
- Hint (build): This line makes the variable `pid` again, but the program already has it. Make each variable once.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
  if (pid == 0) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:14: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
  }
  }
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:12: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
  }
  exit(0);
  exit(0);
}
```

- Output: `"I am 4\n"`
- PASS (pass): Only the child got 0 from `fork`, so only the child showed its line.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (pid == 0) {
  int pid = fork();
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: 'pid' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `pid`. Check the spelling: small and large letters count.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
    printf("I am %d\n", getpid());
  if (pid == 0) {
  }
  exit(0);
}
```

- Output: `"I am 3\nI am 4\n"`
- Hint (output): Both processes still show their line. Put the `printf` inside an `if` that is true only in the child.
- Again: Put the `printf` in the braces of `if (pid == 0) { ... }`.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
  exit(0);
  }
}
```

- Output: `"I am 4\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### if (pid != 0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid != 0) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `"I am 3\n"`
- Hint (output): Only process 3 showed its line: that is the parent. In the parent `fork` gives back the child’s ID. In which process does `fork` give back 0?
- Again: The child is the process in which `pid` is 0: `if (pid == 0)`.

### if (pid > 0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid > 0) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `"I am 3\n"`
- Hint (output): Only process 3 showed its line: that is the parent. In the parent `fork` gives back the child’s ID. In which process does `fork` give back 0?
- Again: The child is the process in which `pid` is 0: `if (pid == 0)`.

### if (pid)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `"I am 3\n"`
- Hint (output): Only process 3 showed its line: that is the parent. In the parent `fork` gives back the child’s ID. In which process does `fork` give back 0?
- Again: The child is the process in which `pid` is 0: `if (pid == 0)`.

### if (!pid)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (!pid) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `"I am 4\n"`
- PASS (pass): Only the child got 0 from `fork`, so only the child showed its line.

### if (pid = 0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid = 0) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `""`
- Hint (without): `pid = 0` puts 0 into `pid`, and then the `if` sees 0, which counts as false, so no process shows the line. To compare, write `==`.

### if (0 == pid)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (0 == pid) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `"I am 4\n"`
- PASS (pass): Only the child got 0 from `fork`, so only the child showed its line.

### if (pid == 4)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 4) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `"I am 3\n"`
- Hint (output): Only process 3 showed its line: that is the parent. In the parent `fork` gives back the child’s ID. In which process does `fork` give back 0?
- Again: The child is the process in which `pid` is 0: `if (pid == 0)`.

### if (pid == 3)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 3) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. The child, where `pid` is 0, should still show its line.

### 4 typed in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", 4);
  }
  exit(0);
}
```

- Output: `"I am 4\n"`
- Hint (without): The number is typed into the program. Let `getpid()` give it, and choose with `pid` which process shows the line.

### I am 4 typed into the text

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am 4\n");
  }
  exit(0);
}
```

- Output: `"I am 4\n"`
- Hint (without): The number is typed into the program. Let `getpid()` give it, and choose with `pid` which process shows the line.

### pid shown in place of getpid()

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", pid);
  }
  exit(0);
}
```

- Output: `"I am 0\n"`
- Hint (output): Output shows `I am 0`: that is `pid`, what `fork` gave back in the child. The process ID comes from `getpid()`.

### no braces

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0)
    printf("I am %d\n", getpid());
  exit(0);
}
```

- Output: `"I am 4\n"`
- PASS (pass): Only the child got 0 from `fork`, so only the child showed its line.

### fork() in the if, no pid

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `"I am 4\n"`
- PASS (pass): Only the child got 0 from `fork`, so only the child showed its line.

### no fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = 0;
  if (pid == 0) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `"I am 3\n"`
- Hint (without): Keep `fork()`: the lesson is about telling its two processes apart.

### the child returns from main, only the child runs on

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
    return 0;
  }
  exit(0);
}
```

- Output: `"I am 4\n"` · End: A child process came to the end of `main` without calling `exit(0)`, so it ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): A child process came to the end of `main` without calling `exit(0)`, so it ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### the parent exits first, no exit at the end of main

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid != 0) {
    exit(0);
  }
  printf("I am %d\n", getpid());
}
```

- Output: `"I am 4\n"` · End: A child process came to the end of `main` without calling `exit(0)`, so it ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): A child process came to the end of `main` without calling `exit(0)`, so it ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### the example pasted in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am the child\n");
  }
  exit(0);
}
```

- Output: `"I am the child\n"`
- Hint (output): Look at the words in Output. It should show exactly `I am 4`.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
  }
  exit(1);
}
```

- Output: `"I am 4\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
  
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:13: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
  }
  exit(0);
}
```

- Output: `"I am 4\n"`
- PASS (pass): Only the child got 0 from `fork`, so only the child showed its line.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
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
  int pid = fork();
  if (pid == 0) {
    printf("I am %d\n", getpid());
  }
  return 0;
}
```

- Output: `"I am 4\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

