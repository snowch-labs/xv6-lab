<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 12)
        ;
      exit(0);
    }
  }
  sleep(10);
  int t1 = uptime();
  printf("%d ticks\n", t1 - t0);
  exit(0);
}
```

- Output: `"12 ticks\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 == 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"too soon\n"`
- Hint (output): Output shows `too soon`: line 17 tests for exactly 5 ticks. The busy children made the sleep a little longer, so more than 5 ticks passed. `sleep(5)` promises at least 5. Test for that.
- Again: Make `==` on line 17 `>=`: `t1 - t0 >= 5` is true for 5 ticks and for more.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- PASS (pass): The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: 't0' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `t0`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:14: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:22: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 15 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"too soon\n"`
- Hint (without): Keep `sleep(5);` as it is: the check also runs your program with another number there.

### line 16 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 16. Compiler: `workbench.c:16: error: 't1' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `t1`. Check the spelling: small and large letters count.

### line 17 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 19. Compiler: `workbench.c:19: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 19 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\ntoo soon\n"`
- Hint (output): Output shows two lines. Only one of the two `printf` lines should run: keep `else` above the second.

### line 21 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
}
```

- Output: `"waited enough\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: redeclaration of 't0'`
- Hint (build): This line makes the variable `t0` again, but the program already has it. Make each variable once.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:24: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:16: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 15 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (without): Keep one `sleep(5);`, after the `for` loop: the check also runs your program with another number there.

### line 16 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 17. Compiler: `workbench.c:17: error: redeclaration of 't1'`
- Hint (build): This line makes the variable `t1` again, but the program already has it. Make each variable once.

### line 17 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (also): Output is right here, but the check also runs your program with `sleep(2)` in place of `sleep(5)`, and then the parent waits less than 5 ticks, so it should show `too soon`. It does not. Let the test compare `t1 - t0` with 5, the ticks that the parent must wait at least.

### line 19 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 21. Compiler: `workbench.c:21: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 21 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
  exit(0);
}
```

- Output: `"waited enough\n"`
- PASS (pass): The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int k = 0; k < 3; k++) {
  int t0 = uptime();
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 17. Compiler: `workbench.c:17: error: 't0' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `t0`. Check the spelling: small and large letters count.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
    if (fork() == 0) {
  for (int k = 0; k < 3; k++) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (also): Output is right here, but the check also runs your program with no busy children, `k < 0`, and then Output shows `waited enough` more than once: a child ran the parent’s lines too. Keep `fork()` inside the `for` loop, and `exit(0);` inside the child’s braces, so that each child ends there.

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  sleep(5);
  }
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (also): Output is right here, but the check also runs your program with no busy children, `k < 0`, and then it should still show `waited enough`. It does not. With no busy children, `sleep(5)` after the loop waits exactly 5 ticks. Is the test true for 5 ticks too, and does `sleep(5);` stand after the loop, where it runs once?

### lines 15 and 16 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  int t1 = uptime();
  sleep(5);
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"too soon\n"`
- Hint (output): Output shows `too soon`: `int t1 = uptime();` stands above `sleep(5);`, so it reads the clock before the sleep. Read `t1` after `sleep(5);`, when the parent has slept.

### lines 16 and 17 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  if (t1 - t0 >= 5)
  int t1 = uptime();
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 16. Compiler: `workbench.c:16: error: 't1' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `t1`. Check the spelling: small and large letters count.

### lines 17 and 18 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
    printf("waited enough\n");
  if (t1 - t0 >= 5)
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 20. Compiler: `workbench.c:20: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 19 and 20 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
    printf("too soon\n");
  else
  exit(0);
}
```

- Did not build. Line 21. Compiler: `workbench.c:21: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### more than 5

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 > 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (also): Output is right here, but the check also runs your program with no busy children, `k < 0`, and then it should still show `waited enough`. It does not. With no busy children, `sleep(5)` after the loop waits exactly 5 ticks. Is the test true for 5 ticks too, and does `sleep(5);` stand after the loop, where it runs once?

### not 5

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 != 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (also): Output is right here, but the check also runs your program with no busy children, `k < 0`, and then it should still show `waited enough`. It does not. With no busy children, `sleep(5)` after the loop waits exactly 5 ticks. Is the test true for 5 ticks too, and does `sleep(5);` stand after the loop, where it runs once?

### exactly 6

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 == 6)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (also): Output is right here, but the check also runs your program with no busy children, `k < 0`, and then it should still show `waited enough`. It does not. With no busy children, `sleep(5)` after the loop waits exactly 5 ticks. Is the test true for 5 ticks too, and does `sleep(5);` stand after the loop, where it runs once?

### at least 0

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 0)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (also): Output is right here, but the check also runs your program with `sleep(2)` in place of `sleep(5)`, and then the parent waits less than 5 ticks, so it should show `too soon`. It does not. Let the test compare `t1 - t0` with 5, the ticks that the parent must wait at least.

### more than 4 (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 > 4)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- PASS (pass): The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.

### 5 <= t1 - t0 (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (5 <= t1 - t0)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- PASS (pass): The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.

### no spaces (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1-t0>=5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- PASS (pass): The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.

### t1 alone

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (also): Output is right here, but the check also runs your program with `sleep(2)` in place of `sleep(5)`, and then the parent waits less than 5 ticks, so it should show `too soon`. It does not. Let the test compare `t1 - t0` with 5, the ticks that the parent must wait at least.

### braces around each line (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5) {
    printf("waited enough\n");
  } else {
    printf("too soon\n");
  }
  exit(0);
}
```

- Output: `"waited enough\n"`
- PASS (pass): The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.

### a comment on the test (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  // at least 5 ticks
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- PASS (pass): The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.

### no test, the line typed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  printf("waited enough\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (also): Output is right here, but the check also runs your program with `sleep(2)` in place of `sleep(5)`, and then the parent waits less than 5 ticks, so it should show `too soon`. It does not. Let the test compare `t1 - t0` with 5, the ticks that the parent must wait at least.

### no else

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\ntoo soon\n"`
- Hint (output): Output shows two lines. Only one of the two `printf` lines should run: keep `else` above the second.

### the lines of the test swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("too soon\n");
  else
    printf("waited enough\n");
  exit(0);
}
```

- Output: `"too soon\n"`
- Hint (output): Output shows `too soon`. Is `t1` read after `sleep(5);`, does the test ask for at least 5 ticks, as `t1 - t0 >= 5` does, and does `waited enough` stand on the line after the `if`?

### sleep(6)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(6);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (without): Keep `sleep(5);` as it is: the check also runs your program with another number there.

### k < 2

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 2; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (without): Keep `k < 3` in the `for` loop: the check also runs your program with no busy children.

### children busy until tick 3

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 3)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- PASS (pass): The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.

### no empty body in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- PASS (pass): The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.

### no exit in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\nwaited enough\nwaited enough\nwaited enough\nwaited enough\nwaited enoughwaited enough\nwaited enough\n\n"`
- Hint (output): Output should show exactly this:

### the test above the sleep

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  int t1 = uptime();
  sleep(5);
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"too soon\n"`
- Hint (output): Output shows `too soon`: `int t1 = uptime();` stands above `sleep(5);`, so it reads the clock before the sleep. Read `t1` after `sleep(5);`, when the parent has slept.

### a second if, off by one, in place of else

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  if (t1 - t0 <= 5)
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (also): Output is right here, but the check also runs your program with no busy children, `k < 0`, and then Output shows both `waited enough` and `too soon`. Only one of them should show: keep `else` above the second `printf`, so that it runs only when the test is false.

### two sleeps

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- Hint (without): Keep one `sleep(5);`, after the `for` loop: the check also runs your program with another number there.

### printf below exit

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  exit(0);
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
}
```

- Output: `""`
- Hint (output): Output is empty: the `printf` lines stand after the parent’s `exit(0);`. Nothing after `exit` runs. Put `exit(0);` back as the last line.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(1);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- PASS (pass): The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:23: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  exit(0);
}
```

- Output: `"waited enough\n"`
- PASS (pass): The test now allows for a sleep that took longer than 5 ticks, as one can when other processes want the processor.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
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
  int t0 = uptime();
  for (int k = 0; k < 3; k++) {
    if (fork() == 0) {
      while (uptime() - t0 < 8)
        ;
      exit(0);
    }
  }
  sleep(5);
  int t1 = uptime();
  if (t1 - t0 >= 5)
    printf("waited enough\n");
  else
    printf("too soon\n");
  return 0;
}
```

- Output: `"waited enough\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

