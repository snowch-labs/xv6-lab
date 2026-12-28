// SPDX-License-Identifier: MIT
// Every chapter of the course in order, by part, also the ones that are not written yet. Chapters 1
// and 2 are written. The rest is the plan of the course.
export const PLAN = [
  {title: 'Programs and processes', summary: 'Ask the kernel for work, make processes, and run other programs.', chapters: [
    {folder: 'calls', title: 'Programs ask the kernel', summary: 'Write with a system call, end a program, and check what a call gives back.'},
    {folder: 'processes'},
    {folder: 'memory', title: 'Memory', summary: 'See that each process has its own memory, and ask the kernel for more.'},
  ]},
  {title: 'Files and processes together', summary: 'Open files, join processes with pipes, and let them take turns.', chapters: [
    {folder: 'files', title: 'Files', summary: 'Open, read and write files, and see what a descriptor is.'},
    {folder: 'pipes', title: 'Pipes', summary: 'Send bytes from one process to another, and close the ends in time.'},
    {folder: 'turns', title: 'Taking turns', summary: 'Let processes sleep, wake and share the one processor.'},
  ]},
  {title: 'How a system call works', summary: 'Follow a call into the kernel and back, and read a page table.', optional: true, chapters: [
    {folder: 'traps', title: 'From a call into the kernel and back', summary: 'Follow `ecall` into the kernel, and back to the program.'},
    {folder: 'page-tables', title: 'Page tables', summary: 'Turn a program\u2019s address into a real one.'},
    {folder: 'boot', title: 'Starting the kernel', summary: 'See what the kernel does before the first process runs.'},
  ]},
  {title: 'Devices, switching and locks', summary: 'Interrupts, switching between processes, and locks.', optional: true, chapters: [
    {folder: 'interrupts', title: 'Interrupts and devices', summary: 'See how the timer and the serial port interrupt the kernel.'},
    {folder: 'switching', title: 'Switching between processes', summary: 'Save one process and go on with another.'},
    {folder: 'locks', title: 'Locks', summary: 'Keep two parts of the kernel from changing the same thing at once.'},
  ]},
  {title: 'Files on disk and loading programs', summary: 'Blocks, the log, and loading a program from its file.', optional: true, chapters: [
    {folder: 'file-system', title: 'The file system on disk', summary: 'Find a file\u2019s bytes on the disk, block by block.'},
    {folder: 'log', title: 'The log', summary: 'Keep the disk whole when the machine stops in the middle of a change.'},
    {folder: 'loading', title: 'Loading a program', summary: 'Read a program file and put it in memory.'},
  ]},
  // Kept small: a driver, ARP, answering a ping, then UDP. TCP is left out. It needs interrupts and
  // locks, and a network card in the emulator, which the runtime does not have yet.
  {title: 'The network', summary: 'What the kernel does when a program sends a packet: a network card driver, ARP, ping and UDP.', optional: true, chapters: [
    {folder: 'network-card', title: 'A network card driver', summary: 'Send and receive frames with the card\u2019s buffers and its interrupts.'},
    {folder: 'ping', title: 'Answering a ping', summary: 'Find a host\u2019s hardware address with ARP, and answer a ping.'},
    {folder: 'udp', title: 'UDP', summary: 'Let programs send and receive datagrams through the kernel.'},
  ]},
];
