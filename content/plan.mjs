// SPDX-License-Identifier: MIT
// Every chapter of the course in order, by part, also the ones that are not written yet. Chapters 1
// to 5 are written. The rest is the plan of the course.
export const PLAN = [
  {title: 'Programs and processes', summary: 'Ask the kernel for work, make processes, and run other programs.', chapters: [
    {folder: 'calls', title: 'Programs ask the kernel', summary: 'Write with a system call, end a program, and check what a call gives back.'},
    {folder: 'processes'},
    {folder: 'memory'},
  ]},
  {title: 'Files and processes together', summary: 'Open files, join processes with pipes, and let them take turns.', chapters: [
    {folder: 'files'},
    {folder: 'pipes'},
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
  // locks, and a network card in the emulator, which the runtime does not have yet: a virtio-net
  // device, built like the virtio disk, is a smaller job than an E1000, which needs a PCI bus. This
  // part also needs C Foundry's "Structs" and "Bits and bytes", as parts 3 to 5 do (issue 21).
  {title: 'The network', summary: 'What the kernel does when a program sends data to another machine: drive the network card, answer other machines, and carry short messages.', optional: true, chapters: [
    {folder: 'network-card', title: 'A network card driver', summary: 'Send and receive frames with the card\u2019s buffers and its interrupts.'},
    {folder: 'ping', title: 'Answering a ping', summary: 'Tell another machine this one\u2019s hardware address when it asks, and answer a ping.'},
    {folder: 'udp', title: 'Short messages', summary: 'Let programs send and receive short messages, called UDP datagrams, through the kernel.'},
  ]},
];
