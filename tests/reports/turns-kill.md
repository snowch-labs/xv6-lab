<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    sleep(20);
    printf("child: woke\n");
    exit(0);
  }
  sleep(2);
  kill(pid);
  int status;
  wait(&status);
  printf("status %d\n", status);
  exit(0);
}
```

- Output: `"status -1\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  wait(&s);
  kill(pid);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent waits, with `wait(&s);`, for a child that never ends by itself, so it never comes to `kill(pid);` below it. Kill the child first, and then wait for it.
- Again: Move `kill(pid);` above `wait(&s);`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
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
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:13: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:17: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: 's' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `s`. Check the spelling: small and large letters count.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (without): Let the parent end the child with `kill(pid);`: that is what the exit status should show.

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with 0\n"`
- Hint (output): That is not the child’s exit status after `kill`. Kill the child, wait for it with `wait(&s);`, and then show `s`.

### line 15 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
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
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
}
```

- Output: `"ended with -1\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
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
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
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
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:19: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:15: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: redeclaration of 's'`
- Hint (build): This line makes the variable `s` again, but the program already has it. Make each variable once.

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### line 15 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\nended with -1\n"`
- Hint (output): Output should show exactly this:

### line 16 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (pid == 0) {
  int pid = fork();
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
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
    for (;;)
  if (pid == 0) {
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (without): Keep the child’s `for (;;)` loop, with `;` below it: the parent should end the child with `kill`.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  int s;
  }
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Did not build. Line 14. Compiler: `workbench.c:14: error: 's' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `s`. Check the spelling: small and large letters count.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  kill(pid);
  int s;
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  wait(&s);
  kill(pid);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent waits, with `wait(&s);`, for a child that never ends by itself, so it never comes to `kill(pid);` below it. Kill the child first, and then wait for it.
- Again: Move `kill(pid);` above `wait(&s);`.

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  printf("ended with %d\n", s);
  wait(&s);
  exit(0);
}
```

- Output: `"ended with 0\n"`
- Hint (output): The `printf` comes before `wait`, so `s` does not hold the child’s exit status yet. Show it after `wait(&s);`.

### lines 15 and 16 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  exit(0);
  printf("ended with %d\n", s);
}
```

- Output: `""`
- Hint (output): Output is empty: the `printf` stands after the parent’s `exit(0);`. Nothing after `exit` runs. Put `exit(0);` back as the last line.

### wait before kill

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  wait(&s);
  kill(pid);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. The parent waits, with `wait(&s);`, for a child that never ends by itself, so it never comes to `kill(pid);` below it. Kill the child first, and then wait for it.
- Again: Move `kill(pid);` above `wait(&s);`.

### no kill

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (without): Let the parent end the child with `kill(pid);`: that is what the exit status should show.

### kill(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(0);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. Does the parent call `kill(pid)` before `wait(&s)`, and does it kill the child, `pid`?

### kill(pid + 1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid + 1);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. Does the parent call `kill(pid)` before `wait(&s)`, and does it kill the child, `pid`?

### kill twice (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### kill above int s (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  kill(pid);
  int s;
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### a sleep before kill (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  sleep(2);
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### wait(0), and s shown

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  s = 0;
  wait(0);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with 0\n"`
- Hint (output): That is not the child’s exit status after `kill`. Kill the child, wait for it with `wait(&s);`, and then show `s`.

### printf before wait

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  printf("ended with %d\n", s);
  wait(&s);
  exit(0);
}
```

- Output: `"ended with 0\n"`
- Hint (output): The `printf` comes before `wait`, so `s` does not hold the child’s exit status yet. Show it after `wait(&s);`.

### exit(-1) in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(-1);
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- Hint (without): The child ends with `exit` before its loop. Let it go round its loop: the parent should end it with `kill`.

### no loop in the child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    sleep(100);
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- Hint (without): Keep the child’s `for (;;)` loop, with `;` below it: the parent should end the child with `kill`.

### the number typed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with -1\n");
  exit(0);
}
```

- Output: `"ended with -1\n"`
- Hint (without): Let the program show the exit status that `wait` gives, and not a number that you typed.

### the child on one line (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) { for (;;) ; }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### a dead exit after the loop (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
    exit(0);
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### braces for the loop (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;) { }
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### tabs for the child (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
	if (pid == 0) {
		for (;;)
			;
	}
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### exit(-1) in the child, a line before the loop, no kill

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    exit(-1);
    sleep(1);
    for (;;)
      ;
  }
  int s;
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- Hint (without): Let the parent end the child with `kill(pid);`: that is what the exit status should show.

### a comment on kill (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid); // end the child
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### printf below exit

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  exit(0);
  printf("ended with %d\n", s);
}
```

- Output: `""`
- Hint (output): Output is empty: the `printf` stands after the parent’s `exit(0);`. Nothing after `exit` runs. Put `exit(0);` back as the last line.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(1);
}
```

- Output: `"ended with -1\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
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
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  exit(0);
}
```

- Output: `"ended with -1\n"`
- PASS (pass): The parent killed the child first, and then `wait` gave the killed child’s exit status, -1.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  int pid = fork();
  if (pid == 0) {
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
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
    for (;;)
      ;
  }
  int s;
  kill(pid);
  wait(&s);
  printf("ended with %d\n", s);
  return 0;
}
```

- Output: `"ended with -1\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

