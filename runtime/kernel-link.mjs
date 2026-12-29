// SPDX-License-Identifier: MIT
// Links the xv6 kernel in the page: RISC-V 64 objects in, one ELF image out, laid out as
// xv6's kernel/kernel.ld (with the course's two workbench slots) lays it out with GNU ld.
//   linkKernel([{name, bytes}, ...]) -> Uint8Array
// The objects come in the order of the Makefile's OBJS, entry.o first. Sections that are not
// loaded (debug, comments, attributes) and .eh_frame are left out, as the kernel never reads
// them. The image keeps every named symbol, so that the runtime can find exec() and the
// inspector can name an address.

const BASE = 0x80000000, PAGE = 0x1000;
const PATCH_SLOT = 65536, DATA_SLOT = 16384;   // the slots of tools/guest/xv6.patch
const align = (n, a) => Math.ceil(n / Math.max(1, a)) * Math.max(1, a);
const ABS = 0xfff1, COMMON = 0xfff2;

// One relocatable object: its sections, symbols and relocations.
function readObject({name, bytes}) {
  const b = new Uint8Array(bytes), v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const u16 = o => v.getUint16(o, true), u32 = o => v.getUint32(o, true), u64 = o => Number(v.getBigUint64(o, true));
  if (u32(0) !== 0x464c457f || b[4] !== 2 || b[5] !== 1 || u16(16) !== 1 || u16(18) !== 243)
    throw new Error(`${name}: not a RISC-V 64 object`);
  const text = (at, i) => { let e = at + i; while (b[e]) e++; return new TextDecoder().decode(b.subarray(at + i, e)); };
  const sections = [];
  for (let i = 0; i < u16(60); i++) {
    const o = u64(40) + i * u16(58);
    sections.push({index: i, nameAt: u32(o), type: u32(o + 4), flags: u64(o + 8), offset: u64(o + 24), size: u64(o + 32),
      link: u32(o + 40), info: u32(o + 44), alignment: u64(o + 48) || 1, entry: u64(o + 56)});
  }
  for (const s of sections) s.name = text(sections[u16(62)].offset, s.nameAt);
  const table = sections.find(s => s.type === 2), symbols = [];
  if (table) for (let o = table.offset; o < table.offset + table.size; o += table.entry)
    symbols.push({name: text(sections[table.link].offset, u32(o)), bind: b[o + 4] >> 4, kind: b[o + 4] & 15,
      section: u16(o + 6), value: u64(o + 8), size: u64(o + 16)});
  const relocations = [];
  for (const s of sections.filter(s => s.type === 4))
    for (let o = s.offset; o < s.offset + s.size; o += s.entry) {
      const info = v.getBigUint64(o + 8, true);
      relocations.push({section: s.info, at: u64(o), type: Number(info & 0xffffffffn), symbol: Number(info >> 32n),
        addend: Number(v.getBigInt64(o + 16, true))});
    }
  return {name, bytes: b, sections, symbols, relocations};
}

// Which output section an input section goes to, as kernel.ld says. null: left out.
function place(s) {
  if (s.name === 'trampsec') return 'trampoline';   // kernel.ld names it; trampoline.S gives it no flags
  if (!(s.flags & 2) || ![1, 8].includes(s.type) || s.name === '.eh_frame') return null;
  if (/^\.text(\.|$)/.test(s.name)) return 'text';
  if (/^\.srodata(\.|$)/.test(s.name)) return 'srodata';
  if (/^\.rodata(\.|$)/.test(s.name)) return 'rodata';
  if (/^\.sdata(\.|$)/.test(s.name)) return 'sdata';
  if (/^\.data(\.|$)/.test(s.name)) return 'data';
  if (/^\.sbss(\.|$)/.test(s.name)) return 'sbss';
  if (/^\.bss(\.|$)/.test(s.name)) return 'bss';
  throw new Error(`section ${s.name}: kernel.ld has no place for it`);
}

// `placed`, if given, gets for each object's name the address of each of its sections (or undefined).
export function linkKernel(inputs, placed) {
  const objects = inputs.map(readObject);
  const groups = {};
  for (const o of objects) for (const s of o.sections) { const g = place(s); if (g) (groups[g] ??= []).push(s); }
  // Lays out a group from `at`; gives each section its address.
  const lay = (name, at) => { for (const s of groups[name] ?? []) { at = align(at, s.alignment); s.address = at; at += s.size; } return at; };
  // An output section starts at the largest alignment of what goes into it, as with GNU ld. The
  // `. = ALIGN(16)` that kernel.ld has at the start of .rodata, .data and .bss does not align the
  // section: it pads inside it. So .data starts right after .rodata when .rodata ends on 8 bytes.
  const alignOf = names => Math.max(1, ...names.flatMap(n => (groups[n] ?? []).map(s => s.alignment)));
  const marks = {};
  // .text
  let at = lay('text', BASE);
  at = align(at, 16); marks.workbench_patch_start = at; at += PATCH_SLOT; marks.workbench_patch_end = at;
  at = align(at, PAGE); marks._trampoline = at;
  at = lay('trampoline', at); at = align(at, PAGE);
  if (at - marks._trampoline !== PAGE) throw new Error('error: trampoline larger than one page');
  marks.etext = at;
  const text = [BASE, at];
  // .rodata
  const rodataStart = at = align(at, alignOf(['srodata', 'rodata']));
  at = lay('srodata', align(at, 16)); at = lay('rodata', align(at, 16));
  const rodata = [rodataStart, at];
  // .data, with the GOT that GOT_HI20 asks for after it, as GNU ld puts its .got there
  const dataStart = at = align(at, alignOf(['sdata', 'data']));
  at = lay('sdata', align(at, 16)); at = lay('data', align(at, 16));
  at = align(at, 16); marks.workbench_data_start = at; at += DATA_SLOT; marks.workbench_data_end = at;
  const symbolOf = (o, i) => o.symbols[i];
  const gotWanted = [];
  for (const o of objects) for (const r of o.relocations) if (r.type === 20) gotWanted.push([o, r]);
  const got = new Map();
  if (gotWanted.length) { at = align(at, 8); marks._GLOBAL_OFFSET_TABLE_ = at; at += 8; }   // the first cell stays 0
  const gotStart = at;
  const data = [dataStart, at];   // the GOT cells are added once symbols are known
  // Global symbols, then commons, which go to the end of .bss (kernel.ld has no COMMON rule).
  const globals = new Map();
  for (const o of objects) for (const s of o.symbols)
    if (s.bind !== 0 && s.section && s.section !== COMMON && s.name) {
      if (globals.has(s.name) && s.bind === 1 && globals.get(s.name).bind === 1) throw new Error(`${s.name}: defined twice (${globals.get(s.name).object.name}, ${o.name})`);
      if (!globals.has(s.name) || globals.get(s.name).bind === 2) globals.set(s.name, {...s, object: o});
    }
  for (const [o, r] of gotWanted) { const s = symbolOf(o, r.symbol), key = keyOf(o, s); if (!got.has(key)) { got.set(key, at); at += 8; } }
  data[1] = at;
  // .bss
  const bssStart = at = align(at, alignOf(['sbss', 'bss']));
  at = lay('sbss', align(at, 16)); at = lay('bss', align(at, 16));
  const commons = new Map();
  for (const o of objects) for (const s of o.symbols)
    if (s.section === COMMON && !globals.has(s.name) && !commons.has(s.name)) { at = align(at, s.value); commons.set(s.name, at); at += s.size; }
  marks.end = at;
  for (const name of Object.keys(marks)) if (globals.has(name)) throw new Error(`${name}: kernel.ld gives it its value; ${globals.get(name).object.name} defines it too`);
  const bss = [bssStart, at];

  function addressOf(o, s) {
    if (s.section === ABS) return s.value;
    if (s.section === COMMON) return commons.get(s.name);
    if (s.section) {
      const sec = o.sections[s.section];
      if (sec.address === undefined) throw new Error(`${o.name}: ${s.name || 'a symbol'} is in ${sec.name}, which is left out`);
      return sec.address + s.value;
    }
    if (!s.name) return 0;
    const g = globals.get(s.name);
    if (g) return addressOf(g.object, g);
    if (s.name in marks) return marks[s.name];
    if (commons.has(s.name)) return commons.get(s.name);
    if (s.bind === 2) return 0;   // an undefined weak symbol
    throw new Error(`undefined reference to \`${s.name}' (${o.name})`);
  }
  function keyOf(o, s) { return s.bind === 0 && s.section ? `${o.name}:${addressOf(o, s)}` : `@${s.name}`; }

  // The image: bytes for .text, .rodata and .data.
  const image = new Uint8Array(data[1] - BASE), view = new DataView(image.buffer);
  for (const o of objects) for (const s of o.sections) if (s.address !== undefined && s.type === 1)
    image.set(o.bytes.subarray(s.offset, s.offset + s.size), s.address - BASE);
  for (const [o, r] of gotWanted) { const s = symbolOf(o, r.symbol); view.setBigUint64(got.get(keyOf(o, s)) - BASE, BigInt(addressOf(o, s) + r.addend), true); }

  const word = a => view.getUint32(a - BASE, true), put = (a, x) => view.setUint32(a - BASE, x >>> 0, true);
  const half = a => view.getUint16(a - BASE, true), putHalf = (a, x) => view.setUint16(a - BASE, x & 0xffff, true);
  const hi20 = x => Math.floor((x + 0x800) / PAGE), lo12 = x => x - hi20(x) * PAGE;
  const U = (a, x) => { if (x + 0x800 < -(2 ** 31) || x + 0x800 >= 2 ** 31) throw new Error(`a 32-bit offset at 0x${a.toString(16)} is out of range`); put(a, (word(a) & 0xfff) | ((hi20(x) & 0xfffff) << 12)); };
  const I = (a, x) => put(a, (word(a) & 0xfffff) | ((x & 0xfff) << 20));
  const S = (a, x) => put(a, (word(a) & 0x1fff07f) | ((x & 0x1f) << 7) | ((x & 0xfe0) << 20));
  const range = (x, bits, what, o) => { if (x % 2 || x < -(2 ** (bits - 1)) || x >= 2 ** (bits - 1)) throw new Error(`${o.name}: ${what} out of range`); };
  // PCREL_LO12 names the auipc's label; its value is what that auipc's HI20 made.
  const pcrelHi = new Map();
  for (const o of objects) for (const r of o.relocations) {
    const sec = o.sections[r.section]; if (sec.address === undefined) continue;
    const p = sec.address + r.at, s = symbolOf(o, r.symbol);
    if (r.type === 23) pcrelHi.set(p, addressOf(o, s) + r.addend - p);
    if (r.type === 20) pcrelHi.set(p, got.get(keyOf(o, s)) - p);
  }
  for (const o of objects) for (const r of o.relocations) {
    const sec = o.sections[r.section]; if (sec.address === undefined || sec.type === 8) continue;
    const p = sec.address + r.at, s = symbolOf(o, r.symbol), x = r.type === 0 ? 0 : addressOf(o, s) + r.addend, d = x - p;
    switch (r.type) {
      case 0: case 43: case 51: break;                             // NONE, ALIGN, RELAX
      case 1: put(p, x); break;                                    // 32
      case 2: view.setBigUint64(p - BASE, BigInt.asUintN(64, BigInt(x)), true); break;   // 64
      case 16: range(d, 13, 'branch', o);                          // BRANCH
        put(p, (word(p) & 0x1fff07f) | ((d & 0x1000) << 19) | ((d & 0x7e0) << 20) | ((d & 0x1e) << 7) | ((d & 0x800) >> 4)); break;
      case 17: range(d, 21, 'jump', o);                            // JAL
        put(p, (word(p) & 0xfff) | ((d & 0x100000) << 11) | ((d & 0x7fe) << 20) | ((d & 0x800) << 9) | (d & 0xff000)); break;
      case 18: case 19: U(p, d); I(p + 4, lo12(d)); break;         // CALL, CALL_PLT
      case 20: case 23: U(p, pcrelHi.get(p)); break;               // GOT_HI20, PCREL_HI20
      case 24: case 25: {                                          // PCREL_LO12_I, _S
        const h = pcrelHi.get(x); if (h === undefined) throw new Error(`${o.name}: PCREL_LO12 without its HI20`);
        (r.type === 24 ? I : S)(p, lo12(h)); break;
      }
      case 26: U(p, x); break;                                     // HI20
      case 27: I(p, lo12(x)); break;                               // LO12_I
      case 28: S(p, lo12(x)); break;                               // LO12_S
      case 44: range(d, 9, 'compressed branch', o);                // RVC_BRANCH
        putHalf(p, (half(p) & 0xe383) | ((d & 0x100) << 4) | ((d & 0x18) << 7) | ((d & 0xc0) >> 1) | ((d & 0x6) << 2) | ((d & 0x20) >> 3)); break;
      case 45: range(d, 12, 'compressed jump', o);                 // RVC_JUMP
        putHalf(p, (half(p) & 0xe003) | ((d & 0x800) << 1) | ((d & 0x10) << 7) | ((d & 0x300) << 1) | ((d & 0x400) >> 2) | ((d & 0x40) << 1) | ((d & 0x80) >> 1) | ((d & 0xe) << 2) | ((d & 0x20) >> 3)); break;
      case 33: case 37: image[p - BASE] += r.type === 33 ? x : -x; break;        // ADD8, SUB8 (label differences)
      case 34: case 38: putHalf(p, half(p) + (r.type === 34 ? x : -x)); break;    // ADD16, SUB16
      case 35: case 39: put(p, word(p) + (r.type === 35 ? x : -x)); break;        // ADD32, SUB32
      case 36: case 40: { const o64 = view.getBigUint64(p - BASE, true), dx = BigInt(x);   // ADD64, SUB64
        view.setBigUint64(p - BASE, BigInt.asUintN(64, r.type === 36 ? o64 + dx : o64 - dx), true); break; }
      default: throw new Error(`${o.name}: relocation type ${r.type} in ${sec.name} is not supported`);
    }
  }

  // Symbols of the image: the marks, every global, and every named local.
  const out = [];
  for (const [n, a] of Object.entries(marks)) out.push({name: n, value: a, info: 0x10, size: 0, section: n === 'end' ? 4 : n.startsWith('workbench_data') || n === '_GLOBAL_OFFSET_TABLE_' ? 3 : 1});
  for (const o of objects) for (const s of o.symbols)
    if (s.name && (s.kind === 0 || s.kind === 1 || s.kind === 2) && (s.section && s.section < 0xff00 && o.sections[s.section].address !== undefined)
      && (s.bind === 0 || globals.get(s.name)?.object === o))   // a global once: the definition that won
      out.push({name: s.name, value: addressOf(o, s), info: (s.bind << 4) | s.kind, size: s.size, section: sectionOf(o.sections[s.section])});
  for (const [n, a] of commons) out.push({name: n, value: a, info: 0x11, size: 0, section: 4});
  function sectionOf(sec) { const g = place(sec); return g === 'text' || g === 'trampoline' ? 1 : /rodata/.test(g) ? 2 : /data/.test(g) ? 3 : 4; }
  if (placed) for (const o of objects) placed[o.name] = o.sections.map(s => s.address);
  return writeElf(image, {text, rodata, data, bss}, out.sort((a, b) => (a.info >> 4 !== 0) - (b.info >> 4 !== 0)));
}

// An executable ELF: one loadable segment from 0x80000000 to the end of .bss, and section headers
// for .text, .rodata, .data, .bss, .symtab, .strtab and .shstrtab, in that order. The emulator
// loads by section, and reads symbol names from the first string table, so .strtab comes first.
function writeElf(image, parts, symbols) {
  const names = ['', '.text', '.rodata', '.data', '.bss', '.symtab', '.strtab', '.shstrtab'];
  const enc = new TextEncoder(), cat = list => { const at = []; let n = 0; const all = list.map(s => { at.push(n); const e = enc.encode(s + '\0'); n += e.length; return e; }); const b = new Uint8Array(n); let o = 0; for (const e of all) { b.set(e, o); o += e.length; } return [b, at]; };
  const [shstr, shAt] = cat(names), [str, strAt] = cat(['', ...symbols.map(s => s.name)]);
  const symtab = new Uint8Array(24 * (symbols.length + 1)), sv = new DataView(symtab.buffer);
  symbols.forEach((s, i) => { const o = 24 * (i + 1); sv.setUint32(o, strAt[i + 1], true); symtab[o + 4] = s.info; sv.setUint16(o + 6, s.section, true);
    sv.setBigUint64(o + 8, BigInt(s.value), true); sv.setBigUint64(o + 16, BigInt(s.size), true); });
  const firstGlobal = 1 + symbols.findIndex(s => s.info >> 4 !== 0);
  const IMG = 0x1000, after = align(IMG + image.length, 8);
  const symAt = after, strOff = symAt + symtab.length, shstrOff = strOff + str.length, shOff = align(shstrOff + shstr.length, 8);
  const file = new Uint8Array(shOff + 64 * names.length), v = new DataView(file.buffer);
  file.set([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1]);
  v.setUint16(16, 2, true); v.setUint16(18, 243, true); v.setUint32(20, 1, true);
  v.setBigUint64(24, BigInt(BASE), true); v.setBigUint64(32, 64n, true); v.setBigUint64(40, BigInt(shOff), true);
  v.setUint32(48, 0x5, true);   // RVC, double-float ABI, as GCC's kernel
  v.setUint16(52, 64, true); v.setUint16(54, 56, true); v.setUint16(56, 1, true); v.setUint16(58, 64, true);
  v.setUint16(60, names.length, true); v.setUint16(62, 7, true);
  // The program header: load the image, and zeros up to the end of .bss.
  v.setUint32(64, 1, true); v.setUint32(68, 7, true); v.setBigUint64(72, BigInt(IMG), true);
  v.setBigUint64(80, BigInt(BASE), true); v.setBigUint64(88, BigInt(BASE), true);
  v.setBigUint64(96, BigInt(image.length), true); v.setBigUint64(104, BigInt(parts.bss[1] - BASE), true); v.setBigUint64(112, BigInt(PAGE), true);
  file.set(image, IMG); file.set(symtab, symAt); file.set(str, strOff); file.set(shstr, shstrOff);
  const head = (i, type, flags, addr, off, size, link = 0, info = 0, al = 1, ent = 0) => {
    const o = shOff + 64 * i; v.setUint32(o, shAt[i], true); v.setUint32(o + 4, type, true); v.setBigUint64(o + 8, BigInt(flags), true);
    v.setBigUint64(o + 16, BigInt(addr), true); v.setBigUint64(o + 24, BigInt(off), true); v.setBigUint64(o + 32, BigInt(size), true);
    v.setUint32(o + 40, link, true); v.setUint32(o + 44, info, true); v.setBigUint64(o + 48, BigInt(al), true); v.setBigUint64(o + 56, BigInt(ent), true);
  };
  const off = a => IMG + a - BASE;
  head(1, 1, 6, parts.text[0], off(parts.text[0]), parts.text[1] - parts.text[0], 0, 0, PAGE);
  head(2, 1, 2, parts.rodata[0], off(parts.rodata[0]), parts.rodata[1] - parts.rodata[0], 0, 0, 16);
  head(3, 1, 3, parts.data[0], off(parts.data[0]), parts.data[1] - parts.data[0], 0, 0, 16);
  head(4, 8, 3, parts.bss[0], off(parts.data[1]), parts.bss[1] - parts.bss[0], 0, 0, 16);
  head(5, 2, 0, 0, symAt, symtab.length, 6, firstGlobal, 8, 24);
  head(6, 3, 0, 0, strOff, str.length);
  head(7, 3, 0, 0, shstrOff, shstr.length);
  return file;
}
