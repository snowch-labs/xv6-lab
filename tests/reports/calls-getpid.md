<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("%d\n", getpid());
  printf("%d\n", getpid());
  exit(0);
}
```

- Output: `"3\n3\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n", 7);
  exit(0);
}
```

- Output: `"my number is 7\n"`
- Hint (without): There is no `getpid()` in the program. Ask the kernel for the number with `getpid()`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n", getpid());
  exit(0);
}
```

- Output: `"my number is 3\n"`
- PASS (pass): The number comes from the kernel, so it is right for any process.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  exit(0);
}
```

- Output: `""`
- Hint (without): There is no `getpid()` in the program. Ask the kernel for the number with `getpid()`.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n", getpid());
}
```

- Output: `"my number is 3\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n", getpid());
  printf("my number is %d\n", getpid());
  exit(0);
}
```

- Output: `"my number is 3\nmy number is 3\n"`
- Hint (output): Look at the words in Output. The line should be exactly `my number is` and then the number.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n", getpid());
  exit(0);
  exit(0);
}
```

- Output: `"my number is 3\n"`
- PASS (pass): The number comes from the kernel, so it is right for any process.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  exit(0);
  printf("my number is %d\n", getpid());
}
```

- Output: `""`
- Hint (output): Output should show exactly this:

### the number 3 typed in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n", 3);
  exit(0);
}
```

- Output: `"my number is 3\n"`
- Hint (without): There is no `getpid()` in the program. Ask the kernel for the number with `getpid()`.

### 3 typed into the text

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is 3\n");
  exit(0);
}
```

- Output: `"my number is 3\n"`
- Hint (without): There is no `getpid()` in the program. Ask the kernel for the number with `getpid()`.

### getpid without brackets

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n", getpid);
  exit(0);
}
```

- Output: `"my number is 9612\n"`
- Hint (without): `getpid` without brackets only names the function, and does not call it. A call needs brackets: `getpid()`.

### Getpid with a capital

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n", Getpid());
  exit(0);
}
```

- Did not build. Line 7. Compiler: `Undefined symbol: Getpid. Use the xv6 functions declared in user/user.h or the documented kernel context.`
- Hint (build): Nothing in xv6 or in the program has the name `Getpid`. Check the spelling: small and large letters count.

### getpid() + 1

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n", getpid() + 1);
  exit(0);
}
```

- Output: `"my number is 4\n"`
- Hint (output): Give `printf` the number just as `getpid()` gives it back, with nothing added or taken away.

### %x in place of %d

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %x\n", getpid());
  exit(0);
}
```

- Output: `"my number is 3\n"`
- PASS (pass): The number comes from the kernel, so it is right for any process.

### no %d

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is \n", getpid());
  exit(0);
}
```

- Output: `"my number is \n"`
- Hint (output): The number is missing. The text needs `%d` where `printf` should write it, and `getpid()` after the text.

### getpid() on its own line, nothing after the text

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  getpid();
  printf("my number is %d\n");
  exit(0);
}
```

- Output: `"my number is 24544\n"`
- Hint (output): The text has `%d`, but `printf` gets no number after the text. Give it `getpid()` after the text, with a comma between them.

### no \n

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d", getpid());
  exit(0);
}
```

- Output: `"my number is 3"`
- PASS (pass): The number comes from the kernel, so it is right for any process.

### a quotation mark lost

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n, getpid());
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: missing terminating quotation mark`
- Hint (build): A quotation mark is missing on this line. The text needs a `"` before it and another after it.

### the example pasted in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("%d\n", getpid());
  printf("%d\n", getpid());
  exit(0);
}
```

- Output: `"3\n3\n"`
- Hint (output): Output should show exactly this:

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n", getpid());
  exit(1);
}
```

- Output: `"my number is 3\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("my number is %d\n", getpid());
  exit(0);
```

- Did not build. Line 0. Compiler: `workbench.c:10: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"

int
main(void)
{
  printf("my number is %d\n", getpid());
  exit(0);
}
```

- Output: `"my number is 3\n"`
- PASS (pass): The number comes from the kernel, so it is right for any process.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  printf("my number is %d\n", getpid());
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
  printf("my number is %d\n", getpid());
  return 0;
}
```

- Output: `"my number is 3\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

