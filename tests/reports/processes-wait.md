<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(7);
  }
  int status;
  wait(&status);
  printf("%d\n", status);
  exit(0);
}
```

- Output: `"7\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  printf("child ended with %d\n", status);
  wait(&status);
  exit(0);
}
```

- Output: `"child ended with 0\n"`
- Hint (output): The `printf` comes before `wait`, so `status` still holds 0 there. Which line should run first?
- Again: Move `wait(&status);` above the `printf`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 3\n"`
- PASS (pass): The parent waited for the child, and then showed the exit status that `wait` gave it.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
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
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:11: error: identifier expected`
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
    exit(3);
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:15: error: expression expected before the end of the file`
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
    exit(3);
  }
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: 'status' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `status`. Check the spelling: small and large letters count.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 0\n"`
- Hint (without): Keep `wait(&status)`: the parent gets the child’s exit status from it.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  exit(0);
}
```

- Output: `""`
- Hint (output): Output should show exactly this:

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
}
```

- Output: `"child ended with 3\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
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
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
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
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:17: error: expression expected before the end of the file`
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
    exit(3);
  }
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:13: error: identifier expected`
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
    exit(3);
  }
  int status = 0;
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Did not build. Line 12. Compiler: `workbench.c:12: error: redeclaration of 'status'`
- Hint (build): This line makes the variable `status` again, but the program already has it. Make each variable once.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 3\n"`
- PASS (pass): The parent waited for the child, and then showed the exit status that `wait` gave it.

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 3\nchild ended with 3\n"`
- Hint (output): Look at the words in Output. It should show exactly `child ended with 3`.

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
  exit(0);
}
```

- Output: `"child ended with 3\n"`
- PASS (pass): The parent waited for the child, and then showed the exit status that `wait` gave it.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (pid == 0) {
  int pid = fork();
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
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
    exit(3);
  if (pid == 0) {
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `""`
- Hint (status): The program ended with exit status 3, so the parent ran `exit(3)` too. Only the child should: keep `exit(3)` inside the braces of `if (pid == 0)`.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  int status = 0;
  }
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Did not build. Line 12. Compiler: `workbench.c:12: error: 'status' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `status`. Check the spelling: small and large letters count.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  wait(&status);
  int status = 0;
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: 'status' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `status`. Check the spelling: small and large letters count.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  printf("child ended with %d\n", status);
  wait(&status);
  exit(0);
}
```

- Output: `"child ended with 0\n"`
- Hint (output): The `printf` comes before `wait`, so `status` still holds 0 there. Which line should run first?
- Again: Move `wait(&status);` above the `printf`.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  exit(0);
  printf("child ended with %d\n", status);
}
```

- Output: `""`
- Hint (output): Output should show exactly this:

### 3 typed in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", 3);
  exit(0);
}
```

- Output: `"child ended with 3\n"`
- Hint (also): Output is right here, but with `exit(5)` in the child the parent should show 5, and it does not. Show what `wait` put into `status`.

### child ended with 3 typed into the text

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with 3\n");
  exit(0);
}
```

- Output: `"child ended with 3\n"`
- Hint (also): Output is right here, but with `exit(5)` in the child the parent should show 5, and it does not. Show what `wait` put into `status`.

### wait(0) in place of wait(&status)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(0);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 0\n"`
- Hint (without): Keep `wait(&status)`: the parent gets the child’s exit status from it.

### wait(status) without &

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 0\n"`
- Hint (without): Keep `wait(&status)`: the parent gets the child’s exit status from it.

### wait twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 3\n"`
- PASS (pass): The parent waited for the child, and then showed the exit status that `wait` gave it.

### pid shown in place of status

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", pid);
  exit(0);
}
```

- Output: `"child ended with 4\n"`
- Hint (output): That number is not the child’s exit status. Show `status` after `wait(&status)` has filled it.

### the child ends with exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(0);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 0\n"`
- Hint (without): Keep `exit(3)` in the child: the check also runs your program with another number there.

### no braces around exit(3)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0)
    exit(3);
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 3\n"`
- PASS (pass): The parent waited for the child, and then showed the exit status that `wait` gave it.

### the child also prints

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    printf("child ended with 3\n");
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 3\nchild ended with 3\n"`
- Hint (output): Look at the words in Output. It should show exactly `child ended with 3`.

### int status; without = 0

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 3\n"`
- PASS (pass): The parent waited for the child, and then showed the exit status that `wait` gave it.

### exit( 3 ) with spaces, the number typed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit( 3 );
  }
  int status = 0;
  wait(&status);
  printf("child ended with 3\n");
  exit(0);
}
```

- Output: `"child ended with 3\n"`
- Hint (also): Keep `exit(3)` as it was written: the check also runs your program with that text changed.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(1);
}
```

- Output: `"child ended with 3\n"`
- Hint (status): The parent did not end with `exit(0)`. Only the child ends with `exit(3)`, and the last line of the parent is `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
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
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  exit(0);
}
```

- Output: `"child ended with 3\n"`
- PASS (pass): The parent waited for the child, and then showed the exit status that `wait` gave it.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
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
    exit(3);
  }
  int status = 0;
  wait(&status);
  printf("child ended with %d\n", status);
  return 0;
}
```

- Output: `"child ended with 3\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

