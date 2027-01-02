<!-- runtime 0617e6da83d6ad1ce1eea0d2e68cdef5f05b22eaca812a49b3f85f24905ea0fd -->

### the example as given

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      PX(2, p), PX(1, p),
      PX(0, p), p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"1 1 1 8\n"` · The kernel started, and the program ran. The shell came back.
- Request: `53f914c5a6e4ef0016606541078e48c3c00d3b85b4822fe61876a6fd66d5753c`

### the program to fix, unchanged

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 20) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"1 2 1 8\n2 9 300 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The index for level 1 came out 2, not 1. Below it are the 12 bits of the offset and the 9 bits of the index for level 0. How far must `p` shift for both to drop off? [expects "1 1 1 8"]

### the answer

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"1 1 1 8\n2 260 300 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each part is in its place: 9 bits for each index, above the 12 bits of the offset.

### line 1 deleted

```c
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"0 0 3 3839\ni0 0 3 3839\nn0 0 3 3839\ni0 0 3 3839\nt0 0 3 3839\n:0 0 3 3839\n 0 0 3 3839\ns0 0 3 3839\nt0 0 3 3839\na0 0 3 3839\nr0 0 3 3839\nt0 0 3 3839\ni0 0 3 3839\nn0 0 3 3839\ng0 0 3 3839\n 0 0 3 3839\ns0 0 3 3839\nh0 0 3 3839\n\n0 0 4 3807\n$0 0 4 3807\n "` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. The kernel printed parts for every `write`, also those of `init` and the shell, and the shell did not come back in time. Keep line 1, `if(myproc()->name[0] == 'w')`, so that only `wa` and `wb` print.

### line 7 deleted

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
```

- Output: `""` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. It did not reach the shell in time. Did a change make it wait, or loop, as it starts? (general)

### line 1 twice

```c
  if(myproc()->name[0] == 'w')
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"1 1 1 8\n2 260 300 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each part is in its place: 9 bits for each index, above the 12 bits of the offset.

### line 7 twice

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
  return filewrite(f, p, n);
```

- Output: `"1 1 1 8\n2 260 300 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each part is in its place: 9 bits for each index, above the 12 bits of the offset.

### lines 1 and 2 swapped

```c
    printf("%d %d %d %d\n",
  if(myproc()->name[0] == 'w')
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Did not build. Line 2. Compiler: `kernel/sysfile.c:92: error: expression expected before 'if'`
- Hint (build): Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.

### level 1 shifted by 22

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 22) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"1 256 1 8\n2 130 300 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Each index has 9 bits, above the 12 bits of the offset: shift by 12, 21 and 30, and keep 9 bits of each with `& 0x1ff`. Keep `p & 0xfff` for the offset. [expects "1 1 1 8"]

### level 2 shifted by 29

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 29) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"2 1 1 8\n5 260 300 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Each index has 9 bits, above the 12 bits of the offset: shift by 12, 21 and 30, and keep 9 bits of each with `& 0x1ff`. Keep `p & 0xfff` for the offset. [expects "1 1 1 8"]

### level 0 shifted by 9

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 9) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"1 1 8 8\n2 260 357 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The third number, the index for level 0, is not right. It is the 9 bits just above the 12 of the offset: `(p >> 12) & 0x1ff`. [expects "1 1 1 8"]

### level 0 kept 8 bits

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0xff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"1 1 1 8\n2 260 44 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The third number, the index for level 0, is not right. It is the 9 bits just above the 12 of the offset: `(p >> 12) & 0x1ff`. [expects "2 260 300 2576"]

### level 1 kept 8 bits

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0xff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"1 1 1 8\n2 4 300 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. Each index has 9 bits, above the 12 bits of the offset: shift by 12, 21 and 30, and keep 9 bits of each with `& 0x1ff`. Keep `p & 0xfff` for the offset. [expects "2 260 300 2576"]

### the offset kept 9 bits

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0x1ff);
  return filewrite(f, p, n);
```

- Output: `"1 1 1 8\n2 260 300 16\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The last number, the offset, is not right. A page has 4096 bytes, so the offset is the lowest 12 bits: `p & 0xfff`. [expects "2 260 300 2576"]

### the offset as the page number

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0x1ff,
      p >> 12);
  return filewrite(f, p, n);
```

- Output: `"1 1 1 262657\n2 260 300 657708\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The last number, the offset, is not right. A page has 4096 bytes, so the offset is the lowest 12 bits: `p & 0xfff`. [expects "1 1 1 8"]

### PX for every index

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      PX(2, p), PX(1, p),
      PX(0, p),
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"1 1 1 8\n2 260 300 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each part is in its place: 9 bits for each index, above the 12 bits of the offset.

### % 512 in place of & 0x1ff

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) % 512,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"1 1 1 8\n2 260 300 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): Each part is in its place: 9 bits for each index, above the 12 bits of the offset.

### the levels in the wrong order

```c
  if(myproc()->name[0] == 'w')
    printf("%d %d %d %d\n",
      (p >> 12) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 30) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"1 1 1 8\n300 260 2 2576\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The first number, the index for level 2, is not right. It is the highest 9 bits: shift by 12 + 9 + 9 = 30, and keep 9 bits with `& 0x1ff`. [expects "2 260 300 2576"]

### no test of the name

```c
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `"0 0 3 3839\ni0 0 3 3839\nn0 0 3 3839\ni0 0 3 3839\nt0 0 3 3839\n:0 0 3 3839\n 0 0 3 3839\ns0 0 3 3839\nt0 0 3 3839\na0 0 3 3839\nr0 0 3 3839\nt0 0 3 3839\ni0 0 3 3839\nn0 0 3 3839\ng0 0 3 3839\n 0 0 3 3839\ns0 0 3 3839\nh0 0 3 3839\n\n0 0 4 3807\n$0 0 4 3807\n "` · End: The kernel did not reach the shell, so the page stopped it.
- Hint (boot): The kernel did not start. The kernel printed parts for every `write`, also those of `init` and the shell, and the shell did not come back in time. Keep line 1, `if(myproc()->name[0] == 'w')`, so that only `wa` and `wb` print.

### the test of another name

```c
  if(myproc()->name[0] == 'x')
    printf("%d %d %d %d\n",
      (p >> 30) & 0x1ff,
      (p >> 21) & 0x1ff,
      (p >> 12) & 0x1ff,
      p & 0xfff);
  return filewrite(f, p, n);
```

- Output: `""` · End: The kernel started, and the program ran. The shell came back.
- Hint (run): Not right yet. The kernel printed nothing here. Keep line 1, `if(myproc()->name[0] == 'w')`, and the `printf` below it. [expects "1 1 1 8"]

