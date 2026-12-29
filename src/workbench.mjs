// SPDX-License-Identifier: MIT
// The editor, Run and Stop, and Output. It knows nothing about lessons, so a page with only
// a free editor can use it as it is.
//
// mountWorkbench(root, {focus, fix, on, childStops}) finds its parts in root by their data- names. It
// calls on.busy(), on.start(), on.edited() and on.ended(result, ask). It calls
// on.buildFailed(source, reply, {line, text}), which returns true when the page itself has
// shown what is wrong. A page with two programs changes between them with swap().
// With `kernel(name)`, which gives the kernel part of the program of that name (kernel-lesson.mjs)
// or null, Run builds and boots a kernel with the editor's text in it, in place of a program.
import {interrupt, onGone, work as onMachine} from './machine.mjs';
import {TRIES, answerTo} from './answer.mjs';
import {buildHelp, endHelp} from './messages.mjs';
import {buildOf, kernelResult, kernelWords, labRequest} from './kernel-lesson.mjs';

// Text with `code` in it, as nodes.
export function rich(node, text) {
  node.replaceChildren(...text.split('`').map((part, i) => {
    if (i % 2 === 0) return part;
    const code = document.createElement('code');
    code.textContent = part;
    return code;
  }));
}
// Whether an answer was right, as a heading and its text. What Output should show stands under them, as it is.
export function feedback(node, right, head, text, output) {
  const strong = document.createElement('strong'), words = document.createElement('span');
  rich(strong, head); rich(words, text);
  node.replaceChildren(strong, ' ', words);
  if (output !== undefined) {
    const block = Object.assign(document.createElement('pre'), {className: 'code-block'});
    block.append(Object.assign(document.createElement('code'), {textContent: output}));
    node.append(block);
  }
  node.classList.toggle('is-wrong', !right);
}
// A box with a table in it is a stop for the keyboard only when it scrolls.
export function fitBox(box, name) {
  const is = {tabindex: 0, role: 'region', 'aria-label': name}, scrolls = box.scrollWidth > box.clientWidth;
  for (const [key, value] of Object.entries(is)) if (scrolls) box.setAttribute(key, value); else box.removeAttribute(key);
}
// Under the hint, after some wrong tries: a link that shows the answer. It leaves the learner's program alone.
// asked() is called when the learner asks for it. draw() gets the fix, or null, and what has happened so far.
export function mountAnswer(hint, asked) {
  const box = document.createElement('div'), button = document.createElement('button'), line = document.createElement('p'), block = document.createElement('section');
  box.dataset.answer = '';
  Object.assign(button, {type: 'button', className: 'lesson-quiet', textContent: 'Show the answer'});
  line.className = 'lesson-again';
  line.append(button);
  Object.assign(block, {className: 'answer', tabIndex: -1});
  block.setAttribute('aria-label', 'The answer');
  box.append(line, block);
  hint.after(box);
  button.addEventListener('click', () => { asked(); block.focus({preventScroll: true}); block.scrollIntoView({block: 'nearest', behavior: 'instant'}); });
  let drawn;
  const draw = (fix, {misses = 0, shown = false, done = false} = {}) => {
    const wrong = !hint.hidden && hint.classList.contains('is-wrong');
    block.hidden = !fix || !shown;
    line.hidden = !fix || shown || misses < TRIES || done && !wrong;
    box.hidden = block.hidden && line.hidden;
    if (block.hidden || drawn === fix) return;
    drawn = fix;
    const {lead, code} = answerTo(fix), first = document.createElement('p'), lines = document.createElement('pre'), last = document.createElement('p');
    first.textContent = lead;
    Object.assign(lines, {className: 'code-block', tabIndex: 0});
    lines.setAttribute('aria-label', 'The lines of the answer');
    lines.append(Object.assign(document.createElement('code'), {textContent: code}));
    rich(last, fix.solution.why);
    block.replaceChildren(first, lines, last);
  };
  draw(null);
  return {box, draw};
}
export const lookAt = line => line ? `Look at line ${line}.` : 'Look at the whole program.';
const element = (name, className, text = '') => {
  const node = document.createElement(name);
  if (className) node.className = className;
  rich(node, text);
  return node;
};

export function mountWorkbench(root, {focus, fix, kernel, on = {}, childStops = false} = {}) {
  const part = name => root.querySelector(`[data-${name}]`);
  const ui = {code: part('code'), numbers: part('numbers'), marker: part('marker'), run: part('run'), stop: part('stop'),
    status: part('status'), problem: part('problem'), box: part('output-box'), output: part('output'), exit: part('exit-value'),
    snapshot: part('snapshot-box'), rows: part('snapshot-rows')};
  const outputStays = !ui.box.hidden;
  let busy = false, chosen = null, built = null;
  // What belongs to the program in the editor. `ran` is the source that ran last.
  let shown = false, error = 0, ran, failed = false;
  // The program whose last run was stopped, or did not end by itself.
  let missed = null, here = '', reported = false;
  const kept = new Map(), views = [ui.status, ui.problem, ui.output, ui.exit, ui.snapshot, ui.rows].filter(Boolean);
  const say = text => rich(ui.status, text);
  const text = () => ui.code.value;

  // The marks, the line numbers and the program grow with the text, because a phone can make it
  // larger: a mark stands on line breaks, and the program is as high as the numbers beside it.
  const frame = mark => { const box = element('div', 'marks'); box.setAttribute('aria-hidden', 'true'); mark.textContent = '\n'; mark.replaceWith(box); box.append(mark); return box; };
  // A page that the browser kept from before has its mark in the editor itself.
  if (!ui.marker.closest('.marks')) frame(ui.marker);
  const stand = (mark, line) => mark.parentElement.replaceChildren('\n'.repeat(Math.max(0, line - 1)), mark);
  ui.code.rows = 1;
  // The lines that a lesson asks for, in its program and in the one to mend, are marked until that
  // program has run or been changed. `tried` holds the programs that have run.
  const given = ui.code.value, tried = new Set();
  const looks = [[given, focus], [fix?.program, fix?.focus]].flatMap(([source, lines]) => (lines ?? []).map(line => ({source, line}))).map(({source, line}) => {
    const node = element('div', 'marker is-look');
    ui.marker.parentElement.before(node);
    frame(node);
    stand(node, line);
    return {node, source};
  });
  // The numbers beside the program, and the mark on the line that an error is about.
  function drawEditor() {
    const lines = text().split('\n'), last = lines.length > 1 && lines.at(-1) === '', count = lines.length - (last ? 1 : 0);
    ui.numbers.textContent = Array.from({length: count}, (_, i) => i + 1).join('\n') + (last ? '\n\n' : '');
    // The end of the text is a line of its own. Without room for it, the text moves up when the
    // cursor goes there, and the numbers and the bar are then beside the wrong lines.
    ui.numbers.style.paddingBottom = ui.code.scrollWidth > ui.code.clientWidth ? '16px' : '';
    ui.marker.hidden = !error;
    ui.marker.classList.toggle('is-error', Boolean(error));
    for (const {node, source} of looks) node.hidden = Boolean(error) || text() !== source || tried.has(source);
    stand(ui.marker, error);
  }
  function drawOutput(result) {
    ui.box.hidden = !outputStays && !result?.out;
    ui.output.textContent = (result?.out ?? '') + (result?.cut ? '\n(Only the first part is shown.)' : '');
    ui.output.dataset.empty = !result ? 'Nothing yet.' : 'The program showed nothing.';
    // A lesson with `processes` shows the table of processes that the run kept, when it kept one.
    if (ui.snapshot) {
      const list = result?.processes;
      ui.snapshot.hidden = !list;
      ui.rows.replaceChildren(...(list ?? []).map(p => {
        const tr = document.createElement('tr');
        for (const value of [p.pid, p.name, p.state, p.parent ?? 'none']) tr.append(Object.assign(document.createElement('td'), {textContent: String(value)}));
        return tr;
      }));
    }
  }
  function drawExit(result) { if (ui.exit) ui.exit.textContent = result?.end ? result.end.status ?? 'none' : 'none yet'; }
  const stale = is => root.classList.toggle('is-stale', is);
  function clear() {
    error = 0; shown = failed = false; ran = undefined;
    ui.problem.hidden = true;
    stale(false); drawOutput(null); drawExit(null); drawEditor(); say('');
  }
  function problem(line, words, source, stage) {
    error = line;
    const nodes = !words ? [] : [...line || source ? [element('strong', '', lookAt(line))] : [], element('p', '', words)];
    if (source) {
      const details = document.createElement('details'), pre = document.createElement('pre');
      pre.textContent = source.replace(/\/work\//g, '').trim();
      details.append(element('summary', '', stage === 'link' ? "The linker's own words" : "The compiler's own words"), pre);
      nodes.push(details);
    }
    ui.problem.replaceChildren(...nodes);
    ui.problem.hidden = false;
    drawEditor();
  }
  // Another program comes into the editor. This one's results are kept, and come back with it.
  function swap(name, source) {
    kept.set(here, {source: text(), nodes: views.map(node => [node, [...node.childNodes], node.hidden]), box: ui.box.hidden, empty: ui.output.dataset.empty,
      stale: root.classList.contains('is-stale'), shown, error, ran, failed});
    const back = kept.get(here = name);
    ui.code.value = source;
    clear();
    if (!back || back.source !== source) return;
    ({shown, error, ran, failed} = back);
    for (const [node, nodes, hidden] of back.nodes) { node.replaceChildren(...nodes); node.hidden = hidden; }
    ui.box.hidden = back.box; ui.output.dataset.empty = back.empty;
    stale(back.stale);
    drawEditor();
  }
  function setBusy(is) {
    busy = is;
    ui.run.setAttribute('aria-disabled', String(is));
    ui.code.readOnly = is;
    if (!is) {
      // The focus does not go away with Stop. It goes back to what was chosen before it.
      const focused = document.activeElement === ui.stop;
      ui.stop.hidden = true;
      if (focused) [chosen, ui.run].find(button => button?.checkVisibility())?.focus({preventScroll: true});
    }
    on.busy?.();
  }

  // The program is not to run, or its build was cut off.
  function halted() {
    if (shown) stale(true);
    missed = here;
    say('You stopped the program.');
    drawEditor();
    return 'stopped';
  }
  // Returns nothing when the program is built and may run, and otherwise what came instead.
  async function build(ask, stage) {
    if (stopped) return halted();
    if (built === text()) return;
    built = null;
    stage('Building\u2026', 'compiling');
    const source = text(), reply = await ask('build', {source});
    stage('Running\u2026', 'running');
    if (reply.ok) { built = source; failed = false; return stopped ? halted() : undefined; }
    if (reply.stage === 'stopped') return halted();
    if (shown) stale(true);
    failed = true;
    say('The program did not build, so nothing ran.');
    const help = buildHelp(source, reply), told = on.buildFailed?.(source, reply, help);
    problem(help.line, told ? '' : help.text, reply.out, reply.stage);
    return 'build-failed';
  }
  // What the program did stays on the page while the lesson checks it.
  function running() { ui.stop.hidden = false; if (!reported) say('Running.'); }
  let stopping, stopped = false;
  async function work(task) {
    if (busy) return;
    chosen = ui.run;
    setBusy(true);
    stopped = false;
    // A machine that is ready at once needs no words.
    let waiting = '', long = false;
    reported = false;
    const slow = setTimeout(() => { long = true; if (waiting) say(waiting); else running(); }, 250);
    try {
      await onMachine(async (ask, stage) => {
        if (long) running();
        waiting = '';
        missed = null;
        ui.problem.hidden = true; error = 0;
        on.start?.();
        return task(ask, stage);
      }, (words, phase) => {
        if (phase !== 'starting') return;
        waiting = words;
        if (long) say(words);
      });
    } catch (reason) {
      built = null; missed = here;
      drawEditor();
      say(reason.message);
    } finally {
      clearTimeout(slow);
      clearInterval(stopping);
      setBusy(false);
    }
  }
  function finished(result) {
    ran = built;
    if (result.end.stopped || result.end.timeout) missed = here;
    const help = endHelp(result);
    drawExit(result);
    if (help?.child) { say(`The program's own process ${result.end.status ? `ended with exit status ${result.end.status}` : 'ran to its end'}, but xv6 stopped a child process.`); problem(help.line, help.text); return; }
    if (help) { say(result.end.stopped ? '' : 'The program did not end by itself.'); problem(help.line, help.text); return; }
    say(result.end.status ? `The program ended with exit status ${result.end.status}.` : 'The program ran to its end.');
    drawEditor();
  }
  // How the program ended, for the code runner.
  // A child that xv6 stopped makes it a failed program, as it was before runtime v0.0.7, unless the
  // lesson means xv6 to stop a child (childStops, from the fix's expect.child, as in lesson 3.3).
  const outcome = ({end, child}) => !end ? undefined : end.stopped ? 'stopped' : end.timeout ? 'timed-out' : end.status === 0 && (!child || childStops) ? 'done' : 'program-failed';
  // A kernel lesson: the editor holds a part of a kernel file. Each run builds that kernel and
  // boots a fresh machine, so a panic stops only that one.
  async function runKernel(ask, stage, part) {
    if (stopped) return halted();
    built = null;
    stage('Building and starting the kernel\u2026', 'compiling');
    const source = text(), reply = await ask('lab', labRequest(part, source));
    stage('Running\u2026', 'running');
    if (!reply.ok) {
      if (shown) stale(true);
      failed = true;
      say('The kernel did not build, so nothing ran.');
      const made = buildOf(part, source, reply), help = buildHelp(source, made), told = on.buildFailed?.(source, made, help, reply);
      problem(help.line, told ? '' : help.text, reply.out, made.stage);
      return 'build-failed';
    }
    failed = false;
    const result = kernelResult(reply, part);
    if (result.end.stopped) return halted();
    ran = source;
    shown = reported = true; tried.add(source); stale(false);
    if (!result.end.shell) missed = here;
    drawOutput(result);
    say(kernelWords(result));
    drawEditor();
    await on.ended?.(result, ask);
    return result.end.shell ? 'done' : result.end.timeout || result.end.boot || result.end.again ? 'timed-out' : 'program-failed';
  }
  const run = () => work(async (ask, stage) => {
    const part = kernel?.(here);
    if (part) return runKernel(ask, stage, part);
    const wrong = await build(ask, stage);
    if (wrong) return wrong;
    const result = await ask('run', {limit: 5000});
    shown = reported = true; tried.add(text()); stale(false);
    drawOutput(result); finished(result);
    await on.ended?.(result, ask);
    return outcome(result);
  });

  ui.run.addEventListener('click', run);
  // The machine can only stop what it is doing, so the stop is asked again until the run is over.
  ui.stop.addEventListener('click', () => { stopped = true; interrupt(); clearInterval(stopping); stopping = setInterval(interrupt, 300); });
  ui.code.addEventListener('input', () => {
    ui.problem.hidden = true;
    error = 0;
    if (shown) { stale(true); say('You have changed the program. Run it to see what it does now.'); }
    drawEditor();
    on.edited?.();
  });
  onGone(() => { built = null; });
  new ResizeObserver(() => drawEditor()).observe(ui.code.parentElement);
  clear();
  return {
    get busy() { return busy; },
    get ran() { return ran; },
    get failed() { return failed; },
    get missed() { return missed; },
    get result() { return ui.box.hidden ? ui.status : ui.box; },
    load(source, name = here) { here = name; kept.delete(name); missed = null; tried.delete(source); ui.code.value = source; clear(); },
    swap,
    forget() { kept.clear(); tried.clear(); missed = null; },
    // The runtime holds another program now, so the next run builds the editor's again.
    unbuild() { built = null; },
  };
}
