// SPDX-License-Identifier: MIT
// Takes the debug sections out of every program in an xv6 disk image, so that the image holds no
// paths of the computer that built it. The symbol tables stay.
//   node tools/strip-image.mjs runtime/workbench/filesystem.js in.img out.img
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const [lab, input, output] = process.argv.slice(2);
const {replaceGuestFile} = await import(pathToFileURL(path.resolve(lab)).href);
let disk = new Uint8Array(fs.readFileSync(input));
const B = 1024, view = () => new DataView(disk.buffer, disk.byteOffset), u32 = at => view().getUint32(at, true);
const inode = n => u32(B + 24) * B + n * 64;
const read = n => {
  const at = inode(n), size = u32(at + 8), bytes = new Uint8Array(size);
  for (let i = 0; i * B < size; i++) {
    const block = i < 12 ? u32(at + 12 + i * 4) : u32(u32(at + 60) * B + (i - 12) * 4);
    bytes.set(disk.subarray(block * B, block * B + Math.min(B, size - i * B)), i * B);
  }
  return bytes;
};
const root = read(1), names = [];
for (let i = 0; i < root.length; i += 16) {
  const number = root[i] | root[i + 1] << 8, name = new TextDecoder().decode(root.subarray(i + 2, i + 16)).replace(/\0.*$/s, '');
  if (number && !name.startsWith('.')) names.push([name, number]);
}
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'strip-'));
for (const [name, number] of names) {
  const bytes = read(number);
  if (bytes[0] !== 0x7f || bytes[1] !== 0x45) continue;
  const file = path.join(work, name);
  fs.writeFileSync(file, bytes);
  execFileSync('riscv64-linux-gnu-strip', ['--strip-debug', '-R', '.comment', file]);
  disk = replaceGuestFile(disk, name, new Uint8Array(fs.readFileSync(file)));
}
fs.rmSync(work, {recursive: true});
// A freed block keeps its old bytes. Every data block that no file uses is set to zero.
const blocks = u32(B + 4), bitmap = u32(B + 28), start = bitmap + Math.ceil(blocks / (B * 8));
for (let b = start; b < blocks; b++) if (!(disk[bitmap * B + (b >> 3)] & (1 << (b & 7)))) disk.fill(0, b * B, (b + 1) * B);
fs.writeFileSync(output, disk);
console.log(`${names.length} files, programs stripped`);
