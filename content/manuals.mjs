// SPDX-License-Identifier: MIT
// The Manuals panel: the xv6 calls that the lessons use, in our own words, with a link to their
// source in xv6. In this trial the one lesson uses three.
// The commit the runtime's kernel comes from.
const SRC = 'https://github.com/mit-pdos/xv6-riscv/blob/d7c0a1b7a703f7366942092f9cf421b6cd111a36/';
const CALLS = [
  {id: 'fork', group: 'Processes', name: 'int fork(void)', what: 'Makes a new process, the child, with a copy of the memory of the process that called it. Both processes go on right after the call.',
    example: 'fork();', note: 'In the parent the call gives the child\u2019s number. In the child it gives 0.', docs: SRC + 'kernel/proc.c', words: 'process child parent copy'},
  {id: 'exit', group: 'Processes', name: 'void exit(int status)', what: 'Ends the process. The number is its exit status.',
    example: 'exit(0);', note: 'The call never comes back. 0 means that all went well.', docs: SRC + 'kernel/proc.c', words: 'end stop status'},
  {id: 'printf', group: 'Output', name: 'void printf(const char *format, ...)', what: 'Shows text. xv6 has its own small printf, which knows %d, %x, %p, %s and %c.',
    example: 'printf("one\\n");', note: '\\n ends the line.', docs: SRC + 'user/printf.c', words: 'print show text output'},
];
export const REFERENCE = {
  calls: CALLS.map(call => ({...call, manual: 'xv6', first: 'lesson 2.1'})),
  manuals: [{name: 'xv6', version: 'd7c0a1b', docs: 'https://github.com/mit-pdos/xv6-riscv/tree/d7c0a1b7a703f7366942092f9cf421b6cd111a36'}],
  lessons: {'processes/fork': ['fork', 'printf', 'exit']},
};
