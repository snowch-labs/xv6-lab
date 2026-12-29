// SPDX-License-Identifier: MIT
// The break report of a project: for each step, the program that the step begins with, its answer,
// and the answer broken in many small ways. Each broken program runs on the real runtime in a
// browser, with the step's check, and the report writes the hint that it gets. A person reads the
// list: every hint must be true for its program. The lines that a step adds or changes are deleted,
// doubled and swapped; tests/breaks/<project>.mjs adds the project's own breaks for each step.
//   node tests/break-project.mjs http://127.0.0.1:8347/xv6-lab/projects/pipeline/ > tests/reports/projects-pipeline.md
// A step's name after the address runs that step only.
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');

const url = process.argv[2], only = process.argv[3];
const swap = (list, i) => { const copy = [...list]; [copy[i], copy[i + 1]] = [copy[i + 1], copy[i]]; return copy; };
// The lines of the answer that are not in the program that the step begins with, in the same place.
function changed(answer, given) {
  const old = new Set(given.split('\n'));
  return answer.split('\n').map((row, i) => [row, i]).filter(([row]) => /^ {2,}\S/.test(row) && !old.has(row));
}
function breaks(answer, given, own) {
  const all = [['the program that the step begins with', given], ['the answer', answer]], rows = answer.split('\n');
  const body = changed(answer, given);
  for (const [, i] of body) all.push([`line ${i + 1} deleted`, rows.filter((_, j) => j !== i).join('\n')]);
  for (const [row, i] of body) all.push([`line ${i + 1} twice`, [...rows.slice(0, i + 1), row, ...rows.slice(i + 1)].join('\n')]);
  for (const [, i] of body) if (/^ {2,}\S/.test(rows[i + 1] ?? '')) all.push([`lines ${i + 1} and ${i + 2} swapped`, swap(rows, i).join('\n')]);
  return [...all, ...own];
}

const id = new URL(url).pathname.split('/').filter(Boolean).at(-1);
const {COURSE} = await import('../content/course.mjs'), {solved} = await import('../src/answer.mjs');
const project = COURSE.projects.find(item => item.id === id), own = (await import(`./breaks/${id}.mjs`)).default;
const list = project.steps.map((step, index) => ({index, step: step.id, title: step.title, cases: breaks(solved(step.fix), step.fix.program, own[step.id](solved(step.fix)))})).filter(({step}) => !only || step === only);
const browser = await chromium.launch(), page = await browser.newPage({viewport: {width: 390, height: 844}});
await page.goto(url);
await page.waitForSelector('article[data-ready]');
const report = await page.evaluate(async function (list) {
  const root = new URL('../../app/', location.href);
  const {openRuntimeFrame} = await import(new URL('shell/runtime-frame.mjs', root));
  const {buildHint, check} = await import(new URL('check.mjs', root));
  const {buildHelp, endHelp} = await import(new URL('messages.mjs', root));
  const {steps} = JSON.parse(document.querySelector('[data-lesson-data]').textContent);
  const frame = openRuntimeFrame(new URL('runtime/v0.0.10/', new URL('../../', location.href)).href, {title: 'runtime'});
  await frame.ready;
  await frame.call('start');
  const out = [];
  for (const {index, step, title, cases} of list) {
    const {fix} = steps[index];
    const rows = [];
    for (const [name, program] of cases) {
      let said;
      try {
        const build = await frame.call('build', {source: program});
        if (!build.ok) { const help = buildHelp(program, build); said = {phase: 'build', line: help.line, text: buildHint(fix, program, build) ?? help.text, tool: build.out}; }
        else {
          const {outcome: v, results} = await check(fix, program, (command, data) => frame.call(command, data)), help = endHelp(results[0]);
          said = {phase: v.phase, pass: v.pass, text: v.text, more: v.more, out: results[0].out, end: help?.text};
        }
      } catch (error) { said = {phase: 'error', text: `${error.code}: ${error.message}`}; await frame.call('start').catch(() => {}); }
      rows.push({name, program, said});
    }
    out.push({index, title, rows});
  }
  return out;
}, list);
await browser.close();
for (const {index, title, rows} of report) {
  console.log(`## Step ${index + 1}: ${title}\n`);
  for (const {name, program, said} of rows) {
    console.log(`### ${name}\n\n\`\`\`c\n${program.trimEnd()}\n\`\`\`\n`);
    console.log(said.phase === 'build' ? `- Did not build. Line ${said.line}. Compiler: \`${said.tool.trim()}\`` : `- Output: \`${JSON.stringify(said.out)}\`${said.end ? ` · End: ${said.end}` : ''}`);
    console.log(`- ${said.pass ? 'PASS' : 'Hint'} (${said.phase}): ${said.text}${said.more ? `\n- Again: ${said.more}` : ''}\n`);
  }
}
