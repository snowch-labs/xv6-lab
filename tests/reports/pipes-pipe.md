<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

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
  write(fds[1], "hi", 2);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"hi\n"` · The program ran to its end.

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
  write(fds[0], "ok\n", 3);
  int n = read(fds[1], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `""`
- Hint (output): Output is empty: the `read` got no bytes. It reads from `fds[1]`, the write end, and a `read` from that end gives back -1. Which end gives bytes out?
- Again: Write into `fds[1]`, and read from `fds[0]`.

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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The bytes went in at the write end and came out at the read end.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: 'buf' undeclared`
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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. It uses `fds` before `pipe(fds)` has put the two ends there, and a call on `fds` before `pipe(fds)` goes to another descriptor, not to the pipe. So the bytes that the `read` waits for never come. Call `pipe(fds);` before the program uses `fds`.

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
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (without): Keep `"ok\n", 3` in the `write` into the pipe: the check also runs your program with other words there.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  exit(0);
}
```

- Output: `""`
- Hint (output): Output is empty: no line writes `buf` to Output any more. Keep `write(1, buf, n);` after the `read`.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
}
```

- Output: `"ok\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The bytes went in at the write end and came out at the read end.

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
  write(fds[1], "ok\n", 3);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\nok\n"`
- Hint (output): Output should show exactly this:

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Did not build. Line 12. Compiler: `workbench.c:12: error: redeclaration of 'n'`
- Hint (build): This line makes the variable `n` again, but the program already has it. Make each variable once.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\nok\n"`
- Hint (output): Output should show exactly this:

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The bytes went in at the write end and came out at the read end.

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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The bytes went in at the write end and came out at the read end.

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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The bytes went in at the write end and came out at the read end.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  write(fds[1], "ok\n", 3);
  pipe(fds);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. It uses `fds` before `pipe(fds)` has put the two ends there, and a call on `fds` before `pipe(fds)` goes to another descriptor, not to the pipe. So the bytes that the `read` waits for never come. Call `pipe(fds);` before the program uses `fds`.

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
  int n = read(fds[0], buf, 10);
  write(fds[1], "ok\n", 3);
  write(1, buf, n);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. Is a `read` from the pipe waiting for bytes that no `write` put in? Write `ok` into `fds[1]`, the write end, before you read from `fds[0]`.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  write(1, buf, n);
  int n = read(fds[0], buf, 10);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  exit(0);
  write(1, buf, n);
}
```

- Output: `""`
- Hint (output): The `write` of `buf` to Output stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### only the write mended

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[1], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `""`
- Hint (output): Output is empty: the `read` got no bytes. It reads from `fds[1]`, the write end, and a `read` from that end gives back -1. Which end gives bytes out?
- Again: Write into `fds[1]`, and read from `fds[0]`.

### only the read mended

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[0], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The `read` from `fds[0]` waits, because the pipe is empty: the `write` into `fds[0]`, the read end, put nothing in, and gave back -1. Which end takes bytes in?
- Again: Write into `fds[1]`, and read from `fds[0]`.

### the text typed to Output

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, "ok\n", 3);
  exit(0);
}
```

- Output: `"ok\n"`
- Hint (without): Let the words come out of the pipe: write `buf`, what the `read` got, and not a text that you typed.

### printf of the text

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  printf("ok\n");
  exit(0);
}
```

- Output: `"ok\n"`
- Hint (without): Let the words come out of the pipe: write `buf`, what the `read` got, and not a text that you typed.

### other spaces in the write

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write( fds[1], "ok\n", 3 );
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The bytes went in at the write end and came out at the read end.

### the count of the write as 2

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 2);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok"`
- Hint (without): Keep `"ok\n", 3` in the `write` into the pipe: the check also runs your program with other words there.

### read of 2 bytes

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok"`
- Hint (also): Output is right here, but with `"yes\n", 4` in the `write` the program should show `yes`, and it does not. Show what the `read` got from the pipe.

### a comment on the write

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  // the write end
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The bytes went in at the write end and came out at the read end.

### the write below exit

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  exit(0);
  write(1, buf, n);
}
```

- Output: `""`
- Hint (output): The `write` of `buf` to Output stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### no pipe call

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. It uses `fds` before `pipe(fds)` has put the two ends there, and a call on `fds` before `pipe(fds)` goes to another descriptor, not to the pipe. So the bytes that the `read` waits for never come. Call `pipe(fds);` before the program uses `fds`.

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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(1);
}
```

- Output: `"ok\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
```

- Did not build. Line 0. Compiler: `workbench.c:15: error: expression expected before the end of the file`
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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ok\n"`
- PASS (pass): The bytes went in at the write end and came out at the read end.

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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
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
  write(fds[1], "ok\n", 3);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  return 0;
}
```

- Output: `"ok\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

