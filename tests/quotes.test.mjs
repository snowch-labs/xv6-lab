// SPDX-License-Identifier: MIT
// The lessons quote the Output of their examples. This holds those quotes against the real Output
// that the committed break report of each lesson starts with, without a browser:
//   node --test tests/quotes.test.mjs
// A report's first line names the runtime that it was run on (runtime-pin.mjs). When the runtime
// changes, or an example does, run the reports again (README.md), then mend the quotes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {header, pinOf, runtimeFiles} from './runtime-pin.mjs';
import {claims, holds, holdsLines} from './quotes.mjs';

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

// The example's section of a report: its program, and the Output that the real runtime gave.
function example(report) {
  const found = /^### the example as given\n\n```c\n([^]*?)\n```\n\n- Output: `(".*")`/m.exec(read(`tests/reports/${report}`));
  return found && {program: found[1], out: JSON.parse(found[2])};
}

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

test('the right choice\u2019s output is what the example shows', () => {
  const wrong = [];
  for (const {name, report, lesson} of lessons) {
    const {output} = lesson.question.choices.find(choice => choice.right);
    const out = example(report)?.out ?? '';
    if (output !== undefined && !(COUNTS[name] ? COUNTS[name](out) === output : holdsLines(out, output))) wrong.push({name, output, out});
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

test('quotes are found after their words, and code names are not', () => {
  const found = text => claims({why: [text], question: {choices: []}}).map(item => item.fragment);
  assert.deepEqual(found('Output shows `a`, then `b c`. `install_trans(1)` copies.'), ['a', 'b c']);
  assert.deepEqual(found('Line 2 printed 0, and line 4 `0x80`. It prints the byte.'), ['0', '0x80']);
  assert.deepEqual(found('Output shows `one` once and `two` twice.'), ['one', 'two']);
  assert.deepEqual(found('The second `wc` printed no `disk` line.'), []);
  assert.deepEqual(found('Output shows `save`\u2019s two commits.'), []);
  assert.ok(holds('0x0000\n', '0') && holdsLines('a\nb\n', 'b') && !holdsLines('ab\n', 'b'));
  assert.ok(holds('x 103\n', '103') && !holds('x 1030\n', '103') && !holds('stack0\n', 'stack'));
});
