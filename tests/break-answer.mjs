// SPDX-License-Identifier: MIT
// Breaks the answer of the fix in many small ways, runs each broken program on the real runtime
// in a browser, and writes the hint that each one gets. A person reads the list: every hint must
// be true for its program, and must point to the place.
//   node tests/break-answer.mjs http://127.0.0.1:8347/xv6-lab/processes/fork/ > report.md
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');

const url = process.argv[2];
const lines = text => text.split('\n');
const swap = (list, i) => { const copy = [...list]; [copy[i], copy[i + 1]] = [copy[i + 1], copy[i]]; return copy; };

// The answer, and the program to fix, come from the page itself.
function breaks(answer, given) {
  const all = [['the program to fix, unchanged', given], ['the answer', answer]], rows = lines(answer);
  const body = rows.map((row, i) => [row, i]).filter(([row]) => /^ {2}\S/.test(row));
  for (const [row, i] of body) all.push([`line ${i + 1} deleted`, rows.filter((_, j) => j !== i).join('\n')]);
  for (const [row, i] of body) all.push([`line ${i + 1} twice`, [...rows.slice(0, i + 1), row, ...rows.slice(i + 1)].join('\n')]);
  for (const [, i] of body.slice(0, -1)) all.push([`lines ${i + 1} and ${i + 2} swapped`, swap(rows, i).join('\n')]);
  const fork = rows.findIndex(row => row.includes('fork'));
  for (let at = 6; at < rows.length - 1; at++) if (at !== fork) {
    const without = rows.filter((_, j) => j !== fork); without.splice(at > fork ? at - 1 : at, 0, rows[fork]);
    all.push([`fork moved to line ${at + 1}`, without.join('\n')]);
  }
  const edits = [
    ['no semicolon after fork()', ['fork();', 'fork()']], ['Fork with a capital', ['fork();', 'Fork();']], ['fork without brackets', ['fork();', 'fork;']],
    ['forks instead of fork', ['fork();', 'forks();']], ['print instead of printf', ['printf("go', 'print("go']],
    ['Ready with a capital', ['ready', 'Ready']], ['go! instead of go', ['go\\n', 'go!\\n']], ['no \\n after go', ['go\\n', 'go']],
    ['no \\n after set', ['set\\n', 'set']], ['a space before go', ['"go', '" go']], ['a quotation mark lost', ['"go\\n"', '"go\\n']],
    ['curly quotation marks', ['"ready\\n"', '\u201cready\\n\u201d']], ['exit(1) in place of exit(0)', ['exit(0)', 'exit(1)']], ['no closing brace', ['}\n', '\n']],
    ['an include lost', ['#include "user/user.h"\n', '']], ['stdio.h in place of user.h', ['user/user.h', 'stdio.h']],
    ['return 0 in place of exit(0)', ['exit(0);', 'return 0;']], ['return 0 above exit(0)', ['  exit(0);', '  return 0;\n  exit(0);']],
    ['a bad write in place of exit(0)', ['  exit(0);', '  *(int*)0x40000000 = 1;']], ['fork() twice in one line', ['fork();', 'fork(); fork();']],
    ['two printf of go and no fork', ['  fork();\n', '  printf("go\\n");\n']],
    ['fork commented out with //', ['  fork();', '  // fork();']], ['fork commented out with /* */', ['  fork();', '  /* fork(); */']],
    ['a comment that says fork();', ['  exit(0);', '  // one fork(); is enough\n  exit(0);']],
    ['ready and set swapped above fork', ['  printf("ready\\n");\n  printf("set\\n");', '  printf("set\\n");\n  printf("ready\\n");']],
    ['go above fork, set below', ['  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("go\\n");\n  fork();\n  printf("set\\n");']],
    ['wait(0) added at the end', ['  exit(0);', '  wait(0);\n  exit(0);']],
    ['the child sleeps before go', ['  printf("go\\n");', '  if (fork() == 0) sleep(5);\n  printf("go\\n");']],
    ['four forks', ['  fork();', '  fork();\n  fork();\n  fork();\n  fork();']],
    ['a loop of 10 printf after fork', ['  printf("go\\n");', '  for (int i = 0; i < 10; i++) printf("go\\n");']],
    ['an endless loop', ['  exit(0);', '  for(;;);\n  exit(0);']],
    ['a null pointer written', ['  exit(0);', '  *(int*)0 = 1;\n  exit(0);']],
    ['go twice, fork at the end', ['  fork();\n  printf("go\\n");', '  printf("go\\n");\n  printf("go\\n");\n  fork();']],
    ['go after ready and after set, fork at the end', ['  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("go\\n");\n  printf("set\\n");\n  printf("go\\n");\n  fork();']],
    ['go first and last, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("go\\n");\n  printf("ready\\n");\n  printf("set\\n");\n  printf("go\\n");\n  fork();']],
    ['go twice in one printf, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("ready\\n");\n  printf("set\\n");\n  printf("go\\ngo\\n");\n  fork();']],
    ['all four lines in one printf, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("ready\\nset\\ngo\\ngo\\n");\n  fork();']],
    ['go twice through %s, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("ready\\n");\n  printf("set\\n");\n  printf("%s\\n%s\\n", "go", "go");\n  fork();']],
    ['go twice in a loop, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("ready\\n");\n  printf("set\\n");\n  for (int i = 0; i < 2; i++) printf("go\\n");\n  fork();']],
    ['redy, misspelt', ['"ready\\n"', '"redy\\n"']],
    ['all three printf twice, fork at the end', ['  printf("ready\\n");\n  printf("set\\n");\n  fork();\n  printf("go\\n");', '  printf("ready\\n");\n  printf("set\\n");\n  printf("go\\n");\n  printf("ready\\n");\n  printf("set\\n");\n  printf("go\\n");\n  fork();']],
  ];
  for (const [name, [from, to]] of edits) if (answer.includes(from)) all.push([name, answer.replace(from, to)]);
  const example = 'printf("one\\n");\n  fork();\n  printf("two\\n");';
  // The answer with a delay before fork: the processes then take turns at other moments, also
  // in the middle of a line and of exit().
  for (const n of [44200, 45900, 49300, 51000, 52700]) all.push([`the answer, with a delay of ${n} before fork`, answer.replace('  fork();', `  for (volatile int i = 0; i < ${n}; i++);\n  fork();`)]);
  all.push(['the example pasted in', answer.replace(/printf\("ready[^]*go\\n"\);/, example)]);
  all.push(['fork where the example has it', answer.replace('  printf("set\\n");\n  fork();', '  fork();\n  printf("set\\n");')]);
  return all;
}

const lesson = (await import('../content/processes/fork.mjs')).default, {solved} = await import('../src/answer.mjs');
const list = breaks(solved(lesson.fix), lesson.fix.program);
const browser = await chromium.launch(), page = await browser.newPage({viewport: {width: 390, height: 844}});
await page.goto(url);
await page.waitForSelector('article[data-ready]');
const report = await page.evaluate(async function (list) {
  const root = new URL('../../app/', location.href);
  const {openRuntimeFrame} = await import(new URL('shell/runtime-frame.mjs', root));
  const {buildHint, trials, verdict} = await import(new URL('check.mjs', root));
  const {buildHelp, endHelp} = await import(new URL('messages.mjs', root));
  const data = JSON.parse(document.querySelector('[data-lesson-data]').textContent), {fix} = data;
  const frame = openRuntimeFrame(new URL('runtime/v0.0.1/', new URL('../../', location.href)).href, {title: 'runtime'});
  await frame.ready;
  await frame.call('start');
  const out = [];
  for (const [name, program] of list) {
    let said;
    try {
    const build = await frame.call('build', {source: program});
    if (!build.ok) { const help = buildHelp(program, build); said = {phase: 'build', line: help.line, text: buildHint(fix, program, build) ?? help.text, tool: build.out}; }
    else {
      const results = await frame.call('trials', trials(fix)), v = verdict(fix, program, results), help = endHelp(results[0]);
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
