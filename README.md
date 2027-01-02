# How an operating system works, with xv6

A course in the browser: you write small C programs that run on
[xv6](https://github.com/mit-pdos/xv6-riscv), a real teaching kernel for RISC-V, and see
what the kernel does for them. Nothing to install, no sign-up.

The course is being built. Chapter 1, "Programs ask the kernel", has four lessons, and
chapter 2 has its first lesson, "Make a second process with `fork`". It runs at
[snowch-labs.github.io/xv6-lab](https://snowch-labs.github.io/xv6-lab/). Each lesson has four
steps: read a program and guess what it does, run it, see why, and fix a program.

## Work on the course

You need Node.js 22. To run programs on your own computer, make the runtime's files first
(see below), then:

```sh
node serve.mjs
```

It builds the site and serves it at `http://127.0.0.1:8347/xv6-lab/`. Start it again after
a change. To check the hints of a lesson's fix in a real browser (Playwright and Chromium):

```sh
node tests/break-answer.mjs http://127.0.0.1:8347/xv6-lab/calls/write/ > tests/reports/calls-write.md
```

It breaks the answer in many small ways, runs each program on the real kernel, and writes the
hint that each one gets. The breaks that every lesson gets are in the script, and a lesson's own
are in `tests/breaks/`. A person reads the report: every hint must be true. A chapter task that
changes the kernel has `tests/break-lab.mjs`, and a project `tests/break-project.mjs`, with the
address of its page (`.../projects/pipeline/`). A kernel project, such as `.../projects/watch/`, goes
through the same script: it builds and boots each broken kernel, step by step.

To check the course without a connection (it builds the site itself, and needs the runtime's
files):

```sh
node tests/offline-browser.mjs
```

It saves the course in Settings, ends every connection, opens every page, and runs a program in
a lesson from the saved copy. The build writes `course-files.json`, the list of every file that
Settings saves: the lessons, and the runtime's files with them.

To check what the lessons quote from Output, with no browser:

```sh
node --test tests/quotes.test.mjs
```

It checks each value that follows "Output shows", "shows", "showed", "prints" or "printed", or
stands before "shows", in a lesson's explanation and feedback, and the right choice's output,
against the run of the example that starts the lesson's report. It also checks the code in the
fix's goal against the answer's run. For a kernel lesson the report holds a digest of the
programs, commands and limit, so a change of those needs a new report too. Each report's first
line names the runtime that it was run on (the files that `served-files.json` pins, the
runtime's own scripts, and the two scripts in `src/` that make a kernel lesson's request). After
a change of one of them the test fails until every report is run again and read.

## The runtime

The runtime runs the learner's program: TinyCC compiles it in the browser, and a RISC-V
emulator runs it on xv6. This is a trial runtime, not a release. It lives in `runtime/`:

- `frame.html`, `frame.mjs` and `worker.mjs` speak the frame protocol of the shared shell.
  A machine boots while the learner reads and waits at the kernel's `exec()`, so a run
  takes about half a second.
- `workbench/` compiles, links and writes the program into the disk image.

Its other files are built from public source, and are not kept in git:

```sh
sh tools/runtime-assets.sh
```

| What | From | Licence |
|---|---|---|
| The kernel, the disk, the headers | xv6-riscv at `d7c0a1b`, with `tools/guest/xv6.patch` | MIT |
| The emulator | riscv-rust at `8ee69d7`, with `tools/emulator/riscv-rust.patch` | MIT |
| The C compiler, `tcc.wasm` | TinyCC at `ec246b3` with our patch and adapter: see [compiler/](compiler/README.md) | LGPL-2.1-or-later |

The script needs `riscv64-linux-gnu-gcc`, Rust 1.85.0 with the `wasm32-unknown-unknown`
target, wasm-bindgen-cli 0.2.100, and what `compiler/build.sh` needs. The kernel and the
disk are built with Ubuntu 24.04's `gcc-riscv64-linux-gnu` (GCC 13.3.0); another GCC gives
other bytes, which work the same. The Pages workflow
installs them and runs it. `runtime/NOTICE.html` lists every part with its licence and its
source, and the site serves the source archives beside the files.

The course plan moves the runtime to a release of a public runtime repository later.

## Licences

The course, the runtime code and the compiler adapter are MIT: see [LICENSE](LICENSE).
`runtime/workbench/` and the two patches in `tools/` come from an earlier version of this
course, also MIT ([their licence](runtime/workbench/LICENSE.txt)). `src/shell/` is a copy of
the shared course shell (see its `README.txt`). TinyCC stays under LGPL-2.1-or-later.

`served-files.json` lists every file the site serves, with its licence and origin, and pins the
SHA-256 of each runtime file and source archive. The Pages workflow runs the shared
[licence check](https://github.com/snowch-labs/course-and-lab-shared/blob/main/platform/licence-check/README.md)
on the built site in every pull request and push, and main deploys only after it passes. When a
runtime file changes, its new SHA-256 goes in `served-files.json` in the same pull request, and a
person checks the change. To run the check on your own build, with a clone of shared:

```sh
python3 -B <shared>/platform/licence-check/check.py --site out/site --base-path /xv6-lab/ \
  --conformance CONFORMANCE.json
```

`CONFORMANCE.json` answers each of shared's rules at the shared revision it names.
