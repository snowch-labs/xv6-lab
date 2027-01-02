<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[4];
  int a = open("README", 0);
  int b = dup(a);
  read(a, buf, 4);
  write(1, buf, 4);
  read(b, buf, 4);
  write(1, buf, 4);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"xv6 is a\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = open("log", how);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"two\n"`
- Hint (output): Only `two` is in the file. `a` and `b` come from two `open`s, so each has a position of its own, and both start at byte 0: `two` was written at byte 0, over `one`. Which call gives a second descriptor for the same open file?
- Again: Change line 10 to `int b = dup(a);`.

### the answer

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- PASS (pass): `a` and `b` share one position, so the second `write` went on where the first one stopped.

### line 8 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: 'how' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `how`. Check the spelling: small and large letters count.

### line 9 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: 'a' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `a`. Check the spelling: small and large letters count.

### line 10 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: 'b' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `b`. Check the spelling: small and large letters count.

### line 11 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"two\n"`
- Hint (without): Keep `write(a, "one\n", 4);`: the program should write `one` through `a`.

### line 12 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\n"`
- Hint (without): Keep `write(b, "two\n", 4);`: the program should write `two` through `b`.

### line 13 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 14. Compiler: `workbench.c:14: error: 'buf' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `buf`. Check the spelling: small and large letters count.

### line 14 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 14. Compiler: `workbench.c:14: error: 'r' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `r`. Check the spelling: small and large letters count.

### line 15 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 15. Compiler: `workbench.c:15: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

### line 16 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  exit(0);
}
```

- Output: `""`
- Hint (without): Keep `write(1, buf, n);`: the program should show what it read from the file.

### line 17 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
}
```

- Output: `"one\ntwo\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 8 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: redeclaration of 'how'`
- Hint (build): This line makes the variable `how` again, but the program already has it. Make each variable once.

### line 9 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: redeclaration of 'a'`
- Hint (build): This line makes the variable `a` again, but the program already has it. Make each variable once.

### line 10 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: redeclaration of 'b'`
- Hint (build): This line makes the variable `b` again, but the program already has it. Make each variable once.

### line 11 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\none\ntwo\n"`
- Hint (output): Output should show exactly this:

### line 12 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\ntwo\n"`
- Hint (output): Output should show exactly this:

### line 13 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 14. Compiler: `workbench.c:14: error: redeclaration of 'buf'`
- Hint (build): This line makes the variable `buf` again, but the program already has it. Make each variable once.

### line 14 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 15. Compiler: `workbench.c:15: error: redeclaration of 'r'`
- Hint (build): This line makes the variable `r` again, but the program already has it. Make each variable once.

### line 15 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 16. Compiler: `workbench.c:16: error: redeclaration of 'n'`
- Hint (build): This line makes the variable `n` again, but the program already has it. Make each variable once.

### line 16 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\none\ntwo\n"`
- Hint (output): Output should show exactly this:

### line 17 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- PASS (pass): `a` and `b` share one position, so the second `write` went on where the first one stopped.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int a = open("log", how);
  int how = O_CREATE | O_WRONLY;
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: 'how' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `how`. Check the spelling: small and large letters count.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int b = dup(a);
  int a = open("log", how);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: 'a' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `a`. Check the spelling: small and large letters count.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  write(a, "one\n", 4);
  int b = dup(a);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- PASS (pass): `a` and `b` share one position, so the second `write` went on where the first one stopped.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(b, "two\n", 4);
  write(a, "one\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"two\none\n"`
- Hint (output): `two` came first. Keep `write(a, "one\n", 4);` above `write(b, "two\n", 4);`.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  char buf[20];
  write(b, "two\n", 4);
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- PASS (pass): `a` and `b` share one position, so the second `write` went on where the first one stopped.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  int r = open("log", 0);
  char buf[20];
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- PASS (pass): `a` and `b` share one position, so the second `write` went on where the first one stopped.

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int n = read(r, buf, 20);
  int r = open("log", 0);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 14. Compiler: `workbench.c:14: error: 'r' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `r`. Check the spelling: small and large letters count.

### lines 15 and 16 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  write(1, buf, n);
  int n = read(r, buf, 20);
  exit(0);
}
```

- Did not build. Line 15. Compiler: `workbench.c:15: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

### lines 16 and 17 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  exit(0);
  write(1, buf, n);
}
```

- Output: `""`
- Hint (output): `write(1, buf, n);` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### b from a second open

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = open("log", how);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"two\n"`
- Hint (output): Only `two` is in the file. `a` and `b` come from two `open`s, so each has a position of its own, and both start at byte 0: `two` was written at byte 0, over `one`. Which call gives a second descriptor for the same open file?
- Again: Change line 10 to `int b = dup(a);`.

### b from an open of O_WRONLY only

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = open("log", O_WRONLY);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"two\n"`
- Hint (output): Only `two` is in the file. `a` and `b` come from two `open`s, so each has a position of its own, and both start at byte 0: `two` was written at byte 0, over `one`. Which call gives a second descriptor for the same open file?
- Again: Change line 10 to `int b = dup(a);`.

### b = a

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = a;
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- Hint (without): That gives `b` the number of a descriptor that the program has already, the one of `a`, so the program writes through one descriptor only. Let `b` be a second descriptor for the open file of `a`.

### b = 3

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = 3;
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- Hint (without): That gives `b` a number that you typed. A program does not guess descriptor numbers: let `b` be a second descriptor for the open file of `a`, the one that `dup(a)` gives back.

### both writes through a

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(a, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- Hint (without): Keep `write(b, "two\n", 4);`: the program should write `two` through `b`.

### one write of both lines

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\ntwo\n", 8);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- Hint (without): Keep `write(a, "one\n", 4);`: the program should write `one` through `a`.

### dup(a) after the first write

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  write(a, "one\n", 4);
  int b = dup(a);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- PASS (pass): `a` and `b` share one position, so the second `write` went on where the first one stopped.

### the writes swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(b, "two\n", 4);
  write(a, "one\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"two\none\n"`
- Hint (output): `two` came first. Keep `write(a, "one\n", 4);` above `write(b, "two\n", 4);`.

### printf of the lines

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  printf("one\ntwo\n");
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- Hint (without): Keep `write(1, buf, n);`: the program should show what it read from the file.

### write(1, buf, 20)

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, 20);
  exit(0);
}
```

- Output: `"one\ntwo\n␀␀␀␀␀␀␀␀␀␀␀␀"`
- Hint (output): Output should show exactly this:

### the open of r above the writes

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  char buf[20];
  int r = open("log", 0);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- PASS (pass): `a` and `b` share one position, so the second `write` went on where the first one stopped.

### b = dup(a) with spaces

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup( a );
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- PASS (pass): `a` and `b` share one position, so the second `write` went on where the first one stopped.

### write(1, ...) below exit(0)

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  exit(0);
  write(1, buf, n);
}
```

- Output: `""`
- Hint (output): `write(1, buf, n);` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### no fcntl.h

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: 'O_CREATE' undeclared`
- Hint (build): `O_CREATE` and `O_WRONLY` are named in `kernel/fcntl.h`. Keep `#include "kernel/fcntl.h"` above `#include "user/user.h"`.

### no write(1, buf, n)

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  exit(0);
}
```

- Output: `""`
- Hint (without): Keep `write(1, buf, n);`: the program should show what it read from the file.

### int b = 4

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = 4;
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\n"`
- Hint (without): That gives `b` a number that you typed. A program does not guess descriptor numbers: let `b` be a second descriptor for the open file of `a`, the one that `dup(a)` gives back.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(1);
}
```

- Output: `"one\ntwo\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
```

- Did not build. Line 0. Compiler: `workbench.c:19: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"one\ntwo\n"`
- PASS (pass): `a` and `b` share one position, so the second `write` went on where the first one stopped.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "stdio.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 3. Compiler: `workbench.c:3: unsupported header stdio.h. Use the xv6 headers, not the host C library.`
- Hint (build): This page has only the headers of xv6. Use the three `#include` lines of the program as it was.

### return 0 in place of exit(0)

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int how = O_CREATE | O_WRONLY;
  int a = open("log", how);
  int b = dup(a);
  write(a, "one\n", 4);
  write(b, "two\n", 4);
  char buf[20];
  int r = open("log", 0);
  int n = read(r, buf, 20);
  write(1, buf, n);
  return 0;
}
```

- Output: `"one\ntwo\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

