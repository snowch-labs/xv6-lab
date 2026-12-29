// SPDX-License-Identifier: MIT
// The breaks of lesson 15.1's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const HEAD = '  for(i = 0; i < elf.phnum;\n      i++, off += sizeof(ph)){\n';
const REST = '    if(readi(ip, 0, (uint64)&ph,\n             off, sizeof(ph))\n       != sizeof(ph))\n      goto bad;\n    if(ph.type != ELF_PROG_LOAD)\n      continue;\n';
export default answer => edited(answer, [
  ['the step as its own line after readi', [HEAD + '    if(readi(ip, 0, (uint64)&ph,\n             off, sizeof(ph))\n       != sizeof(ph))\n      goto bad;\n', '  for(i = 0; i < elf.phnum; i++){\n    if(readi(ip, 0, (uint64)&ph,\n             off, sizeof(ph))\n       != sizeof(ph))\n      goto bad;\n    off += sizeof(ph);\n']],
  ['the offset from i', [HEAD + '    if(readi(ip, 0, (uint64)&ph,\n             off,', '  for(i = 0; i < elf.phnum; i++){\n    if(readi(ip, 0, (uint64)&ph,\n             elf.phoff + i * sizeof(ph),']],
  ['the step only after the type test', [HEAD + REST, '  for(i = 0; i < elf.phnum; i++){\n' + REST + '    off += sizeof(ph);\n']],
  ['a comma missing in the head', ['i++, off += sizeof(ph)', 'i++ off += sizeof(ph)']],
  ['a semicolon missing after off', ['  off = elf.phoff;\n', '  off = elf.phoff\n']],
  ['a misspelt name in the head', ['off += sizeof(ph)', 'of += sizeof(ph)']],
  ['a step of 1 byte', ['off += sizeof(ph)', 'off += 1']],
  ['one header only', ['i < elf.phnum', 'i < 1']],
  ['off from 0', ['  off = elf.phoff;\n', '  off = 0;\n']],
  ['the offset hard-coded at 64', ['  off = elf.phoff;\n', '  off = 64;\n']],
]);
