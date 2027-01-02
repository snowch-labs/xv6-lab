<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = open("README", 0);
  int b = open("README", 0);
  close(a);
  int c = open("README", 0);
  printf("%d %d %d\n", a, b, c);
  exit(0);
}
```

- Output: `"3 4 3\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"open failed\n"`
- Hint (status): `open` failed in round 14. A process has room for 16 descriptors, and 0, 1 and 2 were in use from the start. Each round opens the file again, and no round gives its descriptor back.
- Again: Add `close(fd);` inside the braces of the `for`, under `n++;`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- PASS (pass): Each round closed its descriptor, so the next `open` could get the same number again.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:16: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 16 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  printf("opened %d times\n", n);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:19: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 17 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  exit(0);
}
```

- Output: `""`
- Hint (output): Output should show exactly this:

### line 18 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
}
```

- Output: `"opened 20 times\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: redeclaration of 'n'`
- Hint (build): This line makes the variable `n` again, but the program already has it. Make each variable once.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:21: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 16 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:18: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 17 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\nopened 20 times\n"`
- Hint (output): Output should show exactly this:

### line 18 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- PASS (pass): Each round closed its descriptor, so the next `open` could get the same number again.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  for (int i = 0; i < 20; i++) {
  int n = 0;
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Did not build. Line 17. Compiler: `workbench.c:17: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
    int fd = open("README", 0);
  for (int i = 0; i < 20; i++) {
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- Hint (without): Keep `int fd = open("README", 0);` inside the braces of the `for`: the program should open the file in each round.

### lines 16 and 17 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  printf("opened %d times\n", n);
  }
  exit(0);
}
```

- Output: `"opened 1 times\nopened 2 times\nopened 3 times\nopened 4 times\nopened 5 times\nopened 6 times\nopened 7 times\nopened 8 times\nopened 9 times\nopened 10 times\nopened 11 times\nopened 12 times\nopened 13 times\nopened 14 times\nopened 15 times\nopened 16 times\nopened 17 times\nopened 18 times\nopened 19 times\nopened 20 times\n"`
- Hint (output): Output should show exactly this:

### lines 17 and 18 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  exit(0);
  printf("opened %d times\n", n);
}
```

- Output: `""`
- Hint (output): The `printf` of `opened` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### no close

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"open failed\n"`
- Hint (status): `open` failed in round 14. A process has room for 16 descriptors, and 0, 1 and 2 were in use from the start. Each round opens the file again, and no round gives its descriptor back.
- Again: Add `close(fd);` inside the braces of the `for`, under `n++;`.

### close after the loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
  }
  close(fd);
  printf("opened %d times\n", n);
  exit(0);
}
```

- Did not build. Line 16. Compiler: `workbench.c:16: error: 'fd' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `fd`. Check the spelling: small and large letters count.

### close above n++

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    close(fd);
    n++;
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- PASS (pass): Each round closed its descriptor, so the next `open` could get the same number again.

### close above the check

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    close(fd);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- PASS (pass): Each round closed its descriptor, so the next `open` could get the same number again.

### close(3)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(3);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- PASS (pass): Each round closed its descriptor, so the next `open` could get the same number again.

### close only in the if, after exit(1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
      close(fd);
    }
    n++;
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"open failed\n"`
- Hint (status): `open` still fails. `close` should run in every round, so that each round gives its descriptor back before the next `open`. Does `close(fd);` stand in the braces of the `for` itself, after the `}` of the check, where it runs in every round?

### the check fd == -1

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd == -1) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- PASS (pass): Each round closed its descriptor, so the next `open` could get the same number again.

### the check gone

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- Hint (without): Keep the check `if (fd < 0)`: it says when `open` fails.

### the check emptied, no close

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
    }
    n++;
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- Hint (without): Keep `printf("open failed\n");` and `exit(1);` in the braces of the check, as they were. The program still runs out of descriptors, too: no line gives one back. Add `close(fd);` inside the braces of the `for`, after the check.

### continue in the check, no close

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      continue;
    }
    n++;
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 13 times\n"`
- Hint (without): Keep `printf("open failed\n");` and `exit(1);` in the braces of the check, as they were. The program still runs out of descriptors, too: no line gives one back. Add `close(fd);` inside the braces of the `for`, after the check.

### no printf of open failed, no close

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      exit(1);
    }
    n++;
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `""`
- Hint (status): The program ended with exit status 1, at the `exit(1);` of the check: an `open` failed. A process has room for 16 descriptors. Give each one back with `close(fd);` inside the braces of the `for`.

### no exit(1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- Hint (without): Keep `printf("open failed\n");` and `exit(1);` in the braces of the check: when an `open` fails, the program should say so and end there.

### i < 13

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 13; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 13 times\n"`
- Hint (without): Keep `i < 20`: the program should open the file 20 times.

### the count typed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened 20 times\n");
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- Hint (without): Keep `printf("opened %d times\n", n);`: the program should show how many times it opened the file.

### open once, above the loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  int fd = open("README", 0);
  for (int i = 0; i < 20; i++) {
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- Hint (without): Keep `int fd = open("README", 0);` inside the braces of the `for`: the program should open the file in each round.

### n++ twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 40 times\n"`
- Hint (output): The count is not 20. In each of the 20 rounds, the program should open the file and add 1 to `n`, once.

### the braces of the for on their own line

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++)
  {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- PASS (pass): Each round closed its descriptor, so the next `open` could get the same number again.

### a comment in the loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++; // one more
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- PASS (pass): Each round closed its descriptor, so the next `open` could get the same number again.

### printf below exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  exit(0);
  printf("opened %d times\n", n);
}
```

- Output: `""`
- Hint (output): The `printf` of `opened` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### exit(2) in the check, no close

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(2);
    }
    n++;
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"open failed\n"`
- Hint (without): Keep `printf("open failed\n");` and `exit(1);` in the braces of the check, as they were. The program still runs out of descriptors, too: no line gives one back. Add `close(fd);` inside the braces of the `for`, after the check.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(1);
}
```

- Output: `"opened 20 times\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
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
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  exit(0);
}
```

- Output: `"opened 20 times\n"`
- PASS (pass): Each round closed its descriptor, so the next `open` could get the same number again.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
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
  int n = 0;
  for (int i = 0; i < 20; i++) {
    int fd = open("README", 0);
    if (fd < 0) {
      printf("open failed\n");
      exit(1);
    }
    n++;
    close(fd);
  }
  printf("opened %d times\n", n);
  return 0;
}
```

- Output: `"opened 20 times\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

