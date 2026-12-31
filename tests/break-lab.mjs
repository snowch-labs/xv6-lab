// SPDX-License-Identifier: MIT
// Breaks the answer of a kernel lab in many ways, builds and boots each kernel on the real runtime
// in a browser, and writes what the page says about it (src/lab-check.mjs). A person reads the
// list: every hint must be true for its kernel, and must point to the place.
//   node tests/break-lab.mjs http://127.0.0.1:8347/xv6-lab/calls/task/ > tests/reports/calls-task.md
import {createRequire} from 'node:module';
import {stamp} from './runtime-pin.mjs';
const {chromium} = createRequire(import.meta.url)('playwright');

const url = process.argv[2], first = await stamp(url);
const [chapter, id] = new URL(url).pathname.split('/').filter(Boolean).slice(-2);
const unit = (await import(`../content/${chapter}/${id}.mjs`)).default, {lab} = unit;
const own = (await import(`./breaks/${chapter}-${id}.mjs`)).default;
const browser = await chromium.launch(), page = await browser.newPage();
await page.goto(url);
await page.waitForSelector('article[data-ready]');
// The lab as the page has it: its texts name other lessons by their numbers.
const shown = await page.evaluate(() => JSON.parse(document.querySelector('[data-lesson-data]').textContent).lab), {given, original} = shown;
const apply = (files, changes) => Object.fromEntries(Object.entries(files).map(([file, text]) => [file, (changes[file] ?? []).reduce((t, [a, b]) => { if (!t.includes(a)) throw Error(`${file}: no ${JSON.stringify(a)}`); return t.replace(a, b); }, text)]));
const answer = apply(given, lab.solution.changes);
const list = [['the files as given', given], ['the answer', answer], ...own(answer, given)];
const report = await page.evaluate(async ({list, lab}) => {
  const root = new URL('../../app/', location.href);
  const {openRuntimeFrame} = await import(new URL('shell/runtime-frame.mjs', root));
  const {labVerdict} = await import(new URL('lab-check.mjs', root));
  const frame = openRuntimeFrame(new URL('runtime/v0.0.11/', new URL('../../', location.href)).href, {title: 'runtime'});
  await frame.ready;
  await frame.call('start');
  const out = [];
  for (const [name, files] of list) {
    // As the page does: it sends every file that differs from xv6's own, also one that the task started.
    const sent = Object.fromEntries(Object.entries(files).filter(([file, text]) => text !== (lab.original?.[file] ?? lab.given[file])));
    const changed = Object.fromEntries(Object.entries(files).filter(([file, text]) => text !== lab.given[file]));
    let said, shown;
    try {
      const reply = await frame.call('lab', {files: sent, programs: lab.programs, commands: lab.commands, ...lab.limit && {limit: lab.limit}});
      said = labVerdict(lab, reply, files);
      shown = reply.ok ? (reply.transcript ?? []).map(run => run.out).join('') || reply.boot.out.slice(-200) : reply.out;
    } catch (error) { said = {stage: 'error', text: `${error.code}: ${error.message}`}; await frame.call('start').catch(() => {}); }
    out.push({name, changed: Object.keys(changed), said, shown});
  }
  return out;
}, {list, lab: shown});
await browser.close();
const diff = (a, b) => { const x = a.split('\n'), y = b.split('\n'); return y.filter(line => !x.includes(line)).map(l => `+ ${l}`).concat(x.filter(line => !y.includes(line)).map(l => `- ${l}`)).join('\n'); };
console.log(first + '\n');
for (const {name, changed, said, shown} of report) {
  const files = list.find(([n]) => n === name)[1];
  console.log(`### ${name}\n`);
  for (const file of changed) console.log(`\`${file}\`:\n\n\`\`\`diff\n${diff(given[file], files[file])}\n\`\`\`\n`);
  console.log(`- Shown: \`${JSON.stringify(shown ?? '')}\``);
  console.log(`- ${said.pass ? 'PASS' : `Hint (${said.stage}${said.own ? '' : ', general'})`}: ${said.head ?? ''} ${said.text}${said.expect ? ` [expects ${JSON.stringify(said.expect)}]` : ''}${said.file ? ` (goes to ${said.file}${said.line ? `:${said.line}` : ''})` : ''}\n`);
}
