// SPDX-License-Identifier: MIT
// Lesson 15.1: a program file starts with an ELF header. exec() tests its magic number, and the header
// says where the program headers are and how many. The example prints the magic number of each file that
// exec() is asked to run; the fix is a loop over the program headers that never steps to the next one.
import {HEADER, LOOP_HEAD} from './parts.mjs';

const BODY = String.raw`\bexec\s*\(\s*char\s*\*\s*path\s*,\s*char\s*\*\s*\*\s*argv\s*\)\s*\{(?:(?!\n\})[^])*`;
// The offset changes at all: in the loop's head, or as its own line, or computed from i.
const STEPS = String.raw`\boff\s*(?:[-+*]=|=\s*off\b|\+\+)|\belf\s*\.\s*phoff\s*\+`;

export default {
  id: 'elf-header',
  title: 'What makes a file a program',
  objective: 'Say how `exec` knows that a file is a program, and where it finds the parts to load.',
  intro: [
    'A program file in xv6 is in the ELF format. It starts with a header, `struct elfhdr` in `kernel/elf.h`. Its first field, `magic`, holds the file\u2019s first four bytes. `exec` reads the header from the file with `readi()`, and tests `magic` against `ELF_MAGIC`.',
    'These lines are in `exec()` in `kernel/exec.c`. Lines 6 and 7 are new: they print the name that `exec` was given, and `magic` in hex. `README` is a text file on xv6\u2019s disk, not a program.',
  ],
  focus: [8],
  program: `  // Read the ELF header
  if(readi(ip, 0, (uint64)&elf,
           0, sizeof(elf))
     != sizeof(elf))
    goto bad;
  printf("%s: %x\\n", path,
         elf.magic);
  if(elf.magic != ELF_MAGIC)
    goto bad;
`,
  kernel: {file: 'kernel/exec.c', from: HEADER, commands: ['README', 'echo hi'], limit: 100},
  output: true,
  question: {
    text: 'The page types `README` at the shell, as if it were a program, and then `echo hi`. What happens at `README`?',
    choices: [
      {value: 'A', label: 'xv6 runs the bytes of `README` as instructions, and the program stops with a fault',
        mistake: 'exec runs whatever file it is given',
        head: 'You chose A, but nothing of `README` ran.',
        text: 'Its first four bytes are not those of a program, so `exec` gave up before it made any memory, and the shell said `exec README failed`.'},
      {value: 'B', label: 'The shell says `exec README failed`', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The first four bytes of `README` are not those of a program, so `exec` gave up and returned -1, and the shell said so.'},
      {value: 'C', label: 'The shell shows the text of `README`',
        mistake: 'The shell shows a file that is not a program',
        head: 'You chose C, but the shell said `exec README failed`.',
        text: 'The shell only runs programs; `cat README` would show the text. The first four bytes of `README` are not those of a program, so `exec` gave up.'},
    ],
    none: {head: 'The shell said `exec README failed`.',
      text: 'The first four bytes of `README` are not those of a program, so `exec` gave up and returned -1.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and types `README`, then `echo hi`. Then read Output.',
  why: [
    'Every program file starts with the byte 0x7f and the letters E, L and F: in hex 7f 45 4c 46. Read as one number, with the first byte lowest, that is 0x464c457f, `ELF_MAGIC`, which `echo` shows. `README` starts with the text `xv6 `, the bytes 78 76 36 20, so its `magic` was 0x20367678. Line 8 went to `bad`, `exec` returned -1, and the shell\u2019s child printed `exec README failed`.',
    'The name of a file says nothing here. `exec` trusts only these four bytes, and then the rest of the header.',
    'The header also says where the program is. `entry` is the address of its first instruction: 0 for `echo`. `phoff` is where in the file its program headers start, and `phnum` is how many there are: for `echo`, 3 headers from byte 64.',
    'Each program header, `struct proghdr`, describes one part of the file: its `type`, where it is in the file (`off`), the address it goes to (`vaddr`), and its size. `exec` reads them one after another in a loop, and loads each one whose type is `ELF_PROG_LOAD`, a segment. `echo` has one segment, with its code and data; its other two headers carry information for other tools, and `exec` skips them.',
  ],
  tries: ['Add a line that prints `elf.phnum` too, and run `echo hi` again.'],
  takeaway: 'A program file starts with an ELF header. `exec` runs a file only if its first four bytes are 0x7f, E, L, F, and the header says where its program headers are and how many; those of type `ELF_PROG_LOAD` are the segments to load.',
  fix: {
    lang: 'c',
    focus: [1, 2],
    goal: ['These lines start the loop of `exec()` over the program headers. `off` is where in the file the next header is, and `readi()` reads `sizeof(ph)` bytes from there into `ph`. Now xv6 stops with `panic: init exiting` as it starts. Mend the lines, so that xv6 starts and the page can type `echo hi` at its shell. Output shows:', {code: 'hi'},
      {strong: 'The C here:', text: '`sizeof(ph)` is the size of one program header in bytes, 56. In `for(a; b; c, d)`, the comma lets the loop do two things at the end of each round: `c`, then `d`.'}],
    program: `  off = elf.phoff;
  for(i = 0; i < elf.phnum; i++){
    if(readi(ip, 0, (uint64)&ph,
             off, sizeof(ph))
       != sizeof(ph))
      goto bad;
    if(ph.type != ELF_PROG_LOAD)
      continue;
`,
    lab: {file: 'kernel/exec.c', from: LOOP_HEAD, commands: ['echo hi'], limit: 100, expect: ['hi'],
      require: [
        {file: 'kernel/exec.c', source: String.raw`${BODY}\belf\s*\.\s*phoff\b`, text: 'Output is right, but the program headers start where the ELF header says: at `elf.phoff`. A program whose headers are elsewhere in its file would not load.'},
      ],
      hints: [
        {stage: 'kernel', file: 'kernel/exec.c', source: String.raw`^(?<![^])(?:(?![^]*\bexec\s*\([^]*\bfor\s*\((?:(?!\bfor\b)[^;{])*;(?:(?!\bfor\b)[^;{])*;(?:(?!\bfor\b)[^;{])*\)\s*\{\s*\n\s*if\s*\(\s*readi\s*\(\s*ip\s*,\s*0\s*,\s*\(\s*uint64\s*\)\s*&\s*ph\b)|[^]*\bfor\b(?:(?!\breadi\s*\(\s*ip\s*,\s*0\s*,\s*\(\s*uint64\s*\)\s*&\s*ph\b)[^])*\bfor\b(?:(?!\breadi\s*\(\s*ip\s*,\s*0\s*,\s*\(\s*uint64\s*\)\s*&\s*ph\b)[^])*\breadi\s*\(\s*ip\s*,\s*0\s*,\s*\(\s*uint64\s*\)\s*&\s*ph\b)`, text: 'The kernel did not build. These lines start the loop: keep its head whole, `for(i = 0; i < elf.phnum; ...){`, with its `{`. The loop\u2019s `}` is further down in `exec()`, below these lines. Change only what happens at the end of each round.'},
        {stage: 'kernel', message: 'expected', text: 'The kernel did not build. Read the compiler\u2019s words and the line they name. The loop\u2019s `}` is further down in `exec()`, below these lines, so none is missing here: look for a missing `;` or `,`, or a bracket.'},
        {stage: 'panic', message: '^init exiting', file: 'kernel/exec.c', source: String.raw`^(?<![^])(?![^]*(?:${STEPS}))`, text: '`panic: init exiting`: process 1, `init`, stopped at its first instruction, address 0 (`sepc` 0, `scause` 0xc), because nothing was loaded there. `off` never changes, so the loop read the first header three times. That one is not a segment, so each time it went on to the next round.',
          more: 'Step `off` to the next header at the end of each round: `for(i = 0; i < elf.phnum; i++, off += sizeof(ph))`.'},
        {stage: 'panic', message: '^init exiting', text: '`panic: init exiting`: process 1 never ran `/init`, because its segment was not loaded. Does the first round read the header at `elf.phoff`, and each next round the one `sizeof(ph)` bytes further on, also after a round that ends at `continue`?'},
        {stage: 'panic', text: 'The kernel stopped as it started. Does the loop read `elf.phnum` headers, the first at `elf.phoff`, and each next one `sizeof(ph)` bytes further on?'},
        {stage: 'boot', text: 'It did not reach the shell. Does the loop read `elf.phnum` headers, the first at `elf.phoff`, and each next one `sizeof(ph)` bytes further on?'},
      ]},
    solution: {change: [['  for(i = 0; i < elf.phnum; i++){\n', '  for(i = 0; i < elf.phnum;\n      i++, off += sizeof(ph)){\n']],
      why: 'Each round must read the next program header, `sizeof(ph)` bytes after the one before; a step in the loop\u2019s head happens also after `continue`.'},
    pass: 'The loop now reads each program header in turn, and loads the one segment of `init`, of the shell and of `echo`.',
  },
};
