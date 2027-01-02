<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

## Step 1: Start `a` with its output on the pipe

### the program that the step begins with

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];

  // Make the pipe, and start a.

  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): No pipe is made before `fork()`. Call `pipe(fds);` first, before you start `a`: `fork` copies both ends into the child.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\none two\n"`
- Hint (output): No pipe is made before `fork()`. Call `pipe(fds);` first, before you start `a`: `fork` copies both ends into the child.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:16: error: a character is missing here`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n0 bytes\n"`
- Hint (output): `one two` is on the screen, and the pipe got 0 bytes: `echo` wrote to descriptor 1, the screen. In the child, close 1 before `dup(fds[1])`, so that the copy gets the number 1.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): The pipe got 0 bytes. The child closes 1, but does not make the write end its new descriptor 1 before `exec`, so `echo` has no output. Call `dup(fds[1])` after `close(1)`.

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): The pipe got 0 bytes: the child never runs `a`. Add `exec(a[0], a);` in the child, after `dup`.

### line 15 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:30: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### line 15 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  if (fork() == 0) {
  pipe(fds);
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): No pipe is made before `fork()`. Call `pipe(fds);` first, before you start `a`: `fork` copies both ends into the child.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
    close(1);
  if (fork() == 0) {
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `""`
- Hint (output): Output is empty. `close(1)` stands before the child’s block, so the parent closed its own descriptor 1 too, and its `printf` went nowhere. Move `close(1);` into the child’s block.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    dup(fds[1]);
    close(1);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): The pipe got 0 bytes. `dup` comes before `close(1)`, so the copy got another number, and then `close(1)` left `echo` with no output. Close 1 first.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    exec(a[0], a);
    dup(fds[1]);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): The pipe got 0 bytes. The child closes 1, but does not make the write end its new descriptor 1 before `exec`, so `echo` has no output. Call `dup(fds[1])` after `close(1)`.

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exit(1);
    exec(a[0], a);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): The pipe got 0 bytes: the child calls `exit(1)` before `exec`, so it ends before `a` runs. `exit(1)` belongs after `exec`, for the case that `exec` fails.

### lines 15 and 16 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
  }
    exit(1);
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `""`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no pipe

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\none two\n"`
- Hint (output): No pipe is made before `fork()`. Call `pipe(fds);` first, before you start `a`: `fork` copies both ends into the child.

### no close(1) and no dup

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n0 bytes\n"`
- Hint (output): `one two` is on the screen, and the pipe got 0 bytes: `echo` wrote to descriptor 1, the screen. In the child, close 1 before `dup(fds[1])`, so that the copy gets the number 1.

### close(0) in place of close(1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n0 bytes\n"`
- Hint (output): `one two` is on the screen, and the pipe got 0 bytes: `echo` wrote to descriptor 1, the screen. In the child, close 1 before `dup(fds[1])`, so that the copy gets the number 1.

### dup(fds[0]) in place of dup(fds[1])

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[0]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): The pipe got 0 bytes. `dup(fds[0])` gave `echo` the read end as its output, and a `write` to the read end gives back -1. Its output should be the write end, `fds[1]`.

### dup before close(1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    dup(fds[1]);
    close(1);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): The pipe got 0 bytes. `dup` comes before `close(1)`, so the copy got another number, and then `close(1)` left `echo` with no output. Close 1 first.

### no dup

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): The pipe got 0 bytes. The child closes 1, but does not make the write end its new descriptor 1 before `exec`, so `echo` has no output. Call `dup(fds[1])` after `close(1)`.

### the write end closed before dup

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    close(fds[1]);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"0 bytes\n"`
- Hint (output): The pipe got 0 bytes. The child closes `fds[1]` before `dup(fds[1])`, so there is nothing left to copy. Close `fds[1]` only after `dup`.

### both ends closed after dup

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### exec("echo", a)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec("echo", a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- Hint (also): Output is right here. But with `{"cat", "README", 0}` as `a`, the program should show `2059 bytes`, and it does not. Start the program that `a` names, `a[0]`, with the list `a`.

### no exit(1) after exec

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### the parent keeps its write end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent keeps its own write end open, so its `read` never gives back 0. Keep `close(fds[1]);` in the parent, before it reads.

### the parent types the count

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("8 bytes\n");
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- Hint (without): Let the parent show the count that it read, with `%d` and `all`: the check also runs your program with another program as `a`.

### if (fork() != 0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() != 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### int left = fork(); if (left == 0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### spaces and a comment

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close( 1 ); // the screen
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### the braces on lines of their own

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0)
  {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(1);
}
```

- Output: `"8 bytes\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:29: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- PASS (pass): `echo` wrote its 8 bytes into the pipe, and the parent read them. The page also tried `cat README` as `a`.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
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
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  return 0;
}
```

- Output: `"8 bytes\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

## Step 2: Start `b` with its input on the pipe

### the program that the step begins with

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  exit(0);
}
```

- Output: `"8 bytes\n"`
- Hint (without): Write the list as the goal shows it: `char *b[] = {"wc", 0};`. The check also runs your program with other words in it.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Did not build. Line 21. Compiler: `workbench.c:21: error: 'b' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `b`. Check the spelling: small and large letters count.

### line 19 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `wc` waits for input from the keyboard, because its descriptor 0 is still the console. In `b`’s child, close 0 before `dup(fds[0])`, so that the copy gets the number 0.

### line 20 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"wc: read error\n"`
- Hint (output): `wc` says `read error`: its descriptor 0 is not the read end of the pipe. Does `b`’s child close 0 and then call `dup(fds[0])`, in that order? And does the parent keep `fds[0]` until both `fork` calls, so that `b` gets it?

### line 21 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `wc` reads until `read` gives back 0, and that needs every write end of the pipe closed. Which process still holds `fds[1]` while `wc` reads: the parent, or `b` itself after `exec`?
- Again: In `b`’s child, close `fds[1]` before `exec`: after `exec` the child is `wc`, and its own write end keeps the pipe open.

### line 22 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `""`
- Hint (output): Output is empty: `b`’s child never runs `b`. Add `exec(b[0], b);` in that child, after `dup`.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: redeclaration of 'b'`
- Hint (build): This line makes the variable `b` again, but the program already has it. Make each variable once.

### line 19 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### line 20 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### line 21 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### line 22 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  char *b[] = {"wc", 0};
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### lines 19 and 20 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    dup(fds[0]);
    close(0);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"wc: read error\n"`
- Hint (output): `wc` says `read error`: its descriptor 0 is not the read end of the pipe. Does `b`’s child close 0 and then call `dup(fds[0])`, in that order? And does the parent keep `fds[0]` until both `fork` calls, so that `b` gets it?

### lines 20 and 21 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    close(fds[1]);
    dup(fds[0]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### lines 21 and 22 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    exec(b[0], b);
    close(fds[1]);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `wc` reads until `read` gives back 0, and that needs every write end of the pipe closed. Which process still holds `fds[1]` while `wc` reads: the parent, or `b` itself after `exec`?
- Again: In `b`’s child, close `fds[1]` before `exec`: after `exec` the child is `wc`, and its own write end keeps the pipe open.

### lines 22 and 23 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exit(1);
    exec(b[0], b);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `""`
- Hint (output): Output is empty: `b`’s child calls `exit(1)` before `exec`, so it ends before `wc` runs. `exit(1)` belongs after `exec`.

### b keeps its write end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `wc` reads until `read` gives back 0, and that needs every write end of the pipe closed. Which process still holds `fds[1]` while `wc` reads: the parent, or `b` itself after `exec`?
- Again: In `b`’s child, close `fds[1]` before `exec`: after `exec` the child is `wc`, and its own write end keeps the pipe open.

### the parent keeps its write end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `wc` reads until every write end is closed, and the parent still holds `fds[1]` while it waits. Close it in the parent, after both `fork` calls and before `wait`.

### the parent closes its write end after the waits

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  wait(0);
  wait(0);
  close(fds[1]);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent closes `fds[1]` only after a `wait`, but `wc` cannot end while the parent holds that write end. Close `fds[1]` in the parent before the `wait` calls.

### b closes 1 in place of 0

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(1);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `wc` waits for input from the keyboard, because its descriptor 0 is still the console. In `b`’s child, close 0 before `dup(fds[0])`, so that the copy gets the number 0.

### b: dup(fds[1])

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[1]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"wc: read error\n"`
- Hint (output): `wc` says `read error`: its descriptor 0 is not the read end of the pipe. Does `b`’s child close 0 and then call `dup(fds[0])`, in that order? And does the parent keep `fds[0]` until both `fork` calls, so that `b` gets it?

### b: dup before close(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    dup(fds[0]);
    close(0);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"wc: read error\n"`
- Hint (output): `wc` says `read error`: its descriptor 0 is not the read end of the pipe. Does `b`’s child close 0 and then call `dup(fds[0])`, in that order? And does the parent keep `fds[0]` until both `fork` calls, so that `b` gets it?

### the parent still reads and counts

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  char buf[10];
  int all = 0;
  int n = read(fds[0], buf, 10);
  while (n > 0) {
    all = all + n;
    n = read(fds[0], buf, 10);
  }
  printf("%d bytes\n", all);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"8 byt0 0 0 \nes\n"`
- Hint (output): The parent still reads from the pipe, so it takes bytes that `wc` should get. Take out the parent’s lines that read and count.

### the parent waits for a before it starts b

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  wait(0);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- Hint (also): Output is right here. But with `{"cat", "README", 0}` as `a`, the program should show `45 295 2059`, and it does not. README has 2059 bytes and the pipe holds 512, so `cat` waits for room until `wc` reads. Does the parent start `b` before it waits?

### one wait only

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### no wait

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- Hint (without): Let the parent wait for both children, with `wait(0);` twice, so that it ends after them.

### exec(b[0], a)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], a);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"wc: cannot open one\n"`
- Hint (output): Output should show exactly what `wc` writes:

### exec("wc", b)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec("wc", b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- Hint (also): Output is right here. But with `{"cat", 0}` as `b`, the program should show `one two`, and it does not. Start the program that `b` names, `b[0]`, with the list `b`.

### b started after the parent closes its write end, without its own close

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[1]);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    exec(b[0], b);
    exit(1);
  }
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### b: no exit(1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### b written as {"wc",0}

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc",0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- Hint (without): Write the list as the goal shows it: `char *b[] = {"wc", 0};`. The check also runs your program with other words in it.

### no list b

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Did not build. Line 21. Compiler: `workbench.c:21: error: 'b' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `b`. Check the spelling: small and large letters count.

### b: the braces on lines of their own

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0)
  {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### the parent types wc's line

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  printf("1 2 8 \n");
  exit(0);
}
```

- Output: `"1 2 8 \n1 2 8 \n"`
- Hint (without): Let the programs show these words, not a `printf` or a `write` of your own: the check also runs your program with other programs as `a` and `b`.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(1);
}
```

- Output: `"1 2 8 \n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:30: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the 8 bytes of `echo` through the pipe, and ended because every write end was closed. The page also tried `cat README`, which is larger than the pipe.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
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
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  return 0;
}
```

- Output: `"1 2 8 \n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

## Step 3: Close every unused end

### the program that the step begins with

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- Hint (without): Write the list as the goal shows it: `char *a[] = {"cat", "README", 0};`. The check also runs your program with other words in it.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- PASS (pass): When `echo` ended, no read end was left open, so `cat` stopped with `write error` and did not wait for ever.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Did not build. Line 24. Compiler: `workbench.c:24: error: 'b' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `b`. Check the spelling: small and large letters count.

### line 15 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `echo hi` does not read, and ends. `cat` waits for room in the pipe while a read end is open anywhere, and the pipe holds only 512 bytes. Which process still holds `fds[0]`: the parent, or `a` itself after `exec`?
- Again: In `a`’s child, close `fds[0]` before `exec`. After `exec` the child is `cat`, and its own read end keeps it waiting.

### line 23 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- Hint (without): In `b`’s child, close `fds[0]` too after `dup`: `b` uses only its descriptor 0. No run can show this end, so the page looks for the line `close(fds[0]);` before `exec`.

### line 28 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `echo hi` does not read, and ends. `cat` waits for room in the pipe while a read end is open anywhere, and the pipe holds only 512 bytes. Which process still holds `fds[0]`: the parent, or `a` itself after `exec`?
- Again: Close `fds[0]` in the parent, after both `fork` calls and before `wait`.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: redeclaration of 'b'`
- Hint (build): This line makes the variable `b` again, but the program already has it. Make each variable once.

### line 15 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- PASS (pass): When `echo` ended, no read end was left open, so `cat` stopped with `write error` and did not wait for ever.

### line 23 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- PASS (pass): When `echo` ended, no read end was left open, so `cat` stopped with `write error` and did not wait for ever.

### line 28 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- PASS (pass): When `echo` ended, no read end was left open, so `cat` stopped with `write error` and did not wait for ever.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
  char *b[] = {"echo", "hi", 0};
    {"cat", "README", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  int fds[2];
  char *b[] = {"echo", "hi", 0};
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- PASS (pass): When `echo` ended, no read end was left open, so `cat` stopped with `write error` and did not wait for ever.

### lines 15 and 16 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[1]);
    close(fds[0]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- PASS (pass): When `echo` ended, no read end was left open, so `cat` stopped with `write error` and did not wait for ever.

### lines 23 and 24 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    close(fds[0]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- PASS (pass): When `echo` ended, no read end was left open, so `cat` stopped with `write error` and did not wait for ever.

### lines 28 and 29 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  close(fds[0]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- PASS (pass): When `echo` ended, no read end was left open, so `cat` stopped with `write error` and did not wait for ever.

### the step 2 program with only the lists changed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `echo hi` does not read, and ends. `cat` waits for room in the pipe while a read end is open anywhere, and the pipe holds only 512 bytes. Which process still holds `fds[0]`: the parent, or `a` itself after `exec`?
- Again: Close `fds[0]` in the parent, after both `fork` calls and before `wait`.

### the parent closes fds[0] in place of fds[1]

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- Hint (also): Your program is right for `echo hi`, which does not read. But the page also tried `wc` as `b`, and the program did not end. `wc` waits while any write end is open, or for the keyboard if its descriptor 0 is still the console. Does every process close `fds[1]` before `wc` reads, and does `b`’s child close 0 before `dup(fds[0])`?

### a and b keep their extra ends

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- Hint (without): In `a`’s child, close `fds[1]` too after `dup`: `a` uses only its descriptor 1. No run can show this end, so the page looks for the line `close(fds[1]);` before `exec`.

### the lists not changed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- Hint (without): Write the list as the goal shows it: `char *a[] = {"cat", "README", 0};`. The check also runs your program with other words in it.

### only b changed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"echo", "one", "two", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\n"`
- Hint (without): Write the list as the goal shows it: `char *a[] = {"cat", "README", 0};`. The check also runs your program with other words in it.

### a keeps its read end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `echo hi` does not read, and ends. `cat` waits for room in the pipe while a read end is open anywhere, and the pipe holds only 512 bytes. Which process still holds `fds[0]`: the parent, or `a` itself after `exec`?
- Again: In `a`’s child, close `fds[0]` before `exec`. After `exec` the child is `cat`, and its own read end keeps it waiting.

### the parent keeps its read end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `echo hi` does not read, and ends. `cat` waits for room in the pipe while a read end is open anywhere, and the pipe holds only 512 bytes. Which process still holds `fds[0]`: the parent, or `a` itself after `exec`?
- Again: Close `fds[0]` in the parent, after both `fork` calls and before `wait`.

### a and the parent keep their read ends

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `echo hi` does not read, and ends. `cat` waits for room in the pipe while a read end is open anywhere, and the pipe holds only 512 bytes. Which process still holds `fds[0]`: the parent, or `a` itself after `exec`?
- Again: Close `fds[0]` in the parent, after both `fork` calls and before `wait`.

### b keeps its extra read end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- Hint (without): In `b`’s child, close `fds[0]` too after `dup`: `b` uses only its descriptor 0. No run can show this end, so the page looks for the line `close(fds[0]);` before `exec`.

### a keeps its extra write end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- Hint (without): In `a`’s child, close `fds[1]` too after `dup`: `a` uses only its descriptor 1. No run can show this end, so the page looks for the line `close(fds[1]);` before `exec`.

### the parent closes its read end after the waits

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  close(fds[0]);
  exit(0);
}
```

- Output: `"hi\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent closes `fds[0]` only after a `wait`, but `cat` cannot end while the parent holds that read end. Close `fds[0]` in the parent before the `wait` calls.

### the parent closes its read end before it starts b

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[0]);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- Hint (also): Output is right here. But with `{"wc", 0}` as `b`, the program should show `45 295 2059`, and it does not. Does `b` get the read end as its descriptor 0, and is every write end closed once `cat` ends?

### b written as {"echo","hi",0}

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo","hi",0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- Hint (without): Write the list as the goal shows it: `char *b[] = {"echo", "hi", 0};`. The check also runs your program with other words in it.

### a on one line

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] = {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- PASS (pass): When `echo` ended, no read end was left open, so `cat` stopped with `write error` and did not wait for ever.

### a printf of its own in the parent

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  printf("children started\n");
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"children started\nhi\ncat: write error\n"`
- Hint (output): Output should show exactly this:

### the parent types cat's words

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  printf("cat: write error\n");
  exit(0);
}
```

- Output: `"hi\ncat: write error\ncat: write error\n"`
- Hint (without): Let the programs show these words, not a `printf` or a `write` of your own: the check also runs your program with other programs as `a` and `b`.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(1);
}
```

- Output: `"hi\ncat: write error\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:34: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- PASS (pass): When `echo` ended, no read end was left open, so `cat` stopped with `write error` and did not wait for ever.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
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
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  return 0;
}
```

- Output: `"hi\ncat: write error\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

## Step 4: Wait for both, and say how each ended

### the program that the step begins with

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- Hint (output): The parent does not say yet how the two ended. After the waits, show `a:` and `b:` with their exit status.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- PASS (pass): The parent waited for both, and showed how each ended. The page also tried `wc` and `nope` as `b`. Step 5 tries a case where `a` ends first.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 12. Compiler: `workbench.c:12: error: 'left' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `left`. Check the spelling: small and large letters count.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:20: error: initializer element is not constant`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 21 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 21. Compiler: `workbench.c:21: error: 'right' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `right`. Check the spelling: small and large letters count.

### line 22 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:29: error: a character is missing here`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 32 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 33. Compiler: `workbench.c:33: error: 's' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `s`. Check the spelling: small and large letters count.

### line 33 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:39: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 34 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 34. Compiler: `workbench.c:34: error: 'pid' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `pid`. Check the spelling: small and large letters count.

### line 35 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 37. Compiler: `workbench.c:37: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 36 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 37. Compiler: `workbench.c:37: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 37 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 1\n"`
- Hint (output): Output should show exactly this:

### line 38 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 39. Compiler: `workbench.c:39: error: expression expected before '}'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 40 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\nb: 0\n"`
- Hint (output): Output should show exactly this:

### line 41 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\n"`
- Hint (output): Output should show exactly this:

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: redeclaration of 'left'`
- Hint (build): This line makes the variable `left` again, but the program already has it. Make each variable once.

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:45: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 21 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 22. Compiler: `workbench.c:22: error: redeclaration of 'right'`
- Hint (build): This line makes the variable `right` again, but the program already has it. Make each variable once.

### line 22 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:45: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 32 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 33. Compiler: `workbench.c:33: error: redeclaration of 'sa'`
- Hint (build): This line makes the variable `sa` again, but the program already has it. Make each variable once.

### line 33 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:45: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 34 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 35. Compiler: `workbench.c:35: error: redeclaration of 'pid'`
- Hint (build): This line makes the variable `pid` again, but the program already has it. Make each variable once.

### line 35 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- Hint (also): Output is right here. But with `{"nope", 0}` as `b`, a program that is not there, the program should show `cat: write error`, `a: 1` and `b: 1`, and it does not. Does `b`’s child end with `exit(1)` after `exec`, and does the parent keep the status of `b` too?

### line 36 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 39. Compiler: `workbench.c:39: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 37 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 39. Compiler: `workbench.c:39: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 38 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 1\n"`
- Hint (output): Output should show exactly this:

### line 40 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\na: 1\nb: 0\n"`
- Hint (output): Output should show exactly this:

### line 41 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\nb: 0\n"`
- Hint (output): Output should show exactly this:

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  if (left == 0) {
  int left = fork();
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 12. Compiler: `workbench.c:12: error: 'left' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `left`. Check the spelling: small and large letters count.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
    close(1);
  if (left == 0) {
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"cat: write error\n"`
- Hint (output): Output should show exactly this:

### lines 21 and 22 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  if (right == 0) {
  int right = fork();
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 21. Compiler: `workbench.c:21: error: 'right' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `right`. Check the spelling: small and large letters count.

### lines 22 and 23 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
    close(0);
  if (right == 0) {
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- PASS (pass): The parent waited for both, and showed how each ended. The page also tried `wc` and `nope` as `b`. Step 5 tries a case where `a` ends first.

### lines 32 and 33 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  for (int i = 0; i < 2; i++) {
  int sa, sb, s;
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 40. Compiler: `workbench.c:40: error: 'sa' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `sa`. Check the spelling: small and large letters count.

### lines 33 and 34 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
    int pid = wait(&s);
  for (int i = 0; i < 2; i++) {
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\na: 0\nb: 0\ncat: write error\n"`
- Hint (output): Output should show exactly this:

### lines 34 and 35 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    if (pid == left)
    int pid = wait(&s);
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 34. Compiler: `workbench.c:34: error: 'pid' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `pid`. Check the spelling: small and large letters count.

### lines 35 and 36 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
      sa = s;
    if (pid == left)
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 38. Compiler: `workbench.c:38: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 36 and 37 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
    else
      sa = s;
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 37. Compiler: `workbench.c:37: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 37 and 38 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
      sb = s;
    else
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 39. Compiler: `workbench.c:39: error: expression expected before 'else'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 38 and 39 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
  }
      sb = s;
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 39. Compiler: `workbench.c:39: error: expression expected before '}'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 40 and 41 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("b: %d\n", sb);
  printf("a: %d\n", sa);
  exit(0);
}
```

- Output: `"hi\ncat: write error\nb: 0\na: 1\n"`
- Hint (output): Output should show exactly this:

### lines 41 and 42 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  exit(0);
  printf("b: %d\n", sb);
}
```

- Output: `"hi\ncat: write error\na: 1\n"`
- Hint (output): Output should show exactly this:

### no else: b's status never kept

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- Hint (also): Output is right here. But with `{"nope", 0}` as `b`, a program that is not there, the program should show `cat: write error`, `a: 1` and `b: 1`, and it does not. Does `b`’s child end with `exit(1)` after `exec`, and does the parent keep the status of `b` too?

### b: no exit(1) after exec

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- Hint (also): Output is right here. But with `{"nope", 0}` as `b`, a program that is not there, the program should show `cat: write error`, `a: 1` and `b: 1`, and it does not. Does `b`’s child end with `exit(1)` after `exec`, and does the parent keep the status of `b` too?

### the parent keeps its write end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- Hint (also): Your program is right for `cat README` and `echo hi`. But the page also tried `wc` as `b`, and the program did not end. `wc` waits while any write end is open, or for the keyboard if its descriptor 0 is still the console. Does every process close `fds[1]` before `wc` reads, and does `b`’s child close 0 before `dup(fds[0])`?

### the first wait taken for a

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb;
  wait(&sa);
  wait(&sb);
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 0\nb: 1\n"`
- Hint (output): The two numbers are the wrong way round: `cat` ends with 1 here, and `echo` with 0. Give each status to the child whose ID `wait` gave back: compare that ID with `left`, which `fork` gave for `a`.

### the first wait taken for b

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb;
  wait(&sb);
  wait(&sa);
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- PASS (pass): The parent waited for both, and showed how each ended. The page also tried `wc` and `nope` as `b`. Step 5 tries a case where `a` ends first.

### pid == right, else a

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == right)
      sb = s;
    else
      sa = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- PASS (pass): The parent waited for both, and showed how each ended. The page also tried `wc` and `nope` as `b`. Step 5 tries a case where `a` ends first.

### no printf

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  exit(0);
}
```

- Output: `"hi\ncat: write error\n"`
- Hint (output): The parent does not say yet how the two ended. After the waits, show `a:` and `b:` with their exit status.

### the statuses typed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: 1\n");
  printf("b: 0\n");
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- Hint (without): Show the status that `wait` gave, with `%d` and its variable, not a number that you typed: the check also runs your program with other programs.

### the loop once

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 1; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\na: 0\nb: 0\ncat: write error\n"`
- Hint (output): Output should show exactly this:

### a wait before b is started

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  wait(0);
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent waits before it starts `b`. `cat` cannot end while no one reads, so that `wait` never comes back. Start both children first, then close the ends, then wait.

### the printf in the loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
    printf("a: %d\n", sa);
    printf("b: %d\n", sb);
  }
  exit(0);
}
```

- Output: `"hi\na: 0\nb: 0\ncat: write error\na: 1\nb: 0\n"`
- Hint (output): Output should show exactly this:

### if (left == 0) kept as fork() == 0 for a

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = 0;
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 0\nb: 1\n"`
- Hint (output): The two numbers are the wrong way round: `cat` ends with 1 here, and `echo` with 0. Give each status to the child whose ID `wait` gave back: compare that ID with `left`, which `fork` gave for `a`.

### the IDs swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == 0)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 0\nb: 1\n"`
- Hint (output): The two numbers are the wrong way round: `cat` ends with 1 here, and `echo` with 0. Give each status to the child whose ID `wait` gave back: compare that ID with `left`, which `fork` gave for `a`.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(1);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:44: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- PASS (pass): The parent waited for both, and showed how each ended. The page also tried `wc` and `nope` as `b`. Step 5 tries a case where `a` ends first.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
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
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  return 0;
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

## Step 5: Run `cat README | wc`

### the program that the step begins with

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- Hint (without): Write the list as the goal shows it: `char *b[] = {"wc", 0};`. The check also runs your program with other words in it.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- PASS (pass): Your program runs `cat README | wc`, as a shell does: one pipe, two programs that are running together, every unused end closed, and both waited for. It also says how each ended when `a` cannot start.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 26. Compiler: `workbench.c:26: error: 'b' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `b`. Check the spelling: small and large letters count.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: redeclaration of 'b'`
- Hint (build): This line makes the variable `b` again, but the program already has it. Make each variable once.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  int fds[2];
  char *b[] = {"wc", 0};
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- PASS (pass): Your program runs `cat README | wc`, as a shell does: one pipe, two programs that are running together, every unused end closed, and both waited for. It also says how each ended when `a` cannot start.

### if (0 == left) and if (0 == right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (0 == left) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- PASS (pass): Your program runs `cat README | wc`, as a shell does: one pipe, two programs that are running together, every unused end closed, and both waited for. It also says how each ended when `a` cannot start.

### b keeps its extra read end, no close(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    dup(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `wc` waits for input from the keyboard, because its descriptor 0 is still the console. In `b`’s child, close 0 before `dup(fds[0])`, so that the copy gets the number 0.

### no else: b's status never kept

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- Hint (also): Output is right here. But with `{"nope", 0}` as `b`, the program should show `cat: write error`, `a: 1` and `b: 1`, and it does not. Does `b`’s child end with `exit(1)` after `exec`, and does the parent keep the status of `b` too?

### b's status typed as an argument

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", 0);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- Hint (without): Show the status that `wait` gave, with `%d` and its variable, not a number that you typed: the check also runs your program with other programs.

### a keeps its extra write end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- Hint (without): In `a`’s child, close `fds[1]` too after `dup`: `a` uses only its descriptor 1. No run can show this end, so the page looks for the line `close(fds[1]);` before `exec`.

### b not changed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"echo", "hi", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"hi\ncat: write error\na: 1\nb: 0\n"`
- Hint (without): Write the list as the goal shows it: `char *b[] = {"wc", 0};`. The check also runs your program with other words in it.

### b written as {"wc",0}

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc",0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- Hint (without): Write the list as the goal shows it: `char *b[] = {"wc", 0};`. The check also runs your program with other words in it.

### b keeps its write end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `wc` reads until `read` gives back 0, and that needs every write end of the pipe closed. Which process still holds `fds[1]` while `wc` reads: the parent, or `b` itself after `exec`?

### the parent closes its read end before it starts b

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  close(fds[0]);
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"cwc: read error\nat: write error\na: 1\nb: 1\n"`
- Hint (output): `wc` says `read error`: its descriptor 0 is not the read end of the pipe. Does `b`’s child close 0 and then call `dup(fds[0])`, in that order? And does the parent keep `fds[0]` until both `fork` calls, so that `b` gets it?

### a wait before b is started

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  wait(0);
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent waits before it starts `b`, and `cat` cannot end until someone reads. Start both children first, then close the ends, then wait.

### the first wait taken for a

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb;
  wait(&sa);
  wait(&sb);
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- Hint (also): With `echo hi` as `b`, the two numbers are the wrong way round: `cat` ends with 1 there, and `echo` with 0. Give each status to the child whose ID `wait` gave back: compare that ID with `left`.

### the first wait taken for b

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb;
  wait(&sb);
  wait(&sa);
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- Hint (also): With `nope` as `a`, the two numbers are the wrong way round: `a`’s child ends with 1 there, and `wc` with 0. Give each status to the child whose ID `wait` gave back: compare that ID with `left`.

### b closes 1 in place of 0

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(1);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `wc` waits for input from the keyboard, because its descriptor 0 is still the console. In `b`’s child, close 0 before `dup(fds[0])`, so that the copy gets the number 0.

### no exit(1) after a's exec

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- Hint (also): Output is right here. But with `{"nope", 0}` as `a`, a program that is not there, the program should show `0 0 0`, then `a: 1` and `b: 0`, and it does not. Does `a`’s child end with `exit(1)` right after `exec`, and does each status go to the child whose ID `wait` gave back?

### a keeps its read end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- Hint (also): Output is right here. But with `{"echo", "hi", 0}` as `b`, as in step 4, the program should show `hi`, `cat: write error`, `a: 1` and `b: 0`, and it does not. Does each status go to the child whose ID `wait` gave back, and does every process close the ends that it does not use?

### the statuses typed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: 0\n");
  printf("b: 0\n");
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- Hint (without): Show the status that `wait` gave, with `%d` and its variable, not a number that you typed: the check also runs your program with other programs.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(1);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:44: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  exit(0);
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"`
- PASS (pass): Your program runs `cat README | wc`, as a shell does: one pipe, two programs that are running together, every unused end closed, and both waited for. It also says how each ended when `a` cannot start.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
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
  char *a[] =
    {"cat", "README", 0};
  char *b[] = {"wc", 0};
  int fds[2];
  pipe(fds);
  int left = fork();
  if (left == 0) {
    close(1);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec(a[0], a);
    exit(1);
  }
  int right = fork();
  if (right == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec(b[0], b);
    exit(1);
  }
  close(fds[0]);
  close(fds[1]);
  int sa, sb, s;
  for (int i = 0; i < 2; i++) {
    int pid = wait(&s);
    if (pid == left)
      sa = s;
    else
      sb = s;
  }
  printf("a: %d\n", sa);
  printf("b: %d\n", sb);
  return 0;
}
```

- Output: `"45 295 2059 \na: 0\nb: 0\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

