// SPDX-License-Identifier: MIT
import {lineAt} from './kernel-lines.mjs';

// What a kernel lab needs besides building the kernel (kernel-build.mjs):
// - addFile: a new program on a disposable copy of xv6's disk;
// - stubs: the user-side stubs of the system calls that the learner added, made from their
//   user/usys.pl and kernel/syscall.h as xv6's own build makes user/usys.S;
// - explainPanic: what a kernel panic says, in words, and the function it happened in.

// Adds a regular file to the root directory of an xv6 disk image (a copy is returned).
export function addFile(image, name, bytes) {
  const disk = new Uint8Array(image), v = new DataView(disk.buffer), B = 1024;
  const u32 = o => v.getUint32(o, true), put = (o, x) => v.setUint32(o, x, true);
  if (u32(B) !== 0x10203040) throw new Error('not an xv6 disk');
  if (!name || name.length > 14 || name.includes('/')) throw new Error(`file name ${name}: 1 to 14 characters, no /`);
  const size = u32(B + 4), ninodes = u32(B + 12), inodeStart = u32(B + 24), bitmapStart = u32(B + 28);
  const inode = i => inodeStart * B + i * 64, bit = b => bitmapStart * B + (b >> 3);
  const dataStart = bitmapStart + Math.ceil(size / (B * 8));
  const allocate = () => {
    for (let b = dataStart; b < size; b++) if (!(disk[bit(b)] & 1 << (b & 7))) { disk[bit(b)] |= 1 << (b & 7); disk.fill(0, b * B, (b + 1) * B); return b; }
    throw new Error('the disk is full');
  };
  const blockOf = (at, i) => i < 12 ? u32(at + 12 + 4 * i) : u32(u32(at + 60) * B + 4 * (i - 12));
  // The root directory: the name must be new, and a free entry takes it.
  const root = inode(1), entries = u32(root + 8) / 16;
  let free = -1;
  for (let i = 0; i < entries; i++) {
    const at = blockOf(root, i >> 6) * B + (i & 63) * 16, n = v.getUint16(at, true);
    const entry = new TextDecoder().decode(disk.subarray(at + 2, at + 16)).replace(/\0.*$/s, '');
    if (n && entry === name) throw new Error(`${name} is already on the disk`);
    if (!n && free < 0) free = at;
  }
  if (free < 0) {
    if (entries % 64) throw new Error('the root directory is not whole blocks');
    const i = entries / 64; if (i >= 12) throw new Error('the root directory is full');
    put(root + 12 + 4 * i, allocate()); put(root + 8, (entries + 64) * 16);
    free = u32(root + 12 + 4 * i) * B;
  }
  let number = 0;
  for (let i = 1; i < ninodes && !number; i++) if (v.getInt16(inode(i), true) === 0) number = i;
  if (!number) throw new Error('no free inode');
  const at = inode(number);
  disk.fill(0, at, at + 64);
  v.setInt16(at, 2, true); v.setInt16(at + 6, 1, true); put(at + 8, bytes.length);   // T_FILE, one link
  const count = Math.ceil(bytes.length / B);
  if (count > 12 + 256) throw new Error(`${name} is too big for an xv6 file`);
  for (let i = 0; i < count; i++) {
    const b = allocate();
    if (i < 12) put(at + 12 + 4 * i, b);
    else { if (!u32(at + 60)) put(at + 60, allocate()); put(u32(at + 60) * B + 4 * (i - 12), b); }
    disk.set(bytes.subarray(i * B, (i + 1) * B), b * B);
  }
  v.setUint16(free, number, true); disk.fill(0, free + 2, free + 16);
  disk.set(new TextEncoder().encode(name), free + 2);
  return disk;
}

// The entries of usys.pl, and the numbers of syscall.h.
const entries = text => [...String(text).matchAll(/^\s*entry\s*\(\s*(["'])(\w+)\1\s*\)\s*;/gm)].map(m => m[2]);   // Perl allows "x" and 'x', and spaces
const numbers = text => Object.fromEntries([...String(text).matchAll(/^\s*#\s*define\s+SYS_(\w+)\s+(\d+)/gm)].map(m => [m[1], Number(m[2])]));

// Top-level assembly for every entry of the learner's usys.pl that the course's prebuilt programs
// do not have, as usys.pl would write it. Throws when syscall.h has no number for one.
export function stubs({usys, syscalls, original}) {
  const known = new Set(entries(original)), number = numbers(syscalls);
  return entries(usys).filter(name => !known.has(name)).map(name => {
    if (!(name in number)) throw Object.assign(new Error(`user/usys.pl: entry("${name}") needs SYS_${name} in kernel/syscall.h`), {file: 'user/usys.pl'});
    return `__asm__(".global ${name}\\n${name}:\\n li a7, ${number[name]}\\n ecall\\n ret\\n");`;
  }).join('\n');
}

// What scause says, for the causes a kernel lab meets.
const CAUSES = {
  0: 'the processor jumped to an address that is not on an instruction boundary',
  1: 'the processor tried to run code at an address where there is no memory',
  2: 'the processor met an instruction that it does not have',
  3: 'a breakpoint',
  5: 'a load from an address where there is no memory',
  7: 'a store to an address where there is no memory',
  8: 'a system call from user mode',
  12: 'the processor tried to run code at an address that the page table does not map, or does not let it run',
  13: 'a load from an address that the page table does not map, or does not let it read',
  15: 'a store to an address that the page table does not map, or does not let it write',
};

// Reads a kernel panic from the console: {message, cause, scause, sepc, stval, where}, or null.
// `symbols` is a list of {name, value, size} of the kernel image; the function that holds sepc
// is named with its offset.
// `lines` ([{address, file, line}], from kernel-build.mjs) gives the source line of sepc, where the
// learner's own files hold it.
export function explainPanic(out, symbols = [], lines = []) {
  const m = /panic: ([^\n]*)/.exec(out);
  if (!m) return null;
  const scause = /scause (0x[0-9a-f]+)/.exec(out)?.[1], trap = /sepc=(0x[0-9a-f]+) stval=(0x[0-9a-f]+)/.exec(out);
  const result = {message: m[1].trim()};
  if (scause) {
    const code = Number(BigInt(scause) & 0xffn), interrupt = BigInt(scause) >> 63n;
    result.scause = scause;
    result.cause = interrupt ? 'an interrupt that the kernel does not expect' : CAUSES[code] ?? `exception ${code}`;
  }
  if (trap) {
    result.sepc = trap[1]; result.stval = trap[2];
    const at = Number(BigInt(trap[1]));
    const f = symbols.filter(s => s.size && at >= s.value && at < s.value + s.size).sort((a, b) => b.value - a.value)[0];
    if (f) result.where = `${f.name}+0x${(at - f.value).toString(16)}`;
    const row = f && lineAt(lines, at);
    if (row && row.address >= f.value) { result.file = row.file.replace(/^(?:kernel\/)+(?=kernel\/)/, ''); result.line = row.line; }
  }
  return result;
}

// The functions and objects of an ELF image: [{name, value, size}].
export function symbolsOf(image) {
  const b = new Uint8Array(image), v = new DataView(b.buffer, b.byteOffset, b.byteLength), u64 = o => Number(v.getBigUint64(o, true));
  const at = u64(40), size = v.getUint16(58, true), count = v.getUint16(60, true), list = [];
  for (let i = 0; i < count; i++) {
    const o = at + i * size; if (v.getUint32(o + 4, true) !== 2) continue;
    const strings = u64(at + v.getUint32(o + 40, true) * size + 24);
    for (let e = u64(o + 24); e < u64(o + 24) + u64(o + 32); e += 24) {
      const kind = b[e + 4] & 15; if (kind !== 1 && kind !== 2) continue;
      let s = strings + v.getUint32(e, true), t = s; while (b[t]) t++;
      list.push({name: new TextDecoder().decode(b.subarray(s, t)), value: u64(e + 8), size: u64(e + 16)});
    }
  }
  return list;
}

// ---- The inspector --------------------------------------------------------------------------
// What the inspector needs to know of struct proc, as the learner's own headers lay it out: the
// page compiles this with them, and reads the numbers from the object's .data.
export const LAYOUT = `#include "types.h"
#include "param.h"
#include "riscv.h"
#include "spinlock.h"
#include "proc.h"
#define AT(f) ((unsigned long)&((struct proc *)0)->f)
unsigned long inspect_layout[] = {sizeof(struct proc), AT(state), AT(parent), AT(pid), AT(sz), AT(pagetable), AT(name), NPROC};
`;
export function readLayout(object) {
  const n = readArray(object, 'inspect_layout', 8);
  return {size: n[0], state: n[1], parent: n[2], pid: n[3], sz: n[4], pagetable: n[5], name: n[6], nproc: n[7]};
}

// What the worker needs to know of struct buf to keep its own copy of the disk: where a buffer's
// block number and its bytes are, as the learner's headers lay them out.
export const DISK_LAYOUT = `#include "types.h"
#include "param.h"
#include "spinlock.h"
#include "sleeplock.h"
#include "fs.h"
#include "buf.h"
unsigned long disk_layout[] = {(unsigned long)&((struct buf *)0)->blockno, (unsigned long)&((struct buf *)0)->data, BSIZE};
`;
export function readDiskLayout(object) {
  const [blockno, data, size] = readArray(object, 'disk_layout', 3);
  return {blockno, data, size};
}

// The first `count` words of the array `name` in a compiled object's .data.
function readArray(object, name, count) {
  const b = new Uint8Array(object), v = new DataView(b.buffer, b.byteOffset, b.byteLength), u64 = o => Number(v.getBigUint64(o, true));
  const at = u64(40), size = v.getUint16(58, true);
  // The array is where its symbol says: its section, and its place in that section.
  const sections = Array.from({length: v.getUint16(60, true)}, (_, i) => at + i * size);
  const table = sections.find(o => v.getUint32(o + 4, true) === 2);
  if (table === undefined) throw new Error('the layout object has no symbols');
  const strings = u64(sections[v.getUint32(table + 40, true)] + 24);
  for (let e = u64(table + 24); e < u64(table + 24) + u64(table + 32); e += 24) {
    let s = strings + v.getUint32(e, true), t = s; while (b[t]) t++;
    if (new TextDecoder().decode(b.subarray(s, t)) !== name) continue;
    const base = u64(sections[v.getUint16(e + 6, true)] + 24) + u64(e + 8);
    return Array.from({length: count}, (_, k) => u64(base + 8 * k));
  }
  throw new Error(`the layout object has no ${name}`);
}

const STATES = ['unused', 'sleeping', 'runnable', 'running', 'zombie'];

// The processes in use: [{slot, pid, state, name, parent, sz, pagetable}]. `read(address)` gives
// the 8 bytes there (a BigInt), or throws; `table` is the address of the kernel's proc[].
export function processes(read, table, L) {
  const word = a => read(a), int = a => Number(BigInt.asIntN(32, word(a) & 0xffffffffn));
  const list = [];
  for (let slot = 0; slot < L.nproc; slot++) {
    const p = table + slot * L.size, state = int(p + L.state);
    if (!state) continue;
    const parent = Number(word(p + L.parent));
    let name = '';
    for (let k = 0; k < 16; k += 8) { const w = word(p + L.name + k); for (let j = 0; j < 8; j++) { const c = Number((w >> BigInt(8 * j)) & 0xffn); if (!c) { k = 16; break; } name += String.fromCharCode(c); } }
    list.push({slot, pid: int(p + L.pid), state: STATES[state] ?? `state ${state}`, name, parent: parent ? int(parent + L.pid) : null, sz: Number(word(p + L.sz)), pagetable: Number(word(p + L.pagetable))});
  }
  return list;
}

// The mappings of an Sv39 page table, joined where pages follow each other with the same flags:
// [{va, pa, pages, flags}], where flags is a word such as "R W X U". `root` is a physical address,
// which xv6's kernel maps at the same address.
export function mappings(read, root) {
  const out = [], flags = pte => ['R', 'W', 'X', 'U'].filter((f, i) => pte & (2n << BigInt(i))).join(' ');
  const walk = (table, level, va) => {
    for (let i = 0; i < 512; i++) {
      const pte = read(table + i * 8);
      if (!(pte & 1n)) continue;
      const at = va + i * 2 ** (12 + 9 * level), pa = Number((pte >> 10n) << 12n);
      if (pte & 0xen) {   // R, W or X: a leaf
        const f = flags(pte), pages = 2 ** (9 * level), last = out.at(-1);
        if (last && last.flags === f && last.va + last.pages * 4096 === at && last.pa + last.pages * 4096 === pa) last.pages += pages;
        else out.push({va: at, pa, pages, flags: f});
      } else if (level) walk(pa, level - 1, at);
    }
  };
  walk(root, 2, 0);
  return out;
}
