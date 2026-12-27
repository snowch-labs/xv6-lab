// SPDX-License-Identifier: MIT
// The Manuals panel: the xv6 calls that the lessons use, in our own words, with a link to their
// source in xv6.
// The commit the runtime's kernel comes from.
const SRC = 'https://github.com/mit-pdos/xv6-riscv/blob/d7c0a1b7a703f7366942092f9cf421b6cd111a36/';
const CALLS = [
  {id: 'fork', group: 'Processes', name: 'int fork(void)', what: 'Makes a new process, the child, with a copy of the memory of the process that called it. Both processes go on right after the call.',
    example: 'fork();', note: 'In the parent the call gives the child\u2019s number. In the child it gives 0.', docs: SRC + 'kernel/proc.c', words: 'process child parent copy'},
  {id: 'wait', group: 'Processes', name: 'int wait(int *status)', what: 'Waits until a child of the process has ended, and gives back its process ID. Puts the child\u2019s exit status where status points.',
    example: 'int status;\nwait(&status);', note: 'With 0 in place of an address, it only waits. With no child, it gives back -1 at once.', docs: SRC + 'kernel/proc.c', words: 'wait child status end'},
  {id: 'exec', group: 'Processes', name: 'int exec(char *name, char **argv)', what: 'Runs the program with that name in this process, in place of the program that called it. argv is its list of texts: the name first, then the arguments, then 0.',
    example: 'char *argv[] = {"echo", "hi", 0};\nexec("echo", argv);', note: 'A working exec does not come back. One that fails gives back -1.', docs: SRC + 'kernel/exec.c', words: 'exec run program replace arguments argv'},
  {id: 'getpid', group: 'Processes', name: 'int getpid(void)', what: 'Gives the number of the process that calls it, its process ID.',
    example: 'printf("%d\\n", getpid());', note: 'The number stays the same while the process runs.', docs: SRC + 'kernel/sysproc.c', words: 'process number id pid'},
  {id: 'exit', group: 'Processes', name: 'int exit(int status)', what: 'Ends the process. The number is its exit status.',
    example: 'exit(0);', note: 'The call never comes back. 0 means that all went well.', docs: SRC + 'kernel/proc.c', words: 'end stop status'},
  {id: 'write', group: 'Output', name: 'int write(int fd, const void *bytes, int n)', what: 'Writes the first n bytes. With fd 1 they go to Output.',
    example: 'write(1, "hi\\n", 3);', note: 'It gives back how many bytes it wrote, or -1 when it fails.', docs: SRC + 'kernel/sysfile.c', words: 'write bytes output count'},
  {id: 'open', group: 'Files', name: 'int open(const char *name, int mode)', what: 'Opens the file with that name. Mode 0 opens it only to read.',
    example: 'int fd = open("README", 0);', note: 'It gives back a small number for the file, or -1 when it fails, as when there is no such file.', docs: SRC + 'kernel/sysfile.c', words: 'open file name fail'},
  {id: 'printf', group: 'Output', name: 'void printf(const char *format, ...)', what: 'Shows text. xv6 has its own small printf, which knows %d, %x, %p, %s and %c.',
    example: 'printf("one\\n");', note: '\\n ends the line.', docs: SRC + 'user/printf.c', words: 'print show text output'},
];
// The lesson where each call is first used.
const FIRST = {write: '1.1', exit: '1.1', printf: '1.2', getpid: '1.3', open: '1.4', fork: '2.1', wait: '2.3', exec: '2.5'};
export const REFERENCE = {
  calls: CALLS.map(call => ({...call, manual: 'xv6', first: `lesson ${FIRST[call.id]}`})),
  manuals: [{name: 'xv6', version: 'd7c0a1b', docs: 'https://github.com/mit-pdos/xv6-riscv/tree/d7c0a1b7a703f7366942092f9cf421b6cd111a36'}],
  lessons: {'calls/write': ['write', 'exit'], 'calls/exit': ['exit', 'printf'], 'calls/getpid': ['getpid', 'printf', 'exit'],
    'calls/fail': ['open', 'printf', 'exit'], 'processes/fork': ['fork', 'printf', 'exit'],
    'processes/fork-result': ['fork', 'getpid', 'printf', 'exit'], 'processes/wait': ['wait', 'fork', 'exit', 'printf'],
    'processes/own-memory': ['fork', 'wait', 'exit', 'printf'], 'processes/exec': ['exec', 'printf', 'exit'], 'processes/exec-fails': ['exec', 'printf', 'exit']},
};
