// SPDX-License-Identifier: MIT
// Breaks the answer of the fix in many small ways, runs each broken program on the real runtime
// in a browser, and writes the hint that each one gets. A person reads the list: every hint must
// be true for its program, and must point to the place.
//   node tests/break-answer.mjs http://127.0.0.1:8347/xv6-lab/processes/fork/ > tests/reports/processes-fork.md
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');

const url = process.argv[2];
const lines = text => text.split('\n');
const swap = (list, i) => { const copy = [...list]; [copy[i], copy[i + 1]] = [copy[i + 1], copy[i]]; return copy; };

// The breaks that every lesson gets. tests/breaks/<lesson>.mjs adds the lesson's own.
function breaks(answer, given, own) {
  const all = [['the program to fix, unchanged', given], ['the answer', answer]], rows = lines(answer);
  const body = rows.map((row, i) => [row, i]).filter(([row]) => /^ {2}\S/.test(row));
  for (const [row, i] of body) all.push([`line ${i + 1} deleted`, rows.filter((_, j) => j !== i).join('\n')]);
  for (const [row, i] of body) all.push([`line ${i + 1} twice`, [...rows.slice(0, i + 1), row, ...rows.slice(i + 1)].join('\n')]);
  for (const [, i] of body.slice(0, -1)) all.push([`lines ${i + 1} and ${i + 2} swapped`, swap(rows, i).join('\n')]);
  return [...all, ...own(answer, rows)];
}

// The lesson, from the address of its page: .../CHAPTER/LESSON/.
const [chapter, id] = new URL(url).pathname.split('/').filter(Boolean).slice(-2);
const lesson = (await import(`../content/${chapter}/${id}.mjs`)).default, {solved} = await import('../src/answer.mjs');
const own = (await import(`./breaks/${id}.mjs`)).default;
const list = breaks(solved(lesson.fix), lesson.fix.program, own);
const browser = await chromium.launch(), page = await browser.newPage({viewport: {width: 390, height: 844}});
await page.goto(url);
await page.waitForSelector('article[data-ready]');
const report = await page.evaluate(async function (list) {
  const root = new URL('../../app/', location.href);
  const {openRuntimeFrame} = await import(new URL('shell/runtime-frame.mjs', root));
  const {buildHint, check} = await import(new URL('check.mjs', root));
  const {buildHelp, endHelp} = await import(new URL('messages.mjs', root));
  const data = JSON.parse(document.querySelector('[data-lesson-data]').textContent), {fix} = data;
  const frame = openRuntimeFrame(new URL('runtime/v0.0.7/', new URL('../../', location.href)).href, {title: 'runtime'});
  await frame.ready;
  await frame.call('start');
  const out = [];
  for (const [name, program] of list) {
    let said;
    try {
    const build = await frame.call('build', {source: program});
    if (!build.ok) { const help = buildHelp(program, build); said = {phase: 'build', line: help.line, text: buildHint(fix, program, build) ?? help.text, tool: build.out}; }
    else {
      const {outcome: v, results} = await check(fix, program, (command, data) => frame.call(command, data)), help = endHelp(results[0]);
      said = {phase: v.phase, pass: v.pass, text: v.text, more: v.more, out: results[0].out, end: help?.text};
    }
    } catch (error) { said = {phase: 'error', text: `${error.code}: ${error.message} ${error.cause?.message ?? ''} ${JSON.stringify(error.detail ?? '')}`}; await frame.retry?.(); await frame.call('start').catch(() => {}); }
    out.push({name, program, said});
  }
  return out;
}, list);
await browser.close();
for (const {name, program, said} of report) {
  console.log(`### ${name}\n\n\`\`\`c\n${program.trimEnd()}\n\`\`\`\n`);
  console.log(said.phase === 'build' ? `- Did not build. Line ${said.line}. Compiler: \`${said.tool.trim()}\`` : `- Output: \`${JSON.stringify(said.out)}\`${said.end ? ` · End: ${said.end}` : ''}`);
  console.log(`- ${said.pass ? 'PASS' : 'Hint'} (${said.phase}): ${said.text}${said.more ? `\n- Again: ${said.more}` : ''}\n`);
}
