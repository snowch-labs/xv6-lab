<!-- runtime 00b13ae6c0933dad2aea1f400464d0387d4724ba1496bb0f91e926118399c6d1 -->

### the example as given

```c
  case '#': // take back a key
    if(cons.e != cons.w){
      cons.e--;
      consputc('#');
    }
    break;
```

- Output: `"hi\n"` · The kernel started, and the program ran. The shell came back.

### the program to fix, unchanged

```c
      // at Enter, ^D, or a full
      // ring: wake the reader
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(c == '\n' || c == C('D')
         || full){
        wakeup(&cons.r);
      }
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. At Enter, the shell’s `read()` woke, but `cons.w` had not moved, so it found nothing to get, and slept again.

### the answer

```c
      // at Enter, ^D, or a full
      // ring: wake the reader
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(c == '\n' || c == C('D')
         || full){
        cons.w = cons.e;
        wakeup(&cons.r);
      }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): At Enter, `cons.w` moves up to `cons.e`, and the shell’s `read()` gets the whole line.

### w moved after wakeup

```c
      // at Enter, ^D, or a full
      // ring: wake the reader
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(c == '\n' || c == C('D')
         || full){
        wakeup(&cons.r);
        cons.w = cons.e;
      }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): At Enter, `cons.w` moves up to `cons.e`, and the shell’s `read()` gets the whole line.

### w moved at every key

```c
      // at Enter, ^D, or a full
      // ring: wake the reader
      cons.w = cons.e;
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(c == '\n' || c == C('D')
         || full){
        wakeup(&cons.r);
      }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right. But `cons.w` must move up to `cons.e` only at Enter, ^D or a full ring, beside `wakeup(&cons.r)` in the braces of the `if`: a key before `cons.w` can no longer be taken back. (general)

### w moved at every key, and at Enter

```c
      // at Enter, ^D, or a full
      // ring: wake the reader
      cons.w = cons.e;
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(c == '\n' || c == C('D')
         || full){
        cons.w = cons.e;
        wakeup(&cons.r);
      }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- Hint (require): Almost. Output is right. But `cons.w` must move up to `cons.e` only at Enter, ^D or a full ring, beside `wakeup(&cons.r)` in the braces of the `if`: a key before `cons.w` can no longer be taken back. (general)

### w one byte short

```c
      // at Enter, ^D, or a full
      // ring: wake the reader
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(c == '\n' || c == C('D')
         || full){
        cons.w = cons.e - 1;
        wakeup(&cons.r);
      }
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. At Enter, set `cons.w = cons.e;` and then `wakeup(&cons.r);`, in the braces of the `if`.

### w moved, no wakeup

```c
      // at Enter, ^D, or a full
      // ring: wake the reader
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(c == '\n' || c == C('D')
         || full){
        cons.w = cons.e;
      }
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. At Enter, set `cons.w = cons.e;` and then `wakeup(&cons.r);`, in the braces of the `if`.

### e moved to w

```c
      // at Enter, ^D, or a full
      // ring: wake the reader
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(c == '\n' || c == C('D')
         || full){
        cons.e = cons.w;
        wakeup(&cons.r);
      }
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. At Enter, the shell’s `read()` woke, but `cons.w` had not moved, so it found nothing to get, and slept again.

### w moved by one

```c
      // at Enter, ^D, or a full
      // ring: wake the reader
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(c == '\n' || c == C('D')
         || full){
        cons.w++;
        wakeup(&cons.r);
      }
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. At Enter, set `cons.w = cons.e;` and then `wakeup(&cons.r);`, in the braces of the `if`.

### w with +=

```c
      // at Enter, ^D, or a full
      // ring: wake the reader
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(c == '\n' || c == C('D')
         || full){
        cons.w += cons.e - cons.w;
        wakeup(&cons.r);
      }
```

- Output: `"hi\n"` · End: The kernel started, and the program ran. The shell came back.
- PASS (pass): At Enter, `cons.w` moves up to `cons.e`, and the shell’s `read()` gets the whole line.

### no test for Enter

```c
      // at Enter, ^D, or a full
      // ring: wake the reader
      int full = cons.e ==
        cons.r + INPUT_BUF;
      if(full){
        cons.w = cons.e;
        wakeup(&cons.r);
      }
```

- Output: `""` · End: `echo hi` did not end, so the page stopped it.
- Hint (run): `echo hi` did not end. The test of the `if` no longer looks for Enter, so Enter does not wake the reader. Keep `c == '\n'` in it.

