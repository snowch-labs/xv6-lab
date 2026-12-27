// SPDX-License-Identifier: MIT
// The course's contents, in order. Chapters 1 to 3 are written.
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

const course = {
  name: 'xv6',
  mark: 'xv6',
  repository: 'https://github.com/snowch-labs/xv6-lab',
  heading: 'Learn how an operating system works, with xv6',
  lead: 'An operating system runs many programs on one computer, and keeps them apart. Here you write small C programs that run on xv6, a real teaching kernel, and see what the kernel does for them. Chapters 1 to 3 are ready.',
  facts: ['For people who can write small C programs', 'Nothing to install', 'No sign-up'],
  how: HOW,
  plan: PLAN,
  projects: [],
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
  }],
};

// Gives every page its number, its folder and the name its saved work has.
const NOT_TEXT = new Set(['program', 'blank', 'answer', 'change', 'code', 'source', 'message', 'out', 'output', 'id']);
export function numbered({chapters, ...rest}) {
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
  return {...rest, chapters: fill(chapters)};
}
export const COURSE = numbered(course);
export const PROJECT_STEPS = [];
