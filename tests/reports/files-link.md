<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  char buf[4];
  int fd = open("README", 0);
  unlink("README");
  int n = read(fd, buf, 4);
  printf("%d\n", n);
  exit(0);
}
```

- Output: `"4\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("about", "README");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"1 names\n"`
- Hint (output): Output shows `1 names`: `link` failed, and gave back -1. Its first name should be a name that a file has already. Which of the two names does xv6 have?
- Again: Swap the two names: `link("README", "about");`.

### the answer

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"2 names\n"`
- PASS (pass): README has a second name now, `about`, and `fstat` counted both.

### line 8 deleted

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"1 names\n"`
- Hint (without): Keep the `link`: it should give README its second name.

### line 9 deleted

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: 'fd' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `fd`. Check the spelling: small and large letters count.

### line 10 deleted

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: 'st' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `st`. Check the spelling: small and large letters count.

### line 11 deleted

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"0 names\n"`
- Hint (without): Keep `fstat(fd, &st);`: it fills in the facts about the file.

### line 12 deleted

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  exit(0);
}
```

- Output: `""`
- Hint (without): Keep `printf("%d names\n", st.nlink);` as it is: the program should show the number that `fstat` gives, straight from `st.nlink`.

### line 13 deleted

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
}
```

- Output: `"2 names\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 8 twice

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"2 names\n"`
- PASS (pass): README has a second name now, `about`, and `fstat` counted both.

### line 9 twice

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: redeclaration of 'fd'`
- Hint (build): This line makes the variable `fd` again, but the program already has it. Make each variable once.

### line 10 twice

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Did not build. Line 11. Compiler: `workbench.c:11: error: redeclaration of 'st'`
- Hint (build): This line makes the variable `st` again, but the program already has it. Make each variable once.

### line 11 twice

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"2 names\n"`
- PASS (pass): README has a second name now, `about`, and `fstat` counted both.

### line 12 twice

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"2 names\n2 names\n"`
- Hint (output): Output should show exactly this:

### line 13 twice

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
  exit(0);
}
```

- Output: `"2 names\n"`
- PASS (pass): README has a second name now, `about`, and `fstat` counted both.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("README", 0);
  link("README", "about");
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"2 names\n"`
- PASS (pass): README has a second name now, `about`, and `fstat` counted both.

### lines 9 and 10 swapped

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  struct stat st;
  int fd = open("README", 0);
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"2 names\n"`
- PASS (pass): README has a second name now, `about`, and `fstat` counted both.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  fstat(fd, &st);
  struct stat st;
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Did not build. Line 10. Compiler: `workbench.c:10: error: 'st' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `st`. Check the spelling: small and large letters count.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  printf("%d names\n", st.nlink);
  fstat(fd, &st);
  exit(0);
}
```

- Output: `"0 names\n"`
- Hint (output): That number is not what `fstat` says about README. Open README, then call `fstat(fd, &st);`, and show `st.nlink`.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  exit(0);
  printf("%d names\n", st.nlink);
}
```

- Output: `""`
- Hint (output): The `printf` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### nlink + 1, link still wrong

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("about", "README");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink + 1);
  exit(0);
}
```

- Output: `"2 names\n"`
- Hint (without): Show `st.nlink` as `fstat` gives it, without adding to it: the program should show how many names the file really has.

### link with its names swapped

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("about", "README");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"1 names\n"`
- Hint (output): Output shows `1 names`: `link` failed, and gave back -1. Its first name should be a name that a file has already. Which of the two names does xv6 have?
- Again: Swap the two names: `link("README", "about");`.

### link after fstat

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  link("README", "about");
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"1 names\n"`
- Hint (output): Output shows `1 names`: the program counts the names with `fstat` before `link` gives the second one. Keep the `link` above the `fstat`.

### two links

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  link("README", "more");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"3 names\n"`
- Hint (output): README has 3 names now. Give it one new name, `about`, with one `link`.

### another new name

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "notes");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"2 names\n"`
- PASS (pass): README has a second name now, `about`, and `fstat` counted both.

### link to a name that exists

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "init");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"1 names\n"`
- Hint (output): Output shows `1 names`: `link` failed, and gave back -1. README comes first, as it should, so look at the new name: `link` fails when a file has that name already. Use a name that xv6 does not have, such as `about`.

### the number typed

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("2 names\n");
  exit(0);
}
```

- Output: `"2 names\n"`
- Hint (without): Keep `printf("%d names\n", st.nlink);`: the program should show the number that `fstat` gives.

### st.size in place of st.nlink

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.size);
  exit(0);
}
```

- Output: `"2059 names\n"`
- Hint (without): Keep `printf("%d names\n", st.nlink);` as it is: the program should show the number that `fstat` gives, straight from `st.nlink`.

### open of about

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("about", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"2 names\n"`
- PASS (pass): README has a second name now, `about`, and `fstat` counted both.

### unlink in place of link

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  unlink("README");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"0 names\n"`
- Hint (without): Keep the `link`: it should give README its second name.

### no stat.h

```c
#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Did not build. Line 9. Compiler: `workbench.c:9: error: initialization of incomplete type`
- Hint (build): `struct stat` is described in `kernel/stat.h`, and without it the compiler does not know what it holds. Keep `#include "kernel/stat.h"` above `#include "user/user.h"`.

### printf below exit(0)

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  exit(0);
  printf("%d names\n", st.nlink);
}
```

- Output: `""`
- Hint (output): The `printf` stands after `exit(0);`. Nothing after `exit` runs, because the process ends there. Put `exit(0);` back as the last line.

### nlink copied to k and changed

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  int k = st.nlink;
  k = 2;
  printf("%d names\n", k);
  exit(0);
}
```

- Output: `"2 names\n"`
- Hint (without): Keep `printf("%d names\n", st.nlink);` as it is: the program should show the number that `fstat` gives, straight from `st.nlink`.

### st . nlink = 2 with spaces

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  st . nlink = 2;
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"2 names\n"`
- Hint (without): Show `st.nlink` as `fstat` gives it, without changing it: the program should show how many names the file really has.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(1);
}
```

- Output: `"2 names\n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
```

- Did not build. Line 0. Compiler: `workbench.c:15: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"
#include "kernel/stat.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Output: `"2 names\n"`
- PASS (pass): README has a second name now, `about`, and `fstat` counted both.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "stdio.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  exit(0);
}
```

- Did not build. Line 3. Compiler: `workbench.c:3: unsupported header stdio.h. Use the xv6 headers, not the host C library.`
- Hint (build): This page has only the headers of xv6. Use the three `#include` lines of the program as it was.

### return 0 in place of exit(0)

```c
#include "kernel/types.h"
#include "kernel/stat.h"
#include "user/user.h"

int
main(void)
{
  link("README", "about");
  int fd = open("README", 0);
  struct stat st;
  fstat(fd, &st);
  printf("%d names\n", st.nlink);
  return 0;
}
```

- Output: `"2 names\n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

