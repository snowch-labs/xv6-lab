// SPDX-License-Identifier: MIT
// The source lines of one object that TinyCC compiled with -gdwarf: its .debug_line (DWARF 5),
// read with the addresses that kernel-link.mjs gave its sections.
//   linesOf(bytes, addressOf) -> [{address, file, line}], in order of address
// addressOf(sectionIndex) is the address of that section in the image, or undefined.

const uleb = (b, at) => { let x = 0, shift = 0, c; do { c = b[at.i++]; x += (c & 127) * 2 ** shift; shift += 7; } while (c & 128); return x; };
const sleb = (b, at) => { let x = 0, shift = 0, c; do { c = b[at.i++]; x += (c & 127) * 2 ** shift; shift += 7; } while (c & 128); return c & 64 ? x - 2 ** shift : x; };

export function linesOf(bytes, addressOf) {
  const b = new Uint8Array(bytes), v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const u16 = o => v.getUint16(o, true), u32 = o => v.getUint32(o, true), u64 = o => Number(v.getBigUint64(o, true));
  const sections = [];
  for (let i = 0; i < u16(60); i++) {
    const o = u64(40) + i * u16(58);
    sections.push({nameAt: u32(o), type: u32(o + 4), offset: u64(o + 24), size: u64(o + 32), link: u32(o + 40), info: u32(o + 44), entry: u64(o + 56)});
  }
  const text = (at, i) => { let e = at + i; while (b[e]) e++; return new TextDecoder().decode(b.subarray(at + i, e)); };
  for (const s of sections) s.name = text(sections[u16(62)].offset, s.nameAt);
  const line = sections.findIndex(s => s.name === '.debug_line'), strs = sections.find(s => s.name === '.debug_line_str'), debugStr = sections.find(s => s.name === '.debug_str');
  if (line < 0) return [];
  // The relocations of .debug_line: offset -> value. An address in a loaded section, or an offset
  // in another (such as .debug_line_str), which is the symbol's value plus the addend.
  const table = sections.find(s => s.type === 2), relocated = new Map();
  for (const r of sections.filter(s => s.type === 4 && s.info === line)) for (let o = r.offset; o < r.offset + r.size; o += r.entry) {
    const symbol = table.offset + Number(v.getBigUint64(o + 8, true) >> 32n) * 24, section = u16(symbol + 6);
    const base = addressOf(section) ?? 0;
    relocated.set(sections[line].offset + u64(o), base + u64(symbol + 8) + Number(v.getBigInt64(o + 16, true)));   // r_offset counts from the section
  }
  const word = (at, size) => relocated.has(at) ? relocated.get(at) : size === 8 ? u64(at) : size === 4 ? u32(at) : size === 2 ? u16(at) : b[at];
  const rows = [], sec = sections[line];
  for (let unit = sec.offset; unit < sec.offset + sec.size;) {
    const length = u32(unit), end = unit + 4 + length, at = {i: unit + 4};
    if (u16(at.i) !== 5) { unit = end; continue; }   // only DWARF 5, which tcc -gdwarf writes
    at.i += 2;
    const addressSize = b[at.i++]; at.i++;                         // address size, segment selector size
    const headerLength = u32(at.i); at.i += 4;
    const program = at.i + headerLength;
    const minLength = b[at.i++]; at.i++;                           // maximum operations per instruction
    at.i++;                                                        // default is_stmt
    const lineBase = (b[at.i++] << 24) >> 24, lineRange = b[at.i++], opcodeBase = b[at.i++];
    const lengths = [0, ...b.subarray(at.i, at.i + opcodeBase - 1)]; at.i += opcodeBase - 1;
    // Directory and file entries: their formats, then the entries.
    const entries = () => {
      const formats = [], n = b[at.i++];
      for (let k = 0; k < n; k++) formats.push([uleb(b, at), uleb(b, at)]);
      const list = [], count = uleb(b, at);
      for (let k = 0; k < count; k++) {
        const entry = {};
        for (const [content, form] of formats) {
          let value;
          if (form === 0x1f || form === 0x0e) { const from = form === 0x1f ? strs : debugStr; value = from ? text(from.offset, word(at.i, 4)) : ''; at.i += 4; }    // line_strp, strp
          else if (form === 0x08) { value = text(0, at.i); at.i += value.length + 1; }                                  // string
          else if (form === 0x0f) value = uleb(b, at);                                                                   // udata
          else if (form === 0x0b) value = b[at.i++];                                                                     // data1
          else if (form === 0x05) { value = u16(at.i); at.i += 2; }                                                      // data2
          else if (form === 0x1e) at.i += 16;                                                                            // data16 (MD5)
          else throw new Error(`DWARF form 0x${form.toString(16)} in .debug_line`);
          entry[content] = value;   // 1: path, 2: directory index
        }
        list.push(entry);
      }
      return list;
    };
    const dirs = entries(), files = entries().map(f => (f[2] && dirs[f[2]]?.[1] && !String(f[1]).includes('/') ? `${dirs[f[2]][1]}/` : '') + f[1]);
    at.i = program;
    let address = 0, file = 1, row = 1;
    const emit = () => rows.push({address, file: files[file] ?? '', line: row});
    while (at.i < end) {
      const op = b[at.i++];
      if (op >= opcodeBase) {
        const adjusted = op - opcodeBase;
        address += Math.floor(adjusted / lineRange) * minLength; row += lineBase + adjusted % lineRange; emit();
      } else if (op === 0) {
        const len = uleb(b, at), next = at.i + len, sub = b[at.i++];
        if (sub === 1) { address = 0; file = 1; row = 1; }                         // end_sequence
        else if (sub === 2) address = word(at.i, addressSize);                      // set_address
        at.i = next;
      } else if (op === 1) emit();                                                  // copy
      else if (op === 2) address += uleb(b, at) * minLength;                        // advance_pc
      else if (op === 3) row += sleb(b, at);                                        // advance_line
      else if (op === 4) file = uleb(b, at);                                        // set_file
      else if (op === 8) address += Math.floor((255 - opcodeBase) / lineRange) * minLength;   // const_add_pc
      else if (op === 9) { address += u16(at.i); at.i += 2; }                       // fixed_advance_pc
      else for (let k = 0; k < lengths[op]; k++) uleb(b, at);                       // the others: skip their operands
    }
    unit = end;
  }
  return rows.filter(r => r.address).sort((x, y) => x.address - y.address);
}

// The line of an address: the row with the highest address at or below it, from `rows` of all objects.
export function lineAt(rows, address) {
  let lo = 0, hi = rows.length - 1, found = null;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (rows[mid].address <= address) { found = rows[mid]; lo = mid + 1; } else hi = mid - 1; }
  return found;
}
