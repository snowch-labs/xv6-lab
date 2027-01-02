// SPDX-License-Identifier: MIT
// The lessons quote the Output of their examples. This holds those quotes against the real Output
// that the committed break report of each lesson starts with, without a browser:
//   node --test tests/quotes.test.mjs
// A report's first line names the runtime that it was run on (runtime-pin.mjs). When the runtime
// changes, or an example does, run the reports again (README.md), then mend the quotes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {solved} from '../src/answer.mjs';
import {claims, goalBlocks, goalLines, holds, holdsLines} from './quotes.mjs';
import {requestOf} from './request.mjs';
import {header, pinOf, runtimeFiles} from './runtime-pin.mjs';

const root = new URL('../', import.meta.url);
const read = name => fs.readFileSync(new URL(name, root), 'utf8');
const reports = fs.readdirSync(new URL('tests/reports', root)).filter(name => name.endsWith('.md'));
const lessons = [];
for (const chapter of fs.readdirSync(new URL('content', root), {withFileTypes: true}).filter(item => item.isDirectory())) {
  for (const file of fs.readdirSync(new URL(`content/${chapter.name}`, root)).filter(name => name.endsWith('.mjs'))) {
    const lesson = (await import(new URL(`content/${chapter.name}/${file}`, root))).default;
    if (lesson?.question) lessons.push({name: `${chapter.name}/${file.slice(0, -4)}`, report: `${chapter.name}-${file.slice(0, -4)}.md`, lesson});
  }
}

// What a lesson says after "prints" about another run than its example. Some run in its report
// must show it.
const OTHER_RUN = {
  'locks/lock-whole': ['seen 0'],          // with the work taken out, as the answer of the fix has it
  'traps/table': ['unknown sys call'],     // an empty place in the table, as some broken fixes have it
};
// Not checked: no run in the report shows it. It speaks of xv6's own exec(), with uvmclear(). It
// was true when run by hand on runtime v0.0.11.
const UNCHECKED = {'page-tables/guard': ['usertrap(): unexpected scause 0x000000000000000f']};
// A guess that is a count of lines, not text of Output.
const COUNTS = {'log/log-last': out => String(out.split('\n').filter(line => line.startsWith('commit:')).length)};

const runs = report => [...read(`tests/reports/${report}`).matchAll(/^- (?:Output|Shown): `(".*")`/gm)].map(match => JSON.parse(match[1]));

// A run in a report: its program, the Output that the real runtime gave, and for the example of a
// kernel lesson the digest of what was asked for (request.mjs).
function section(report, name) {
  const found = new RegExp(`^### ${name}\\n\\n\x60\x60\x60[a-z]*\\n([^]*?)\\n\x60\x60\x60\\n\\n- Output: \x60(".*")\x60.*(?:\\n- Request: \x60(\\w+)\x60)?`, 'm').exec(read(`tests/reports/${report}`));
  return found && {program: found[1], out: JSON.parse(found[2]), request: found[3]};
}
const example = report => section(report, 'the example as given');

test('every break report was run on the pinned runtime', () => {
  const first = header(pinOf(runtimeFiles()));
  const old = reports.filter(name => read(`tests/reports/${name}`).split('\n', 1)[0] !== first);
  assert.deepEqual(old, [], `The runtime has changed since these reports were run. Run them again: ${first}`);
});

test('every lesson has a report of its example as it is now', () => {
  assert.ok(lessons.length > 0);
  const stale = lessons.filter(({report, lesson}) => !reports.includes(report) || example(report)?.program !== lesson.program.trimEnd());
  assert.deepEqual(stale.map(item => item.name), []);
});

test('every kernel lesson\u2019s runs were asked for as the lesson asks now', () => {
  const stale = lessons.filter(({report, lesson}) => lesson.kernel && example(report)?.request !== requestOf(lesson.kernel, lesson.fix.lab));
  assert.deepEqual(stale.map(item => item.name), []);
});

// A kernel's Output also holds what the kernel and its shell print, so there the choice is whole
// lines of it. A program's Output is its own, so there the choice is all of it.
test('the right choice\u2019s output is what the example shows', () => {
  const wrong = [];
  for (const {name, report, lesson} of lessons) {
    const {output} = lesson.question.choices.find(choice => choice.right);
    const out = example(report)?.out ?? '';
    const right = COUNTS[name] ? COUNTS[name](out) === output : lesson.kernel ? holdsLines(out, output) : out.replace(/\n$/, '') === output;
    if (output !== undefined && !right) wrong.push({name, output, out});
  }
  assert.deepEqual(wrong, []);
});

test('the quoted Output is in the example\u2019s Output', () => {
  const wrong = [], used = new Set();
  let count = 0;
  for (const {name, report, lesson} of lessons) {
    const out = example(report)?.out ?? '';
    for (const {place, fragment, sentence} of claims(lesson)) {
      count++;
      let ok;
      if (OTHER_RUN[name]?.includes(fragment)) ok = used.add(`${name} ${fragment}`) && runs(report).some(run => holds(run, fragment));
      else if (UNCHECKED[name]?.includes(fragment)) ok = used.add(`${name} ${fragment}`);
      else if (COUNTS[name] && /^\d+$/.test(fragment)) ok = COUNTS[name](out) === fragment;
      else ok = holds(out, fragment);
      if (!ok) wrong.push({name, place, fragment, sentence, out: out.slice(0, 300)});
    }
  }
  assert.deepEqual(wrong, []);
  const unused = [OTHER_RUN, UNCHECKED].flatMap(list => Object.entries(list).flatMap(([name, items]) => items.map(item => `${name} ${item}`))).filter(item => !used.has(item));
  assert.deepEqual(unused, [], 'An exception that no lesson needs');
  assert.ok(count > 100, `Only ${count} quotes were found, so the way they are found is broken.`);
});

test('the fix\u2019s goal shows what the answer shows', () => {
  const wrong = [];
  let count = 0;
  for (const {name, report, lesson} of lessons) {
    const answer = section(report, 'the answer'), blocks = goalBlocks(lesson);
    if (!blocks.length) continue;
    if (answer?.program !== solved(lesson.fix).trimEnd()) { wrong.push({name, stale: 'the answer in the report is not the lesson\u2019s'}); continue; }
    for (const block of blocks) {
      count++;
      // A program in a goal is one that the page runs, as it is.
      const ok = block.startsWith('#include') ? (lesson.fix.lab?.programs ?? []).some(program => program.source.trim() === block.trim())
        : `\n${goalLines(answer.out)}\n`.includes(`\n${goalLines(block)}\n`);
      if (!ok) wrong.push({name, block, out: answer.out.slice(0, 300)});
    }
  }
  assert.deepEqual(wrong, []);
  assert.ok(count > 80, `Only ${count} code blocks were found in the goals.`);
});

test('quotes are found after their words, and code names are not', () => {
  const found = text => claims({why: [text], question: {choices: []}}).map(item => item.fragment);
  assert.deepEqual(found('Output shows `a`, then `b c`. `install_trans(1)` copies.'), ['a', 'b c']);
  assert.deepEqual(found('Line 2 printed 0, and line 4 `0x80`. It prints the byte.'), ['0', '0x80']);
  assert.deepEqual(found('Output shows `one` once and `two` twice.'), ['one', 'two']);
  assert.deepEqual(found('The second `wc` printed no `disk` line.'), []);
  assert.deepEqual(found('Output shows `save`\u2019s two commits.'), []);
  assert.deepEqual(found('Line 7 showed `one`. `two` shows twice.').sort(), ['one', 'two']);
  assert.ok(holds('0x0000\n', '0') && holdsLines('a\nb\n', 'b') && !holdsLines('ab\n', 'b'));
  assert.ok(holds('x 103\n', '103') && !holds('x 1030\n', '103') && !holds('stack0\n', 'stack'));
});
