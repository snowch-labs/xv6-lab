<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "hello\n", 3);
  exit(0);
}
```

- Output: `"hel"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 5);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good bye\n"`
- Hint (output): The greeting is still cut short: the count is smaller than the text. Count the bytes of `"good morning\n"`: each letter, the space and `\n` are one byte each.
- Again: Count again: `good morning` is 12 bytes with its space, and `\n` makes 13.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 13);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good morning\nbye\n"`
- PASS (pass): The count is the number of bytes in the text, with `\n`.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"bye\n"`
- Hint (without): Keep the `write` of the greeting. This lesson is about the count that `write` gets.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 13);
  exit(0);
}
```

- Output: `"good morning\n"`
- Hint (output): Output should show exactly this:

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 13);
  write(1, "bye\n", 4);
}
```

- Output: `"good morning\nbye\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 13);
  write(1, "good morning\n", 13);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good morning\ngood morning\nbye\n"`
- Hint (output): Output should show exactly this:

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 13);
  write(1, "bye\n", 4);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good morning\nbye\nbye\n"`
- Hint (output): Output should show exactly this:

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 13);
  write(1, "bye\n", 4);
  exit(0);
  exit(0);
}
```

- Output: `"good morning\nbye\n"`
- PASS (pass): The count is the number of bytes in the text, with `\n`.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "bye\n", 4);
  write(1, "good morning\n", 13);
  exit(0);
}
```

- Output: `"bye\ngood morning\n"`
- Hint (output): Output should show exactly this:

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 13);
  exit(0);
  write(1, "bye\n", 4);
}
```

- Output: `"good morning\n"`
- Hint (output): A `write` stands after `exit(0)`. Nothing after `exit(0)` runs, because the program ends there.

### a count of 0

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 0);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"bye\n"`
- Hint (output): The greeting is still cut short: the count is smaller than the text. Count the bytes of `"good morning\n"`: each letter, the space and `\n` are one byte each.
- Again: Count again: `good morning` is 12 bytes with its space, and `\n` makes 13.

### a count of 1

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 1);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"gbye\n"`
- Hint (output): The greeting is still cut short: the count is smaller than the text. Count the bytes of `"good morning\n"`: each letter, the space and `\n` are one byte each.
- Again: Count again: `good morning` is 12 bytes with its space, and `\n` makes 13.

### a count of 6

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 6);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good mbye\n"`
- Hint (output): The greeting is still cut short: the count is smaller than the text. Count the bytes of `"good morning\n"`: each letter, the space and `\n` are one byte each.
- Again: Count again: `good morning` is 12 bytes with its space, and `\n` makes 13.

### a count of 12

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 12);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good morningbye\n"`
- Hint (output): Two lines stand on one line. The count of the greeting leaves out `\n`, the byte that ends the line. Count it too.

### a count of 14

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 14);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good morning\n␀bye\n"`
- Hint (output): Output shows ␀ signs after the greeting. The count is larger than the text, so `write` sent the bytes that come after the text in memory, and ␀ stands for a byte that is 0. Count the bytes of `"good morning\n"`: each letter, the space and `\n` are one byte each.

### a count of 20

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 20);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good morning\n␀bye\n␀␀bye\n"`
- Hint (output): Output shows ␀ signs after the greeting. The count is larger than the text, so `write` sent the bytes that come after the text in memory, and ␀ stands for a byte that is 0. Count the bytes of `"good morning\n"`: each letter, the space and `\n` are one byte each.

### a count of 100

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 100);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good morning\n␀bye\n␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀␀bye\n"`
- Hint (output): Output shows ␀ signs after the greeting. The count is larger than the text, so `write` sent the bytes that come after the text in memory, and ␀ stands for a byte that is 0. Count the bytes of `"good morning\n"`: each letter, the space and `\n` are one byte each.

### a count of -1

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", -1);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"bye\n"`
- Hint (output): The greeting is still cut short: the count is smaller than the text. Count the bytes of `"good morning\n"`: each letter, the space and `\n` are one byte each.
- Again: Count again: `good morning` is 12 bytes with its space, and `\n` makes 13.

### the second count changed to 3

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 13);
  write(1, "bye\n", 3);
  exit(0);
}
```

- Output: `"good morning\nbye"`
- Hint (output): The second `write` was right as it was. Put its count back to `4`.

### fd 2 in place of 1

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(2, "good morning\n", 13);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good morning\nbye\n"`
- PASS (pass): The count is the number of bytes in the text, with `\n`.

### wirte, misspelt

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  wirte(1, "good morning\n", 13);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Did not build. Line 7. Compiler: `Undefined symbol: wirte. Use the xv6 functions declared in user/user.h or the documented kernel context.`
- Hint (build): Nothing in xv6 or in the program has the name `wirte`. Check the spelling: small and large letters count.

### no semicolon after the first write

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 13)
  write(1, "bye\n", 4);
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:8: error: a character is missing here`
- Hint (build): This line needs a `;` at its end. Each statement ends with `;`.

### a quotation mark lost

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n, 13);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: missing terminating quotation mark`
- Hint (build): A quotation mark is missing on this line. The text needs a `"` before it and another after it.

### curly quotation marks

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, “good morning\n”, 13);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: stray '\' in program`
- Hint (build): This line has a character that only looks like a quotation mark. Delete that character and type it again. Some keyboards change a character as you type.

### no \n in the greeting, count 12

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning", 12);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good morningbye\n"`
- Hint (output): The text of the greeting has no `\n` now, so its line does not end. Put `\n` back at the end of the text, and count it too.

### printf in place of the first write

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("good morning\n");
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good morning\nbye\n"`
- Hint (without): Keep the `write` of the greeting. This lesson is about the count that `write` gets.

### the example pasted in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "hello\n", 3);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"helbye\n"`
- Hint (without): Keep the `write` of the greeting. This lesson is about the count that `write` gets.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 13);
  write(1, "bye\n", 4);
  exit(1);
}
```

- Output: `"good morning\nbye\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  write(1, "good morning\n", 13);
  write(1, "bye\n", 4);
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
  write(1, "good morning\n", 13);
  write(1, "bye\n", 4);
  exit(0);
}
```

- Output: `"good morning\nbye\n"`
- PASS (pass): The count is the number of bytes in the text, with `\n`.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  write(1, "good morning\n", 13);
  write(1, "bye\n", 4);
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
  write(1, "good morning\n", 13);
  write(1, "bye\n", 4);
  return 0;
}
```

- Output: `"good morning\nbye\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

