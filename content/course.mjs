// SPDX-License-Identifier: MIT
// The course's contents, in order. In this trial only lesson 2.1 is written.
// A lesson is data. It holds no page layout. README.md in this folder describes it.
import {HOW} from './how.mjs';
import {PLAN} from './plan.mjs';
import fork from './processes/fork.mjs';

const course = {
  name: 'xv6',
  mark: 'xv6',
  repository: 'https://github.com/snowch-labs/xv6-lab',
  heading: 'Learn how an operating system works, with xv6',
  lead: 'An operating system runs many programs on one computer, and keeps them apart. Here you write small C programs that run on xv6, a real teaching kernel, and see what the kernel does for them. This is a trial with one lesson.',
  facts: ['For people who can write small C programs', 'Nothing to install', 'No sign-up'],
  how: HOW,
  plan: PLAN,
  projects: [],
  chapters: [{
    number: 2,
    folder: 'processes',
    title: 'Processes',
    summary: 'Make processes with fork, wait for them, and run other programs.',
    lead: 'A process is a running program. Here you make new processes, and see which lines each of them runs.',
    lessons: [fork],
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
    return {...chapter, lessons: chapter.lessons.map(unit => page(unit, 'lesson', numbers[unit.id]))};
  });
  const fill = item => typeof item === 'string' ? item.replace(/\{([a-z][a-z-]*)\}/g, (all, id) => { if (!numbers[id]) throw Error(`There is no lesson ${id}: ${item}`); return numbers[id]; }) :
    Array.isArray(item) ? item.map(fill) : item && typeof item === 'object' ? Object.fromEntries(Object.entries(item).map(([key, part]) => [key, NOT_TEXT.has(key) ? part : fill(part)])) : item;
  return {...rest, chapters: fill(chapters)};
}
export const COURSE = numbered(course);
export const PROJECT_STEPS = [];
