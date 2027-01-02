<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("one\n");
  fork();
  printf("two\n");
  exit(0);
}
```

- Output: `"one\ntwo\ntwo\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  fork();
  printf("ready\n");
  printf("set\n");
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\nready\nset\ngo\n"`
- Hint (output): Output is as before. All three `printf` lines still come after `fork`, so both processes run them. Which lines should run before the child exists?
- Again: Move `fork();` down, so that it stands just above the `printf` of `go`.

### the answer

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### line 7 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("set\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"set\ngo\ngo\n"`
- Hint (output): `ready` is missing. Put its `printf` back, above `fork();`.

### line 8 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\ngo\ngo\n"`
- Hint (output): `set` is missing. Put its `printf` back, above `fork();`.

### line 9 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\n"`
- Hint (without): There is no `fork();` in the program now, so only one process runs, and this lesson is about `fork`. Keep `fork();`, and let two processes show `go`.

### line 10 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  exit(0);
}
```

- Output: `"ready\nset\n"`
- Hint (output): `go` is missing. Put its `printf` back, below `fork();`.

### line 11 deleted

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
}
```

- Output: `"ready\nset\ngo\ngo\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 7 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nready\nset\ngo\ngo\n"`
- Hint (without): Keep one `printf` for each word. The goal is that two processes run the `printf` of `go`.

### line 8 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  printf("set\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\nset\ngo\ngo\n"`
- Hint (without): Keep one `printf` for each word. The goal is that two processes run the `printf` of `go`.

### line 9 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\ngo\ngo\n"`
- Hint (output): Each `fork` doubles the processes that run the lines after it. One `fork` is enough here.

### line 10 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\ngo\ngo\n"`
- Hint (without): Keep one `printf` for each word. The goal is that two processes run the `printf` of `go`.

### line 11 twice

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  exit(0);
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### lines 7 and 8 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("set\n");
  printf("ready\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"set\nready\ngo\ngo\n"`
- Hint (output): Each line is one of the right words, but the order or the count is wrong. The lines above `fork();` run once, and the lines below it run twice, in the order they stand.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  fork();
  printf("set\n");
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\nset\ngo\n"`
- Hint (output): `set` shows twice too. The child was made before the `printf` of `set`, so it ran that line as well. Which lines should run before the child exists?
- Again: Move `fork();` down one line, so that it stands just above the `printf` of `go`.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  printf("go\n");
  fork();
  exit(0);
}
```

- Output: `"ready\nset\ngo\n"`
- Hint (without): Nothing is shown after `fork()`, so the child shows nothing. Move `fork();` up, so that it stands just above the `printf` of `go`.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  exit(0);
  printf("go\n");
}
```

- Output: `"ready\nset\n"`
- Hint (output): A line stands after `exit(0)`. Nothing after `exit` runs, because the process ends there.

### fork moved to line 7

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  fork();
  printf("ready\n");
  printf("set\n");
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\nready\nset\ngo\n"`
- Hint (output): Output is as before. All three `printf` lines still come after `fork`, so both processes run them. Which lines should run before the child exists?
- Again: Move `fork();` down, so that it stands just above the `printf` of `go`.

### fork moved to line 8

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  fork();
  printf("set\n");
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\nset\ngo\n"`
- Hint (output): `set` shows twice too. The child was made before the `printf` of `set`, so it ran that line as well. Which lines should run before the child exists?
- Again: Move `fork();` down one line, so that it stands just above the `printf` of `go`.

### fork moved to line 10

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### fork moved to line 11

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  printf("go\n");
  fork();
  exit(0);
}
```

- Output: `"ready\nset\ngo\n"`
- Hint (without): Nothing is shown after `fork()`, so the child shows nothing. Move `fork();` up, so that it stands just above the `printf` of `go`.

### fork moved to line 12

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  printf("go\n");
  exit(0);
  fork();
}
```

- Output: `"ready\nset\ngo\n"`
- Hint (output): A line stands after `exit(0)`. Nothing after `exit` runs, because the process ends there.

### no semicolon after fork()

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork()
  printf("go\n");
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:10: error: a character is missing here`
- Hint (build): This line needs a `;` at its end. Each statement ends with `;`.

### Fork with a capital

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  Fork();
  printf("go\n");
  exit(0);
}
```

- Did not build. Line 9. Compiler: `Undefined symbol: Fork. Use the xv6 functions declared in user/user.h or the documented kernel context.`
- Hint (build): Nothing in xv6 or in the program has the name `Fork`. Check the spelling: small and large letters count.

### fork without brackets

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork;
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\n"`
- Hint (without): `fork;` only names the function, and does not call it. A call needs brackets: `fork();`.

### forks instead of fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  forks();
  printf("go\n");
  exit(0);
}
```

- Did not build. Line 9. Compiler: `Undefined symbol: forks. Use the xv6 functions declared in user/user.h or the documented kernel context.`
- Hint (build): Nothing in xv6 or in the program has the name `forks`. Check the spelling: small and large letters count.

### print instead of printf

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  print("go\n");
  exit(0);
}
```

- Did not build. Line 10. Compiler: `Undefined symbol: print. Use the xv6 functions declared in user/user.h or the documented kernel context.`
- Hint (build): Nothing in xv6 or in the program has the name `print`. Check the spelling: small and large letters count.

### Ready with a capital

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("Ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"Ready\nset\ngo\ngo\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `ready`, `set` or `go`, in small letters and with nothing else.

### go! instead of go

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go!\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo!\ngo!\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `ready`, `set` or `go`, in small letters and with nothing else.

### no \n after go

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go");
  exit(0);
}
```

- Output: `"ready\nset\ngogo"`
- Hint (output): Two words stand on one line. The text of each `printf` needs a `\n` at its end.

### no \n after set

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nsetgo\ngo\n"`
- Hint (output): Two words stand on one line. The text of each `printf` needs a `\n` at its end.

### a space before go

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf(" go\n");
  exit(0);
}
```

- Output: `"ready\nset\n go\n go\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `ready`, `set` or `go`, in small letters and with nothing else.

### a quotation mark lost

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: missing terminating quotation mark`
- Hint (build): A quotation mark is missing on this line. The text needs a `"` before it and another after it.

### curly quotation marks

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf(“ready\n”);
  printf("set\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Did not build. Line 7. Compiler: `workbench.c:7: error: stray '\' in program`
- Hint (build): This line has a character that only looks like a quotation mark. Delete that character and type it again. Some keyboards change a character as you type.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  exit(1);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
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
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "stdio.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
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
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  return 0;
}
```

- Output: `"ready\nset\ngo\ngo\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### return 0 above exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  return 0;
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### a bad write in place of exit(0)

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  *(int*)0x40000000 = 1;
}
```

- Output: `"ready\nset\ngo\ngo\n"` · End: An instruction used a part of memory that the program may not use, so the system stopped the program.
- Hint (crash): xv6 stopped the program, because it used memory that it may not use. Put back the lines that you did not mean to change.

### fork() twice in one line

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork(); fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\ngo\ngo\n"`
- Hint (output): Each `fork` doubles the processes that run the lines after it. One `fork` is enough here.

### two printf of go and no fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  printf("go\n");
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- Hint (without): There is no `fork();` in the program now, so only one process runs, and this lesson is about `fork`. Keep `fork();`, and let two processes show `go`.

### fork commented out with //

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  // fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\n"`
- Hint (without): There is no `fork();` in the program now, so only one process runs, and this lesson is about `fork`. Keep `fork();`, and let two processes show `go`.

### fork commented out with /* */

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  /* fork(); */
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\n"`
- Hint (without): There is no `fork();` in the program now, so only one process runs, and this lesson is about `fork`. Keep `fork();`, and let two processes show `go`.

### a comment that says fork();

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  // one fork(); is enough
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### ready and set swapped above fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("set\n");
  printf("ready\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"set\nready\ngo\ngo\n"`
- Hint (output): Each line is one of the right words, but the order or the count is wrong. The lines above `fork();` run once, and the lines below it run twice, in the order they stand.

### go above fork, set below

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("go\n");
  fork();
  printf("set\n");
  exit(0);
}
```

- Output: `"ready\ngo\nset\nset\n"`
- Hint (output): Each line is one of the right words, but the order or the count is wrong. The lines above `fork();` run once, and the lines below it run twice, in the order they stand.

### wait(0) added at the end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  wait(0);
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### the child sleeps before go

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  if (fork() == 0) sleep(5);
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\ngo\ngo\n"`
- Hint (output): Each `fork` doubles the processes that run the lines after it. One `fork` is enough here.

### four forks

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  fork();
  fork();
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\n"`
- Hint (output): Each `fork` doubles the processes that run the lines after it. One `fork` is enough here.

### a loop of 10 printf after fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  for (int i = 0; i < 10; i++) printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\ngo\ngo\ngo\ngo\ngo\nggo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\ngo\no\ngo\ngo\n"`
- Hint (output): A loop runs its `printf` again and again, in each process. Keep one `printf` for each word, with no loop.

### an endless loop

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  for(;;);
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end. Does a loop go round for ever, or does a process wait for something that never comes?

### a null pointer written

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  fork();
  printf("go\n");
  *(int*)0 = 1;
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### go twice, fork at the end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  printf("go\n");
  printf("go\n");
  fork();
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- Hint (without): Nothing is shown after `fork()`, so the child shows nothing. Move `fork();` up, so that it stands just above the `printf` of `go`.

### go after ready and after set, fork at the end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("go\n");
  printf("set\n");
  printf("go\n");
  fork();
  exit(0);
}
```

- Output: `"ready\ngo\nset\ngo\n"`
- Hint (without): Nothing is shown after `fork()`, so the child shows nothing. Move `fork();` up, so that it stands just above the `printf` of `go`.

### go first and last, fork at the end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("go\n");
  printf("ready\n");
  printf("set\n");
  printf("go\n");
  fork();
  exit(0);
}
```

- Output: `"go\nready\nset\ngo\n"`
- Hint (without): Nothing is shown after `fork()`, so the child shows nothing. Move `fork();` up, so that it stands just above the `printf` of `go`.

### go twice in one printf, fork at the end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  printf("go\ngo\n");
  fork();
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- Hint (without): Nothing is shown after `fork()`, so the child shows nothing. Move `fork();` up, so that it stands just above the `printf` of `go`.

### all four lines in one printf, fork at the end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\nset\ngo\ngo\n");
  fork();
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- Hint (without): Nothing is shown after `fork()`, so the child shows nothing. Move `fork();` up, so that it stands just above the `printf` of `go`.

### go twice through %s, fork at the end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  printf("%s\n%s\n", "go", "go");
  fork();
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- Hint (without): Nothing is shown after `fork()`, so the child shows nothing. Move `fork();` up, so that it stands just above the `printf` of `go`.

### go twice in a loop, fork at the end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  for (int i = 0; i < 2; i++) printf("go\n");
  fork();
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- Hint (without): Nothing is shown after `fork()`, so the child shows nothing. Move `fork();` up, so that it stands just above the `printf` of `go`.

### redy, misspelt

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("redy\n");
  printf("set\n");
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"redy\nset\ngo\ngo\n"`
- Hint (output): Look at the words in Output. Each line should be exactly `ready`, `set` or `go`, in small letters and with nothing else.

### all three printf twice, fork at the end

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  printf("go\n");
  printf("ready\n");
  printf("set\n");
  printf("go\n");
  fork();
  exit(0);
}
```

- Output: `"ready\nset\ngo\nready\nset\ngo\n"`
- Hint (without): Nothing is shown after `fork()`, so the child shows nothing. Move `fork();` up, so that it stands just above the `printf` of `go`.

### the answer, with a delay of 44200 before fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  for (volatile int i = 0; i < 44200; i++);
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### the answer, with a delay of 45900 before fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  for (volatile int i = 0; i < 45900; i++);
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\ngo\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### the answer, with a delay of 49300 before fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  for (volatile int i = 0; i < 49300; i++);
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngogo\n\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### the answer, with a delay of 51000 before fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  for (volatile int i = 0; i < 51000; i++);
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\nggo\no\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### the answer, with a delay of 52700 before fork

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  printf("set\n");
  for (volatile int i = 0; i < 52700; i++);
  fork();
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\nggo\no\n"`
- PASS (pass): The lines before `fork` run in one process, and the lines after it run in two.

### the example pasted in

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("one\n");
  fork();
  printf("two\n");
  exit(0);
}
```

- Output: `"one\ntwo\ntwo\n"`
- Hint (output): `ready` is missing. Put its `printf` back, above `fork();`.

### fork where the example has it

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  printf("ready\n");
  fork();
  printf("set\n");
  printf("go\n");
  exit(0);
}
```

- Output: `"ready\nset\ngo\nset\ngo\n"`
- Hint (output): `set` shows twice too. The child was made before the `printf` of `set`, so it ran that line as well. Which lines should run before the child exists?
- Again: Move `fork();` down one line, so that it stands just above the `printf` of `go`.

