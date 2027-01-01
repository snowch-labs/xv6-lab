<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

## Step 1: Make a child

### the program that the step begins with

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  // Start a child here.

  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"ended\n"`
- Hint (output): Only `ended` showed, from the parent: no process showed the line. Make a child with `fork()`, and in it show the line before `exit(0)`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- PASS (pass): The child, process 4, showed the name in the list and its own ID, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:13: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: a character is missing here`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:11: error: a character is missing here`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\nended\n"`
- Hint (output): Output shows `ended` twice: the child went on after its block, out of the `if`, and ran the parent’s lines too. End the child with `exit(0);` at the end of its block.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:19: error: cannot use local functions`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:21: error: cannot use local functions`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:12: error: a character is missing here`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:12: error: a character is missing here`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- PASS (pass): The child, process 4, showed the name in the list and its own ID, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:15: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
    printf("%s in process %d\n",
  if (fork() == 0) {
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: expression expected before 'if'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
      argv[0], getpid());
    printf("%s in process %d\n",
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
    exit(0);
      argv[0], getpid());
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
  }
    exit(0);
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\n"`
- Hint (output): Only the child’s line showed. `exit(0)` stands after the child’s block, so the parent runs it too, and ends before it waits and shows `ended`. Put `exit(0);` inside the block, after the line.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  wait(0);
  }
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"ended\necho in process 4\n"`
- Hint (output): The parent showed `ended` before the child showed its line. Keep `wait(0);` before the parent’s `printf`: it waits until the child has ended.

### no fork: the line in the starter

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (1) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 3\n"`
- Hint (output): The line says process 3: that is the starter itself, because no child was made. Where the comment says, call `fork()`, and show the line only in the child, where `fork` gave back 0.

### if (fork() != 0): the line in the parent

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() != 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 3\nended\n"`
- Hint (output): A line says process 3: the starter itself showed it, not the child. Only the child should show it: put it inside `if (fork() == 0) { ... }`.

### the line before fork

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
    printf("%s in process %d\n",
      argv[0], getpid());
  if (fork() == 0) {
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 3\nended\n"`
- Hint (output): A line says process 3: the starter itself showed it, not the child. Only the child should show it: put it inside `if (fork() == 0) { ... }`.

### no exit(0) in the child

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\nended\n"`
- Hint (output): Output shows `ended` twice: the child went on after its block, out of the `if`, and ran the parent’s lines too. End the child with `exit(0);` at the end of its block.

### exit(0) before the line

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    exit(0);
    printf("%s in process %d\n",
      argv[0], getpid());
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"ended\n"`
- Hint (output): Only `ended` showed, from the parent. The child ends with `exit(0)` before its `printf`. Show the line first, then end the child.

### no wait in the parent

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"ended\necho in process 4\n"`
- Hint (output): The parent showed `ended` before the child showed its line. Keep `wait(0);` before the parent’s `printf`: it waits until the child has ended.

### the name typed

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      "echo", getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- Hint (also): Output is right here. But with `{"wc", "README", 0}` as the list, the child should show `wc in process 4`, and it does not. Show the name that the list holds, `argv[0]`, with `%s`.

### the number typed

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], 4);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- Hint (without): Let the child show the name with `%s` and `argv[0]`, and its number with `%d` and `getpid()`, not words or a number that you typed: the check also runs your program with another list.

### the whole line typed

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("echo in process 4\n");
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- Hint (without): Let the child show the name with `%s` and `argv[0]`, and its number with `%d` and `getpid()`, not words or a number that you typed: the check also runs your program with another list.

### a[0] in place of argv[0]

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      a[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: 'a' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `a`. Check the spelling: small and large letters count.

### %d in place of %s

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%d in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"441 in process 4\nended\n"`
- Hint (output): Output should show exactly this:

### int pid = fork(); if (pid == 0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  int pid = fork();
  if (pid == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- PASS (pass): The child, process 4, showed the name in the list and its own ID, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### if (0 == fork())

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (0 == fork()) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- PASS (pass): The child, process 4, showed the name in the list and its own ID, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### the braces on lines of their own

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0)
  {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- PASS (pass): The child, process 4, showed the name in the list and its own ID, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### the line on one line

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n", argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- PASS (pass): The child, process 4, showed the name in the list and its own ID, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### the parent does not show ended

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\n"`
- Hint (output): The parent did not show `ended`. After the child’s block, does it still wait with `wait(0);`, and then show `ended`?

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- PASS (pass): The child, process 4, showed the name in the list and its own ID, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:20: error: cannot use local functions`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- PASS (pass): The child, process 4, showed the name in the list and its own ID, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 2. Compiler: `workbench.c:2: unsupported header stdio.h. Use the xv6 headers, not the host C library.`
- Hint (build): This page has only the headers of xv6. Use the two `#include` lines of the example.

### return 0 in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  return 0;
}
```

- Output: `"echo in process 4\nended\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

## Step 2: Run the program in the child

### the program that the step begins with

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- Hint (output): Only the child’s line and `ended` showed: the child never runs `echo`. After its line, add `exec(argv[0], argv);`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- PASS (pass): `echo` ran in the child, process 4, in place of the starter, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### line 12 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- Hint (output): Only the child’s line and `ended` showed: the child never runs `echo`. After its line, add `exec(argv[0], argv);`.

### line 12 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exec(argv[0], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- PASS (pass): `echo` ran in the child, process 4, in place of the starter, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
    exec(argv[0], argv);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- Hint (output): The child ends with `exit(0)` before it comes to `exec`. Put `exec(argv[0], argv);` after the child’s line, and `exit(0)` after `exec`.

### int pid = fork(); if (pid == 0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  int pid = fork();
  if (pid == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- PASS (pass): `echo` ran in the child, process 4, in place of the starter, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### if (!fork())

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (!fork()) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- PASS (pass): `echo` ran in the child, process 4, in place of the starter, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### pid form, exit(0) before exec

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  int pid = fork();
  if (pid == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
    exec(argv[0], argv);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- Hint (output): The child ends with `exit(0)` before it comes to `exec`. Put `exec(argv[0], argv);` after the child’s line, and `exit(0)` after `exec`.

### exec("echo", argv)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec("echo", argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- Hint (also): Output is right here. But with `{"wc", "README", 0}` as the list, the child should run `wc`, and it does not. Run the program that the list names, with the list itself: `exec(argv[0], argv)`.

### exec(argv[1], argv)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[1], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- Hint (output): Only the child’s line and `ended` showed, so `echo` did not run. Does the child call `exec(argv[0], argv);` after its line, before `exit(0)`?

### exec before the line

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    exec(argv[0], argv);
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"hello\nended\n"`
- Hint (output): The child’s line is missing. It comes after `exec`, and a working `exec` does not come back, so that line never ran. Show the line first, then call `exec`.

### exec after exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
    exec(argv[0], argv);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nended\n"`
- Hint (output): The child ends with `exit(0)` before it comes to `exec`. Put `exec(argv[0], argv);` after the child’s line, and `exit(0)` after `exec`.

### no exit(0) after exec

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- PASS (pass): `echo` ran in the child, process 4, in place of the starter, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### exec in the parent, after the block

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exit(0);
  }
  exec(argv[0], argv);
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\n"`
- Hint (output): Output should show exactly this:

### the line deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    exec(argv[0], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"hello\nended\n"`
- Hint (output): The child’s line is missing: `echo` ran, but nothing showed its name and process ID before it. Keep the `printf` of step 1 before `exec`.

### the line typed

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("echo in process 4\n");
    exec(argv[0], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- Hint (without): Let the child show the name with `%s` and `argv[0]`, and its number with `%d` and `getpid()`, not words or a number that you typed: the check also runs your program with another list.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- PASS (pass): `echo` ran in the child, process 4, in place of the starter, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(0);
  
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:21: error: cannot use local functions`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- PASS (pass): `echo` ran in the child, process 4, in place of the starter, and the parent waited for it. The page also tried `{"wc", "README", 0}`.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Did not build. Line 2. Compiler: `workbench.c:2: unsupported header stdio.h. Use the xv6 headers, not the host C library.`
- Hint (build): This page has only the headers of xv6. Use the two `#include` lines of the example.

### return 0 in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  return 0;
}
```

- Output: `"echo in process 4\nhello\nended\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

## Step 3: When the program cannot start

### the program that the step begins with

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- Hint (output): Only `a` was started. Add the list `b` under `a`, and `start(b);` under `start(a);` in `main`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- PASS (pass): The child saw that `exec` failed, said so, and ended with `exit(1)`. The page also tried `{"wc", "README", 0}` as `b`. Step 4 shows the status.

### line 13 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nended\n"`
- Hint (output): After `nope in process 5`, nothing said that it failed. `exec` gave back -1, and the child went on with the lines after it. There, show `failed to start`, and end the child with `exit(1)`.

### line 14 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\nended\n"`
- Hint (output): Output shows `ended` twice: the child went on after its block, out of the `if`, and ran the parent’s lines too. End the child with `exit(1);` at the end of its block.

### line 25 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Did not build. Line 26. Compiler: `workbench.c:26: error: 'b' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `b`. Check the spelling: small and large letters count.

### line 27 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- Hint (output): Only `a` was started. Add `start(b);` under `start(a);` in `main`.

### line 13 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nfailed to start\nended\n"`
- Hint (output): Output should show exactly this:

### line 14 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- PASS (pass): The child saw that `exec` failed, said so, and ended with `exit(1)`. The page also tried `{"wc", "README", 0}` as `b`. Step 4 shows the status.

### line 25 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Did not build. Line 26. Compiler: `workbench.c:26: error: redeclaration of 'b'`
- Hint (build): This line makes the variable `b` again, but the program already has it. Make each variable once.

### line 27 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\nnope in process 6\nfailed to start\nended\n"`
- Hint (output): Output should show exactly this:

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(1);
    printf("failed to start\n");
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nended\n"`
- Hint (output): After `nope in process 5`, nothing said that it failed: the child calls `exit` before its `printf`, and ends there. Show `failed to start` first, then end the child with `exit(1)`.

### lines 14 and 15 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
  }
    exit(1);
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\n"`
- Hint (status): The starter itself ended with status 1: `exit(1)` stands after the child’s block, so the parent runs it. Move it into the block, after `failed to start`.

### lines 25 and 26 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  char *b[] = {"nope", 0};
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- PASS (pass): The child saw that `exec` failed, said so, and ended with `exit(1)`. The page also tried `{"wc", "README", 0}` as `b`. Step 4 shows the status.

### lines 27 and 28 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  exit(0);
  start(b);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- Hint (output): Output should show exactly this:

### int pid = fork(); if (pid == 0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  int pid = fork();
  if (pid == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- PASS (pass): The child saw that `exec` failed, said so, and ended with `exit(1)`. The page also tried `{"wc", "README", 0}` as `b`. Step 4 shows the status.

### if (!fork())

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (!fork()) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- PASS (pass): The child saw that `exec` failed, said so, and ended with `exit(1)`. The page also tried `{"wc", "README", 0}` as `b`. Step 4 shows the status.

### exit(0) and then exit(1)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(0);
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- Hint (without): Output is right. Now end the child with `exit(1);` right after `failed to start`, with no other `exit` before it: a child that could not start its program says so with exit status 1, as the program of lesson 2.6 does. No run of this step can show the child’s status, so the page looks for the line. Step 4 shows it.

### if (exec(...) < 0) { the line }

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    if (exec(argv[0], argv) < 0) {
      printf("failed to start\n");
    }
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- PASS (pass): The child saw that `exec` failed, said so, and ended with `exit(1)`. The page also tried `{"wc", "README", 0}` as `b`. Step 4 shows the status.

### the step 2 program with b added

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nended\n"`
- Hint (output): After `nope in process 5`, nothing said that it failed. `exec` gave back -1, and the child went on with the lines after it. There, show `failed to start`, and end the child with `exit(1)`.

### exit(0) after the line

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(0);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- Hint (without): Output is right. Now end the child with `exit(1);` right after `failed to start`, with no other `exit` before it: a child that could not start its program says so with exit status 1, as the program of lesson 2.6 does. No run of this step can show the child’s status, so the page looks for the line. Step 4 shows it.

### no exit after the line

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\nended\n"`
- Hint (output): Output shows `ended` twice: the child went on after its block, out of the `if`, and ran the parent’s lines too. End the child with `exit(1);` at the end of its block.

### the line before exec

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    printf("failed to start\n");
    exec(argv[0], argv);
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nfailed to start\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- Hint (output): `failed to start` showed for `echo` too, which did start. Show it only after `exec`, in the child: those lines run only when `exec` failed.

### the line in the parent

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    exit(1);
  }
  printf("failed to start\n");
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"failed to start\necho in process 4\nhello\nended\nfailed tonope in process 5\n start\nended\n"`
- Hint (output): Output should show exactly this:

### no start(b)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\n"`
- Hint (output): Only `a` was started. Add `start(b);` under `start(a);` in `main`.

### b not made

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Did not build. Line 26. Compiler: `workbench.c:26: error: 'b' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `b`. Check the spelling: small and large letters count.

### b written as {"nope",0}

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope",0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- Hint (without): Write the list as the goal shows it: `char *b[] = {"nope", 0};`. The check also runs your program with another list there.

### b started first

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(b);
  start(a);
  exit(0);
}
```

- Output: `"nope in process 4\nfailed to start\nended\necho in process 5\nhello\nended\n"`
- Hint (output): Output starts with `nope`: `b` was started first. Start `a` first: `start(b);` goes under `start(a);`.

### exit(1) in a block of its own, as if (1)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    if (1)
      exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- PASS (pass): The child saw that `exec` failed, said so, and ended with `exit(1)`. The page also tried `{"wc", "README", 0}` as `b`. Step 4 shows the status.

### exit(-1)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(-1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- Hint (without): Output is right. Now end the child with `exit(1);` right after `failed to start`, with no other `exit` before it: a child that could not start its program says so with exit status 1, as the program of lesson 2.6 does. No run of this step can show the child’s status, so the page looks for the line. Step 4 shows it.

### the line typed

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("nope in process 5\n");
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"nope in process 5\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- Hint (without): Let the child show the name with `%s` and `argv[0]`, and its number with `%d` and `getpid()`, not words or a number that you typed: the check also runs your program with another list.

### a comment after the line

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n"); // exec gave -1
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- PASS (pass): The child saw that `exec` failed, said so, and ended with `exit(1)`. The page also tried `{"wc", "README", 0}` as `b`. Step 4 shows the status.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(1);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- Hint (status): The starter itself did not end with status 0. `main` should end with `exit(0)`, as it was given: only a child whose `exec` failed ends with `exit(1)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:22: error: cannot use local functions`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- PASS (pass): The child saw that `exec` failed, said so, and ended with `exit(1)`. The page also tried `{"wc", "README", 0}` as `b`. Step 4 shows the status.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Did not build. Line 2. Compiler: `workbench.c:2: unsupported header stdio.h. Use the xv6 headers, not the host C library.`
- Hint (build): This page has only the headers of xv6. Use the two `#include` lines of the example.

### return 0 in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  return 0;
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

## Step 4: Say how the child ended

### the program that the step begins with

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(0);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended\nnope in process 5\nfailed to start\nended\n"`
- Hint (output): Output still shows `ended` alone. Keep the status with `wait(&status);`, and show it in place of that line: `ended with status` and the status, with `%d`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"`
- PASS (pass): The parent showed the status that each child ended with. The page also tried `{"cat", "nope", 0}`, which starts, and ends with 1.

### line 16 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Did not build. Line 16. Compiler: `workbench.c:16: error: 'status' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `status`. Check the spelling: small and large letters count.

### line 17 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"ended with status 0\nended withecho in process 4\nnope in process 5\n status 0\nfailed to start\nhello\n"`
- Hint (output): The parent shows its line without waiting, so it comes before the child is done, mixed with the child’s lines. Call `wait(&status);` before the `printf`.

### line 18 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\n0\nnope in process 5\nfailed to start\n1\n"`
- Hint (output): Output should show exactly this:

### line 19 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status nope in process 5\nfailed to start\nended with status "`
- Hint (output): Output should show exactly this:

### line 16 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Did not build. Line 17. Compiler: `workbench.c:17: error: redeclaration of 'status'`
- Hint (build): This line makes the variable `status` again, but the program already has it. Make each variable once.

### line 17 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"`
- PASS (pass): The parent showed the status that each child ended with. The page also tried `{"cat", "nope", 0}`, which starts, and ends with 1.

### line 18 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status ended with status 0\nnope in process 5\nfailed to start\nended with status ended with status 1\n"`
- Hint (output): Output should show exactly this:

### line 19 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\n0\nnope in process 5\nfailed to start\nended with status 1\n1\n"`
- Hint (output): Output should show exactly this:

### lines 16 and 17 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  wait(&status);
  int status;
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Did not build. Line 16. Compiler: `workbench.c:16: error: 'status' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `status`. Check the spelling: small and large letters count.

### lines 17 and 18 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  printf("ended with status ");
  wait(&status);
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"ended with status echo in process 4\nhello\n0\nended with nope in process 5\nstatus failed to start\n1\n"`
- Hint (output): The parent starts its line before `wait` has come back, so the child’s lines come in the middle of it, and `status` is not filled in yet. Call `wait(&status);` first, then show the line.

### lines 18 and 19 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("%d\n", status);
  printf("ended with status ");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\n0\nended with status nope in process 5\nfailed to start\n1\nended with status "`
- Hint (output): Output should show exactly this:

### int pid = fork(); if (pid == 0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  int pid = fork();
  if (pid == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"`
- PASS (pass): The parent showed the status that each child ended with. The page also tried `{"cat", "nope", 0}`, which starts, and ends with 1.

### if (!fork())

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (!fork()) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"`
- PASS (pass): The parent showed the status that each child ended with. The page also tried `{"cat", "nope", 0}`, which starts, and ends with 1.

### exit(1) after the child's block

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
  }
  exit(1);
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\n"`
- Hint (status): The starter itself ended with status 1: `exit(1)` stands after the child’s block, so the parent runs it. Move it into the block, after `failed to start`.

### wait(0) and wait(&status)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(0);
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 0\n"`
- Hint (output): The parent shows `status`, but `wait(0)` does not fill it in. Give `wait` the place of `status`: `wait(&status)`, in place of `wait(0)`, as in lesson 2.3.

### wait(0) kept

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(0);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 0\n"`
- Hint (output): The parent shows `status`, but `wait(0)` does not fill it in. Give `wait` the place of `status`: `wait(&status)`, in place of `wait(0)`, as in lesson 2.3.

### the status shown before wait

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  printf("ended with status ");
  printf("%d\n", status);
  wait(&status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"ended with status 0\necho in process 4\nhello\nended with nope in process 5\nstatus 0\nfailed to start\n"`
- Hint (output): The parent starts its line before `wait` has come back, so the child’s lines come in the middle of it, and `status` is not filled in yet. Call `wait(&status);` first, then show the line.

### the old line kept

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
  printf("ended\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nended\nnope in process 5\nfailed to start\nended with status 1\nended\n"`
- Hint (output): Output still shows `ended` alone. Keep the status with `wait(&status);`, and show it in place of that line: `ended with status` and the status, with `%d`.

### the status typed

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status 0\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 0\n"`
- Hint (without): Show the status that `wait` gave, with `%d` and `status`, not a number that you typed: the check also runs your program with another list.

### the status typed as an argument

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", 0);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 0\n"`
- Hint (without): Show the status that `wait` gave, with `%d` and `status`, not a number that you typed: the check also runs your program with another list.

### no \n

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0nope in process 5\nfailed to start\nended with status 1"`
- Hint (output): Output should show exactly this:

### exit(0) after failed to start

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(0);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 0\n"`
- Hint (output): The child that could not start `nope` ended with status 0, as if all went well. End it with `exit(1);` after `failed to start`.

### one printf

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status %d\n",
    status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"`
- PASS (pass): The parent showed the status that each child ended with. The page also tried `{"cat", "nope", 0}`, which starts, and ends with 1.

### int status = 0

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status = 0;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"`
- PASS (pass): The parent showed the status that each child ended with. The page also tried `{"cat", "nope", 0}`, which starts, and ends with 1.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(1);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"`
- Hint (status): The starter itself did not end with status 0. `main` should end with `exit(0)`, as it was given: only a child whose `exec` failed ends with `exit(1)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:24: error: cannot use local functions`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"`
- PASS (pass): The parent showed the status that each child ended with. The page also tried `{"cat", "nope", 0}`, which starts, and ends with 1.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Did not build. Line 2. Compiler: `workbench.c:2: unsupported header stdio.h. Use the xv6 headers, not the host C library.`
- Hint (build): This page has only the headers of xv6. Use the two `#include` lines of the example.

### return 0 in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  return 0;
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

## Step 5: Start three programs with a loop

### the program that the step begins with

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"`
- Hint (output): Only `a` and `b` started. Add the list `c` under `b`, put the three lists into `all`, and start each with a loop, in place of `start(a);` and `start(b);`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- PASS (pass): Your starter runs three programs, one after another, each in a child of its own, and says how each ended: with status 0, failed to start, and with status 1. The page also tried the lists in another order.

### line 28 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 28. Compiler: `workbench.c:28: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 29 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 29. Compiler: `workbench.c:29: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 30 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 31. Compiler: `workbench.c:31: error: 'all' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `all`. Check the spelling: small and large letters count.

### line 31 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 31. Compiler: `workbench.c:31: error: 'i' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `i`. Check the spelling: small and large letters count.

### line 32 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
  exit(0);
}
```

- Output: `""`
- Hint (output): Output should show exactly this:

### line 28 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 29. Compiler: `workbench.c:29: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 29 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 30. Compiler: `workbench.c:30: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### line 30 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 31. Compiler: `workbench.c:31: error: redeclaration of 'all'`
- Hint (build): This line makes the variable `all` again, but the program already has it. Make each variable once.

### line 31 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\necho in process 7\nhello\nended with status 0\nnope in process 8\nfailed to start\nended with status 1\ncat in process 9\ncat: cannot open nope\nended with status 1\necho in process 10\nhello\nended with status 0\nnope in process 11\nfailed to start\nended with status 1\ncat in process 12\ncat: cannot open nope\nended with status 1\n"`
- Hint (output): Output should show exactly this:

### line 32 twice

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 33. Compiler: `workbench.c:33: error: 'i' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `i`. Check the spelling: small and large letters count.

### lines 28 and 29 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
    {"cat", "nope", 0};
  char *c[] =
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 28. Compiler: `workbench.c:28: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 29 and 30 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
  char **all[] = {a, b, c};
    {"cat", "nope", 0};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 29. Compiler: `workbench.c:29: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 30 and 31 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  for (int i = 0; i < 3; i++)
  char **all[] = {a, b, c};
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 31. Compiler: `workbench.c:31: error: expression expected before 'char'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 31 and 32 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
    start(all[i]);
  for (int i = 0; i < 3; i++)
  exit(0);
}
```

- Did not build. Line 31. Compiler: `workbench.c:31: error: 'i' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `i`. Check the spelling: small and large letters count.

### lines 32 and 33 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
  exit(0);
    start(all[i]);
}
```

- Did not build. Line 33. Compiler: `workbench.c:33: error: 'i' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `i`. Check the spelling: small and large letters count.

### int pid = fork(); if (pid == 0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  int pid = fork();
  if (pid == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- PASS (pass): Your starter runs three programs, one after another, each in a child of its own, and says how each ended: with status 0, failed to start, and with status 1. The page also tried the lists in another order.

### if (!fork())

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (!fork()) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- PASS (pass): Your starter runs three programs, one after another, each in a child of its own, and says how each ended: with status 0, failed to start, and with status 1. The page also tried the lists in another order.

### c written as {"cat","nope",0}

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat","nope",0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- PASS (pass): Your starter runs three programs, one after another, each in a child of its own, and says how each ended: with status 0, failed to start, and with status 1. The page also tried the lists in another order.

### c added, no all and no loop

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  start(a);
  start(b);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"`
- Hint (output): Only `a` and `b` started. Put the three lists into `all`, as `{a, b, c}`, and start each with a loop, in place of `start(a);` and `start(b);`.

### the step 4 calls kept, with c

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  start(a);
  start(b);
  start(c);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- Hint (without): Start the three lists with a loop over `all`, as the goal says: `for (int i = 0; i < 3; i++)` and `start(all[i]);` in it.

### i <= 3

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i <= 3; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\nended with status -1\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (crash): xv6 stopped the fourth child. The loop goes round four times: with `i <= 3` it also takes `all[3]`, which is not in the list. Use `i < 3`.

### i < 2

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 2; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\n"`
- Hint (output): Only `a` and `b` started: `cat` did not. Is `c` in `all`, as `{a, b, c}`, and does the loop go round three times, with `i < 3`?

### start(a) in the loop

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(a);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\necho in process 5\nhello\nended with status 0\necho in process 6\nhello\nended with status 0\n"`
- Hint (output): The loop starts the same list each time. Start `all[i]`, the list at place `i`, so that each time round it is the next one.

### c not in all

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\nended with status -1\n"` · End: A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.
- Hint (without): Write the list as the goal shows it: `char **all[] = {a, b, c};`. The check also runs your program with the lists in another order.

### all written as {a,b,c}

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a,b,c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- Hint (without): Write the list as the goal shows it: `char **all[] = {a, b, c};`. The check also runs your program with the lists in another order.

### a loop with braces

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++) {
    start(all[i]);
  }
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- PASS (pass): Your starter runs three programs, one after another, each in a child of its own, and says how each ended: with status 0, failed to start, and with status 1. The page also tried the lists in another order.

### a while loop

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  int i = 0;
  while (i < 3) {
    start(all[i]);
    i++;
  }
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- PASS (pass): Your starter runs three programs, one after another, each in a child of its own, and says how each ended: with status 0, failed to start, and with status 1. The page also tried the lists in another order.

### c on one line

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] = {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- PASS (pass): Your starter runs three programs, one after another, each in a child of its own, and says how each ended: with status 0, failed to start, and with status 1. The page also tried the lists in another order.

### a loop that calls each by name

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 1; i++) {
    start(a);
    start(b);
    start(c);
  }
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- Hint (also): Output is right here. But with `{c, a, b}` as `all`, the program should start `cat` first, and it does not. In the loop, start `all[i]`, the list at place `i`.

### the statuses typed

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("1\n");
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 1\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- Hint (output): Output should show exactly this:

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(1);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- Hint (status): The starter itself did not end with status 0. `main` should end with `exit(0)`, as it was given: only a child whose `exec` failed ends with `exit(1)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:24: error: cannot use local functions`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"`
- PASS (pass): Your starter runs three programs, one after another, each in a child of its own, and says how each ended: with status 0, failed to start, and with status 1. The page also tried the lists in another order.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  exit(0);
}
```

- Did not build. Line 2. Compiler: `workbench.c:2: unsupported header stdio.h. Use the xv6 headers, not the host C library.`
- Hint (build): This page has only the headers of xv6. Use the two `#include` lines of the example.

### return 0 in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

// Start a program, wait for it,
// and say how it ended.
void
start(char *argv[])
{
  if (fork() == 0) {
    printf("%s in process %d\n",
      argv[0], getpid());
    exec(argv[0], argv);
    printf("failed to start\n");
    exit(1);
  }
  int status;
  wait(&status);
  printf("ended with status ");
  printf("%d\n", status);
}

int
main(void)
{
  char *a[] =
    {"echo", "hello", 0};
  char *b[] = {"nope", 0};
  char *c[] =
    {"cat", "nope", 0};
  char **all[] = {a, b, c};
  for (int i = 0; i < 3; i++)
    start(all[i]);
  return 0;
}
```

- Output: `"echo in process 4\nhello\nended with status 0\nnope in process 5\nfailed to start\nended with status 1\ncat in process 6\ncat: cannot open nope\nended with status 1\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

