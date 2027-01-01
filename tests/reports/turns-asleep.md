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
    sleep(2);
    int me = getpid();
    printf("child: %d\n", me);
    exit(0);
  }
  wait(0);
  printf("parent: done\n");
  exit(0);
}
```

- Output: `"child: 4\nparent: done\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  wait(&s);
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 2\n"`
- Hint (output): Output shows `a: 2`: `wait` gave back the other child, which ended first, while `a` was still asleep. Look at the ID that `wait` gives back, and wait again until it is `a`.
- Again: In place of `wait(&s);`, write `while (wait(&s) != a)` and, below it, `;`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 1\n"`
- PASS (pass): The parent waited until `wait` gave back `a`, so it shows `a`’s exit status whichever child ends first.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: 'a' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `a`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:11: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:19: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `""`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 14. Compiler: `workbench.c:14: error: 's' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `s`. Check the spelling: small and large letters count.

### line 15 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 0\n"`
- Hint (output): That is not the exit status of `a`. Wait until `wait` gives back `a`, and then show `s`, where that `wait` put `a`’s exit status.

### line 17 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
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
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
}
```

- Output: `"a: 1\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: redeclaration of 'a'`
- Hint (build): This line makes the variable `a` again, but the program already has it. Make each variable once.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:21: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:13: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 1\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. When a process has no child left, `wait` gives back -1 at once, so a loop that waits for `a` goes round for ever in any process that is not `a`’s parent. Does only the parent run the loop, and does the loop stop when `wait` gives back `a`, as `while (wait(&s) != a)` does?

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 15. Compiler: `workbench.c:15: error: redeclaration of 's'`
- Hint (build): This line makes the variable `s` again, but the program already has it. Make each variable once.

### line 15 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. When a process has no child left, `wait` gives back -1 at once, so a loop that waits for `a` goes round for ever in any process that is not `a`’s parent. Does only the parent run the loop, and does the loop stop when `wait` gives back `a`, as `while (wait(&s) != a)` does?

### line 17 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 1\na: 1\n"`
- Hint (output): Output should show exactly this:

### line 18 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
  exit(0);
}
```

- Output: `"a: 1\n"`
- PASS (pass): The parent waited until `wait` gave back `a`, so it shows `a`’s exit status whichever child ends first.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (a == 0) {
  int a = fork();
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: 'a' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `a`. Check the spelling: small and large letters count.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
    sleep(5);
  if (a == 0) {
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 1\n"`
- Hint (without): Keep the child `a` as it is, `sleep(5);` and then `exit(1);`: the check also runs your program with other lines there.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  if (fork() == 0)
  }
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: expression expected before '}'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
    exit(2);
  if (fork() == 0)
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 14. Compiler: `workbench.c:14: error: expression expected before 'int'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  while (wait(&s) != a)
  int s;
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Did not build. Line 14. Compiler: `workbench.c:14: error: 's' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `s`. Check the spelling: small and large letters count.

### lines 15 and 16 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
    ;
  while (wait(&s) != a)
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 2\n"`
- Hint (output): Output shows the other child’s exit status. Does the parent wait again until `wait` gives back `a`, and show `s` after that?

### lines 17 and 18 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  exit(0);
  printf("a: %d\n", s);
}
```

- Output: `""`
- Hint (output): Output is empty: the `printf` stands after the parent’s `exit(0);`. Nothing after `exit` runs. Put `exit(0);` back as the last line.

### one wait

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  wait(&s);
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 2\n"`
- Hint (output): Output shows `a: 2`: `wait` gave back the other child, which ended first, while `a` was still asleep. Look at the ID that `wait` gives back, and wait again until it is `a`.
- Again: In place of `wait(&s);`, write `while (wait(&s) != a)` and, below it, `;`.

### two waits

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  wait(&s);
  wait(&s);
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 1\n"`
- Hint (also): Output is right here, but without `sleep(5)` in `a`, `a` ends first, and the parent should still show 1. It does not. Do not count on the order: test the ID that `wait` gives back.

### if and a second wait (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  if (wait(&s) != a)
    wait(&s);
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 1\n"`
- PASS (pass): The parent waited until `wait` gave back `a`, so it shows `a`’s exit status whichever child ends first.

### braces for the loop (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a) {
  }
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 1\n"`
- PASS (pass): The parent waited until `wait` gave back `a`, so it shows `a`’s exit status whichever child ends first.

### a pid variable (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  int pid = wait(&s);
  while (pid != a)
    pid = wait(&s);
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 1\n"`
- PASS (pass): The parent waited until `wait` gave back `a`, so it shows `a`’s exit status whichever child ends first.

### == in place of !=

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) == a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 2\n"`
- Hint (output): Output shows the other child’s exit status. Does the parent wait again until `wait` gives back `a`, and show `s` after that?

### the loop never stops

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != 99)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. When a process has no child left, `wait` gives back -1 at once, so a loop that waits for `a` goes round for ever in any process that is not `a`’s parent. Does only the parent run the loop, and does the loop stop when `wait` gives back `a`, as `while (wait(&s) != a)` does?

### wait(0) in the loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(0) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 0\n"`
- Hint (output): That is not the exit status of `a`. Wait until `wait` gives back `a`, and then show `s`, where that `wait` put `a`’s exit status.

### no ; below the loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 2\n"`
- Hint (output): Output shows the other child’s exit status. Does the parent wait again until `wait` gives back `a`, and show `s` after that?

### a comment on the loop (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  // until a has ended
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 1\n"`
- PASS (pass): The parent waited until `wait` gave back `a`, so it shows `a`’s exit status whichever child ends first.

### the number typed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: 1\n");
  exit(0);
}
```

- Output: `"a: 1\n"`
- Hint (without): Let the program show the exit status that `wait` gives, and not a number that you typed.

### no sleep in a

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 1\n"`
- Hint (without): Keep the child `a` as it is, `sleep(5);` and then `exit(1);`: the check also runs your program with other lines there.

### exit(3) in a

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(3);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 3\n"`
- Hint (without): Keep the child `a` as it is, `sleep(5);` and then `exit(1);`: the check also runs your program with other lines there.

### printf below exit

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  exit(0);
  printf("a: %d\n", s);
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
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(1);
}
```

- Output: `"a: 1\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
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
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  exit(0);
}
```

- Output: `"a: 1\n"`
- PASS (pass): The parent waited until `wait` gave back `a`, so it shows `a`’s exit status whichever child ends first.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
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
  int a = fork();
  if (a == 0) {
    sleep(5);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  while (wait(&s) != a)
    ;
  printf("a: %d\n", s);
  return 0;
}
```

- Output: `"a: 1\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

