// SPDX-License-Identifier: MIT
// The course's contents, in order. Chapters 1 to 18 are written, and the projects of Parts 1 to 4.
// A lesson is data. It holds no page layout. README.md in this folder describes it.
import {HOW} from './how.mjs';
import {PLAN} from './plan.mjs';
import write from './calls/write.mjs';
import exit from './calls/exit.mjs';
import getpid from './calls/getpid.mjs';
import fail from './calls/fail.mjs';
import callsTask from './calls/task.mjs';
import fork from './processes/fork.mjs';
import forkResult from './processes/fork-result.mjs';
import wait from './processes/wait.mjs';
import ownMemory from './processes/own-memory.mjs';
import execLesson from './processes/exec.mjs';
import execFails from './processes/exec-fails.mjs';
import processesTask from './processes/task.mjs';
import sbrkLesson from './memory/sbrk.mjs';
import newPage from './memory/new-page.mjs';
import badAddress from './memory/bad-address.mjs';
import kernelChecks from './memory/kernel-checks.mjs';
import noMemory from './memory/no-memory.mjs';
import forkCopies from './memory/fork-copies.mjs';
import memoryTask from './memory/task.mjs';
import descriptors from './files/descriptors.mjs';
import readOn from './files/read-on.mjs';
import dupLesson from './files/dup.mjs';
import linkLesson from './files/link.mjs';
import filesTask from './files/task.mjs';
import pipeLesson from './pipes/pipe.mjs';
import pipeEnd from './pipes/pipe-end.mjs';
import byteStream from './pipes/byte-stream.mjs';
import readerWaits from './pipes/reader-waits.mjs';
import redirect from './pipes/redirect.mjs';
import pipesTask from './pipes/task.mjs';
import ticks from './turns/ticks.mjs';
import turnsLesson from './turns/turns.mjs';
import asleep from './turns/asleep.mjs';
import killLesson from './turns/kill.mjs';
import turnsTask from './turns/task.mjs';
import ecall from './traps/ecall.mjs';
import trapframe from './traps/trapframe.mjs';
import processLesson from './traps/process.mjs';
import table from './traps/table.mjs';
import argumentsLesson from './traps/arguments.mjs';
import result from './traps/result.mjs';
import returnLesson from './traps/return.mjs';
import trapsTask from './traps/task.mjs';
import split from './page-tables/split.mjs';
import walkLesson from './page-tables/walk.mjs';
import guard from './page-tables/guard.mjs';
import kernelMap from './page-tables/kernel-map.mjs';
import trampoline from './page-tables/trampoline.mjs';
import copyLesson from './page-tables/copy.mjs';
import pageTablesTask from './page-tables/task.mjs';
import noProcess from './boot/no-process.mjs';
import stackLesson from './boot/stack.mjs';
import pagingOn from './boot/paging-on.mjs';
import allocator from './boot/allocator.mjs';
import firstProcess from './boot/first-process.mjs';
import bootTask from './boot/task.mjs';
import timer from './interrupts/timer.mjs';
import controller from './interrupts/controller.mjs';
import register from './interrupts/register.mjs';
import ring from './interrupts/ring.mjs';
import line from './interrupts/line.mjs';
import disk from './interrupts/disk.mjs';
import interruptsTask from './interrupts/task.mjs';
import contextLesson from './switching/context.mjs';
import yieldLesson from './switching/yield.mjs';
import preempt from './switching/preempt.mjs';
import handOver from './switching/hand-over.mjs';
import switchingTask from './switching/task.mjs';
import lockOwner from './locks/lock-owner.mjs';
import lockNesting from './locks/lock-nesting.mjs';
import lockWhole from './locks/lock-whole.mjs';
import lockSleep from './locks/lock-sleep.mjs';
import lockChannel from './locks/lock-channel.mjs';
import lockOrder from './locks/lock-order.mjs';
import lockPipe from './locks/lock-pipe.mjs';
import locksTask from './locks/task.mjs';
import superblock from './file-system/superblock.mjs';
import blockCache from './file-system/block-cache.mjs';
import inodeLock from './file-system/inode-lock.mjs';
import pathNames from './file-system/path-names.mjs';
import bitmap from './file-system/bitmap.mjs';
import indirect from './file-system/indirect.mjs';
import truncate from './file-system/truncate.mjs';
import fileSystemTask from './file-system/task.mjs';
import logRoom from './log/log-room.mjs';
import logLast from './log/log-last.mjs';
import logHeader from './log/log-header.mjs';
import logReplay from './log/log-replay.mjs';
import logTask from './log/task.mjs';
import elfHeader from './loading/elf-header.mjs';
import bss from './loading/bss.mjs';
import execStack from './loading/exec-stack.mjs';
import execCommit from './loading/exec-commit.mjs';
import redirectFile from './loading/redirect-file.mjs';
import loadingTask from './loading/task.mjs';
import cardBus from './network-card/card-bus.mjs';
import cardSend from './network-card/card-send.mjs';
import cardReceive from './network-card/card-receive.mjs';
import cardInterrupt from './network-card/card-interrupt.mjs';
import networkCardTask from './network-card/task.mjs';
import frameAddresses from './ping/frame-addresses.mjs';
import whoHas from './ping/who-has.mjs';
import headerChecksum from './ping/header-checksum.mjs';
import echoReply from './ping/echo-reply.mjs';
import pingTask from './ping/task.mjs';
import udpHeader from './udp/udp-header.mjs';
import udpDatagram from './udp/udp-datagram.mjs';
import udpPort from './udp/udp-port.mjs';
import udpLost from './udp/udp-lost.mjs';
import udpTask from './udp/task.mjs';
import starter from './projects/starter.mjs';
import pipeline from './projects/pipeline.mjs';
import watch from './projects/watch.mjs';
import lockCount from './projects/lock-count.mjs';

const course = {
  name: 'xv6 Lab',
  mark: 'xv6',
  repository: 'https://github.com/snowch-labs/xv6-lab',
  heading: 'Learn how an operating system works, with xv6',
  lead: 'An operating system runs many programs on one computer, and keeps them apart. Here you write small C programs that run on xv6, a real teaching kernel, and see what the kernel does for them. Chapters 1 to 6 are ready, with optional projects at the end of Parts 1 and 2, and so are Chapters 7 to 9, the optional chapters of Part 3, inside the kernel, with a project of their own, and Chapters 10 to 12 of Part 4: interrupts and devices, switching between processes, and locks, with a project too. So are Chapters 13 to 15, all of Part 5: the file system on disk, the log that keeps it whole, and loading a program. Of Part 6, the network, Chapters 16 to 18 are ready: a network card driver, answering a ping, and short messages, called UDP datagrams.',
  facts: ['For people who can write small C programs', 'Nothing to install', 'No sign-up', 'Works without a connection, once you save it in Settings'],
  how: HOW,
  plan: PLAN,
  // The optional project at the end of a part. `part` is the place of the part in plan.mjs, from 0.
  projects: [starter, pipeline, watch, lockCount],
  chapters: [{
    number: 1,
    folder: 'calls',
    title: 'Programs ask the kernel',
    summary: 'Write with a system call, end a program, and check what a call gives back.',
    lead: 'A program asks the kernel for everything that it cannot do by itself, with system calls. Here you write bytes, end a program, and read what a call gives back.',
    lessons: [write, exit, getpid, fail],
    task: callsTask,
  }, {
    number: 2,
    folder: 'processes',
    title: 'Processes',
    summary: 'Make processes with fork, wait for them, and run other programs.',
    lead: 'A process is a running program. Here you make new processes, and see which lines each of them runs.',
    lessons: [fork, forkResult, wait, ownMemory, execLesson, execFails],
    task: processesTask,
  }, {
    number: 3,
    folder: 'memory',
    title: 'Memory',
    summary: 'Ask the kernel for more memory, give it back, and see what happens when there is none.',
    lead: 'Each process has memory of its own, from address 0 up to an end. Here you ask the kernel for more and give it back, and see what the kernel does with a bad address and when there is no memory left.',
    lessons: [sbrkLesson, newPage, badAddress, kernelChecks, noMemory, forkCopies],
    task: memoryTask,
  }, {
    number: 4,
    folder: 'files',
    title: 'Files',
    summary: 'Open, read and write files, and see what a descriptor is.',
    lead: 'A program reaches a file through a small number, a descriptor. Here you open and close files, read on through them, share one open file between two descriptors, and give a file a second name.',
    lessons: [descriptors, readOn, dupLesson, linkLesson],
    task: filesTask,
  }, {
    number: 5,
    folder: 'pipes',
    title: 'Pipes',
    summary: 'Send bytes from one process to another, and close the ends in time.',
    lead: 'A pipe carries bytes from one process to another. Here you write into a pipe and read from it, see when a reader waits and when it sees the end, and send a program\u2019s output into a pipe.',
    lessons: [pipeLesson, pipeEnd, byteStream, readerWaits, redirect],
    task: pipesTask,
  }, {
    number: 6,
    folder: 'turns',
    title: 'Taking turns',
    summary: 'Let processes sleep, wake and share the one processor.',
    lead: 'Processes share the machine\u2019s one processor. Here you see how long a sleep lasts, how busy processes take turns, what a waiting process does, and how `kill` ends a process.',
    lessons: [ticks, turnsLesson, asleep, killLesson],
    task: turnsTask,
  }, {
    number: 7,
    folder: 'traps',
    title: 'From a call into the kernel and back',
    summary: 'Follow `ecall` into the kernel, and back to the program.',
    lead: 'A system call leaves the program, runs in the kernel, and comes back. Here you change xv6 itself, line by line, to see each step of the way: how the kernel is entered, where it keeps the program\u2019s registers, how it finds the process and the function, and how it goes back.',
    lessons: [ecall, trapframe, processLesson, table, argumentsLesson, result, returnLesson],
    task: trapsTask,
  }, {
    number: 8,
    folder: 'page-tables',
    title: 'Page tables',
    summary: 'Turn a program\u2019s address into a real one.',
    lead: 'Each process has addresses of its own, and its page table turns each one into a place in the machine\u2019s memory. Here you change xv6 to see how an address is cut into parts, how a walk follows the table, which bits let a program use a page, what the kernel maps for itself, and how it copies a program\u2019s bytes page by page.',
    lessons: [split, walkLesson, guard, kernelMap, trampoline, copyLesson],
    task: pageTablesTask,
  }, {
    number: 9,
    folder: 'boot',
    title: 'Starting the kernel',
    summary: 'Follow xv6 from its first instruction to its first process.',
    lead: 'Before any program runs, the kernel sets itself up. Here you change xv6 to see each step as it starts: what runs before any process, the stack that C needs, the moment paging turns on, where pages come from, and how the first process is made by hand.',
    lessons: [noProcess, stackLesson, pagingOn, allocator, firstProcess],
    task: bootTask,
  }, {
    number: 10,
    folder: 'interrupts',
    title: 'Interrupts and devices',
    summary: 'See how the timer, the serial port and the disk interrupt the kernel.',
    lead: 'A device does its work on its own, and interrupts the kernel when it has something to say. Here you change xv6 to see what the timer\u2019s interrupt counts, how the kernel learns which device interrupted, what a device\u2019s register is, how output waits in a ring, how the console keeps a line until Enter, and how the disk reads a block into memory by itself.',
    lessons: [timer, controller, register, ring, line, disk],
    task: interruptsTask,
  }, {
    number: 11,
    folder: 'switching',
    title: 'Switching between processes',
    summary: 'Save one process and go on with another.',
    lead: 'One processor runs many processes, one at a time. Here you change xv6 to see how it hands the processor from one to the next: what a switch saves, the rules it checks, how the timer takes the processor from a busy process, and why `sleep()` holds a lock until the very last moment.',
    lessons: [contextLesson, yieldLesson, preempt, handOver],
    task: switchingTask,
  }, {
    number: 12,
    folder: 'locks',
    title: 'Locks',
    summary: 'Keep two parts of the kernel from changing the same thing at once.',
    lead: 'Many processes run the same kernel, and change the same records. Here you change xv6\u2019s locks to see what each part of them is for: the swap that claims a lock, interrupts kept off, a change seen whole, a lock to hold while waiting, the channel of a wakeup, one order of locks, and the pipe\u2019s lock.',
    lessons: [lockOwner, lockNesting, lockWhole, lockSleep, lockChannel, lockOrder, lockPipe],
    task: locksTask,
  }, {
    number: 13,
    folder: 'file-system',
    title: 'The file system on disk',
    summary: 'Find a file\u2019s bytes on the disk, block by block.',
    lead: 'A file is kept on the disk in blocks, with records that say which blocks are whose. Here you change xv6 to see each of those records at work: the superblock that maps the disk, the cache that keeps blocks in memory, the inode that is read under its lock, a path followed name by name, the bitmap of used blocks, the list block of a large file, and the blocks that a file gives back.',
    lessons: [superblock, blockCache, inodeLock, pathNames, bitmap, indirect, truncate],
    task: fileSystemTask,
  }, {
    number: 14,
    folder: 'log',
    title: 'The log',
    summary: 'Keep the disk whole when the machine stops in the middle of a change.',
    lead: 'A change to a file writes several blocks of the disk, and the power can go off between any two. Here you change xv6\u2019s log, and turn the power off in the middle of a change, to see how it keeps the disk whole: the room that each operation reserves, the commit that waits for the last one, the header that makes a commit count, and the replay as xv6 starts.',
    lessons: [logRoom, logLast, logHeader, logReplay],
    task: logTask,
  }, {
    number: 15,
    folder: 'loading',
    title: 'Loading a program',
    summary: 'Read a program file and put it in memory.',
    lead: 'A program is a file until `exec` loads it. Here you change `exec` and the memory it gives, to see what each step is for: the header that makes a file a program, the memory a program needs beyond its file, its arguments on the new stack, the end where the process changes only when nothing can fail, and how the shell sends a program\u2019s output to a file.',
    lessons: [elfHeader, bss, execStack, execCommit, redirectFile],
    task: loadingTask,
  }, {
    number: 16,
    folder: 'network-card',
    title: 'A network card driver',
    summary: 'Send and receive frames with the card\u2019s rings and its interrupt.',
    lead: 'A network card sends and receives frames by itself, from rings of descriptors in memory, and interrupts the kernel when a frame has come. Here you change xv6\u2019s driver to see where the card\u2019s registers are, how the driver gives the card a frame to send, where it finds a frame that came in, and how the card\u2019s interrupt starts and ends.',
    lessons: [cardBus, cardSend, cardReceive, cardInterrupt],
    task: networkCardTask,
  }, {
    number: 17,
    folder: 'ping',
    title: 'Answering a ping',
    summary: 'Tell another machine this one\u2019s hardware address when it asks, and answer a ping.',
    lead: 'Another machine on the wire asks questions, and the kernel answers them. Here you change xv6\u2019s network code to see where a frame goes, which machine answers an ARP request, when an IP header needs a new checksum, and which ICMP messages get an echo back.',
    lessons: [frameAddresses, whoHas, headerChecksum, echoReply],
    task: pingTask,
  }, {
    number: 18,
    folder: 'udp',
    title: 'Short messages',
    summary: 'Let programs send and receive short messages, called UDP datagrams, through the kernel.',
    lead: 'A program can send a short message, a UDP datagram, to a port of another machine, and wait for the ones that come to its own port. Here the kernel gets a small UDP, ready-made, and you change it to see each part: the header and its ports, one datagram for each send, the queue that the port picks, and what is lost when no one can take a datagram.',
    lessons: [udpHeader, udpDatagram, udpPort, udpLost],
    task: udpTask,
  }],
};

// Gives every page its number, its folder and the name its saved work has.
const NOT_TEXT = new Set(['program', 'blank', 'answer', 'change', 'code', 'source', 'message', 'out', 'output', 'id']);
// A project is one program in steps. Each step is a program to write, as a lesson's fix is: it has a
// `fix`. A step's `program` is the answer of the step before, and its answer is the whole program.
// A kernel project (with `lab`) changes xv6's files in steps: each step is a lab check of its own, and
// its `answer` changes the files as the step before left them.
const projectPage = project => project.lab ? {...project, kind: 'project', folder: project.id, key: `projects/${project.id}`, steps: project.steps.map(({id, title, goal, help, outline, answer, why, programs, commands, expect, require, hints, pass}) =>
  ({id, key: `projects/${project.id}/${id}`, kind: 'project-step', title, goal, help, outline, answer, why, lab: {programs, commands, expect, require, hints, pass}}))} : ({...project, kind: 'project', folder: project.id, key: `projects/${project.id}`, steps: project.steps.map(({id, title, help, outline, answer, why, ...fix}, i, all) => {
  const program = i ? all[i - 1].answer : fix.program;
  return {id, key: `projects/${project.id}/${id}`, kind: 'project-step', title, help, outline, fix: {...fix, lang: 'c', program, whole: true, solution: {change: [[program, answer]], why}}};
})});
export function numbered({chapters, projects = [], ...rest}) {
  const numbers = Object.create(null);
  chapters = chapters.map(chapter => {
    const page = (unit, kind, number) => unit && {...unit, kind, number, folder: unit.id, key: `${chapter.folder}/${unit.id}`};
    for (const [i, {id}] of chapter.lessons.entries()) {
      if (numbers[id]) throw Error(`The lesson name ${id} is used twice, in ${numbers[id]} and ${chapter.number}.${i + 1}`);
      numbers[id] = `${chapter.number}.${i + 1}`;
    }
    return {...chapter, lessons: chapter.lessons.map(unit => page(unit, 'lesson', numbers[unit.id])), task: page(chapter.task, 'task')};
  });
  const fill = item => typeof item === 'string' ? item.replace(/\{([a-z][a-z-]*)\}/g, (all, id) => { if (!numbers[id]) throw Error(`There is no lesson ${id}: ${item}`); return numbers[id]; }) :
    Array.isArray(item) ? item.map(fill) : item && typeof item === 'object' ? Object.fromEntries(Object.entries(item).map(([key, part]) => [key, NOT_TEXT.has(key) ? part : fill(part)])) : item;
  return {...rest, projects: fill(projects.map(projectPage)), chapters: fill(chapters)};
}
export const COURSE = numbered(course);
// The steps of every project. Each is a program to write, with a check.
export const PROJECT_STEPS = COURSE.projects.flatMap(project => project.steps);
