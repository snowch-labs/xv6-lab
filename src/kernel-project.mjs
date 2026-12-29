// SPDX-License-Identifier: MIT
// A kernel project: steps that change xv6's own files, one set of files that goes from step to step.
// The tabs, the build and the console are a chapter task's (lab.mjs); the steps, "Go to step N" and
// "Start this project again" a project's (project.mjs). Each step is checked as a lab is, by
// lab-check.mjs, with its own programs, commands, output and hints. Without a runtime the page
// stays as it is: the steps, all open, and the files as the project gives them.
import {available, mountMachineLine, mountRunner, work} from './machine.mjs';
import {labVerdict, marked} from './lab-check.mjs';
import {TRIES} from './answer.mjs';
import {forget, key, read, write} from './records.mjs';
import {feedback, fitBox} from './workbench.mjs';

const article = document.querySelector('article[data-kernel-project]');
const $ = name => article.querySelector(`[data-${name}]`);
const {key: id, files: names, given, original, limit, steps} = JSON.parse($('lesson-data').textContent), last = steps.length - 1;
const code = $('code'), numbers = $('numbers'), diffView = $('diff-view'), status = $('status'), output = $('output'), hint = $('fix-feedback');
const tabs = [...article.querySelectorAll('.lab-tab')];
const items = [...article.querySelectorAll('.project-steps>.step')], titles = items.map(item => item.querySelector('.step-title button')), bodies = items.map(item => item.querySelector('.step-body'));
const answers = [...article.querySelectorAll('[data-answer]')];

// Files are kept as the ones that differ from the given files. `files`: the learner's now. `base`: as
// the step began. `passed`: as they passed the step, until the learner goes on, as JSON, so that the
// home page can count it as a project's. `tried`: the files of the last wrong try, as JSON.
const FIRST = {files: {}, stage: 0, base: {}, passed: null, done: false, misses: 0, tried: null, shown: false};
const filesIn = stored => stored && typeof stored === 'object' ? Object.fromEntries(names.filter(name => typeof stored[name] === 'string' && stored[name] !== given[name]).map(name => [name, stored[name]])) : {};
function workIn(stored) {
  const work = {...FIRST, files: filesIn(stored.files), base: filesIn(stored.base)};
  for (const name of ['passed', 'tried']) if (typeof stored[name] === 'string') work[name] = stored[name];
  for (const name of ['done', 'shown']) if (stored[name] === true) work[name] = true;
  if (Number.isSafeInteger(stored.misses) && stored.misses > 0) work.misses = stored.misses;
  if (Number.isSafeInteger(stored.stage)) work.stage = Math.min(Math.max(stored.stage, 0), last);
  const named = steps.findIndex(step => step.id === stored.step);
  if (named >= 0) work.stage = named;
  return work;
}
const record = workIn(read(id));
let stored = Object.keys(read(id)).length > 0, seen = JSON.stringify(read(id));
// Another tab may have gone further. Then its work counts, and this page takes it in.
const far = ({done, stage, passed}) => 100 * done + 2 * stage + (passed !== null);
function news() {
  const now = read(id), text = JSON.stringify(now), cleared = stored && !Object.keys(now).length;
  if (text === seen) return false;
  seen = text;
  if (!cleared && far(workIn(now)) <= far(record)) return false;
  Object.assign(record, workIn(now));
  stored = !cleared;
  return true;
}
const step = () => steps[record.stage];
const text = name => record.files[name] ?? given[name];
const baseOf = name => record.base[name] ?? given[name];
// What "Undo this step in this file" brings back: the file as it passed, or else as the step began.
const undoTo = name => record.passed !== null ? JSON.parse(record.passed)[name] ?? given[name] : baseOf(name);
const changed = name => text(name) !== undoTo(name);
const all = () => Object.fromEntries(names.map(name => [name, text(name)]));
const mine = () => JSON.stringify(record.files);
const worthKeeping = () => record.stage > 0 || record.done || record.misses > 0 || record.passed !== null || Object.keys(record.files).length > 0;
let file = names[0], busy = false;

function save() {
  if (news()) { enter(); return; }
  if (!worthKeeping() && !stored) return;
  const kept = write(id, {...record, step: step().id});
  if (kept) { stored = true; seen = JSON.stringify(read(id)); }
  $('storage').textContent = kept ? '' : 'Your changes cannot be kept in this browser.';
}

// ---- The files, as in a chapter task ------------------------------------------------------------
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
  for (const tab of tabs) { const is = text(tab.dataset.file) !== given[tab.dataset.file]; tab.classList.toggle('is-changed', is); tab.querySelector('[data-changed]').textContent = is ? ' (changed)' : ''; }
  if (!diffView.hidden) diffView.textContent = diff(given[file], text(file));
}
// The lines that differ from the file as the project gives it, as - and + lines with two lines around them.
function diff(a, b) {
  const x = a.split('\n'), y = b.split('\n'), n = x.length, m = y.length;
  if (a === b) return 'No changes in this file.';
  const L = Array.from({length: n + 1}, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const rows = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && x[i] === y[j]) { rows.push(['  ', x[i]]); i++; j++; }
    else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) rows.push(['+ ', y[j++]]);
    else rows.push(['- ', x[i++]]);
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
  if (news()) { enter(); return; }
  if (code.value === given[file]) delete record.files[file]; else record.files[file] = code.value;
  drawFile(); save(); draw();
});
$('diff').addEventListener('click', () => {
  const on = diffView.hidden;
  diffView.hidden = !on;
  $('diff').setAttribute('aria-pressed', String(on));
  $('diff').textContent = on ? 'Hide my changes' : 'Show my changes';
  drawFile();
});
// The place that a message names: its file, with the cursor on its line.
function goTo(name, line) {
  if (!names.includes(name)) return;
  show(name);
  if (!line) return;
  const at = code.value.split('\n').slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0);
  code.setSelectionRange(at, at);
}

// ---- The steps, as in a project -----------------------------------------------------------------
const unfold = (i, open) => { bodies[i].hidden = !open; titles[i].setAttribute('aria-expanded', String(open)); };
function draw() {
  const {stage, passed, done} = record, onward = passed !== null && stage < last;
  for (const [i, item] of items.entries()) {
    const is = done || i < stage || i === stage && passed !== null;
    item.classList.toggle('is-done', is);
    item.querySelector('.step-result').textContent = is ? 'Done' : '';
    if (i === stage) titles[i].setAttribute('aria-current', 'step'); else titles[i].removeAttribute('aria-current');
  }
  for (const [i, box] of answers.entries()) box.hidden = !(i === stage && record.shown);
  $('show-answer').hidden = record.shown || record.misses < TRIES || passed !== null;
  $('run').classList.toggle('primary', !onward && !(done && stage === last));
  $('next-step').hidden = !onward;
  $('next-step').textContent = `Go to step ${stage + 2}`;
  $('done').hidden = !(done && stage === last);
}
// The files and Build go to the step in `record`, and only that step is open.
function enter() {
  bodies[record.stage].append($('project-bench'));
  for (const i of steps.keys()) unfold(i, i === record.stage);
  hint.hidden = true;
  if (record.passed !== null) { feedback(hint, true, `Step ${record.stage + 1} done.`, step().pass); hint.hidden = false; }
  show(names.includes(file) ? file : names[0]);
  draw();
}
function goOn() {
  if (busy || record.passed === null) return;
  if (news()) { enter(); return; }
  // What the learner has typed since the pass goes along. "Undo this step" brings back the files that passed.
  Object.assign(record, FIRST, {stage: record.stage + 1, base: JSON.parse(record.passed), files: record.files, done: record.done});
  enter(); save();
  const title = titles[record.stage];
  title.focus({preventScroll: true});
  title.scrollIntoView({block: 'start', behavior: 'instant'});
}
$('next-step').addEventListener('click', goOn);
$('reset').addEventListener('click', () => {
  if (busy || !confirm(record.passed === null ? `Bring back ${file} as it was when this step began?` : `Bring back ${file} as it was when it passed?`)) return;
  if (undoTo(file) === given[file]) delete record.files[file]; else record.files[file] = undoTo(file);
  show(file); save(); draw();
  code.focus();
});
$('show-answer').addEventListener('click', () => { record.shown = true; save(); draw(); answers[record.stage].focus?.(); });
function startAgain() {
  if (busy) { wait.textContent = 'Wait until the kernel has been checked. Then start again.'; return; }
  if (worthKeeping() && !confirm('Start this project again? This clears your changes to the files and the done marks of the steps. The lessons stay as they are.')) return;
  forget(id);
  stored = false;
  seen = JSON.stringify(read(id));
  Object.assign(record, FIRST, {files: {}, base: {}});
  $('storage').textContent = wait.textContent = '';
  output.textContent = '';
  status.textContent = 'Not built yet.';
  enter();
  const title = article.querySelector('h1');
  title.tabIndex = -1;
  title.focus({preventScroll: true});
  scrollTo(0, 0);
}

// ---- Build, boot and check ----------------------------------------------------------------------
// As a chapter task shows it (lab.mjs): a step of the host at the other end of the network card's
// wire is not a shell command, and shows what the host did, the frames on the wire, and what xv6
// printed meanwhile. A reboot shows the power going off and coming back.
function transcript(reply) {
  return [reply.boot?.out ?? '', ...(reply.transcript ?? []).map(run => run.step ? `[host] ${run.command}\n${run.out}${run.console ?? ''}` : run.reboot ? marked(run) : `$ ${run.command}\n${marked(run)}`)].join('');
}
// What the commands were, in words: a shell line, a reboot, or a step of the host's. Steps of the
// host's in a row are named once, with how many there were.
function ran(commands) {
  const words = commands.map(c => typeof c === 'string' ? c : 'line' in c ? c.line : 'reboot' in c ? 'a reboot' : `the host's ${Object.keys(c).find(k => k !== 'wait')}`);
  const runs = [];
  for (const [i, word] of words.entries()) {
    if (i && typeof commands[i] === 'object' && word === words[i - 1] && word.startsWith('the host')) runs.at(-1).n++;
    else runs.push({word, n: 1});
  }
  return runs.map(({word, n}) => n > 1 ? `${word} ${n} times` : word).join(', ');
}
async function build() {
  if (busy) return;
  if (news()) enter();
  busy = true; $('run').disabled = true;
  status.textContent = 'Building your kernel\u2026'; hint.hidden = true;
  const now = step(), lab = {...now, ...limit && {limit}};
  // The files as they are built: what the learner types during the build is not judged, nor kept as passed.
  const built = all(), builtMine = mine();
  // What the runtime builds: every file that differs from xv6's own, also one that the project started.
  const sent = Object.fromEntries(names.filter(name => text(name) !== (original[name] ?? given[name])).map(name => [name, text(name)]));
  try {
    let reply;
    await work(async ask => {
      reply = await ask('lab', {files: sent, programs: lab.programs, commands: lab.commands, ...lab.limit && {limit: lab.limit}});
      const end = reply.transcript?.at(-1)?.end ?? reply.boot?.end;
      return !reply.ok ? 'build-failed' : end?.prompt ? 'done' : end?.timeout ? 'timed-out' : end?.stopped ? 'stopped' : 'program-failed';
    }, words => { status.textContent = words; });
    const verdict = labVerdict(lab, reply, built);
    output.textContent = reply.ok ? transcript(reply) : reply.out;
    output.scrollTop = output.scrollHeight;
    status.textContent = reply.ok ? `Built ${!reply.compiled.length ? 'nothing new' : reply.compiled.length > 3 ? `${reply.compiled.length} files` : reply.compiled.join(', ')}, booted, and ran ${ran(lab.commands)}.` : 'The build stopped.';
    const head = verdict.pass ? (record.stage === last ? 'Your kernel is right.' : `Step ${record.stage + 1} done.`) : verdict.head;
    feedback(hint, verdict.pass, head, verdict.text, verdict.expect);
    hint.hidden = false;
    if (verdict.file) goTo(verdict.file, verdict.line);
    if (verdict.pass) { record.passed = builtMine; if (record.stage === last) record.done = true; }
    // Files that have not changed since the last wrong try, or since the step began, are no new try.
    else if (builtMine !== (record.tried ?? JSON.stringify(record.base))) { record.misses++; record.tried = builtMine; }
    save(); draw();
  } catch (error) {
    status.textContent = error.message;
  } finally {
    busy = false; $('run').disabled = false;
  }
}
$('run').addEventListener('click', build);

const quiet = (words, act) => {
  const node = Object.assign(document.createElement('button'), {type: 'button', className: 'lesson-quiet', textContent: words}), line = document.createElement('p');
  node.addEventListener('click', act);
  line.className = 'lesson-again';
  line.append(node);
  return line;
};
const wait = Object.assign(document.createElement('p'), {className: 'small'});
wait.setAttribute('role', 'status');
for (const [i, button] of titles.entries()) button.addEventListener('click', () => unfold(i, bodies[i].hidden));
// Another tab has gone on with this project. A check that runs here ends first.
addEventListener('storage', event => {
  if (event.key !== key(id) && event.key !== null || busy) return;
  Object.assign(record, workIn(read(id)));
  stored = Object.keys(read(id)).length > 0;
  seen = JSON.stringify(read(id));
  enter();
});
addEventListener('pageshow', event => { if (event.persisted && JSON.stringify(read(id)) !== seen) location.reload(); });

const canRun = Boolean(await available());
document.documentElement.classList.toggle('can-run', canRun);
if (canRun) {
  mountRunner('project', {early: true});
  mountMachineLine($('machine'));
  article.append(quiet('Start this project again', startAgain), wait);
  enter();
} else show(file);
const tables = new ResizeObserver(entries => { for (const {target} of entries) fitBox(target, 'Table'); });
for (const box of document.querySelectorAll('.table-box')) tables.observe(box);
article.dataset.ready = '';
