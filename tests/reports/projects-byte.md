<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

## Step 1: Onto the new stack

### the files that the step begins with

- Shown: `"hi~\na~ b~~\n"`
- Hint (run): Not right yet. No `exec:` line: the `~` of `hi~` was not seen. In the loop of `exec()` that copies each argument, after its `copyout()`, look at each byte of `argv[argc]`, the argument of this turn, and print for each `~`. [expects "exec: ~ at 0x0000000000003fe2\nhi~"]

### the answer

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"exec: ~ at 0x0000000000003fe2\nhi~\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~\n"`
- PASS: Done. The byte is on `echo`’s stack now, in its `argv`. Next, `echo` writes it into the pipe.

### kernel/exec.c: line 88 deleted

`kernel/exec.c`:

```diff
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"exec: ~ at 0x0000000000003fe2\nhi~\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~\n"`
- PASS: Done. The byte is on `echo`’s stack now, in its `argv`. Next, `echo` writes it into the pipe.

### kernel/exec.c: line 89 deleted

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"kernel/exec.c:89: error: 'k' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/exec.c:89)

### kernel/exec.c: line 90 deleted

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"exec: ~ at 0x0000000000003ff0\nexec: ~ at 0x0000000000003ff1\nexec: ~ at 0x0000000000003ff2\nexec: ~ at 0x0000000000003ff3\nexec: ~ at 0x0000000000003fe0\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fe2\nhi~\nexec: ~ at 0x0000000000003ff0\nexec: ~ at 0x0000000000003ff1\nexec: ~ at 0x0000000000003ff2\nexec: ~ at 0x0000000000003ff3\nexec: ~ at 0x0000000000003fe0\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd0\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~\n"`
- Hint (run): Not right yet. `hi~` has one `~`, but more than one line was printed. Print once for each byte that is `~`: one loop over the argument, with the test `argv[argc][k] == '~'`. [expects "exec: ~ at 0x0000000000003fe2\nhi~"]

### kernel/exec.c: line 91 deleted

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+                (void *)(sp + k));
```

- Shown: `"kernel/exec.c:91: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/exec.c:91)

### kernel/exec.c: line 92 deleted

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
```

- Shown: `"kernel/exec.c:92: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/exec.c:92)

### kernel/exec.c: line 88 twice

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"exec: ~ at 0x0000000000003fe2\nhi~\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~\n"`
- PASS: Done. The byte is on `echo`’s stack now, in its `argv`. Next, `echo` writes it into the pipe.

### kernel/exec.c: line 89 twice

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"exec: ~ at 0x0000000000003fe2\nexec: ~ at 0x0000000000003fe2\nexec: ~ at 0x0000000000003fe2\nhi~\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~\n"`
- Hint (run): Not right yet. `hi~` has one `~`, but more than one line was printed. Print once for each byte that is `~`: one loop over the argument, with the test `argv[argc][k] == '~'`. [expects "exec: ~ at 0x0000000000003fe2\nhi~"]

### kernel/exec.c: line 90 twice

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"exec: ~ at 0x0000000000003fe2\nhi~\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~\n"`
- PASS: Done. The byte is on `echo`’s stack now, in its `argv`. Next, `echo` writes it into the pipe.

### kernel/exec.c: line 91 twice

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"kernel/exec.c:93: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/exec.c:93)

### kernel/exec.c: line 92 twice

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
+                (void *)(sp + k));
```

- Shown: `"kernel/exec.c:93: error: 'k' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/exec.c:93)

### kernel/exec.c: lines 88 and 89 swapped

`kernel/exec.c`:

```diff
+     for(int k = 0; argv[argc][k]; k++)
+     // the byte ~ in this argument
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"exec: ~ at 0x0000000000003fe2\nhi~\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~\n"`
- PASS: Done. The byte is on `echo`’s stack now, in its `argv`. Next, `echo` writes it into the pipe.

### kernel/exec.c: lines 89 and 90 swapped

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+       if(argv[argc][k] == '~')
+     for(int k = 0; argv[argc][k]; k++)
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"kernel/exec.c:89: error: 'k' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/exec.c:89)

### kernel/exec.c: lines 90 and 91 swapped

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+         printf("exec: ~ at %p\n",
+       if(argv[argc][k] == '~')
+                (void *)(sp + k));
```

- Shown: `"kernel/exec.c:91: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/exec.c:91)

### kernel/exec.c: lines 91 and 92 swapped

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+                (void *)(sp + k));
+         printf("exec: ~ at %p\n",
```

- Shown: `"kernel/exec.c:91: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/exec.c:91)

### kernel/exec.c: lines 92 and 93 swapped

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"kernel/exec.c:92: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/exec.c:92)

### sp, not sp + k

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)sp);
```

- Shown: `"exec: ~ at 0x0000000000003fe0\nhi~\nexec: ~ at 0x0000000000003fe0\nexec: ~ at 0x0000000000003fd0\nexec: ~ at 0x0000000000003fd0\na~ b~~\n"`
- Hint (run): Not right yet. 0x3fe0 is where `hi~` starts, not where its `~` is. The `~` is byte 2 of the argument: print `sp + k`, with the place `k` of the byte. [expects "exec: ~ at 0x0000000000003fe2\nhi~"]

### the loop before sp moves down

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"exec: ~ at 0x0000000000003ff2\nhi~\nexec: ~ at 0x0000000000003ff1\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fe2\na~ b~~\n"`
- Hint (run): Not right yet. 0x3ff2 is above the argument: the line was printed before `sp` moved down for `hi~`. Look at the bytes after the `copyout()` of this argument, when `sp` is where it went. [expects "exec: ~ at 0x0000000000003fe2\nhi~"]

### the loop stops at the first ~

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~'){
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
+         break;
+       }
```

- Shown: `"exec: ~ at 0x0000000000003fe2\nhi~\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\na~ b~~\n"`
- Hint (run): Not right yet. `a~ b~~` has three `~`, and fewer lines were printed. Look at every byte of every argument, to its end, in the loop that copies each argument, and do not stop at the first `~`. [expects "exec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~"]

### argv[0] in place of argv[argc]

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[0][k]; k++)
+       if(argv[0][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"hi~\na~ b~~\n"`
- Hint (run): Not right yet. No `exec:` line: the `~` of `hi~` was not seen. In the loop of `exec()` that copies each argument, after its `copyout()`, look at each byte of `argv[argc]`, the argument of this turn, and print for each `~`. [expects "exec: ~ at 0x0000000000003fe2\nhi~"]

### the address with %d

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %d\n",
+                (int)(sp + k));
```

- Shown: `"exec: ~ at 16354\nhi~\nexec: ~ at 16353\nexec: ~ at 16337\nexec: ~ at 16338\na~ b~~\n"`
- Hint (run): Not right yet. The address is not printed as an address. Print it with `%p`, which writes `0x` and 16 hex digits: `printf("exec: ~ at %p\n", (void *)(sp + k));`. [expects "exec: ~ at 0x0000000000003fe2\nhi~"]

### the address with %x

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; argv[argc][k]; k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %x\n",
+                (int)(sp + k));
```

- Shown: `"exec: ~ at 3fe2\nhi~\nexec: ~ at 3fe1\nexec: ~ at 3fd1\nexec: ~ at 3fd2\na~ b~~\n"`
- Hint (run): Not right yet. The address is not printed as an address. Print it with `%p`, which writes `0x` and 16 hex digits: `printf("exec: ~ at %p\n", (void *)(sp + k));`. [expects "exec: ~ at 0x0000000000003fe2\nhi~"]

### right: a while loop and a pointer

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     char *s = argv[argc];
+     while(*s){
+       if(*s == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + (s - argv[argc])));
+       s++;
+     }
```

- Shown: `"exec: ~ at 0x0000000000003fe2\nhi~\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~\n"`
- PASS: Done. The byte is on `echo`’s stack now, in its `argv`. Next, `echo` writes it into the pipe.

### right: the loop to strlen()

`kernel/exec.c`:

```diff
+     // the byte ~ in this argument
+     for(int k = 0; k < strlen(argv[argc]); k++)
+       if(argv[argc][k] == '~')
+         printf("exec: ~ at %p\n",
+                (void *)(sp + k));
```

- Shown: `"exec: ~ at 0x0000000000003fe2\nhi~\nexec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~\n"`
- PASS: Done. The byte is on `echo`’s stack now, in its `argv`. Next, `echo` writes it into the pipe.

### only the last argument, after the loop

`kernel/exec.c`:

```diff
+   for(int k = 0; argv[argc-1][k]; k++)
+     if(argv[argc-1][k] == '~')
+       printf("exec: ~ at %p\n",
+              (void *)(sp + k));
```

- Shown: `"exec: ~ at 0x0000000000003fe2\nhi~\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~\n"`
- Hint (run): Not right yet. `a~ b~~` has three `~`, and fewer lines were printed. Look at every byte of every argument, to its end, in the loop that copies each argument, and do not stop at the first `~`. [expects "exec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~"]

## Step 2: Through the pipe

### the files that the step begins with

- Shown: `"exec: ~ at 0x0000000000003fe2\nhi~\nread 521\n"`
- Hint (run): Not right yet. No `pipe:` line: the `~` went through the pipe unseen. Print in `pipewrite()`, as the byte goes into `pi->data`, and in `piperead()`, as it comes out. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~"]

### the answer

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~\npipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 8\nread 521\n"`
- PASS: Done. The byte went from `echo` to `cat` through the pipe’s buffer. Next, `cat` writes it into a file.

### kernel/pipe.c: line 95 deleted

`kernel/pipe.c`:

```diff
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 0\npipe: pid 4 puts ~ at 1\npipe: pid 4 puts ~ at 2\npipe: pid 4 puts ~ at 3\npipe: pid 5 takes ~ from 2\nhi~\npipe: pid 6 puts ~ at 0\npipe: pid 6 puts ~ at 1\npipe: pid 6 puts ~ at 2\npipe: pid 6 puts ~ at 3\npipe: pid 6 puts ~ at 4\npipe: pid 6 puts ~ at 5\npipe: pid 6 puts ~ at 6\npipe: pid 6 puts ~ at 7\npipe: pid 6 puts ~ at 8\npipe: pid 6 puts ~ at 9\npipe: pid 6 puts ~ at 10\npipe: pid 6 puts ~ at 11\npipe: pid 6 puts ~ at 12\npipe: pid 6 puts ~ at 13\npipe: pid 6 puts ~ at 14\npipe: pid 6 puts ~ at 15\npipe: pid 6 puts ~ at 16\npipe: pid 6 puts ~ at 17\npip…"`
- Hint (run): Not right yet. `hi~` has one `~`, but more than one line was printed for it. In each function, test the byte before you print, and print only for a `~`, once. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~"]

### kernel/pipe.c: line 96 deleted

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:96: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:96)

### kernel/pipe.c: line 97 deleted

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:97: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:97)

### kernel/pipe.c: line 126 deleted

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 0\npipe: pid 5 takes ~ from 1\npipe: pid 5 takes ~ from 2\npipe: pid 5 takes ~ from 3\nhi~\npipe: pid 7 takes ~ from 0\npipe: pid 7 takes ~ from 1\npipe: pid 7 takes ~ from 2\npipe: pid 7 takes ~ from 3\npipe: pid 7 takes ~ from 4\npipe: pid 7 takes ~ from 5\npipe: pid 7 takes ~ from 6\npipe: pid 7 takes ~ from 7\npipe: pid 7 takes ~ from 8\npipe: pid 7 takes ~ from 9\npipe: pid 7 takes ~ from 10\npipe: pid 7 takes ~ from 11\npipe: pid 7 takes ~ from 12\npipe: pid 7 takes ~ from 13\npipe: pid 7 takes ~ from 14\npipe: pid 7 takes ~ from…"`
- Hint (run): Not right yet. `hi~` has one `~`, but more than one line was printed for it. In each function, test the byte before you print, and print only for a `~`, once. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~"]

### kernel/pipe.c: line 127 deleted

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:127: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:127)

### kernel/pipe.c: line 128 deleted

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
```

- Shown: `"kernel/pipe.c:128: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:128)

### kernel/pipe.c: line 95 twice

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~\npipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 8\nread 521\n"`
- PASS: Done. The byte went from `echo` to `cat` through the pipe’s buffer. Next, `cat` writes it into a file.

### kernel/pipe.c: line 96 twice

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:98: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:98)

### kernel/pipe.c: line 97 twice

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:98: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:98)

### kernel/pipe.c: line 126 twice

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~\npipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 8\nread 521\n"`
- PASS: Done. The byte went from `echo` to `cat` through the pipe’s buffer. Next, `cat` writes it into a file.

### kernel/pipe.c: line 127 twice

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:129: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:129)

### kernel/pipe.c: line 128 twice

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:129: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:129)

### kernel/pipe.c: lines 95 and 96 swapped

`kernel/pipe.c`:

```diff
+         printf("pipe: pid %d puts ~ at %d\n",
+       if(ch == '~')
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:96: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:96)

### kernel/pipe.c: lines 96 and 97 swapped

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+                pr->pid, pi->nwrite % PIPESIZE);
+         printf("pipe: pid %d puts ~ at %d\n",
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:96: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:96)

### kernel/pipe.c: lines 97 and 98 swapped

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:97: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:97)

### kernel/pipe.c: lines 126 and 127 swapped

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+       printf("pipe: pid %d takes ~ from %d\n",
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:127: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:127)

### kernel/pipe.c: lines 127 and 128 swapped

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+              pr->pid, pi->nread % PIPESIZE);
+       printf("pipe: pid %d takes ~ from %d\n",
```

- Shown: `"kernel/pipe.c:127: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:127)

### kernel/pipe.c: lines 128 and 129 swapped

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"kernel/pipe.c:128: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/pipe.c:128)

### the place after nwrite++

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 3\npipe: pid 5 takes ~ from 2\nhi~\npipe: pid 6 puts ~ at 9\npipe: pid 7 takes ~ from 8\nread 521\n"`
- Hint (run): Not right yet. `at 3` is the place after the `~`: the line was printed after `nwrite++`. Print `pi->nwrite % PIPESIZE` before the line that stores the byte, or `(pi->nwrite - 1) % PIPESIZE` after it. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~"]

### the place after nread++

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(ch == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 3\nhi~\npipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 9\nread 521\n"`
- Hint (run): Not right yet. `from 3` is the place after the `~`: the line was printed after `nread++`. Print `pi->nread % PIPESIZE` before `nread` moves on, or `(pi->nread - 1) % PIPESIZE` after it. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~"]

### nwrite without % PIPESIZE

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~\npipe: pid 6 puts ~ at 520\npipe: pid 7 takes ~ from 8\nread 521\n"`
- Hint (run): Not right yet. `at 520`: that is how many bytes went in before the `~`, not its place. The buffer has 512 places, and goes round: the place is the count modulo 512, `pi->nwrite % PIPESIZE`. [expects "pipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 8\nread 521"]

### nread without % PIPESIZE

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~\npipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 520\nread 521\n"`
- Hint (run): Not right yet. `from 520`: that is how many bytes came out before the `~`, not its place. The buffer has 512 places, and goes round: the place is the count modulo 512, `pi->nread % PIPESIZE`. [expects "pipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 8\nread 521"]

### the two words swapped: puts in piperead()

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d takes ~ from %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d puts ~ at %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 takes ~ from 2\npipe: pid 5 puts ~ at 2\nhi~\npipe: pid 6 takes ~ from 8\npipe: pid 7 puts ~ at 8\nread 521\n"`
- Hint (run): Not right yet. The first `pipe:` line should be the one of `pipewrite()`: `echo`, process 4, puts the `~` in before `cat` can take it. Is the `puts` line in `pipewrite()`, and the `takes` line in `piperead()`? [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~"]

### the place before the store, by i

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, i);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~\npipe: pid 6 puts ~ at 520\npipe: pid 7 takes ~ from 8\nread 521\n"`
- Hint (run): Not right yet. `at 520`: that is how many bytes went in before the `~`, not its place. The buffer has 512 places, and goes round: the place is the count modulo 512, `pi->nwrite % PIPESIZE`. [expects "pipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 8\nread 521"]

### right: piperead() looks at ch after it, with nread - 1

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(ch == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, (pi->nread - 1) % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~\npipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 8\nread 521\n"`
- PASS: Done. The byte went from `echo` to `cat` through the pipe’s buffer. Next, `cat` writes it into a file.

### right: myproc() in place of pr

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                myproc()->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, pi->nread % PIPESIZE);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~\npipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 8\nread 521\n"`
- PASS: Done. The byte went from `echo` to `cat` through the pipe’s buffer. Next, `cat` writes it into a file.

### piperead() prints i, its place in the reader's buffer

`kernel/pipe.c`:

```diff
+       if(ch == '~')
+         printf("pipe: pid %d puts ~ at %d\n",
+                pr->pid, pi->nwrite % PIPESIZE);
+     if(pi->data[pi->nread % PIPESIZE] == '~')
+       printf("pipe: pid %d takes ~ from %d\n",
+              pr->pid, i);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~\npipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 2\nread 521\n"`
- Hint (run): Not right yet. The `~` went in at place 8, so it comes out from place 8. `wrap`’s reader takes 7 bytes at a time: the place in the pipe’s buffer is not the place in the reader’s own buffer, `i`. Print `pi->nread % PIPESIZE`. [expects "pipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 8\nread 521"]

## Step 3: Into a block of a file

### the files that the step begins with

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\n"`
- Hint (run): Not right yet. No `file:` line: the `~` went into the file unseen. In the loop of `writei()`, after `either_copyin()` has copied the bytes into the block’s buffer, look at each of the `m` bytes at `bp->data[off % BSIZE + k]`, and print for each `~`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2"]

### the answer

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nfile: offset 1030, block 275, byte 6\n"`
- PASS: Done. The byte is in a block of the file, in the cache. Next, the log takes it to the disk.

### kernel/fs.c: line 509 deleted

`kernel/fs.c`:

```diff
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nfile: offset 1030, block 275, byte 6\n"`
- PASS: Done. The byte is in a block of the file, in the cache. Next, the log takes it to the disk.

### kernel/fs.c: line 510 deleted

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"kernel/fs.c:510: error: 'k' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:510)

### kernel/fs.c: line 511 deleted

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"kernel/fs.c:518: error: declaration expected"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:518)

### kernel/fs.c: line 512 deleted

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"kernel/fs.c:512: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:512)

### kernel/fs.c: line 513 deleted

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
```

- Shown: `"kernel/fs.c:513: error: expression expected before '}'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:513)

### kernel/fs.c: line 509 twice

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nfile: offset 1030, block 275, byte 6\n"`
- PASS: Done. The byte is in a block of the file, in the cache. Next, the log takes it to the disk.

### kernel/fs.c: line 510 twice

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nfile: offset 2, block 273, byte 2\nfile: offset 2, block 273, byte 2\nfile: offset 2, block 273, byte 2\nfile: offset 1030, block 275, byte 6\nfile: offset 1030, block 275, byte 6\nfile: offset 1030, block 275, byte 6\nfile: offset 1030, block 275, byte 6\nfile: offset 1030, block 275, byte 6\n"`
- Hint (run): Not right yet. `hi~` has one `~`, but more than one `file:` line was printed. Print once for each byte that is `~`, in one loop over the `m` bytes of this turn. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2"]

### kernel/fs.c: line 511 twice

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"kernel/fs.c:535: error: cannot use local functions"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:535)

### kernel/fs.c: line 512 twice

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"kernel/fs.c:514: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:514)

### kernel/fs.c: line 513 twice

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"kernel/fs.c:514: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:514)

### kernel/fs.c: lines 509 and 510 swapped

`kernel/fs.c`:

```diff
+     for(int k = 0; k < m; k++)
+     // the byte ~ in what was copied
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nfile: offset 1030, block 275, byte 6\n"`
- PASS: Done. The byte is in a block of the file, in the cache. Next, the log takes it to the disk.

### kernel/fs.c: lines 510 and 511 swapped

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+       if(bp->data[off % BSIZE + k] == '~'){
+     for(int k = 0; k < m; k++)
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"kernel/fs.c:510: error: 'k' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:510)

### kernel/fs.c: lines 511 and 512 swapped

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+         printf("file: offset %d, block %d, byte %d\n",
+       if(bp->data[off % BSIZE + k] == '~'){
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"kernel/fs.c:512: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:512)

### kernel/fs.c: lines 512 and 513 swapped

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+                off + k, bp->blockno, off % BSIZE + k);
+         printf("file: offset %d, block %d, byte %d\n",
```

- Shown: `"kernel/fs.c:512: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:512)

### kernel/fs.c: lines 513 and 514 swapped

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"kernel/fs.c:513: error: expression expected before '}'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:513)

### the place in the block as the offset

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off % BSIZE + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nfile: offset 6, block 275, byte 6\n"`
- Hint (run): Not right yet. The offset is the `~`’s place in the whole file, and `big` wrote 1030 bytes before it. That is `off + k`: `off` is the offset in the file where this turn of the loop writes. [expects "file: offset 1030, block 275, byte 6"]

### the offset by tot

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                tot + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nfile: offset 4, block 275, byte 6\n"`
- Hint (run): Not right yet. The offset is the `~`’s place in the whole file, and `big` wrote 1030 bytes before it. That is `off + k`: `off` is the offset in the file where this turn of the loop writes. [expects "file: offset 1030, block 275, byte 6"]

### the place in the block by off + k

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nfile: offset 1030, block 275, byte 1030\n"`
- Hint (run): Not right yet. A block holds 1024 bytes, so no byte of a block is at place 1030. The place in the block is the offset modulo the block’s size: `off % BSIZE + k`. [expects "file: offset 1030, block 275, byte 6"]

### the place in the block by k

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nfile: offset 1030, block 275, byte 4\n"`
- Hint (run): Not right yet. The `~` is at offset 1030 of the file, in its second block, at place 1030 − 1024 = 6. The second `write` of `big` starts at offset 1026, in the middle of the block: the bytes of this turn are at `off % BSIZE` in the block, so the `~` is at `off % BSIZE + k`. [expects "file: offset 1030, block 275, byte 6"]

### the loop before either_copyin()

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\n"`
- Hint (run): Not right yet. No `file:` line: the `~` went into the file unseen. In the loop of `writei()`, after `either_copyin()` has copied the bytes into the block’s buffer, look at each of the `m` bytes at `bp->data[off % BSIZE + k]`, and print for each `~`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2"]

### the loop from the start of the buffer

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\n"`
- Hint (run): Not right yet. No `file:` line for `big`: its `~` was not seen. Its second `write` starts at offset 1026, at place 2 of the block, so the bytes of that turn are at `bp->data[off % BSIZE + k]`, not at the start of the buffer. [expects "file: offset 1030, block 275, byte 6"]

### the block by bmap() of the offset

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bmap(ip, off), off % BSIZE + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\npanic: bmap: out of range\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in `bmap()`: it was asked for a block far past the end of the file. `bmap(ip, bn)` takes the number of a block in the file, `off / BSIZE`, not an offset. And you need not call it: `bp->blockno` is the number of the block that `writei()` has just filled.

### right: the bytes read from src

`kernel/fs.c`:

```diff
+     // the byte ~ in what was copied
+     for(int k = 0; k < m; k++)
+       if((bp->data + (off % BSIZE))[k] == '~'){
+         printf("file: offset %d, block %d, byte %d\n",
+                off + k, bp->blockno, off % BSIZE + k);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nfile: offset 1030, block 275, byte 6\n"`
- PASS: Done. The byte is in a block of the file, in the cache. Next, the log takes it to the disk.

## Step 4: Through the log

### the files that the step begins with

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- Hint (run): Not right yet. No `log:` line: the log does not know which block holds the `~`. In `writei()`, where you print the `file:` line, also keep the block’s number: `markblock = bp->blockno;`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

### the answer

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- PASS: Done. The byte went into the log and home, and a power cut at either point left the file whole. Last, it comes back.

### kernel/fs.c: line 514 deleted

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- Hint (run): Not right yet. No `log:` line: the log does not know which block holds the `~`. In `writei()`, where you print the `file:` line, also keep the block’s number: `markblock = bp->blockno;`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

### kernel/fs.c: line 514 twice

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- PASS: Done. The byte went into the log and home, and a power cut at either point left the file whole. Last, it comes back.

### kernel/fs.c: lines 514 and 515 swapped

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\nlog: block 46 to log block 4\nlog: log block 4 to block 46\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\nlog: block 46 to log block 4\nlog: log block 4 to block 46\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nlog: block 46 to log block 4\nlog: log block 4 to block 46\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset …"`
- Hint (run): Not right yet. A `log:` line names a block that does not hold the `~`: the transaction has others too, such as the bitmap and the inode’s block, and so have the transactions that made the file. Print only when `log.lh.block[tail] == markblock`, and keep `markblock` in `writei()` only where you print the `~`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

### kernel/log.c: line 79 deleted

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\nlog: log block 3 to block 0\nlog: log block 4 to block 0\nlog: log block 5 to block 0\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 3 to block 256\nlog: log block 4 to block 256\nlog: log block 5 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\nlog: log block 3 to block 256\nlog: log block 4 to block 256\nlog: log block 5 to block 256\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nlog: log block 3 to block 0\nlog: l…"`
- Hint (run): Not right yet. A `log:` line names a block that does not hold the `~`: the transaction has others too, such as the bitmap and the inode’s block, and so have the transactions that made the file. Print only when `log.lh.block[tail] == markblock`, and keep `markblock` in `writei()` only where you print the `~`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

### kernel/log.c: line 80 deleted

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:80: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:80)

### kernel/log.c: line 81 deleted

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:81: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:81)

### kernel/log.c: line 192 deleted

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\nlog: block 0 to log block 3\nlog: block 0 to log block 4\nlog: block 0 to log block 5\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 3\nlog: block 256 to log block 4\nlog: block 256 to log block 5\nlog: log block 4 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\nlog: block 256 to log block 3\nlog: block 256 to log block 4\nlog: block 256 to log block 5\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 3\n\nxv6 kernel is booting\n\ninit: starting sh\nlog:…"`
- Hint (run): Not right yet. A `log:` line names a block that does not hold the `~`: the transaction has others too, such as the bitmap and the inode’s block, and so have the transactions that made the file. Print only when `log.lh.block[tail] == markblock`, and keep `markblock` in `writei()` only where you print the `~`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

### kernel/log.c: line 193 deleted

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:193: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:193)

### kernel/log.c: line 194 deleted

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
```

- Shown: `"kernel/log.c:194: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:194)

### kernel/log.c: line 79 twice

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- PASS: Done. The byte went into the log and home, and a power cut at either point left the file whole. Last, it comes back.

### kernel/log.c: line 80 twice

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:82: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:82)

### kernel/log.c: line 81 twice

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:82: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:82)

### kernel/log.c: line 192 twice

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- PASS: Done. The byte went into the log and home, and a power cut at either point left the file whole. Last, it comes back.

### kernel/log.c: line 193 twice

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:195: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:195)

### kernel/log.c: line 194 twice

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:195: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:195)

### kernel/log.c: lines 79 and 80 swapped

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+       printf("log: log block %d to block %d\n",
+     if(log.lh.block[tail] == markblock)
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:80: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:80)

### kernel/log.c: lines 80 and 81 swapped

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+              log.start+tail+1, markblock);
+       printf("log: log block %d to block %d\n",
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:80: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:80)

### kernel/log.c: lines 81 and 82 swapped

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:81: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:81)

### kernel/log.c: lines 192 and 193 swapped

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+       printf("log: block %d to log block %d\n",
+     if(log.lh.block[tail] == markblock)
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:193: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:193)

### kernel/log.c: lines 193 and 194 swapped

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+              markblock, log.start+tail+1);
+       printf("log: block %d to log block %d\n",
```

- Shown: `"kernel/log.c:193: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:193)

### kernel/log.c: lines 194 and 195 swapped

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"kernel/log.c:194: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/log.c:194)

### the log line before bwrite(to)

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- Hint (run): Not right yet. The power went off as the kernel began to write our block into the log, yet the line says it is there. Print after `bwrite(to)` in `write_log()`: only then does the disk have the block. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2"]

### the home line before bwrite(dbuf)

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 4\nlog: log block 4 to block 257\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- Hint (run): Not right yet. The power went off as the kernel began to write our block home, yet the line says it is there. Print after `bwrite(dbuf)` in `install_trans()`: only then does the disk have the block. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 4"]

### every block printed

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     printf("log: log block %d to block %d\n",
+            log.start+tail+1, log.lh.block[tail]);
+     printf("log: block %d to log block %d\n",
+            log.lh.block[tail], log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\nlog: block 33 to log block 3\nlog: block 46 to log block 4\nlog: block 32 to log block 5\nlog: log block 3 to block 33\nlog: log block 4 to block 46\nlog: log block 5 to block 32\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 45 to log block 3\nlog: block 256 to log block 4\nlog: block 33 to log block 5\nlog: log block 3 to block 45\nlog: log block 4 to block 256\nlog: log block 5 to block 33\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\nlog: block 33 to log block 3\nlog: block 46 to log block 4\nlog: block 32 to log bl…"`
- Hint (run): Not right yet. A `log:` line names a block that does not hold the `~`: the transaction has others too, such as the bitmap and the inode’s block, and so have the transactions that made the file. Print only when `log.lh.block[tail] == markblock`, and keep `markblock` in `writei()` only where you print the `~`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

### the log block as log.start + tail

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 3\nlog: log block 3 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 3\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- Hint (run): Not right yet. `log block 3` is the first block of the log, and block 256 is the second of its transaction. Block `log.start` holds the header, so the block for place `tail` is `log.start + tail + 1`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

### markblock kept for every block that writei() fills

`kernel/fs.c`:

```diff
+     markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\nlog: block 46 to log block 4\nlog: log block 4 to block 46\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\nlog: block 46 to log block 4\nlog: log block 4 to block 46\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nlog: block 46 to log block 4\nlog: log block 4 to block 46\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset …"`
- Hint (run): Not right yet. A `log:` line names a block that does not hold the `~`: the transaction has others too, such as the bitmap and the inode’s block, and so have the transactions that made the file. Print only when `log.lh.block[tail] == markblock`, and keep `markblock` in `writei()` only where you print the `~`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

### the home line only in a replay

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(recovering && log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- Hint (run): Not right yet. The `home` line is missing. Print it in `install_trans()`, after `bwrite(dbuf)`, for the block whose number is `markblock`, whether or not xv6 is replaying the log. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

### markblock kept as the offset's block number

`kernel/fs.c`:

```diff
+         markblock = off / BSIZE;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- Hint (run): Not right yet. No `log:` line. `log.lh.block[]` holds the numbers of blocks on the disk, such as 256, so `markblock` must hold one too: `markblock = bp->blockno;`, the block that `writei()` has just filled. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

### right: the test as markblock == the block

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(markblock == log.lh.block[tail])
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- PASS: Done. The byte went into the log and home, and a power cut at either point left the file whole. Last, it comes back.

### the values swapped in write_log()

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              log.start+tail+1, markblock);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              log.start+tail+1, markblock);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 4 to log block 256\nlog: log block 4 to block 256\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 4 to log block 257\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- Hint (run): Not right yet. The two numbers of a `log:` line are swapped: block 256 holds the `~`, and log block 4 is where it goes in the log. Give `printf` its values in the order of the line: `log: block 256 to log block 4`, then `log: log block 4 to block 256`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

### the values swapped in install_trans()

`kernel/fs.c`:

```diff
+         markblock = bp->blockno;
```

`kernel/log.c`:

```diff
+     if(log.lh.block[tail] == markblock)
+       printf("log: log block %d to block %d\n",
+              markblock, log.start+tail+1);
+     if(log.lh.block[tail] == markblock)
+       printf("log: block %d to log block %d\n",
+              markblock, log.start+tail+1);
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 256 to block 4\nexec: ~ at 0x0000000000003fe2\npipe: pid 7 puts ~ at 2\npipe: pid 8 takes ~ from 2\nfile: offset 2, block 257, byte 2\n\nxv6 kernel is booting\n\ninit: starting sh\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 257, byte 2\nlog: block 257 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\n"`
- Hint (run): Not right yet. The two numbers of a `log:` line are swapped: block 256 holds the `~`, and log block 4 is where it goes in the log. Give `printf` its values in the order of the line: `log: block 256 to log block 4`, then `log: log block 4 to block 256`. [expects "exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 256, byte 2\nlog: block 256 to log block 4\nlog: log block 4 to block 256"]

## Step 5: Back from the disk

### the files that the step begins with

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block 276\n~\n"`
- Hint (run): Not right yet. No `back:` line: the `~` went back to `cat` unseen. In the loop of `readi()`, before `either_copyout()`, look at the `m` bytes at `bp->data[off % BSIZE + k]` when `user_dst` is 1, and print for each `~`. [expects "back: block 273, byte 2, cache\nhi~"]

### the answer

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block…"`
- PASS: Done. The byte went from `echo`’s stack through the pipe, a block of the file and the log to the disk, and came back to `cat`, from the cache or from the disk.

### kernel/fs.c: line 469 deleted

`kernel/fs.c`:

```diff
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block…"`
- PASS: Done. The byte went from `echo`’s stack through the pipe, a block of the file and the log to the disk, and came back to `cat`, from the cache or from the disk.

### kernel/fs.c: line 470 deleted

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"kernel/fs.c:470: error: 'k' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:470)

### kernel/fs.c: line 471 deleted

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 0, cache\nback: block 273, byte 1, cache\nback: block 273, byte 2, cache\nback: block 273, byte 3, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 0, disk\nback: block 273, byte 1, disk\nback: block 273, byte 2, disk\nback: block 273, byte 3, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 t…"`
- Hint (run): Not right yet. `f` has one `~`, but more than one line was printed. Print once for each byte that is `~`, in one loop over the `m` bytes of this turn. [expects "back: block 273, byte 2, cache\nhi~"]

### kernel/fs.c: line 472 deleted

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"kernel/fs.c:473: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:473)

### kernel/fs.c: line 473 deleted

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block -2147367194, byte 2, (null)\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block -2147367199, byte 2, (null)\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block -2147367194, byte 2, (null)\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block…"`
- Hint (run): Not right yet. Block 273 holds the `~`, as step 3 showed. Print `bp->blockno`, the block of the buffer that `readi()` copies from. [expects "back: block 273, byte 2, cache\nhi~"]

### kernel/fs.c: line 474 deleted

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"kernel/fs.c:474: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:474)

### kernel/fs.c: line 469 twice

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block…"`
- PASS: Done. The byte went from `echo`’s stack through the pipe, a block of the file and the log to the disk, and came back to `cat`, from the cache or from the disk.

### kernel/fs.c: line 470 twice

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nback: block 273, byte 2, cache\nback: block 273, byte 2, cache\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nback: block 273, byte 2, disk\nback: block 273, byte 2, disk\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 t…"`
- Hint (run): Not right yet. `f` has one `~`, but more than one line was printed. Print once for each byte that is `~`, in one loop over the `m` bytes of this turn. [expects "back: block 273, byte 2, cache\nhi~"]

### kernel/fs.c: line 471 twice

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block…"`
- PASS: Done. The byte went from `echo`’s stack through the pipe, a block of the file and the log to the disk, and came back to `cat`, from the cache or from the disk.

### kernel/fs.c: line 472 twice

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"kernel/fs.c:475: error: ',' expected (got ';')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:475)

### kernel/fs.c: line 473 twice

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, panic: acquire\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, panic: acquire\n"`
- Hint (panic): The kernel stopped with a panic. The kernel stopped in the middle of the `back:` line, where `%s` stands: `printf` took a number for the address of a string. Give `printf` one value for each `%`, in order: `bp->blockno`, `off % BSIZE + k`, then the word, `"disk"` or `"cache"`.

### kernel/fs.c: line 474 twice

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"kernel/fs.c:475: error: ';' expected (got ')')"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:475)

### kernel/fs.c: lines 469 and 470 swapped

`kernel/fs.c`:

```diff
+     for(int k = 0; user_dst && k < m; k++)
+     // the byte ~, copied to a process
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block…"`
- PASS: Done. The byte went from `echo`’s stack through the pipe, a block of the file and the log to the disk, and came back to `cat`, from the cache or from the disk.

### kernel/fs.c: lines 470 and 471 swapped

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+       if(bp->data[off % BSIZE + k] == '~')
+     for(int k = 0; user_dst && k < m; k++)
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"kernel/fs.c:470: error: 'k' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:470)

### kernel/fs.c: lines 471 and 472 swapped

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+         printf("back: block %d, byte %d, %s\n",
+       if(bp->data[off % BSIZE + k] == '~')
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"kernel/fs.c:472: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:472)

### kernel/fs.c: lines 472 and 473 swapped

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+                bp->blockno, off % BSIZE + k,
+         printf("back: block %d, byte %d, %s\n",
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block -2147367194, byte 2, (null)\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block -2147367199, byte 2, (null)\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block -2147367194, byte 2, (null)\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block…"`
- Hint (run): Not right yet. Block 273 holds the `~`, as step 3 showed. Print `bp->blockno`, the block of the buffer that `readi()` copies from. [expects "back: block 273, byte 2, cache\nhi~"]

### kernel/fs.c: lines 473 and 474 swapped

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->fromdisk ? "disk" : "cache");
+                bp->blockno, off % BSIZE + k,
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"kernel/fs.c:474: error: 'k' undeclared"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:474)

### kernel/fs.c: lines 474 and 475 swapped

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"kernel/fs.c:474: error: expression expected before 'if'"`
- Hint (kernel, general): The kernel did not build. The compiler names the file and the line. Read its words below, and look at that line. (goes to kernel/fs.c:474)

### kernel/bio.c: line 98 deleted

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, disk\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, disk\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block 2…"`
- Hint (run): Not right yet. The first `cat f` should find block 273 in the cache, and it says `disk`. A buffer keeps `fromdisk` from the last time it was set, and block 273 was read from the disk once: `bmap()` cleared the new block with `bzero()`, which reads it first. In `bread()`, set `fromdisk` to 0 when the cache has the block, and to 1 when it reads it. [expects "back: block 273, byte 2, cache\nhi~"]

### kernel/bio.c: line 102 deleted

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, cache\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to bloc…"`
- Hint (run): Not right yet. After the reboot the cache is empty, so `bread()` read block 273 from the disk, yet the line says `cache`. Does `bread()` set `b->fromdisk = 1;` inside `if(!b->valid)`, where it reads the block with `virtio_disk_rw()`, with nothing setting it back to 0 after? And does `readi()` choose the word by `bp->fromdisk`? [expects "back: block 273, byte 2, disk\nhi~"]

### kernel/bio.c: line 98 twice

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block…"`
- PASS: Done. The byte went from `echo`’s stack through the pipe, a block of the file and the log to the disk, and came back to `cat`, from the cache or from the disk.

### kernel/bio.c: line 102 twice

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block…"`
- PASS: Done. The byte went from `echo`’s stack through the pipe, a block of the file and the log to the disk, and came back to `cat`, from the cache or from the disk.

### kernel/bio.c: lines 98 and 99 swapped

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, disk\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, disk\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block 2…"`
- Hint (run): Not right yet. The first `cat f` should find block 273 in the cache: the commit wrote it to the disk, and kept its buffer. `bread()` must set `fromdisk` to 0 whenever the cache has the block, outside `if(!b->valid)` or in an `else`, and to 1 only inside it, where it reads from the disk. And `readi()` must print `disk` when `fromdisk` is 1, and `cache` when it is 0. [expects "back: block 273, byte 2, cache\nhi~"]

### kernel/bio.c: lines 102 and 103 swapped

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, disk\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, disk\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block 2…"`
- Hint (run): Not right yet. The first `cat f` should find block 273 in the cache: the commit wrote it to the disk, and kept its buffer. `bread()` must set `fromdisk` to 0 whenever the cache has the block, outside `if(!b->valid)` or in an `else`, and to 1 only inside it, where it reads from the disk. And `readi()` must print `disk` when `fromdisk` is 1, and `cache` when it is 0. [expects "back: block 273, byte 2, cache\nhi~"]

### fromdisk never set back to 0

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, disk\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, disk\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block 2…"`
- Hint (run): Not right yet. The first `cat f` should find block 273 in the cache, and it says `disk`. A buffer keeps `fromdisk` from the last time it was set, and block 273 was read from the disk once: `bmap()` cleared the new block with `bzero()`, which reads it first. In `bread()`, set `fromdisk` to 0 when the cache has the block, and to 1 when it reads it. [expects "back: block 273, byte 2, cache\nhi~"]

### fromdisk never set to 1

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, cache\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to bloc…"`
- Hint (run): Not right yet. After the reboot the cache is empty, so `bread()` read block 273 from the disk, yet the line says `cache`. Does `bread()` set `b->fromdisk = 1;` inside `if(!b->valid)`, where it reads the block with `virtio_disk_rw()`, with nothing setting it back to 0 after? And does `readi()` choose the word by `bp->fromdisk`? [expects "back: block 273, byte 2, disk\nhi~"]

### fromdisk set after the read, from b->valid

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = !b->valid;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, cache\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to bloc…"`
- Hint (run): Not right yet. After the reboot the cache is empty, so `bread()` read block 273 from the disk, yet the line says `cache`. Does `bread()` set `b->fromdisk = 1;` inside `if(!b->valid)`, where it reads the block with `virtio_disk_rw()`, with nothing setting it back to 0 after? And does `readi()` choose the word by `bp->fromdisk`? [expects "back: block 273, byte 2, disk\nhi~"]

### no user_dst test

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\nback: block 110, byte 984, disk\ninit: starting sh\nback: block 157, byte 453, disk\nback: block 162, byte 415, disk\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\nback: block 110, byte 984, disk\ninit: starting sh…"`
- Hint (run): Not right yet. Lines were printed as xv6 started: `exec` loads `init` and `sh` with `readi()`, and their files have bytes `~` in them. It gives `readi()` a kernel address, the new program’s page, so `user_dst` is 0. Print only when `dst` is a process’s address: when `user_dst` is 1.

### the test of user_dst the wrong way

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; !user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nhi~\n\nxv6 kernel is booting\n\nback: block 110, byte 984, disk\ninit: starting sh\nback: block 157, byte 453, disk\nback: block 162, byte 415, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\nback: block 110, byte 984, disk\ninit: starting sh\nback: block 157, byte 453, disk\nback: block 162, byte 415, d…"`
- Hint (run): Not right yet. No `back:` line: the test of `user_dst` is the wrong way round. `user_dst` is 1 when `dst` is an address of a process’s memory, as for `cat`’s `read`: print only then. [expects "back: block 273, byte 2, cache\nhi~"]

### the words swapped

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "cache" : "disk");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, disk\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, cache\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, disk\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block …"`
- Hint (run): Not right yet. The first `cat f` should find block 273 in the cache: the commit wrote it to the disk, and kept its buffer. `bread()` must set `fromdisk` to 0 whenever the cache has the block, outside `if(!b->valid)` or in an `else`, and to 1 only inside it, where it reads from the disk. And `readi()` must print `disk` when `fromdisk` is 1, and `cache` when it is 0. [expects "back: block 273, byte 2, cache\nhi~"]

### fromdisk set in bget(), for a new buffer

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+       b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, disk\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, disk\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block 2…"`
- Hint (run): Not right yet. The first `cat f` should find block 273 in the cache, and it says `disk`. A buffer keeps `fromdisk` from the last time it was set, and block 273 was read from the disk once: `bmap()` cleared the new block with `bzero()`, which reads it first. In `bread()`, set `fromdisk` to 0 when the cache has the block, and to 1 when it reads it. [expects "back: block 273, byte 2, cache\nhi~"]

### right: the print after either_copyout()

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block…"`
- PASS: Done. The byte went from `echo`’s stack through the pipe, a block of the file and the log to the disk, and came back to `cat`, from the cache or from the disk.

### the place in the block by k

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block…"`
- Hint (run): Not right yet. `far`’s second read starts at offset 1026, at place 2 of the block, so its bytes are at `bp->data[off % BSIZE + k]`, and the `~` is at byte 6. Look there, and print `off % BSIZE + k`: not `k`, and not `off + k`, which is its place in the file. [expects "file: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block 276\nback: block 276, byte 6, cache\n~"]

### the place in the block by off + k

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off + k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block…"`
- Hint (run): Not right yet. `far`’s second read starts at offset 1026, at place 2 of the block, so its bytes are at `bp->data[off % BSIZE + k]`, and the `~` is at byte 6. Look there, and print `off % BSIZE + k`: not `k`, and not `off + k`, which is its place in the file. [expects "file: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block 276\nback: block 276, byte 6, cache\n~"]

### the loop from the start of the buffer, the place by k

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, k,
+                bp->fromdisk ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, cache\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, cache\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block…"`
- Hint (run): Not right yet. No `back:` line for `far`: its `~` was not seen. Its second read starts at offset 1026, at place 2 of the block, so the bytes of that turn are at `bp->data[off % BSIZE + k]`, not at the start of the buffer. [expects "file: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block 276\nback: block 276, byte 6, cache\n~"]

### the word chosen by bp->valid

`kernel/fs.c`:

```diff
+     // the byte ~, copied to a process
+     for(int k = 0; user_dst && k < m; k++)
+       if(bp->data[off % BSIZE + k] == '~')
+         printf("back: block %d, byte %d, %s\n",
+                bp->blockno, off % BSIZE + k,
+                bp->valid ? "disk" : "cache");
```

`kernel/bio.c`:

```diff
+   b->fromdisk = 0;
+     b->fromdisk = 1;
```

- Shown: `"exec: ~ at 0x0000000000003fe2\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nfile: offset 2, block 273, byte 2\nlog: block 273 to log block 4\nlog: log block 4 to block 273\nback: block 273, byte 2, disk\nhi~\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 273, byte 2, disk\nhi~\nexec: ~ at 0x0000000000003fe2\npipe: pid 5 puts ~ at 2\npipe: pid 6 takes ~ from 2\nfile: offset 2, block 274, byte 2\nlog: block 274 to log block 4\n\nxv6 kernel is booting\n\ninit: starting sh\nback: block 274, byte 2, disk\nok~\nfile: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block 2…"`
- Hint (run): Not right yet. The first `cat f` should find block 273 in the cache: the commit wrote it to the disk, and kept its buffer. `bread()` must set `fromdisk` to 0 whenever the cache has the block, outside `if(!b->valid)` or in an `else`, and to 1 only inside it, where it reads from the disk. And `readi()` must print `disk` when `fromdisk` is 1, and `cache` when it is 0. [expects "back: block 273, byte 2, cache\nhi~"]

