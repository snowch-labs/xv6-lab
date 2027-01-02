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
  write(fds[1], "abc", 3);
  write(fds[1], "def", 3);
  int n = read(fds[0], buf, 10);
  printf("%d\n", n);
  exit(0);
}
```

- Output: `"6\n"` · The program ran to its end.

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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 10);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"abcd\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The first `read` took both words, `abcd`, because it asks for more than the 2 bytes of one word. Then the pipe was empty, and the second `read` waits for more.
- Again: Each word is 2 bytes. Let the first `read` ask for 2: `read(fds[0], buf, 2)`.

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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: 'buf' undeclared`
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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"abcd"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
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
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"cd\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (without): Keep `write(fds[1], "ab", 2);`: the check also runs your program with other words there.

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
  write(fds[1], "ab", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (without): Keep `write(fds[1], "cd", 2);`: the check also runs your program with other words there.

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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Did not build. Line 12. Compiler: `workbench.c:12: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"\ncd\n"`
- Hint (output): Output should show exactly this:

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"abcd\n"`
- Hint (output): Output should show exactly this:

### line 15 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\nab\n"`
- Hint (output): Output should show exactly this:

### line 16 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\n\n"`
- Hint (output): Output should show exactly this:

### line 17 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ab\ncd"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

### line 18 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
}
```

- Output: `"ab\ncd\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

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
  write(fds[1], "ab", 2);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\nab\n"`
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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: redeclaration of 'n'`
- Hint (build): This line makes the variable `n` again, but the program already has it. Make each variable once.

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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"abab\ncd\n"`
- Hint (output): Output should show exactly this:

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\n\ncd\n"`
- Hint (output): Output should show exactly this:

### line 15 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: a `read` waits, because the pipe is empty and its write end is open. The two writes put 4 bytes in, so two `read`s of 2 bytes take them all. Is there a `read` too many, or does one ask for more than 2?

### line 16 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncdcd\n"`
- Hint (output): Output should show exactly this:

### line 17 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n\n"`
- Hint (output): Output should show exactly this:

### line 18 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  write(fds[1], "ab", 2);
  pipe(fds);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"abcd\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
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
  write(fds[1], "cd", 2);
  write(fds[1], "ab", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"cd\nab\n"`
- Hint (output): Output should show exactly this:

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
  write(fds[1], "ab", 2);
  int n = read(fds[0], buf, 2);
  write(fds[1], "cd", 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  write(1, buf, n);
  int n = read(fds[0], buf, 2);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Did not build. Line 12. Compiler: `workbench.c:12: error: 'n' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `n`. Check the spelling: small and large letters count.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, "\n", 1);
  write(1, buf, n);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"\nabcd\n"`
- Hint (output): Output should show exactly this:

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  n = read(fds[0], buf, 2);
  write(1, "\n", 1);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

### lines 15 and 16 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  write(1, buf, n);
  n = read(fds[0], buf, 2);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\nab\n"`
- Hint (output): Output should show exactly this:

### lines 16 and 17 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, "\n", 1);
  write(1, buf, n);
  exit(0);
}
```

- Output: `"ab\n\ncd"`
- Hint (output): Output should show exactly this:

### lines 17 and 18 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  exit(0);
  write(1, "\n", 1);
}
```

- Output: `"ab\ncd"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

### only the second read of 2

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 10);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"abcd\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The first `read` took both words, `abcd`, because it asks for more than the 2 bytes of one word. Then the pipe was empty, and the second `read` waits for more.
- Again: Each word is 2 bytes. Let the first `read` ask for 2: `read(fds[0], buf, 2)`.

### only the first read of 2

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 10);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

### reads of 1

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 1);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"a\nbc\n"`
- Hint (output): Output should show exactly this:

### reads of 4

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 4);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"abcd\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The first `read` took both words, `abcd`, because it asks for more than the 2 bytes of one word. Then the pipe was empty, and the second `read` waits for more.
- Again: Each word is 2 bytes. Let the first `read` ask for 2: `read(fds[0], buf, 2)`.

### reads of 3 and 10

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 3);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 10);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"abc\nd\n"`
- Hint (output): Output should show exactly this:

### one write of both words

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "abcd", 4);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- Hint (without): Keep `write(fds[1], "ab", 2);`: the check also runs your program with other words there.

### the words typed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, "ab", 2);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- Hint (without): Let the words come out of the pipe: write `buf`, what a `read` got, and not a text that you typed.

### printf of the words

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  printf("ab\ncd\n");
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- Hint (without): Let the words come out of the pipe: write `buf`, what a `read` got, and not a text that you typed.

### a line end written into the pipe

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab\n", 3);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\n\nc\n"`
- Hint (without): Keep `write(fds[1], "ab", 2);`: the check also runs your program with other words there.

### the second write of buf below exit

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, "\n", 1);
  exit(0);
  write(1, buf, n);
}
```

- Output: `"ab\n\n"`
- Hint (output): Output should show exactly this:

### other spaces in the reads

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read( fds[0], buf, 2 );
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

### printf of the last line end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int fds[2];
  char buf[10];
  pipe(fds);
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  printf("\n");
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(1);
}
```

- Output: `"ab\ncd\n"`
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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
```

- Did not build. Line 0. Compiler: `workbench.c:20: error: expression expected before the end of the file`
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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  exit(0);
}
```

- Output: `"ab\ncd\n"`
- PASS (pass): Each `read` asked for one word, 2 bytes, so each line shows one word.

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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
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
  write(fds[1], "ab", 2);
  write(fds[1], "cd", 2);
  int n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  n = read(fds[0], buf, 2);
  write(1, buf, n);
  write(1, "\n", 1);
  return 0;
}
```

- Output: `"ab\ncd\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

