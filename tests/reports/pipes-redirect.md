<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] =
    {"echo", "hi", 0};
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[1]);
    exec("echo", argv);
  }
  close(fds[1]);
  wait(0);
  char buf[20];
  int n = read(fds[0], buf, 20);
  printf("pipe: %d bytes\n", n);
  exit(0);
}
```

- Output: `"pipe: 3 bytes\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `cat` waits for input from the keyboard, because its descriptor 0 is still the console. `close(1)` freed the number 1, so `dup(fds[0])` gave the read end the number 1. Which number is a program’s input?
- Again: Change `close(1);` to `close(0);`, so that `dup(fds[0])` gets the number 0.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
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
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Did not build. Line 14. Compiler: `workbench.c:14: error: 'argv' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `argv`. Check the spelling: small and large letters count.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"cat: read error\n"`
- Hint (output): The program does not call `pipe(fds);` before `fork()`, so parent and child do not share one pipe. Call `pipe(fds);` first: `fork` copies its two ends into the child.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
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
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:22: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 17 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### line 18 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `""`
- Hint (without): Keep `"one two\n", 8` in the parent’s `write`: the check also runs your program with other words there.

### line 19 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `cat` reads until `read` gives back 0, and that needs every write end closed. The parent still holds its `fds[1]` while it waits for the child, so `cat` waits for more bytes, and the parent waits for `cat`. Close `fds[1]` in the parent before `wait(0);`.

### line 20 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### line 21 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
}
```

- Output: `"one two\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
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
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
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
  char *argv[] = {"cat", 0};
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: redeclaration of 'argv'`
- Hint (build): This line makes the variable `argv` again, but the program already has it. Make each variable once.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:24: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 16 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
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
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### line 18 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\none two\n"`
- Hint (output): Output should show exactly this:

### line 19 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### line 20 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### line 21 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"cat", 0};
  int fds[2];
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  pipe(fds);
  char *argv[] = {"cat", 0};
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  if (fork() == 0) {
  pipe(fds);
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `""`
- Hint (output): The program does not call `pipe(fds);` before `fork()`, so parent and child do not share one pipe. Call `pipe(fds);` first: `fork` copies its two ends into the child.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
    close(0);
  if (fork() == 0) {
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### lines 16 and 17 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  close(fds[0]);
  }
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### lines 17 and 18 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  write(fds[1], "one two\n", 8);
  close(fds[0]);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### lines 18 and 19 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  close(fds[1]);
  write(fds[1], "one two\n", 8);
  wait(0);
  exit(0);
}
```

- Output: `""`
- Hint (output): Output is empty. The parent closes `fds[1]` before it writes into it, so its `write` gives back -1, and `cat` gets nothing. Write first, and then close `fds[1]`.

### lines 19 and 20 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  wait(0);
  close(fds[1]);
  exit(0);
}
```

- Output: `"one two\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `cat` reads until `read` gives back 0, and that needs every write end closed. The parent still holds its `fds[1]` while it waits for the child, so `cat` waits for more bytes, and the parent waits for `cat`. Close `fds[1]` in the parent before `wait(0);`.

### lines 20 and 21 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  exit(0);
  wait(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### close(0) and dup(fds[1])

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[1]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"cat: read error\n"`
- Hint (output): `cat` says `read error`. `dup(fds[1])` gave `cat` the write end of the pipe as its input, and a `read` from the write end gives back -1. Its input should be the read end, `fds[0]`.

### no close(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `cat` waits for input from the keyboard, because its descriptor 0 is still the console. `dup(fds[0])` gives the read end the lowest number that is free. Close 0 first, so that this number is 0.

### no close of the write end in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `cat` reads until `read` gives back 0, and that needs every write end closed. The child no longer closes its own `fds[1]` before `exec`, so `cat` holds a write end itself. Keep `close(fds[1]);` in the child.

### no close of the read end in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### dup before close(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    dup(fds[0]);
    close(0);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"cat: read error\n"`
- Hint (output): `cat` says `read error`: its descriptor 0 is closed. `dup` comes before `close(0)`, so `dup` gave the read end another number, and then `close(0)` left `cat` with no input. Close 0 first, and then `dup(fds[0])` gets the number 0.

### close(1) and close(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(1);
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"cat: write error\n"`
- Hint (output): `cat` says `write error`: the child closes descriptor 1, so `cat` has no output. Close only 0, the input, and keep 1, the screen.

### no close of the write end in the parent

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. `cat` reads until `read` gives back 0, and that needs every write end closed. The parent still holds its `fds[1]` while it waits for the child, so `cat` waits for more bytes, and the parent waits for `cat`. Close `fds[1]` in the parent before `wait(0);`.

### the parent writes to Output

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  write(1, "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\none two\n"`
- Hint (without): Let `cat` show the words: they should come out of the pipe, and not from a text that you write to Output.

### echo in place of cat

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("echo", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `""`
- Hint (without): Keep `exec("cat", argv);` in the child: `cat` should show what comes through the pipe.

### close( 0 ) with spaces

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close( 0 );
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### the write after wait

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  close(fds[1]);
  wait(0);
  write(fds[1], "one two\n", 8);
  exit(0);
}
```

- Output: `""`
- Hint (output): Output is empty. The parent writes into the pipe only after `wait(0)`, but `cat` had ended by then: the pipe was empty, and no write end was open. Write into the pipe first, then close `fds[1]`, and then wait.

### close(1) kept, close(0) after exec

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
    close(0);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `cat` waits for input from the keyboard, because its descriptor 0 is still the console. `close(1)` freed the number 1, so `dup(fds[0])` gave the read end the number 1. Which number is a program’s input?
- Again: Change `close(1);` to `close(0);`, so that `dup(fds[0])` gets the number 0.

### close(1) kept, exit(1) after exec

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(1);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
    exit(1);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `cat` waits for input from the keyboard, because its descriptor 0 is still the console. `close(1)` freed the number 1, so `dup(fds[0])` gave the read end the number 1. Which number is a program’s input?
- Again: Change `close(1);` to `close(0);`, so that `dup(fds[0])` gets the number 0.

### printf of a line end in the parent

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  printf("\n");
  exit(0);
}
```

- Output: `"one two\n\n"`
- Hint (output): Output should show exactly this:

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(1);
}
```

- Output: `"one two\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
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
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  exit(0);
}
```

- Output: `"one two\n"`
- PASS (pass): `cat` read its input from the pipe, because the child made descriptor 0 the read end before `exec`.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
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
  int fds[2];
  char *argv[] = {"cat", 0};
  pipe(fds);
  if (fork() == 0) {
    close(0);
    dup(fds[0]);
    close(fds[0]);
    close(fds[1]);
    exec("cat", argv);
  }
  close(fds[0]);
  write(fds[1], "one two\n", 8);
  close(fds[1]);
  wait(0);
  return 0;
}
```

- Output: `"one two\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

