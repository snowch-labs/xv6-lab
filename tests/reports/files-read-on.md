<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[4];
  int fd = open("README", 0);
  read(fd, buf, 4);
  write(1, buf, 4);
  read(fd, buf, 4);
  write(1, buf, 4);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"xv6 is a\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  total = total + n;
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"100 bytes\n"`
- Hint (output): Output shows 100 bytes: the program read once, the first 100 bytes of the file. Read again, until `read` gives back 0.
- Again: Put line 11 in a loop that reads again: `while (n > 0) {`, then `total = total + n;` and `n = read(fd, buf, 100);`, then `}`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- PASS (pass): The loop read on until `read` gave back 0, and added up every byte of the file.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: 'buf' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `buf`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: 'fd' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `fd`. Check the spelling: small and large letters count.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: 'total' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `total`. Check the spelling: small and large letters count.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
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
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:17: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 15 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  exit(0);
}
```

- Output: `""`
- Hint (output): Output should show exactly this:

### line 16 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
}
```

- Output: `"2059 bytes\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: redeclaration of 'buf'`
- Hint (build): This line makes the variable `buf` again, but the program already has it. Make each variable once.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: redeclaration of 'fd'`
- Hint (build): This line makes the variable `fd` again, but the program already has it. Make each variable once.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: redeclaration of 'total'`
- Hint (build): This line makes the variable `total` again, but the program already has it. Make each variable once.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: redeclaration of 'n'`
- Hint (build): This line makes the variable `n` again, but the program already has it. Make each variable once.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:19: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  }
  printf("%d bytes\n", total);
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
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2059 bytes\n2059 bytes\n"`
- Hint (output): Output should show exactly this:

### line 16 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- PASS (pass): The loop read on until `read` gave back 0, and added up every byte of the file.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("README", 0);
  char buf[100];
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- PASS (pass): The loop read on until `read` gave back 0, and added up every byte of the file.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int total = 0;
  int fd = open("README", 0);
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- PASS (pass): The loop read on until `read` gave back 0, and added up every byte of the file.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int n = read(fd, buf, 100);
  int total = 0;
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- PASS (pass): The loop read on until `read` gave back 0, and added up every byte of the file.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  while (n > 0) {
  int n = read(fd, buf, 100);
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
    total = total + n;
  while (n > 0) {
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"100 bytes\n"`
- Hint (output): Output shows 100 bytes: the program read once, the first 100 bytes of the file. Read again, until `read` gives back 0.
- Again: Put line 11 in a loop that reads again: `while (n > 0) {`, then `total = total + n;` and `n = read(fd, buf, 100);`, then `}`.

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  printf("%d bytes\n", total);
  }
  exit(0);
}
```

- Output: `"100 bytes\n200 bytes\n300 bytes\n400 bytes\n500 bytes\n600 bytes\n700 bytes\n800 bytes\n900 bytes\n1000 bytes\n1100 bytes\n1200 bytes\n1300 bytes\n1400 bytes\n1500 bytes\n1600 bytes\n1700 bytes\n1800 bytes\n1900 bytes\n2000 bytes\n2059 bytes\n"`
- Hint (output): Output should show exactly this:

### lines 15 and 16 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  exit(0);
  printf("%d bytes\n", total);
}
```

- Output: `""`
- Hint (output): The `printf` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### no read in the loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: the loop goes round for ever. Does it read again in each round, `n = read(fd, buf, 100);`, and does its test stop it when `read` gives back 0, as `n > 0` does?

### read in the loop above the add

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    n = read(fd, buf, 100);
    total = total + n;
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"1959 bytes\n"`
- Hint (output): The count is not 2059. Add what each `read` gives back to `total` once, read again until `read` gives back 0, and then show `total`.

### the add after the loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    n = read(fd, buf, 100);
  }
  total = total + n;
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): Output shows 0 bytes. Does `total = total + n;` stand inside the braces of the loop, so that each round adds what `read` gave back?

### while (n == 100)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n == 100) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2000 bytes\n"`
- Hint (output): The count is not 2059. Add what each `read` gives back to `total` once, read again until `read` gives back 0, and then show `total`.

### while (n >= 0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n >= 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: the loop goes round for ever. Does it read again in each round, `n = read(fd, buf, 100);`, and does its test stop it when `read` gives back 0, as `n > 0` does?

### a loop of 21 reads

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  for (int i = 0; i < 21; i++) {
    int n = read(fd, buf, 100);
    total = total + n;
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- Hint (also): Output is right here, but with `buf[7]` and `read(fd, buf, 7)` the program should still count 2059 bytes, and it does not. Read until `read` gives back 0, and add up what each `read` gives back, whatever the size of a `read`.

### a while loop with the read in its test

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n;
  while ((n = read(fd, buf, 100)) > 0)
    total = total + n;
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- PASS (pass): The loop read on until `read` gave back 0, and added up every byte of the file.

### total += n

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total += n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- PASS (pass): The loop read on until `read` gave back 0, and added up every byte of the file.

### two reads, no loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  total = total + n;
  n = read(fd, buf, 100);
  total = total + n;
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"200 bytes\n"`
- Hint (output): The count is not 2059. Add what each `read` gives back to `total` once, read again until `read` gives back 0, and then show `total`.

### total = n

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"59 bytes\n"`
- Hint (output): The count is not 2059. Add what each `read` gives back to `total` once, read again until `read` gives back 0, and then show `total`.

### the number typed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("2059 bytes\n");
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- Hint (without): Let the program count the bytes that `read` gives back, and not show a number that you typed.

### read(fd, buf, 99) in the loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 99);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- Hint (also): Output is right here, but with `buf[7]` and `read(fd, buf, 7)` the program should still count 2059 bytes, and it does not. Read until `read` gives back 0, and add up what each `read` gives back, whatever the size of a `read`.

### the brace of the while on its own line

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0)
  {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- PASS (pass): The loop read on until `read` gave back 0, and added up every byte of the file.

### printf in the loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
    printf("%d bytes\n", total);
  }
  exit(0);
}
```

- Output: `"100 bytes\n200 bytes\n300 bytes\n400 bytes\n500 bytes\n600 bytes\n700 bytes\n800 bytes\n900 bytes\n1000 bytes\n1100 bytes\n1200 bytes\n1300 bytes\n1400 bytes\n1500 bytes\n1600 bytes\n1700 bytes\n1800 bytes\n1900 bytes\n2000 bytes\n2059 bytes\n"`
- Hint (output): Output should show exactly this:

### printf below exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  exit(0);
  printf("%d bytes\n", total);
}
```

- Output: `""`
- Hint (output): The `printf` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(1);
}
```

- Output: `"2059 bytes\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  
  printf("%d bytes\n", total);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:18: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  exit(0);
}
```

- Output: `"2059 bytes\n"`
- PASS (pass): The loop read on until `read` gave back 0, and added up every byte of the file.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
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
  char buf[100];
  int fd = open("README", 0);
  int total = 0;
  int n = read(fd, buf, 100);
  while (n > 0) {
    total = total + n;
    n = read(fd, buf, 100);
  }
  printf("%d bytes\n", total);
  return 0;
}
```

- Output: `"2059 bytes\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

