<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int x = 1;
  if (fork() == 0) {
    x = 2;
    exit(0);
  }
  wait(0);
  printf("%d\n", x);
  exit(0);
}
```

- Output: `"1\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(0);
  }
  wait(&status);
  printf("sum is %d\n", sum);
  exit(0);
}
```

- Output: `"sum is 0\n"`
- Hint (output): The child still ends with `exit(0)`, so it sends 0, and the parent’s `sum` is still 0 too. Which number should the child send?
- Again: End the child with `exit(sum)`, and let the parent show `status`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- PASS (pass): The child sent its result through its exit status, because the two processes do not share memory.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: 'sum' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `sum`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Did not build. Line 12. Compiler: `workbench.c:12: error: 'status' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `status`. Check the spelling: small and large letters count.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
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
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:16: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 0\n"`
- Hint (without): Keep `wait(&status)`: the parent gets the child’s exit status from it.

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed: no process came to the `printf`. Is it still there, and does an `exit` end the parent before it?

### line 15 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
}
```

- Output: `"sum is 5\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: redeclaration of 'sum'`
- Hint (build): This line makes the variable `sum` again, but the program already has it. Make each variable once.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: redeclaration of 'status'`
- Hint (build): This line makes the variable `status` again, but the program already has it. Make each variable once.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:18: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  }
  wait(&status);
  printf("sum is %d\n", status);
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
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- PASS (pass): The child sent its result through its exit status, because the two processes do not share memory.

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 5\nsum is 5\n"`
- Hint (output): Look at the words in Output. It should show exactly `sum is 5`.

### line 15 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- PASS (pass): The child sent its result through its exit status, because the two processes do not share memory.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int status;
  int sum = 0;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- PASS (pass): The child sent its result through its exit status, because the two processes do not share memory.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  if (fork() == 0) {
  int status;
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: 'status' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `status`. Check the spelling: small and large letters count.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
    sum = 2 + 3;
  if (fork() == 0) {
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- PASS (pass): The child sent its result through its exit status, because the two processes do not share memory.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  wait(&status);
  }
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 0\n"`
- Hint (output): The parent shows its own `sum`, which is still 0: the child changed only its own copy. Show `status`, where `wait` puts what the child sent.
- Again: Show `status` in the parent’s `printf`, in place of `sum`.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  printf("sum is %d\n", status);
  wait(&status);
  exit(0);
}
```

- Output: `"sum is 0\n"`
- Hint (output): The parent shows its own `sum`, which is still 0: the child changed only its own copy. Show `status`, where `wait` puts what the child sent.
- Again: Show `status` in the parent’s `printf`, in place of `sum`.

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  exit(0);
  printf("sum is %d\n", status);
}
```

- Output: `""`
- Hint (output): Nothing showed: no process came to the `printf`. Is it still there, and does an `exit` end the parent before it?

### 5 typed in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", 5);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- Hint (without): The number is typed into the program. Let the child send the sum with `exit(sum)`, and show what `wait` puts into `status`.

### 2 + 3 in the printf

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", 2 + 3);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- Hint (without): The number is typed into the program. Let the child send the sum with `exit(sum)`, and show what `wait` puts into `status`.

### sum shown, exit(sum) kept

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", sum);
  exit(0);
}
```

- Output: `"sum is 0\n"`
- Hint (output): The parent shows its own `sum`, which is still 0: the child changed only its own copy. Show `status`, where `wait` puts what the child sent.
- Again: Show `status` in the parent’s `printf`, in place of `sum`.

### exit(0) in the child, status shown

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(0);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 0\n"`
- Hint (output): The child still ends with `exit(0)`, so it sends 0, and the parent’s `sum` is still 0 too. Which number should the child send?
- Again: End the child with `exit(sum)`, and let the parent show `status`.

### exit(5) typed in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(5);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- Hint (also): Output is right here, but when the child works out `4 + 4` the parent should show 8, and it does not. Let the child send `sum`, and show what `wait` gives.

### the sum worked out in the parent

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  sum = 2 + 3;
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- PASS (pass): The child sent its result through its exit status, because the two processes do not share memory.

### wait(0), status shown

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(0);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 0\n"`
- Hint (without): Keep `wait(&status)`: the parent gets the child’s exit status from it.

### exit(sum) after the braces

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
  }
  exit(sum);
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed: no process came to the `printf`. Is it still there, and does an `exit` end the parent before it?

### the parent works it out after wait, the child sends 0

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(0);
  }
  wait(&status);
  sum = 2 + 3;
  printf("sum is %d\n", sum);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- Hint (without): Output is right, but the child did not send the sum: the parent worked it out itself. End the child with `exit(sum)`, and let the parent show what `wait` puts into `status`.

### sum worked out above fork, the parent shows sum

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  sum = 2 + 3;
  if (fork() == 0) {
    exit(0);
  }
  wait(&status);
  printf("sum is %d\n", sum);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- Hint (without): Output is right, but the child did not send the sum: the parent worked it out itself. End the child with `exit(sum)`, and let the parent show what `wait` puts into `status`.

### int sum = 2 + 3 on line 7, the child sends 0, the parent shows sum

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 2 + 3;
  int status;
  if (fork() == 0) {
    exit(0);
  }
  wait(&status);
  printf("sum is %d\n", sum);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- Hint (without): Output is right, but the child did not send the sum: the parent worked it out itself. End the child with `exit(sum)`, and let the parent show what `wait` puts into `status`.

### the child sends it, the parent copies status into sum

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  sum = status;
  printf("sum is %d\n", sum);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- PASS (pass): The child sent its result through its exit status, because the two processes do not share memory.

### exit(2 + 3) in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(2 + 3);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- PASS (pass): The child sent its result through its exit status, because the two processes do not share memory.

### no fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (0 == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `""`
- Hint (without): Keep `fork()`: the child should work out the sum.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(1);
}
```

- Output: `"sum is 5\n"`
- Hint (status): The parent did not end with `exit(0)`. The child ends with `exit(sum)`, and the last line of the parent is `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:17: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  exit(0);
}
```

- Output: `"sum is 5\n"`
- PASS (pass): The child sent its result through its exit status, because the two processes do not share memory.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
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
  int sum = 0;
  int status;
  if (fork() == 0) {
    sum = 2 + 3;
    exit(sum);
  }
  wait(&status);
  printf("sum is %d\n", status);
  return 0;
}
```

- Output: `"sum is 5\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

