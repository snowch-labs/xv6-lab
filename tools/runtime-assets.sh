#!/bin/sh
# SPDX-License-Identifier: MIT
# Makes the files of the trial runtime in runtime/, from public sources and this repository's
# own changes. They are not kept in git: the Pages build runs this script.
#   sh tools/runtime-assets.sh
# Needs: git, curl, make, python3, node, riscv64-linux-gnu-gcc and binutils, Rust 1.85.0 with
# the wasm32-unknown-unknown target, wasm-bindgen-cli 0.2.100, and what compiler/build.sh needs.
#
# What it makes, and from what:
# - xv6 (MIT): mit-pdos/xv6-riscv at d7c0a1b with tools/guest/xv6.patch. The kernel
#   (kernel.bin), the disk (fs.bin), the program base (user-base.bin, the `workbench` program,
#   whose link slot the patch makes 8 KiB, so that exec() reads 13 blocks and not 69),
#   the headers a program may include (headers.json), the source (xv6-source.tar.gz), and for
#   kernel labs the kernel's sources (kernel-sources.json) and objects (kernel-objects.tar).
# - The emulator (MIT): takahirox/riscv-rust at 8ee69d7 with tools/emulator/riscv-rust.patch
#   (four corrections, a way to read zero bytes of output, a count of the cycles that a run to a
#   breakpoint took, a network card: an Intel 82540EM on a PCI bus, and the Cargo lockfile; its
#   tests run first). riscv_emu_rust_wasm*, and its source.
# - The C compiler (LGPL-2.1-or-later): TinyCC, from compiler/build.sh.
# Every file has an extension that says what it is, because a host serves a file by its extension.
set -eu
XV6_REPO=https://github.com/mit-pdos/xv6-riscv
XV6_COMMIT=d7c0a1b7a703f7366942092f9cf421b6cd111a36
EMU_REPO=https://github.com/takahirox/riscv-rust
EMU_COMMIT=8ee69d7a5dc7ef6d8b2bda96bf86d2923f2cf176
RUST=1.85.0
BINDGEN=0.2.100

here=$(cd "$(dirname "$0")/.." && pwd)
out="$here/runtime"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
export LC_ALL=C TZ=UTC SOURCE_DATE_EPOCH=0
pack() { # pack FOLDER-IN-WORK ARCHIVE: the same bytes from the same files
  tar -C "$work" --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner --mode=go-w -cf - "$1" | gzip -9n > "$2"
}
fetch() { # fetch REPO COMMIT FOLDER
  git init -q "$work/$3"
  git -C "$work/$3" fetch -q --depth 1 "$1" "$2"
  git -C "$work/$3" -c advice.detachedHead=false checkout -q FETCH_HEAD
  test "$(git -C "$work/$3" rev-parse HEAD)" = "$2"
  rm -rf "$work/$3/.git"
}
test "$(wasm-bindgen --version)" = "wasm-bindgen $BINDGEN" || { echo "Needs wasm-bindgen-cli $BINDGEN" >&2; exit 1; }

echo "== xv6"
fetch "$XV6_REPO" "$XV6_COMMIT" xv6-source
(cd "$work/xv6-source" && git apply "$here/tools/guest/xv6.patch")
pack xv6-source "$out/xv6-source.tar.gz"
cp "$work/xv6-source/LICENSE" "$out/LICENSE-xv6.txt"
cp -r "$work/xv6-source" "$work/guest"
make -s -C "$work/guest" TOOLPREFIX=riscv64-linux-gnu- kernel/kernel fs.img >/dev/null
# Without debug sections, which hold paths of the computer that built them. The symbols stay.
riscv64-linux-gnu-strip --strip-debug -R .comment -o "$out/kernel.bin" "$work/guest/kernel/kernel"
node "$here/tools/strip-image.mjs" "$here/runtime/workbench/filesystem.js" "$work/guest/fs.img" "$out/fs.bin"
riscv64-linux-gnu-strip --strip-debug -R .comment -o "$out/user-base.bin" "$work/guest/user/_workbench"
# The headers that a program may include: every .h file of kernel/ and user/.
python3 -I - "$work/xv6-source" "$out/headers.json" <<'EOF'
import json, pathlib, sys
root = pathlib.Path(sys.argv[1])
files = {str(p.relative_to(root)): p.read_text() for folder in ['kernel', 'user'] for p in sorted((root / folder).glob('*.h'))}
pathlib.Path(sys.argv[2]).write_text(json.dumps(files, separators=(',', ':')))
EOF
# For kernel labs: the kernel's own source files and usys.pl, which the page builds a changed
# kernel from (kernel-sources.json), and the objects of this build, which it links for the files
# that the learner did not change (kernel-objects.tar, without debug sections).
python3 -I - "$work/xv6-source" "$out/kernel-sources.json" <<'EOF'
import json, pathlib, sys
root = pathlib.Path(sys.argv[1])
files = {str(p.relative_to(root)): p.read_text() for pattern in ['kernel/*.c', 'kernel/*.S'] for p in sorted(root.glob(pattern))}
files['user/usys.pl'] = (root / 'user/usys.pl').read_text()
files['Makefile'] = (root / 'Makefile').read_text()   # its OBJS: the order of the kernel's objects
pathlib.Path(sys.argv[2]).write_text(json.dumps(files, separators=(',', ':')))
EOF
mkdir "$work/objects"
for o in "$work"/guest/kernel/*.o; do riscv64-linux-gnu-strip --strip-debug -R .comment -o "$work/objects/${o##*/}" "$o"; done
tar -C "$work/objects" --format=ustar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -cf "$out/kernel-objects.tar" .

echo "== kernel linker"
# runtime/kernel-link.mjs must lay out the kernel as GNU ld does with kernel.ld: the same objects,
# without .eh_frame and without merged strings, which the page's linker leaves out, give the
# same .text, .rodata and .data.
cp -r "$work/xv6-source" "$work/linkcheck"
echo 'CFLAGS += -fno-merge-constants' >> "$work/linkcheck/Makefile"
make -s -C "$work/linkcheck" TOOLPREFIX=riscv64-linux-gnu- kernel/kernel >/dev/null
sed 's|^  PROVIDE(end = .);|&\n  /DISCARD/ : { *(.eh_frame) }|' "$work/linkcheck/kernel/kernel.ld" > "$work/linkcheck/noeh.ld"
(cd "$work/linkcheck" && riscv64-linux-gnu-ld -z max-page-size=4096 -T noeh.ld -o gnu-image \
  $(sed -n '/^OBJS/,/^$/p' Makefile | grep -o '[a-z0-9_]*\.o' | sed 's|^|kernel/|'))
node "$here/tests/kernel-link.mjs" "$work/linkcheck" "$work/linkcheck/gnu-image"

echo "== emulator"
fetch "$EMU_REPO" "$EMU_COMMIT" riscv-rust
# The source as it is built: without the upstream web page, pictures and old guest images.
(cd "$work/riscv-rust" && rm -rf .gitignore .rustfmt.toml .travis.yml cli/run_test.sh resources screenshots wasm/build.sh wasm/npm wasm/web && git apply "$here/tools/emulator/riscv-rust.patch")
pack riscv-rust "$out/riscv-rust-source.tar.gz"
cp "$work/riscv-rust/LICENSE" "$out/LICENSE-riscv-rust.txt"
cp "$here/tools/emulator/LICENSES-runtime-dependencies.txt" "$out/"
cargo "+$RUST" test -q --locked --manifest-path "$work/riscv-rust/Cargo.toml" --target-dir "$work/target" -p riscv_emu_rust >/dev/null
cargo "+$RUST" build -q --locked --manifest-path "$work/riscv-rust/Cargo.toml" --target-dir "$work/target" -p riscv_emu_rust_wasm --release --target wasm32-unknown-unknown \
  --config "build.rustflags=['--remap-path-prefix=$work=/build','--remap-path-prefix=$HOME=/home']"
wasm-bindgen "$work/target/wasm32-unknown-unknown/release/riscv_emu_rust_wasm.wasm" --target web --out-dir "$out"
rm -f "$out"/*.d.ts

echo "== compiler"
sh "$here/compiler/build.sh" "$out"
# The GOT, which TinyCC's objects use and GCC's do not: the kernel compiled with this tcc.wasm,
# linked by runtime/kernel-link.mjs and by GNU ld, loads the same addresses.
node "$here/tests/kernel-got.mjs" "$work/xv6-source" "$out/tcc.wasm" "$work/linkcheck/noeh.ld"

cp "$here/LICENSE" "$out/LICENSE.txt"
cd "$out" && ls -l && sha256sum *.wasm *.bin *.tar.gz
