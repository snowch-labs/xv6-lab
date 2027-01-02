<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  char *argv[] =
    {"echo", "hi", 0};
  if (fork() == 0) {
    open("out", O_WRONLY |
         O_CREATE | O_TRUNC);
    close(1);
    exec("echo", argv);
  }
  wait(0);
  char buf[20];
  int fd = open("out", O_RDONLY);
  int n = read(fd, buf, 20);
  printf("out: %d bytes\n", n);
  exit(0);
}
```

- Output: `"out: 0 bytes\n"` · The program ran to its end.

### the program to fix, unchanged

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(1);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `wc` waits for input from the keyboard, because its descriptor 0 is still the console. `close(1)` freed the number 1, so `open` gave `in` the number 1. Which number is a program’s input?
- Again: Change `close(1);` to `close(0);`, so that `open` gets the number 0.

### the answer

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### line 8 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: a character is missing here`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 10 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"0 0 0 \n"`
- Hint (without): Keep `"one two\n", 8` in the `write`: the check also runs your program with other words there.

### line 11 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### line 12 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Did not build. Line 15. Compiler: `workbench.c:15: error: 'argv' undeclared`
- Hint (build): Nothing in xv6 or in the program has the name `argv`. Check the spelling: small and large letters count.

### line 13 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:17: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 17 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:20: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 18 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### line 19 deleted

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
}
```

- Output: `"1 2 8 \n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

### line 8 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:9: error: expression expected before 'int'`
- Hint (build): A bracket is missing on this line. Count the `(` and the `)`.

### line 10 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"2 4 16 \n"`
- Hint (output): `wc` should count the one line that the program writes into `in`: 1 line, 2 words, 8 bytes. Does the program write it once, and does the child close 0, then open `in` with `O_RDONLY`, and then run `wc`, with descriptor 1 still the screen?

### line 11 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### line 12 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Did not build. Line 13. Compiler: `workbench.c:13: error: redeclaration of 'argv'`
- Hint (build): This line makes the variable `argv` again, but the program already has it. Make each variable once.

### line 13 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:22: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### line 17 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  }
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:19: error: identifier expected`
- Hint (build): There is a `}` too many. Each `}` closes one `{`.

### line 18 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### line 19 twice

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### lines 8 and 9 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
                O_WRONLY);
  int fd = open("in", O_CREATE |
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Did not build. Line 8. Compiler: `workbench.c:8: error: a character is missing here`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### lines 10 and 11 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  close(fd);
  write(fd, "one two\n", 8);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"0 0 0 \n"`
- Hint (output): `wc` counted nothing: the file was empty when `wc` read it. Write and close `in` before the `fork`, and give `wc` the file as descriptor 0.

### lines 11 and 12 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  char *argv[] = {"wc", 0};
  close(fd);
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### lines 12 and 13 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  if (fork() == 0) {
  char *argv[] = {"wc", 0};
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### lines 13 and 14 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
    close(0);
  if (fork() == 0) {
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- Hint (without): Output is right, but change descriptor 0 in the child, after `fork`, as the shell does: the parent’s own input stays the console.

### lines 17 and 18 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  wait(0);
  }
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### lines 18 and 19 swapped

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  exit(0);
  wait(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### close(1) as given

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(1);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `wc` waits for input from the keyboard, because its descriptor 0 is still the console. `close(1)` freed the number 1, so `open` gave `in` the number 1. Which number is a program’s input?
- Again: Change `close(1);` to `close(0);`, so that `open` gets the number 0.

### open before close(0)

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    open("in", O_RDONLY);
    close(0);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"wc: read error\n"`
- Hint (output): `wc` says `read error`: its descriptor 0 is closed. `open` comes before `close(0)`, so `open` gave `in` another number, and then `close(0)` left `wc` with no input. Close 0 first, then open the file.

### close(0) and close(1)

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    close(1);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `""`
- Hint (output): Output is empty: the child closes 1, so `wc` has nowhere to write its numbers. Close only 0, the input, and keep 1, the screen.

### no close at all

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `""` · End: The program was still running after 60 million steps of the simulated computer, so it was stopped.
- Hint (endless): The program did not end: `wc` waits for input from the keyboard, because its descriptor 0 is still the console. `open` gives the lowest number that is free. Close 0 in the child first, so that `open("in", O_RDONLY)` gets 0.

### dup of an opened file

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    int f = open("in", O_RDONLY);
    close(0);
    dup(f);
    close(f);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### opened for writing

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_WRONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"wc: read error\n"`
- Hint (output): `wc` says `read error`: it could not read its descriptor 0. Does the child close 0 and then open `in` with `O_RDONLY`, so that 0 is the file?

### the file not closed before the fork

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### printf of the numbers

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  printf("1 2 8 \n");
  exit(0);
}
```

- Output: `"1 2 8 \n1 2 8 \n"`
- Hint (without): Let `wc` show the numbers: they should come from `wc`, and not from a text that you write to Output.

### close(0) in the parent, before fork

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  close(0);
  if (fork() == 0) {
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- Hint (without): Output is right, but change descriptor 0 in the child, after `fork`, as the shell does: the parent’s own input stays the console.

### argv made in the child

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  if (fork() == 0) {
    char *argv[] = {"wc", 0};
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### close( 0 ) with spaces

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close( 0 );
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### echo in place of wc

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("echo", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `""`
- Hint (without): Keep `exec("wc", argv);` in the child: `wc` should count the file.

### exit(1) in place of exit(0)

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(1);
}
```

- Output: `"1 2 8 \n"`
- Hint (status): The program did not end as it should. Each process should end with `exit(0)`.

### no closing brace

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  
  wait(0);
  exit(0);
}
```

- Did not build. Line 0. Compiler: `workbench.c:21: error: expression expected before the end of the file`
- Hint (build): A `}` is missing. Each `{` needs a `}` to close it, and the last line of the program is a `}`.

### an include lost

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Output: `"1 2 8 \n"`
- PASS (pass): `wc` read the file as its input, because the child made descriptor 0 the file before `exec`, as the shell does for `<`.

### stdio.h in place of user.h

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "stdio.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  exit(0);
}
```

- Did not build. Line 3. Compiler: `workbench.c:3: unsupported header stdio.h. Use the xv6 headers, not the host C library.`
- Hint (build): This page has only the headers of xv6. Use the two `#include` lines of the example.

### return 0 in place of exit(0)

```c
#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

int
main(void)
{
  int fd = open("in", O_CREATE |
                O_WRONLY);
  write(fd, "one two\n", 8);
  close(fd);
  char *argv[] = {"wc", 0};
  if (fork() == 0) {
    close(0);
    open("in", O_RDONLY);
    exec("wc", argv);
  }
  wait(0);
  return 0;
}
```

- Output: `"1 2 8 \n"` · End: `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.
- Hint (crash): `main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.

