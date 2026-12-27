// SPDX-License-Identifier: MIT
// Checks runtime/kernel-link.mjs against GNU ld: it links the kernel objects that xv6's
// Makefile made and compares .text, .rodata and .data, byte by byte, with GNU ld's image of
// the same objects. Two things that the page's linker leaves out must be left out of GNU ld's
// image too: .eh_frame (link with kernel.ld plus "/DISCARD/ : { *(.eh_frame) }"), and the
// merging of equal strings (build with -fno-merge-constants). tools/runtime-assets.sh runs it.
//   node tests/kernel-link.mjs XV6_DIR GNU_IMAGE
import {readFileSync} from 'node:fs';
import {linkKernel} from '../runtime/kernel-link.mjs';

const [dir, gnu] = process.argv.slice(2);
const names = readFileSync(`${dir}/Makefile`, 'utf8').match(/^OBJS = \\\n([^]*?)\n\n/m)[1].match(/\$K\/(\w+)\.o/g).map(s => s.slice(3));
const ours = linkKernel(names.map(name => ({name, bytes: readFileSync(`${dir}/kernel/${name}`)})));

// The loaded sections of an ELF image, by name: their address and bytes.
function sections(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), u64 = o => Number(v.getBigUint64(o, true));
  const at = u64(40), size = v.getUint16(58, true), count = v.getUint16(60, true), names = at + v.getUint16(62, true) * size;
  const name = i => { let s = u64(names + 24) + i, e = s; while (bytes[e]) e++; return new TextDecoder().decode(bytes.subarray(s, e)); };
  const found = {};
  for (let i = 0; i < count; i++) {
    const o = at + i * size;
    if (v.getUint32(o + 4, true) === 1 && u64(o + 8) & 2) found[name(v.getUint32(o, true))] = {address: u64(o + 16), bytes: bytes.subarray(u64(o + 24), u64(o + 24) + u64(o + 32))};
  }
  return found;
}
const a = sections(new Uint8Array(readFileSync(gnu))), b = sections(ours);
let bad = 0;
for (const s of ['.text', '.rodata', '.data']) {
  const x = a[s], y = b[s];
  const same = x && y && x.address === y.address && x.bytes.length === y.bytes.length && x.bytes.every((c, i) => c === y.bytes[i]);
  console.log(`${s}: ${same ? 'the same as GNU ld' : 'DIFFERENT'}`);
  if (!same) bad++;
}
process.exit(bad ? 1 : 0);
