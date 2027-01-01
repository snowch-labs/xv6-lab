<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hello", 0};
  exec("echo", argv);
  printf("after exec\n");
  exit(0);
}
```

- Output: `"hello\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"hi", "there", 0};
  exec("echo", argv);
  exit(0);
}
```

- Output: `"there\n"`
- Hint (output): `echo` showed only `there`. The first text in the list is the program’s name, so `echo` does not show it. What should the first text be?
- Again: Make the list `{"echo", "hi", "there", 0}`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0};
  exec("echo", argv);
  exit(0);
}
```

- Output: `"hi there\n"`
- PASS (pass): The list starts with the program’s name, and `echo` shows the arguments after it.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  exec("echo", argv);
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
  char *argv[] = {"echo", "hi", "there", 0};
  exit(0);
}
```

- Output: `""`
- Hint (without): Keep `exec("echo", argv)`: `echo` should show the line.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0};
  exec("echo", argv);
}
```

- Output: `"hi there\n"`
- PASS (pass): The list starts with the program’s name, and `echo` shows the arguments after it.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0};
  char *argv[] = {"echo", "hi", "there", 0};
  exec("echo", argv);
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
  char *argv[] = {"echo", "hi", "there", 0};
  exec("echo", argv);
  exec("echo", argv);
  exit(0);
}
```

- Output: `"hi there\n"`
- PASS (pass): The list starts with the program’s name, and `echo` shows the arguments after it.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0};
  exec("echo", argv);
  exit(0);
  exit(0);
}
```

- Output: `"hi there\n"`
- PASS (pass): The list starts with the program’s name, and `echo` shows the arguments after it.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  exec("echo", argv);
  char *argv[] = {"echo", "hi", "there", 0};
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
  char *argv[] = {"echo", "hi", "there", 0};
  exit(0);
  exec("echo", argv);
}
```

- Output: `""`
- Hint (output): The program ends with `exit` before it comes to `exec`. Put the `exec` line first.

### the list unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"hi", "there", 0};
  exec("echo", argv);
  exit(0);
}
```

- Output: `"there\n"`
- Hint (output): `echo` showed only `there`. The first text in the list is the program’s name, so `echo` does not show it. What should the first text be?
- Again: Make the list `{"echo", "hi", "there", 0}`.

### x as the first text

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"x", "hi", "there", 0};
  exec("echo", argv);
  exit(0);
}
```

- Output: `"hi there\n"`
- Hint (without): Output is right, because xv6’s `echo` does not look at the first text. But by custom the first text is the program’s name: make it `"echo"`.

### an empty first text

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"", "hi", "there", 0};
  exec("echo", argv);
  exit(0);
}
```

- Output: `"hi there\n"`
- Hint (without): Output is right, because xv6’s `echo` does not look at the first text. But by custom the first text is the program’s name: make it `"echo"`.

### no 0 at the end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there"};
  exec("echo", argv);
  exit(0);
}
```

- Output: `""`
- Hint (output): The list does not end with 0, so `exec` does not know where it stops. Put `0` after the last text.

### hi there as one text

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi there", 0};
  exec("echo", argv);
  exit(0);
}
```

- Output: `"hi there\n"`
- PASS (pass): The list starts with the program’s name, and `echo` shows the arguments after it.

### echo last

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"hi", "there", "echo", 0};
  exec("echo", argv);
  exit(0);
}
```

- Output: `"there echo\n"`
- Hint (output): Look at the words in Output. It should show exactly `hi there`.

### two names

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "echo", "hi", "there", 0};
  exec("echo", argv);
  exit(0);
}
```

- Output: `"echo hi there\n"`
- Hint (output): `echo` showed its own name too: only the first text is the program’s name. Put `"echo"` in the list once, first.

### ehco, misspelt in exec

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0};
  exec("ehco", argv);
  exit(0);
}
```

- Output: `""`
- Hint (without): Keep `exec("echo", argv)`: `echo` should show the line.

### printf in place of exec

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0};
  printf("hi there\n");
  exit(0);
}
```

- Output: `"hi there\n"`
- Hint (without): Keep `exec("echo", argv)`: `echo` should show the line.

### a printf after exec

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0};
  exec("echo", argv);
  printf("done\n");
  exit(0);
}
```

- Output: `"hi there\n"`
- PASS (pass): The list starts with the program’s name, and `echo` shows the arguments after it.

### 0 in quotation marks

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", "0"};
  exec("echo", argv);
  exit(0);
}
```

- Output: `""`
- Hint (output): `"0"` in quotation marks is a text, not the number 0. End the list with `0` without quotation marks.

### no semicolon after the list

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0}
  exec("echo", argv);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### the example pasted in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hello", 0};
  exec("echo", argv);
  exit(0);
}
```

- Output: `"hello\n"`
- Hint (output): Look at the words in Output. It should show exactly `hi there`.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0};
  exec("echo", argv);
  exit(1);
}
```

- Output: `"hi there\n"`
- PASS (pass): The list starts with the program’s name, and `echo` shows the arguments after it.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0};
  exec("echo", argv);
  exit(0);
```

- Did not build. Line 0. Compiler: `workbench.c:11: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0};
  exec("echo", argv);
  exit(0);
}
```

- Output: `"hi there\n"`
- PASS (pass): The list starts with the program’s name, and `echo` shows the arguments after it.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  char *argv[] = {"echo", "hi", "there", 0};
  exec("echo", argv);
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
  char *argv[] = {"echo", "hi", "there", 0};
  exec("echo", argv);
  return 0;
}
```

- Output: `"hi there\n"`
- PASS (pass): The list starts with the program’s name, and `echo` shows the arguments after it.

