// SPDX-License-Identifier: MIT
// The break report of a project: for each step, the program that the step begins with, its answer,
// and the answer broken in many small ways. Each broken program runs on the real runtime in a
// browser, with the step's check, and the report writes the hint that it gets. A person reads the
// list: every hint must be true for its program. The lines that a step adds or changes are deleted,
// doubled and swapped; tests/breaks/<project>.mjs adds the project's own breaks for each step.
//   node tests/break-project.mjs http://127.0.0.1:8347/xv6-lab/projects/pipeline/ > tests/reports/projects-pipeline.md
// A step's name after the address runs that step only. A kernel project (one with `lab`) is built
// and booted step by step, as a chapter task's breaks are (tests/break-lab.mjs).
import {createRequire} from 'node:module';
import {stamp} from './runtime-pin.mjs';
const {chromium} = createRequire(import.meta.url)('playwright');

const url = process.argv[2], only = process.argv[3], first = await stamp(url);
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
if (project.lab) { await kernelProject(); process.exit(0); }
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
  const frame = openRuntimeFrame(new URL('runtime/v0.0.11/', new URL('../../', location.href)).href, {title: 'runtime'});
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
console.log(first + '\n');
for (const {index, title, rows} of report) {
  console.log(`## Step ${index + 1}: ${title}\n`);
  for (const {name, program, said} of rows) {
    console.log(`### ${name}\n\n\`\`\`c\n${program.trimEnd()}\n\`\`\`\n`);
    console.log(said.phase === 'build' ? `- Did not build. Line ${said.line}. Compiler: \`${said.tool.trim()}\`` : `- Output: \`${JSON.stringify(said.out)}\`${said.end ? ` · End: ${said.end}` : ''}`);
    console.log(`- ${said.pass ? 'PASS' : 'Hint'} (${said.phase}): ${said.text}${said.more ? `\n- Again: ${said.more}` : ''}\n`);
  }
}

// A kernel project: each step's files are xv6's, as the step before left them. The page's data holds
// them. The lines that a step adds to a file are deleted, doubled and swapped there, and its own
// breaks are [name, files]. Each kernel is built and booted, and checked as the page checks it.
async function kernelProject() {
  const browser = await chromium.launch(), page = await browser.newPage();
  await page.goto(url);
  await page.waitForSelector('article[data-ready]');
  const data = await page.evaluate(() => JSON.parse(document.querySelector('[data-lesson-data]').textContent)), {given, original} = data;
  const filesOf = answer => ({...given, ...answer});
  const list = data.steps.map((step, index) => {
    const begin = filesOf(index ? data.steps[index - 1].answer : {}), answer = filesOf(step.answer), cases = [['the files that the step begins with', begin], ['the answer', answer]];
    for (const file of Object.keys(answer).filter(file => answer[file] !== begin[file])) {
      const rows = answer[file].split('\n'), body = changed(answer[file], begin[file]), put = text => ({...answer, [file]: text});
      for (const [, i] of body) cases.push([`${file}: line ${i + 1} deleted`, put(rows.filter((_, j) => j !== i).join('\n'))]);
      for (const [row, i] of body) cases.push([`${file}: line ${i + 1} twice`, put([...rows.slice(0, i + 1), row, ...rows.slice(i + 1)].join('\n'))]);
      for (const [, i] of body) if (/^ {2,}\S/.test(rows[i + 1] ?? '')) cases.push([`${file}: lines ${i + 1} and ${i + 2} swapped`, put(swap(rows, i).join('\n'))]);
    }
    return {index, step: step.id, title: project.steps[index].title, begin, cases: [...cases, ...own[step.id](answer, begin)]};
  }).filter(({step}) => !only || step === only);
  const report = await page.evaluate(async ({list, data}) => {
    const root = new URL('../../app/', location.href);
    const {openRuntimeFrame} = await import(new URL('shell/runtime-frame.mjs', root));
    const {labVerdict} = await import(new URL('lab-check.mjs', root));
    const frame = openRuntimeFrame(new URL('runtime/v0.0.11/', new URL('../../', location.href)).href, {title: 'runtime'});
    await frame.ready;
    await frame.call('start');
    const out = [];
    for (const {index, title, cases} of list) {
      const lab = {...data.steps[index], ...data.limit && {limit: data.limit}}, rows = [];
      for (const [name, files] of cases) {
        // As the page does: it sends every file that differs from xv6's own, also one that the project started.
        const sent = Object.fromEntries(Object.entries(files).filter(([file, text]) => text !== (data.original[file] ?? data.given[file])));
        let said, shown;
        try {
          const reply = await frame.call('lab', {files: sent, programs: lab.programs, commands: lab.commands, ...lab.limit && {limit: lab.limit}});
          said = labVerdict(lab, reply, files);
          shown = reply.ok ? (reply.transcript ?? []).map(run => run.out).join('') || reply.boot.out.slice(-200) : reply.out;
        } catch (error) { said = {stage: 'error', text: `${error.code}: ${error.message}`}; await frame.call('start').catch(() => {}); }
        rows.push({name, said, shown: shown?.length > 600 ? shown.slice(0, 600) + '\u2026' : shown});
      }
      out.push({index, title, rows});
    }
    return out;
  }, {list, data});
  await browser.close();
  // The lines that differ from the files that the step begins with.
  const diff = (a, b) => { const x = a.split('\n'), y = b.split('\n'); return y.filter(line => !x.includes(line)).map(l => `+ ${l}`).concat(x.filter(line => !y.includes(line)).map(l => `- ${l}`)).join('\n'); };
  console.log(first + '\n');
  for (const {index, title, rows} of report) {
    const {begin, cases} = list.find(item => item.index === index);
    console.log(`## Step ${index + 1}: ${title}\n`);
    for (const {name, said, shown} of rows) {
      const files = cases.find(([n]) => n === name)[1];
      console.log(`### ${name}\n`);
      for (const file of Object.keys(files).filter(file => files[file] !== begin[file])) console.log(`\`${file}\`:\n\n\`\`\`diff\n${diff(begin[file], files[file])}\n\`\`\`\n`);
      console.log(`- Shown: \`${JSON.stringify(shown ?? '')}\``);
      console.log(`- ${said.pass ? 'PASS' : `Hint (${said.stage}${said.own ? '' : ', general'})`}: ${said.head ?? ''} ${said.text}${said.expect ? ` [expects ${JSON.stringify(said.expect)}]` : ''}${said.file ? ` (goes to ${said.file}${said.line ? `:${said.line}` : ''})` : ''}\n`);
    }
  }
}
