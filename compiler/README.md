# The C compiler of the runtime

`tcc.wasm` is TinyCC, built for WebAssembly. It compiles one C file to one RISC-V 64 object,
in the browser. The runtime links that object into a ready xv6 program.

| File | What it is | Licence |
|---|---|---|
| `adapter.c` | Between TinyCC and the page: one file in, one object out | MIT |
| `build.sh` | Builds `tcc.wasm` from pinned source with a pinned toolchain | MIT |
| `compare.mjs` | Compiles the same programs with two builds and lists every difference | MIT |
| `tinycc-xv6.patch` | Our changes to TinyCC, so that it also builds the xv6 kernel: see the patch's first lines | LGPL-2.1-or-later |
| TinyCC | upstream ([mob branch](https://repo.or.cz/tinycc.git), from its [GitHub mirror](https://github.com/TinyCC/tinycc)) at `ec246b3`, with `tinycc-xv6.patch` | LGPL-2.1-or-later |

## Build it

```sh
sh compiler/build.sh runtime
```

This downloads wasi-sdk 25 (and checks its SHA-256), fetches TinyCC at `ec246b3`, applies
`tinycc-xv6.patch`, and
writes four files to `runtime/`:

- `tcc.wasm`: the compiler.
- `tcc-source.tar.gz`: the exact source it was built from. That is TinyCC's files with the patch
  applied, the patch, the adapter, this build script, and the three files that the script
  makes (`config.h`, `setjmp.h` and TinyCC's own `tccdefs_.h`). TinyCC's tests, examples and
  Windows files are not built, so they are left out; `LEFT-OUT.txt` lists each of them, with
  its reason.
- `COPYING-TCC.txt`: TinyCC's licence.
- `NOTICE-tcc.txt`: the notices of everything linked in. That is the adapter (MIT), parts of
  wasi-libc (musl, MIT; dlmalloc, CC0; cloudlibc's `errno`, BSD-2-Clause; wasi-libc's own
  code), and compiler-rt's builtins (Apache-2.0 WITH LLVM-exception).

To change TinyCC and build it again, unpack `tcc-source.tar.gz` and run its `build.sh`. It
builds the `tinycc/` folder beside it, with your changes, and keeps the `NOTICE-tcc.txt`
beside it. Only the toolchain, wasi-sdk 25, is downloaded.

The build does not depend on the computer: two builds give the same bytes, and so does a
build from the unchanged `tcc-source.tar.gz`. The script
prints the SHA-256 of both files.

## What the adapter does

The page calls `compile_program` with TinyCC's options as JSON (for example
`["-c", "-nostdinc", "-fno-common", "user/workbench.c"]`) and the text of that file. TinyCC
sees a world with one file to read and one file to write. What it prints, such as an error,
goes to the page line by line through `env.jsConsoleLogWrite` and `env.jsConsoleLogFlush`.
These two functions are the module's only imports. An error that stops TinyCC ends the call
with a trap, and the last line printed is the message.

It keeps the interface of the upstream adapter (`compile_program`, `allocUint8`, `memory`),
so the runtime's `compiler.js` uses either one. It differs from upstream in three ways:

- **It formats messages fully.** Upstream left `%c` and some `%s` unfilled, for example
  `'%c' expected (got "%s")`. Here the same message is `';' expected (got "printf")`. The
  runtime's worker turns both into the same words for the learner.
- **It reads the right file.** Upstream gave the learner's program to whatever file TinyCC
  opened first. That was TinyCC's own `<tccdefs.h>`, so the program was compiled as that
  header. Here `tccdefs.h` is built into the compiler, as TinyCC's Makefile does, and the
  program is read as itself.
- **It stops at the first error.** Upstream repeated the error until its 16 MB of memory
  ran out. Here the call ends at once.
