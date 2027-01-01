<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("one\n");
  exit(0);
  printf("two\n");
  exit(0);
}
```

- Output: `"one\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  exit(0);
  printf("save\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"load\n"`
- Hint (output): Only `load` shows. Line 8 ends the process, so the lines after it never run. Which line should end the program?
- Again: Delete line 8. The `exit(0)` on the last line ends the program after all three lines.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"load\nsave\nquit\n"`
- PASS (pass): A program ends where `exit` is, so its `exit(0)` comes last.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("save\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"save\nquit\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `load`, `save` or `quit`, in this order.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"load\nquit\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `load`, `save` or `quit`, in this order.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  exit(0);
}
```

- Output: `"load\nsave\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `load`, `save` or `quit`, in this order.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("quit\n");
}
```

- Output: `"load\nsave\nquit\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("load\n");
  printf("save\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"load\nload\nsave\nquit\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `load`, `save` or `quit`, in this order.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("save\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"load\nsave\nsave\nquit\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `load`, `save` or `quit`, in this order.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("quit\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"load\nsave\nquit\nquit\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `load`, `save` or `quit`, in this order.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("quit\n");
  exit(0);
  exit(0);
}
```

- Output: `"load\nsave\nquit\n"`
- PASS (pass): A program ends where `exit` is, so its `exit(0)` comes last.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("save\n");
  printf("load\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"save\nload\nquit\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `load`, `save` or `quit`, in this order.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("quit\n");
  printf("save\n");
  exit(0);
}
```

- Output: `"load\nquit\nsave\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `load`, `save` or `quit`, in this order.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  exit(0);
  printf("quit\n");
}
```

- Output: `"load\nsave\n"`
- Hint (output): A `printf` still stands after an `exit`. Nothing after `exit` runs, because the process ends there.

### exit(0) after save

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  exit(0);
  printf("quit\n");
  exit(0);
}
```

- Output: `"load\nsave\n"`
- Hint (output): A `printf` still stands after an `exit`. Nothing after `exit` runs, because the process ends there.

### exit(1) after load

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  exit(1);
  printf("save\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"load\n"`
- Hint (status): The program ended at an `exit` that stands before a `printf`, with an exit status that is not 0, and the lines after it never ran. Only the last line should end the program, with `exit(0)`.

### Exit with a capital

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("quit\n");
  Exit(0);
}
```

- Did not build. Line 10. Compiler: `Undefined symbol: Exit. Use the xv6 functions declared in user/user.h or the documented kernel context.`
- Hint (build): Nothing in xv6 or in the program has the name `Exit`. Check the spelling: small and large letters count.

### exit() with no number

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("quit\n");
  exit();
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: too few arguments to function`
- Hint (build): A call on this line has too few values in its brackets. Look at how the lesson calls it.

### no semicolon after exit

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("quit\n");
  exit(0)
}
```

- Did not build. Line 10. Compiler: `workbench.c:11: error: a character is missing here`
- Hint (build): This line needs a `;` at its end. Each statement ends with `;`.

### quit before save

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("quit\n");
  printf("save\n");
  exit(0);
}
```

- Output: `"load\nquit\nsave\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `load`, `save` or `quit`, in this order.

### Save with a capital

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("Save\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"load\nSave\nquit\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `load`, `save` or `quit`, in this order.

### all three in one printf, exit, then save and quit

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\nsave\nquit\n");
  exit(0);
  printf("save\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"load\nsave\nquit\n"`
- Hint (without): Output is right, but a `printf` still stands after an `exit`, where it can never run. The program's only `exit(0)` should be its last line.

### the example pasted in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("one\n");
  exit(0);
  printf("two\n");
  exit(0);
}
```

- Output: `"one\n"`
- Hint (output): A `printf` still stands after an `exit`. Nothing after `exit` runs, because the process ends there.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("quit\n");
  exit(1);
}
```

- Output: `"load\nsave\nquit\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("quit\n");
  exit(0);
```

- Did not build. Line 0. Compiler: `workbench.c:12: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("quit\n");
  exit(0);
}
```

- Output: `"load\nsave\nquit\n"`
- PASS (pass): A program ends where `exit` is, so its `exit(0)` comes last.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  printf("load\n");
  printf("save\n");
  printf("quit\n");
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
  printf("load\n");
  printf("save\n");
  printf("quit\n");
  return 0;
}
```

- Output: `"load\nsave\nquit\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

