<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    for (int i = 0; i < 200; i++)
      printf("A");
    exit(0);
  }
  if (fork() == 0) {
    for (int i = 0; i < 200; i++)
      printf("B");
    exit(0);
  }
  wait(0);
  wait(0);
  printf("\n");
  exit(0);
}
```

- Output: `"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAAAAAAAAAAAAAAA\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  wait(&s);
  printf("got %d\n", s);
  exit(0);
}
```

- Output: `"got 2\n"`
- Hint (output): Output shows `got 2`: the parent waited once, and got the child that ended first, the one with `exit(2)`. The other child was still asleep. Wait for each child, and add the two exit statuses.
- Again: Wait twice, `wait(&s);` and then `wait(&t);`, with `int s, t;` above them, and then show `s + t`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 3\n"`
- PASS (pass): The parent now waits for both children, so the sum is right whichever child ends first.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:10: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:18: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `""`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: 's' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `s`. Check the spelling: small and large letters count.

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 2\n"`
- Hint (output): Output shows `got 2`: the parent waited once, and got the child that ended first, the one with `exit(2)`. The other child was still asleep. Wait for each child, and add the two exit statuses.
- Again: Wait twice, `wait(&s);` and then `wait(&t);`, with `int s, t;` above them, and then show `s + t`.

### line 15 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 2\n"`
- Hint (output): Output shows `got 2`: the parent waited once, and got the child that ended first, the one with `exit(2)`. The other child was still asleep. Wait for each child, and add the two exit statuses.
- Again: Wait twice, `wait(&s);` and then `wait(&t);`, with `int s, t;` above them, and then show `s + t`.

### line 16 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  exit(0);
}
```

- Output: `""`
- Hint (output): Output should show exactly this:

### line 17 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
}
```

- Output: `"got 3\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:20: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:12: error: declaration expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 2\ngot 1\n"`
- Hint (output): Output should show exactly this:

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Did not build. Line 14. Compiler: `workbench.c:14: error: redeclaration of 's'`
- Hint (build): This line makes the variable `s` again, but the program already has it. Make each variable once.

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 1\n"`
- Hint (output): The parent waits more than once, but Output does not show the two exit statuses added. Does each `wait` put its status into its own variable, and does the `printf` come after both waits, and show the two added?

### line 15 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 3\n"`
- PASS (pass): The parent now waits for both children, so the sum is right whichever child ends first.

### line 16 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 3\ngot 3\n"`
- Hint (output): Output should show exactly this:

### line 17 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
  exit(0);
}
```

- Output: `"got 3\n"`
- PASS (pass): The parent now waits for both children, so the sum is right whichever child ends first.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
    sleep(2);
  if (fork() == 0) {
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 3\n"`
- Hint (without): Keep the first child as it is, `sleep(2);` and then `exit(1);`: the check also runs your program with other lines there.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  if (fork() == 0)
  }
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Did not build. Line 12. Compiler: `workbench.c:12: error: expression expected before '}'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
    exit(2);
  if (fork() == 0)
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: expression expected before 'int'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  wait(&s);
  int s, t;
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: 's' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `s`. Check the spelling: small and large letters count.

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&t);
  wait(&s);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 3\n"`
- PASS (pass): The parent now waits for both children, so the sum is right whichever child ends first.

### lines 15 and 16 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  printf("got %d\n", s + t);
  wait(&t);
  exit(0);
}
```

- Output: `"got 2\n"`
- Hint (output): The parent waits more than once, but Output does not show the two exit statuses added. Does each `wait` put its status into its own variable, and does the `printf` come after both waits, and show the two added?

### lines 16 and 17 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  exit(0);
  printf("got %d\n", s + t);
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
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  wait(&s);
  printf("got %d\n", s);
  exit(0);
}
```

- Output: `"got 2\n"`
- Hint (output): Output shows `got 2`: the parent waited once, and got the child that ended first, the one with `exit(2)`. The other child was still asleep. Wait for each child, and add the two exit statuses.
- Again: Wait twice, `wait(&s);` and then `wait(&t);`, with `int s, t;` above them, and then show `s + t`.

### one wait, and 1 added

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  wait(&s);
  printf("got %d\n", s + 1);
  exit(0);
}
```

- Output: `"got 3\n"`
- Hint (also): Output is right here, but when the first child ends with `exit(5)` the parent should show 7, and it does not. Add the two exit statuses that `wait` gives.

### both waits into s

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  wait(&s);
  wait(&s);
  printf("got %d\n", s + s);
  exit(0);
}
```

- Output: `"got 2\n"`
- Hint (output): The parent waits more than once, but Output does not show the two exit statuses added. Does each `wait` put its status into its own variable, and does the `printf` come after both waits, and show the two added?

### the second wait with 0

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(0);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 2\n"`
- Hint (output): The parent waits more than once, but Output does not show the two exit statuses added. Does each `wait` put its status into its own variable, and does the `printf` come after both waits, and show the two added?

### the number typed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got 3\n");
  exit(0);
}
```

- Output: `"got 3\n"`
- Hint (without): Let the program add the exit statuses that `wait` gives, and not show a number that you typed.

### t + s (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", t + s);
  exit(0);
}
```

- Output: `"got 3\n"`
- PASS (pass): The parent now waits for both children, so the sum is right whichever child ends first.

### two lines for the variables (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s;
  int t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 3\n"`
- PASS (pass): The parent now waits for both children, so the sum is right whichever child ends first.

### a sum variable (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  int sum = s + t;
  printf("got %d\n", sum);
  exit(0);
}
```

- Output: `"got 3\n"`
- PASS (pass): The parent now waits for both children, so the sum is right whichever child ends first.

### three waits (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  wait(0);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 3\n"`
- PASS (pass): The parent now waits for both children, so the sum is right whichever child ends first.

### printf between the waits

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  printf("got %d\n", s + t);
  wait(&t);
  exit(0);
}
```

- Output: `"got 2\n"`
- Hint (output): The parent waits more than once, but Output does not show the two exit statuses added. Does each `wait` put its status into its own variable, and does the `printf` come after both waits, and show the two added?

### a comment on the waits (right)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  // one for each child
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 3\n"`
- PASS (pass): The parent now waits for both children, so the sum is right whichever child ends first.

### no sleep in the first child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 3\n"`
- Hint (without): Keep the first child as it is, `sleep(2);` and then `exit(1);`: the check also runs your program with other lines there.

### exit(3) in the first child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(3);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 5\n"`
- Hint (without): Keep the first child as it is, `sleep(2);` and then `exit(1);`: the check also runs your program with other lines there.

### exit(1) in the second child

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(1);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 2\n"`
- Hint (without): Keep `exit(2)` in the second child.

### the second child without exit

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  fork();
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 0\ngot 1\n"`
- Hint (without): Keep `exit(2)` in the second child.

### printf below exit

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  exit(0);
  printf("got %d\n", s + t);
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
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(1);
}
```

- Output: `"got 3\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:19: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  exit(0);
}
```

- Output: `"got 3\n"`
- PASS (pass): The parent now waits for both children, so the sum is right whichever child ends first.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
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
  if (fork() == 0) {
    sleep(2);
    exit(1);
  }
  if (fork() == 0)
    exit(2);
  int s, t;
  wait(&s);
  wait(&t);
  printf("got %d\n", s + t);
  return 0;
}
```

- Output: `"got 3\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

