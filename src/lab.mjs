// SPDX-License-Identifier: MIT
// A chapter task that changes xv6 itself: the learner edits some of its files, the runtime builds
// and boots that kernel, and the lab's commands run in it (lab-check.mjs says what that shows).
// Then the learner can type more commands. The files are kept in this browser. Without a runtime
// the page stays as it is: the task, the files, and the answer.
import {mountChapterEnd} from './shell/chapter-end.mjs';
import {available, mountRunner, work} from './machine.mjs';
import {labVerdict, marked} from './lab-check.mjs';
import {read, write} from './records.mjs';
import {feedback, fitBox} from './workbench.mjs';

const TRIES = 3;
const article = document.querySelector('article[data-lab]');
const $ = name => article.querySelector(`[data-${name}]`);
const {key: id, lab} = JSON.parse($('lesson-data').textContent);
const code = $('code'), numbers = $('numbers'), diffView = $('diff-view'), status = $('status'), output = $('output'), hint = $('fix-feedback');
const tabs = [...article.querySelectorAll('.lab-tab')];
const saved = read(id);
const record = {files: {}, misses: 0, done: false, shown: false};
if (saved.files && typeof saved.files === 'object') for (const file of lab.files) if (typeof saved.files[file] === 'string') record.files[file] = saved.files[file];
if (Number.isSafeInteger(saved.misses)) record.misses = saved.misses;
for (const name of ['done', 'shown']) if (saved[name] === true) record[name] = true;
const end = mountChapterEnd({appId: 'xv6-trial', repository: 'https://github.com/snowch-labs/xv6-lab',
  chapter: document.querySelector('#place a').textContent, after: article,
  finished: () => article.dataset.parts.split(' ').every(part => read(part).done === true)});

let file = lab.files[0], busy = false, booted = false;
const text = name => record.files[name] ?? lab.given[name];
const changed = name => text(name) !== lab.given[name];
const save = () => {
  const files = Object.fromEntries(lab.files.filter(changed).map(name => [name, text(name)]));
  const kept = write(id, {files, misses: record.misses, done: record.done, shown: record.shown});
  $('storage').textContent = kept === false ? 'Your changes cannot be kept in this browser.' : '';
};

// ---- The files --------------------------------------------------------------------------------
function show(name) {
  file = name;
  for (const tab of tabs) { const on = tab.dataset.file === name; tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1; if (on) $('file-name').closest('[role=tabpanel]').setAttribute('aria-labelledby', tab.id); }
  $('file-name').textContent = name;
  code.value = text(name);
  drawFile();
}
function drawFile() {
  const rows = code.value.replace(/\n$/, '').split('\n').length;
  numbers.textContent = Array.from({length: rows}, (_, i) => i + 1).join('\n');
  code.rows = rows;
  $('reset').hidden = !changed(file);
  for (const tab of tabs) { tab.classList.toggle('is-changed', changed(tab.dataset.file)); tab.querySelector('[data-changed]').textContent = changed(tab.dataset.file) ? ' (changed)' : ''; }
  if (!diffView.hidden) diffView.textContent = diff(lab.given[file], text(file));
}
// The lines that differ, as - and + lines with two lines around them.
function diff(a, b) {
  const x = a.split('\n'), y = b.split('\n'), n = x.length, m = y.length;
  if (a === b) return 'No changes in this file.';
  const L = Array.from({length: n + 1}, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const rows = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && x[i] === y[j]) { rows.push(['  ', x[i], i + 1]); i++; j++; }
    else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) rows.push(['+ ', y[j++], null]);
    else rows.push(['- ', x[i++], i]);
  }
  const near = rows.map((r, k) => rows.slice(Math.max(0, k - 2), k + 3).some(s => s[0] !== '  '));
  return rows.map((r, k) => near[k] ? r[0] + r[1] : (near[k - 1] ? '  \u2026' : null)).filter(r => r !== null).join('\n');
}
for (const tab of tabs) tab.addEventListener('click', () => show(tab.dataset.file));
article.querySelector('.lab-tabs').addEventListener('keydown', event => {
  const at = tabs.findIndex(tab => tab.dataset.file === file), to = {ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1}[event.key];
  if (to === undefined) return;
  event.preventDefault();
  const tab = tabs[(to + tabs.length) % tabs.length];
  show(tab.dataset.file); tab.focus();
});
code.addEventListener('input', () => {
  if (code.value === lab.given[file]) delete record.files[file]; else record.files[file] = code.value;
  drawFile(); save();
});
$('reset').addEventListener('click', () => { delete record.files[file]; show(file); save(); code.focus(); });
$('diff').addEventListener('click', () => {
  const on = diffView.hidden;
  diffView.hidden = !on;
  $('diff').setAttribute('aria-pressed', String(on));
  $('diff').textContent = on ? 'Hide my changes' : 'Show my changes';
  drawFile();
});
// The place that a message names: its file, with the cursor on its line.
function goTo(name, line) {
  if (!lab.files.includes(name)) return;
  show(name);
  if (!line) return;
  const at = code.value.split('\n').slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0);
  code.setSelectionRange(at, at);
}

// ---- Build, boot, check, and type -------------------------------------------------------------
const answerButton = $('show-answer'), answer = $('answer');
function drawAnswer() {
  answer.hidden = !record.shown;
  answerButton.hidden = record.shown || record.misses < TRIES || record.done;
}
answerButton.addEventListener('click', () => { record.shown = true; save(); drawAnswer(); answer.focus?.(); });

function console_(lines) { output.textContent = lines; output.scrollTop = output.scrollHeight; }
function transcript(reply) {
  const parts = [reply.boot?.out ?? ''];
  // A step of the host at the other end of the network card's wire is not a shell command: it shows
  // what the host did, the frames on the wire, and what xv6 printed meanwhile.
  // A reboot shows the power going off and coming back, in the page's own words (lab-check.mjs).
  for (const run of reply.transcript ?? []) parts.push(run.step ? `[host] ${run.command}\n${run.out}${run.console ?? ''}` : run.reboot ? marked(run) : `$ ${run.command}\n${marked(run)}`);
  return parts.join('');
}
async function build() {
  if (busy) return;
  busy = true; $('run').disabled = true; booted = false; $('terminal').hidden = true; $('inspect').hidden = true;
  status.textContent = 'Building your kernel\u2026'; hint.hidden = true;
  // What the runtime builds: every file that differs from xv6's own, also one that the task started.
  const files = Object.fromEntries(lab.files.filter(name => text(name) !== (lab.original?.[name] ?? lab.given[name])).map(name => [name, text(name)]));
  try {
    let reply;
    await work(async (ask, stage) => {
      reply = await ask('lab', {files, programs: lab.programs, commands: lab.commands, ...lab.limit && {limit: lab.limit}});
      // In the code runner's words: how the build and the run ended.
      const last = reply.transcript?.at(-1)?.end ?? reply.boot?.end;
      return !reply.ok ? 'build-failed' : last?.prompt ? 'done' : last?.timeout ? 'timed-out' : last?.stopped ? 'stopped' : 'program-failed';
    }, words => { status.textContent = words; });
    const all = Object.fromEntries(lab.files.map(name => [name, text(name)]));
    const verdict = labVerdict(lab, reply, all);
    console_(reply.ok ? transcript(reply) : reply.out);
    status.textContent = reply.ok ? `Built ${!reply.compiled.length ? 'nothing new' : reply.compiled.length > 3 ? `${reply.compiled.length} files` : reply.compiled.join(', ')}, booted, and ran ${lab.commands.map(c => typeof c === 'string' ? `\`${c}\`` : 'line' in c ? `\`${c.line}\`` : 'reboot' in c ? 'a reboot' : `the host's ${Object.keys(c).find(k => k !== 'wait')}`).join(', ')}.`.replaceAll('`', '') : 'The build stopped.';
    feedback(hint, verdict.pass, verdict.head, verdict.text, verdict.expect);
    hint.hidden = false;
    if (verdict.file) goTo(verdict.file, verdict.line);
    if (verdict.pass) { record.done = true; $('done').hidden = false; end?.update?.(); }
    else record.misses++;
    booted = reply.ok && (reply.transcript?.at(-1)?.end?.prompt ?? false);
    $('terminal').hidden = !booted;
    $('inspect').hidden = !booted; $('process-box').hidden = $('page-box').hidden = true;
    save(); drawAnswer();
  } catch (error) {
    status.textContent = error.message;
  } finally {
    busy = false; $('run').disabled = false;
  }
}
$('run').addEventListener('click', build);

// ---- Look inside the kernel ---------------------------------------------------------------------
const hex = n => '0x' + n.toString(16);
const size = bytes => bytes >= 1024 ? `${bytes / 1024} KiB` : `${bytes} bytes`;
async function inspect(data) {
  let got;
  await work(async ask => { got = await ask('inspect', data); return 'done'; }, () => {});
  return got;
}
async function showProcesses() {
  if (busy || !booted) return;
  busy = true;
  try {
    const {processes} = await inspect({});
    const rows = $('process-rows');
    rows.replaceChildren(...processes.map(p => {
      const tr = document.createElement('tr');
      for (const value of [p.pid, p.name, p.state, p.parent ?? 'none', size(p.sz)]) tr.append(Object.assign(document.createElement('td'), {textContent: String(value)}));
      const cell = document.createElement('td'), button = Object.assign(document.createElement('button'), {type: 'button', className: 'lesson-quiet', textContent: 'Pages'});
      button.setAttribute('aria-label', `Page table of process ${p.pid}, ${p.name}`);
      button.addEventListener('click', () => showPages(p));
      cell.append(button); tr.append(cell);
      return tr;
    }));
    $('process-box').hidden = false;
    $('inspect-status').textContent = `${processes.length} processes.`;
  } catch (error) { $('inspect-status').textContent = error.message; status.textContent = error.message; }
  finally { busy = false; }
}
async function showPages(p) {
  if (busy || !booted) return;
  busy = true;
  try {
    const {mappings} = await inspect({pid: p.pid});
    $('page-title').textContent = `The page table of process ${p.pid} (${p.name})`;
    $('page-list').textContent = mappings.map(m => `${hex(m.va).padEnd(13)} -> ${hex(m.pa).padEnd(11)} ${m.flags}${m.pages > 1 ? ` (${m.pages} pages)` : ''}`).join('\n');
    $('page-box').hidden = false;
    $('inspect-status').textContent = `${mappings.length} ranges in the page table of process ${p.pid}.`;
  } catch (error) { $('inspect-status').textContent = error.message; status.textContent = error.message; }
  finally { busy = false; }
}
$('processes').addEventListener('click', showProcesses);
$('terminal').addEventListener('submit', async event => {
  event.preventDefault();
  const line = $('line').value.trim();
  if (!line || busy || !booted) return;
  busy = true; $('line').value = '';
  try {
    let got;
    await work(async ask => { got = await ask('type', {line}); return got.end.prompt ? 'done' : got.end.timeout ? 'timed-out' : 'program-failed'; }, () => {});
    let tail = got.out;
    if (got.end.panic) tail += `\n[The kernel stopped with a panic: ${got.end.panic.message}${got.end.panic.where ? `, in ${got.end.panic.where}` : ''}. Build again to start it again.]`;
    else if (!got.end.prompt) tail += '\n[The shell did not come back. Build again to start the kernel again.]';
    console_(`${output.textContent}$ ${line}\n${tail}`);
    $('announce').textContent = tail.trim() || 'No output.';
    if (!got.end.prompt) { booted = false; $('terminal').hidden = true; $('inspect').hidden = true; }
  } catch (error) {
    status.textContent = error.message; booted = false; $('terminal').hidden = true;
  } finally { busy = false; }
});

show(file);
drawAnswer();
$('done').hidden = !record.done;
const canRun = Boolean(await available());
document.documentElement.classList.toggle('can-run', canRun);
if (canRun) mountRunner('task');
const tables = new ResizeObserver(entries => { for (const {target} of entries) fitBox(target, 'Table'); });
for (const box of document.querySelectorAll('.table-box')) tables.observe(box);
article.dataset.ready = '';
