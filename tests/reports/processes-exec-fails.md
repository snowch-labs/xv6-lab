<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"nosuch", 0};
  exec("nosuch", argv);
  printf("exec failed\n");
  exit(0);
}
```

- Output: `"exec failed\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  exit(0);
}
```

- Output: `""`
- Hint (status): Nothing showed, and the program ended with exit status 0. After the `exec`, add a `printf` of `cannot run ehco`, and then `exit(1);`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- PASS (pass): The lines after `exec` run only when it fails, and the exit status says that something went wrong.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: 'argv' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `argv`. Check the spelling: small and large letters count.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- Hint (without): Keep `exec("ehco", argv)` as it is: the lesson is about what comes after an `exec` that fails.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  exit(1);
  exit(0);
}
```

- Output: `""`
- Hint (output): Nothing showed. After `exec` fails, the program goes on: put a `printf` of `cannot run ehco` right after the `exec`.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- Hint (status): Output is right, but the program ends with the wrong exit status. After the line, end it with `exit(1);`.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
}
```

- Output: `"cannot run ehco\n"`
- PASS (pass): The lines after `exec` run only when it fails, and the exit status says that something went wrong.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: redeclaration of 'argv'`
- Hint (build): This line makes the variable `argv` again, but the program already has it. Make each variable once.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- PASS (pass): The lines after `exec` run only when it fails, and the exit status says that something went wrong.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
}
```

- Output: `"cannot run ehco\ncannot run ehco\n"`
- Hint (output): Look at the words in Output. It should show exactly `cannot run ehco`.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
  exit(1);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- PASS (pass): The lines after `exec` run only when it fails, and the exit status says that something went wrong.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- PASS (pass): The lines after `exec` run only when it fails, and the exit status says that something went wrong.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  exec("ehco", argv);
  char *argv[] = {"ehco", "hi", 0};
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: 'argv' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `argv`. Check the spelling: small and large letters count.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  printf("cannot run ehco\n");
  exec("ehco", argv);
  exit(1);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- Hint (also): Output is right here, but with the name spelt `echo` the program should show only `hi` from `echo`. Keep the `exec`, and put the new lines after it.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  exit(1);
  printf("cannot run ehco\n");
  exit(0);
}
```

- Output: `""`
- Hint (output): `exit(1)` ends the program before the `printf` comes. Put the `printf` first.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(0);
  exit(1);
}
```

- Output: `"cannot run ehco\n"`
- Hint (status): Output is right, but the program ends with the wrong exit status. After the line, end it with `exit(1);`.

### exit(0) in place of exit(1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(0);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- Hint (status): Output is right, but the program ends with the wrong exit status. After the line, end it with `exit(1);`.

### no exit(1)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- Hint (status): Output is right, but the program ends with the wrong exit status. After the line, end it with `exit(1);`.

### exit(2)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(2);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- Hint (status): Output is right, but the program ends with the wrong exit status. After the line, end it with `exit(1);`.

### the printf before exec

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  printf("cannot run ehco\n");
  exec("ehco", argv);
  exit(1);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- Hint (also): Output is right here, but with the name spelt `echo` the program should show only `hi` from `echo`. Keep the `exec`, and put the new lines after it.

### exit(1) before exec

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exit(1);
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(0);
}
```

- Output: `""`
- Hint (output): The program ends with `exit(1)` before it comes to `exec`. Put the `exec` first, and the new lines after it.

### echo spelt right

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- Hint (without): Keep the misspelt name `ehco`: the program should say what it does when `exec` fails.

### exec removed

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- Hint (without): Keep `exec("ehco", argv)` as it is: the lesson is about what comes after an `exec` that fails.

### if (exec(...) < 0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  if (exec("ehco", argv) < 0) {
    printf("cannot run ehco\n");
    exit(1);
  }
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- PASS (pass): The lines after `exec` run only when it fails, and the exit status says that something went wrong.

### cannot run echo, misspelt the other way

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run echo\n");
  exit(1);
  exit(0);
}
```

- Output: `"cannot run echo\n"`
- Hint (output): Look at the words in Output. It should show exactly `cannot run ehco`.

### the example pasted in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("nosuch", argv);
  printf("exec failed\n");
  exit(1);
  exit(0);
}
```

- Output: `"exec failed\n"`
- Hint (without): Keep `exec("ehco", argv)` as it is: the lesson is about what comes after an `exec` that fails.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
  exit(1);
}
```

- Output: `"cannot run ehco\n"`
- PASS (pass): The lines after `exec` run only when it fails, and the exit status says that something went wrong.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
```

- Did not build. Line 0. Compiler: `workbench.c:13: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
  exit(0);
}
```

- Output: `"cannot run ehco\n"`
- PASS (pass): The lines after `exec` run only when it fails, and the exit status says that something went wrong.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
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
  char *argv[] = {"ehco", "hi", 0};
  exec("ehco", argv);
  printf("cannot run ehco\n");
  exit(1);
  return 0;
}
```

- Output: `"cannot run ehco\n"`
- PASS (pass): The lines after `exec` run only when it fails, and the exit status says that something went wrong.

