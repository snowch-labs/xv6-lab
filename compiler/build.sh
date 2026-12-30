#!/bin/sh
# SPDX-License-Identifier: MIT
# Builds the C compiler of the runtime, tcc.wasm, from pinned TinyCC source with a pinned
# toolchain, and puts beside it the exact source it was built from and the notices of every
# library linked into it. Anyone can run it again and should get the same bytes.
#   sh compiler/build.sh OUTDIR
# Needs: sh, curl, git, tar, gzip, sha256sum, a C compiler for this computer (cc; it only
# turns TinyCC's include/tccdefs.h into C strings), and node (to check the result).
# Writes to OUTDIR: tcc.wasm, tcc-source.tar.gz, COPYING-TCC.txt, NOTICE-tcc.txt.
set -eu

TCC_REPO=https://github.com/TinyCC/tinycc                # a mirror of TinyCC's mob branch
TCC_COMMIT=ec246b34fea6d0ff5851f954194a9cfa392067ce       # 2026-12-27, version 0.9.28rc
SDK_URL=https://github.com/WebAssembly/wasi-sdk/releases/download/wasi-sdk-25/wasi-sdk-25.0-x86_64-linux.tar.gz
SDK_SHA256=52640dde13599bf127a95499e61d6d640256119456d1af8897ab6725bcf3d89c
SDK=wasi-sdk-25.0-x86_64-linux
WASI_LIBC_COMMIT=574b88da481569b65a237cb80daf9a2d5aeaf82d # the wasi-libc in wasi-sdk 25
LLVM_COMMIT=ab4b5a2db582958af1ee308a790cfdb42bd24720      # the LLVM in wasi-sdk 25 (19.1.5)

here=$(cd "$(dirname "$0")" && pwd)
# The project's MIT licence: beside this script in tcc-source.tar.gz, one folder up in the repository.
licence=$here/LICENSE
[ -f "$licence" ] || licence=$here/../LICENSE
mkdir -p "$1"
out=$(cd "$1" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$work"
export LC_ALL=C TZ=UTC SOURCE_DATE_EPOCH=0

echo "== toolchain: $SDK"
curl -fsSL --retry 5 --retry-all-errors --retry-delay 5 "$SDK_URL" -o sdk.tar.gz
echo "$SDK_SHA256  sdk.tar.gz" | sha256sum -c - >/dev/null
tar xzf sdk.tar.gz
sdk="$work/$SDK"

# The source tree that is built and shipped: TinyCC with tinycc-xv6.patch applied, and the
# patch itself. Left out: TinyCC's tests, examples and Windows files.
src="$work/tcc-source"
mkdir -p "$src/tinycc" "$src/generated"
if [ -d "$here/tinycc" ]; then
  # Run from tcc-source.tar.gz: build the TinyCC that stands beside this script, changed or not.
  echo "== source: TinyCC from $here/tinycc"
  cp -R "$here/tinycc/." "$src/tinycc/"
else
  echo "== source: TinyCC at $TCC_COMMIT"
  git init -q upstream
  git -C upstream fetch -q --depth 1 "$TCC_REPO" "$TCC_COMMIT"
  test "$(git -C upstream rev-parse FETCH_HEAD)" = "$TCC_COMMIT"
  git -C upstream archive FETCH_HEAD | tar x -C "$src/tinycc" --exclude=tests --exclude=examples --exclude=win32
  # Every file left out, with its reason and where it is, so that the archive says what it lacks.
  {
    echo "Files of TinyCC that tcc-source.tar.gz leaves out"
    echo "=================================================="
    echo
    echo "None of them is built into tcc.wasm. Each is in TinyCC at $TCC_COMMIT:"
    echo "$TCC_REPO/tree/$TCC_COMMIT"
    echo
    git -C upstream ls-tree -r --name-only FETCH_HEAD | while IFS= read -r f; do
      [ -e "$src/tinycc/$f" ] && continue
      case "$f" in
        tests/*|*/tests/*) why="a test of TinyCC" ;;
        examples/*|*/examples/*) why="an example program" ;;
        win32/*|*/win32/*) why="for building TinyCC on Windows" ;;
        *) why="left out with its folder" ;;
      esac
      echo "$f: $why"
    done
  } > "$src/LEFT-OUT.txt"
  (cd "$src/tinycc" && git apply "$here/tinycc-xv6.patch")
fi
[ -f "$here/LEFT-OUT.txt" ] && cp "$here/LEFT-OUT.txt" "$src/"   # run from tcc-source.tar.gz
cp "$here/adapter.c" "$here/build.sh" "$here/README.md" "$here/tinycc-xv6.patch" "$src/"
cp "$licence" "$src/LICENSE"
# What TinyCC's configure would write, for this one use: compile C to RISC-V 64 objects.
cat > "$src/generated/config.h" <<'EOF'
/* Written by build.sh in place of TinyCC's configure. */
#define TCC_VERSION "0.9.28rc"
#define CONFIG_TCC_STATIC 1
#define CONFIG_TCC_BACKTRACE 0
#define CONFIG_TCC_BCHECK 0
#define CONFIG_TCC_PREDEFS 1
EOF
# TinyCC ends a compile that has an error with longjmp, after it printed the error. WebAssembly
# has no setjmp without its exception-handling extension, so here setjmp gives 0 and longjmp
# (in adapter.c) stops the module with a trap: each compile has a new instance anyway.
cat > "$src/generated/setjmp.h" <<'EOF'
/* Written by build.sh: see there. */
typedef int jmp_buf[1];
#define setjmp(env) 0
_Noreturn void longjmp(jmp_buf env, int value);
EOF
# TinyCC's own step: its predefined macros (include/tccdefs.h) become strings in the compiler.
(cd "$src/tinycc" && ${CC:-cc} -DC2STR conftest.c -o "$work/c2str" && "$work/c2str" include/tccdefs.h "$src/generated/tccdefs_.h")

echo "== notices"
raw=https://raw.githubusercontent.com
if [ -f "$here/NOTICE-tcc.txt" ]; then
  cp "$here/NOTICE-tcc.txt" "$src/NOTICE-tcc.txt"      # run from tcc-source.tar.gz
else
{
  echo "tcc.wasm: what is in it, and under which licence"
  echo "================================================="
  echo
  echo "- TinyCC, from $TCC_REPO at $TCC_COMMIT, with tinycc-xv6.patch."
  echo "  LGPL-2.1-or-later: see COPYING-TCC.txt. Its complete source, and how to build it, is"
  echo "  in tcc-source.tar.gz, beside this file."
  echo "- The adapter (adapter.c in tcc-source.tar.gz). MIT, below."
  echo "- wasi-libc, at $WASI_LIBC_COMMIT, from $SDK:"
  echo "  parts of musl (MIT), dlmalloc (CC0), cloudlibc (BSD-2-Clause: errno) and wasi-libc's"
  echo "  own code"
  echo "  (Apache-2.0 WITH LLVM-exception, Apache-2.0 or MIT). Notices below."
  echo "- compiler-rt's builtins, from LLVM at $LLVM_COMMIT, from $SDK:"
  echo "  Apache-2.0 WITH LLVM-exception. Notice below."
  echo
  echo "== The adapter =="
  echo
  echo "MIT License"
  echo
  echo "Copyright (c) 2026 Christopher Snow"
  echo
  sed -n '/^Permission/,$p' "$licence"
  for f in LICENSE LICENSE-MIT LICENSE-APACHE-LLVM libc-top-half/musl/COPYRIGHT libc-bottom-half/cloudlibc/LICENSE; do
    echo; echo "== wasi-libc: $f =="; echo
    curl -fsSL --retry 5 --retry-all-errors --retry-delay 5 "$raw/WebAssembly/wasi-libc/$WASI_LIBC_COMMIT/$f"
  done
  echo; echo "== wasi-libc: dlmalloc/src/malloc.c (its notice) =="; echo
  curl -fsSL --retry 5 --retry-all-errors --retry-delay 5 "$raw/WebAssembly/wasi-libc/$WASI_LIBC_COMMIT/dlmalloc/src/malloc.c" | sed -n '2,5p'
  echo; echo "== LLVM: compiler-rt/LICENSE.TXT =="; echo
  curl -fsSL --retry 5 --retry-all-errors --retry-delay 5 "$raw/llvm/llvm-project/$LLVM_COMMIT/compiler-rt/LICENSE.TXT"
} > "$src/NOTICE-tcc.txt"
fi
cp "$src/tinycc/COPYING" "$src/COPYING-TCC.txt"

echo "== build"
cc="$sdk/bin/clang --target=wasm32-wasip1 --sysroot=$sdk/share/wasi-sysroot -O2 -ffile-prefix-map=$src/="
cd "$src"
# The flags of the upstream build (zig/build.sh), but with the predefined macros built in.
$cc -c tinycc/tcc.c -o "$work/tcc.o" -Igenerated -Itinycc \
  -DTCC_TARGET_RISCV64 \
  -DCONFIG_TCC_CROSSPREFIX='"riscv64-"' \
  -DCONFIG_TCC_CRTPREFIX='"/usr/riscv64-linux-gnu/lib"' \
  -DCONFIG_TCC_LIBPATHS='"{B}:/usr/riscv64-linux-gnu/lib"' \
  -DCONFIG_TCC_SYSINCLUDEPATHS='"{B}/include:/usr/riscv64-linux-gnu/include"' \
  -DTCC_GITHASH='"ec246b3"' \
  -fno-strict-aliasing -w
$cc -c adapter.c -o "$work/adapter.o" -Wall -Wextra -Wno-unused-parameter -Werror
# libc-printscan-long-double: TinyCC reads long double constants with strtold.
$cc -nostartfiles -Wl,--no-entry -Wl,--strip-all -o "$work/tcc.wasm" "$work/adapter.o" "$work/tcc.o" -lc-printscan-long-double

echo "== check"
# The page gives the module two functions and nothing else.
node -e '
const m = new WebAssembly.Module(require("fs").readFileSync(process.argv[1]));
const names = list => list.map(i => (i.module ? i.module + "." : "") + i.name).sort().join(" ");
const imports = names(WebAssembly.Module.imports(m)), exports = names(WebAssembly.Module.exports(m));
if (imports !== "env.jsConsoleLogFlush env.jsConsoleLogWrite") throw Error("imports: " + imports);
if (exports !== "allocUint8 compile_program memory") throw Error("exports: " + exports);
' "$work/tcc.wasm"

echo "== out: $out"
cd "$work"
tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner --mode=go-w -cf - tcc-source | gzip -9n > "$out/tcc-source.tar.gz"
cp tcc.wasm "$out/tcc.wasm"
cp "$src/COPYING-TCC.txt" "$src/NOTICE-tcc.txt" "$out/"
cd "$out" && sha256sum tcc.wasm tcc-source.tar.gz
