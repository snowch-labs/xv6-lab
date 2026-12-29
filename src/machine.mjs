// SPDX-License-Identifier: MIT
// The page's link to the machine that runs programs. Nothing else knows where it is or
// how it answers. runtime.json names the released runtime, or none. The shared code
// runner owns the machine: it starts it at the first run, shows the introduction with
// the warnings and the source links, and stops it when nobody uses it. On a lesson or a project, the
// machine starts quietly while the learner reads, unless the browser asks to save data; the
// introduction waits for the first Run or Step. A line above the steps says how far it is
// (mountMachineLine).
import {machineBackend} from './shell/backends.mjs';
import {defaultText, mountCodeRunner} from './shell/code-runner-host.mjs';
import {checkPin, openRuntimeFrame} from './shell/runtime-frame.mjs';
import {preferenceKeys} from './shell/code-runner-settings.mjs';
import {seconds, startTimes} from './start-times.mjs';

const root = new URL('../', import.meta.url), client = {};
const TITLE = 'The machine that runs your programs';
let pin, runner, frame, early, times, warm = false;
// How far the machine's start is: the share of its files that have arrived (null once they are all
// here, while xv6 boots), and whether the network is slow.
const start = {part: null, slow: false}, lines = new Set();
const tell = () => { for (const line of lines) line(); };

// The runtime. In this trial it is not a release yet: its files stand in the course's own
// folder, runtime/v0.0.10/, so the pin is made here and not read from runtime.json.
export const available = () => pin ??= Promise.resolve(checkPin({runtimes: [{repository: 'trial', tag: 'runtime-xv6-v0.0.10',
  runtime_url: new URL('runtime/v0.0.10/', root).href}]}, location.origin));

// None of these is about the learner's program. A program that does not build is an answer, not a failure.
const WORDS = {
  network: 'The part that runs programs did not arrive. Check your connection, and then try again.',
  'offline-missing': 'You are offline, and the part that runs programs is not on this device yet. Connect to the internet, and then try again.',
  'frame-load': 'The part that runs programs did not load. Check your connection, and then try again.',
  withdrawn: 'This version of the part that runs programs was withdrawn, so programs cannot run here now. You can still read the lessons.',
  damaged: 'The copy on this device of the part that runs programs is damaged, so programs cannot run here now.',
  crash: 'The machine that runs your programs broke down. Your program is kept. Try again.',
  'not-started': 'The machine that runs your programs has stopped. Your program is kept. Try again.',
};
const OTHER = 'Something went wrong on this page, not in your program. Load the page again.';
// The words stand beside the program, where the learner can try again. So the shared
// dialog that offers to load the page again is not needed.
const plain = error => Object.assign(Error(WORDS[error.detail?.frameCode ?? error.code] ?? OTHER), {reload: false, cause: error});
const READY = 'Getting ready\u2026';

// `open` gives the runtime's frame, connected, and `times` hears of each start.
export function machine(open, times) {
  let asked = false, running = false, quiet, frame;
  return {
    async boot({stage, crash}) {
      try {
        times?.starting();
        frame = await open();
        quiet = frame.onEvent(({event, state}) => {
          if (event === 'network' && !running) {
            start.slow = state === 'waiting';
            tell();
            stage(start.slow ? 'The network is slow. Still trying\u2026' : READY, 'starting');
          }
          if (event === 'crash' && running) { running = false; crash(Error(WORDS.crash)); }
        });
        asked = true;
        // Asked before the start, so it also says how many files were here already.
        const hello = frame.call('hello');
        hello.catch(() => { /* The start says why. */ });
        start.part = 0;
        start.slow = false;
        tell();
        await frame.call('start', {}, (done, all) => {
          start.part = done < all ? done / all : null;
          tell();
          stage(`${READY} ${Math.round(start.part * 100)}%`, 'starting');
        });
        start.part = null;
        const {features, storage, keep, kept} = await hello;
        if (!['c', 'xv6'].every(name => features?.includes(name))) throw Error('This runtime cannot do what the lessons need.');
        running = true;
        times?.ready(storage && keep ? kept?.files ?? 0 : undefined, async () => (await frame.call('usage')).total.files);
      } catch (error) { start.part = null; throw plain(error); }
    },
    async exec({task}, {stage}) {
      try { return {outcome: await task((name, data = {}) => frame.call(name, data), stage)}; } catch (error) { throw plain(error); }
    },
    async destroy() {
      quiet?.();
      running = false;
      if (asked) await frame.call('stop').catch(() => { /* It has ended already. */ });
    },
  };
}
// The page's one frame. Opening it starts nothing.
export const openFrame = async () => { const {runtime_url} = await available(); return frame ??= openRuntimeFrame(runtime_url, {title: TITLE}); };
// The frame for a run, connected. One that was opened early may hang, or be about to fail,
// because the connection was bad at that time. The learner does not wait for it: the run
// drops it and opens a fresh one. Two at once would not do, because a browser can hold
// back a second request for a file until the first one ends.
const PATIENCE = 3500;
async function connect() {
  const opened = await openFrame(), first = opened === early;
  early = null;
  if (first && !opened.isReady) {
    const over = Symbol(), state = await Promise.race([opened.ready.catch(() => {}), new Promise(done => setTimeout(done, PATIENCE, over))]);
    if (state === over) {
      frame = opened.another();
      frame.frame.title = TITLE;
      opened.close();
    }
  }
  await frame.retry();
  return frame;
}

// What each source file of the runtime is, by the start of its name.
const SOURCES = {xv6: 'Source of xv6', 'riscv-rust': 'Source of the emulator', tcc: 'Source of the C compiler'};
export const label = file => SOURCES[Object.keys(SOURCES).find(start => file.startsWith(start))];
export const labels = () => Object.fromEntries([...document.querySelectorAll('.source-files a')].map(link => link.textContent.trim()).filter(label).map(file => [file, label(file)]));

// The learner has closed the introduction, which holds the warnings.
export const introduced = () => { try { return localStorage.getItem(preferenceKeys(NAMES).intro) === '1'; } catch { return false; } };
// Stops the machine, on a page that has one.
export const release = () => runner?.release();
export const NAMES = {appId: 'xv6-trial', introVersion: 1};
// Opens the runtime's frame while the learner reads, so that the first run waits for less.
// This starts no machine, and it fetches none of the machine's files. It is for pages that
// start no machine early (chapter tasks, and a browser that asks to save data), and it opens
// nothing until the learner has closed the introduction once.
function openEarly() {
  if (!introduced()) return;
  const quiet = globalThis.requestIdleCallback ?? (act => setTimeout(act, 200));
  // A frame that does not come is opened again at the first run, which then says why.
  quiet(() => openFrame().then(opened => early = opened).catch(() => {}));
}

const AGAIN = 'Run or Step starts the code runner again.';
// Puts Code runner in the header. Raise introVersion when the introduction says something new that everyone must see.
// `place` is what the page is called.
// `early` starts the machine while the learner reads, for every learner (shared design, "Start
// while the learner reads", decided 2026-12-28). The start is quiet: the introduction, with its
// warnings, waits for the first Run or Step. Not when the browser asks to save data.
export function mountRunner(place = 'lesson', {early: soon = false} = {}) {
  const here = words => typeof words === 'string' ? words.replaceAll('the lesson', `the ${place}`) : words;
  runner = mountCodeRunner({
    ...NAMES, headerTargets: ['header .header-actions'], timeoutMs: 360_000, sources: {labels: labels()},
    createBackend: machineBackend(() => machine(connect, times), {stages: {booting: READY}}),
    text: {
      recoveryPlace: place, introBack: `Back to ${place}`,
      memoryLabel: 'Memory in use', timeLabel: 'Last successful run',
      measureNote: 'The runtime does not report its memory yet. The time is from Run or Step to the result of the last program that ran to its end. It includes getting ready.',
      timeoutHelp: 'The code runner stops after this time without a run, and frees its memory. Each page starts the code runner again. Your choice is saved in this browser.',
      stopNote: 'Your programs are kept.',
      introPurpose: 'A small RISC-V computer runs your programs, with the xv6 kernel on it. That computer is made of software, and it is called the guest. The guest uses the processor and memory of your device. It has one processor core, and its time is not real time.',
      introPolicy: name => `The guest stops after <span data-intro-minutes></span> minutes without a run. Use <strong>${name}</strong> in the header to change the time, or to stop the guest sooner. Your programs are kept.`,
      introStatus: Object.fromEntries(Object.entries({
        ...defaultText.introStatus,
        preparing: () => 'The code runner is getting ready. Your program does not run yet.',
        starting: 'The code runner is getting ready. Then your program starts.',
        building: 'Your program is getting ready to run.',
        running: 'Your program is running.',
        done: 'Your program ran to its end. Go back to the lesson to see what your program did.',
        // The reply to one step says nothing of an end.
        finished: 'Your program has done one step. Go back to the lesson to see what changed.',
        'program-failed': 'Your program has ended. Go back to the lesson to see how your program ended.',
        'run-failed': 'The run ended with an error. Go back to the lesson to read the error message.',
        stopped: 'The run was stopped. Your program is kept. Go back to the lesson to run the program again.',
        prepared: 'The code runner is ready. Go back to the lesson, and then choose Run.',
      }).map(([phase, words]) => [phase, here(words)])),
    },
    messages: {
      idle: 'The code runner starts by itself when you choose Run or Step.',
      startFailed: error => error, waiting: READY,
      idleStopped: minutes => `The code runner stopped after ${minutes} minutes without a run. Your programs are kept.`,
      released: `The code runner has stopped, and its memory is free. ${AGAIN}`,
      runStopped: `You stopped the code runner. Your program is kept. ${AGAIN}`,
      failed: `The code runner stopped. ${AGAIN}`,
      prepared: () => 'Ready to run your programs.', ready: 'Ready for another run.',
      crashed: `The code runner stopped. ${AGAIN}`, crashError: WORDS.crash,
      timeLimit: 'The code runner stopped because it did not answer.',
      timedOut: () => 'The code runner did not answer, so it was stopped. Your program is kept. Try again.',
      startTimedOut: () => 'The code runner did not get ready in time. Your program is kept. Try again.',
      cannotStart: `The code runner could not start. ${AGAIN}`,
    },
  });
  // The panel can start the machine too, and it covers most of a phone.
  const more = document.createElement('p'), link = document.createElement('a');
  more.className = 'runner-setting-note runner-sources';
  link.href = '#source-and-licences';
  link.textContent = 'Source and licences';
  more.append(link);
  document.getElementById('code-runner-dialog').append(more);
  available().then(showTimes);
  runner.addEventListener('change', tell);
  if (soon && navigator.connection?.saveData !== true) startEarly(); else openEarly();
}
// Starts the machine while the learner reads, when the browser has nothing else to do. A run
// that comes first starts it anyway. The code runner stops it after the usual time without a run,
// and after that, or Free memory, it waits for the learner. A quiet start that fails opens no
// dialog: the line says why, and the next Run tries again.
function startEarly() {
  warm = true;
  const quiet = globalThis.requestIdleCallback ?? (act => setTimeout(act, 200));
  quiet(() => {
    if (runner.boots === 0 && !runner.busy) runner.start({quiet: true});
    warm = false;
    tell();
  });
}
// What the line above the steps says, from the code runner's own state: never from a timer.
// `part` is the share of the start that is done, or null.
function machineState() {
  if (runner.state === 'starting' || runner.busy && runner.job?.preparing) {
    const run = runner.pending || !runner.job?.preparing ? ' Then your program runs.' : '';
    if (start.slow) return {text: `The network is slow. Still trying\u2026${run}`, part: start.part};
    if (start.part !== null) return {text: `Downloading xv6\u2026${run}`, part: start.part};
    return {text: `Starting xv6\u2026${run}`, part: null};
  }
  if (runner.busy) return {text: 'xv6 is running your program.', part: null};
  if (runner.state === 'ready') return {text: 'xv6 is running, and waits for your program.', part: null};
  if (warm) return {text: 'Starting xv6\u2026', part: 0};
  return {text: runner.reason, part: null};
}
// Fills in the line above the steps: data-machine-text, data-machine-meter and its share in
// data-machine-part. The share is not in the status text, so that a screen reader says each
// sentence once and not every step of the download.
export function mountMachineLine(box) {
  if (!box || !runner) return;
  const text = box.querySelector('[data-machine-text]'), meter = box.querySelector('[data-machine-meter]'), share = box.querySelector('[data-machine-part]');
  const draw = () => {
    const {text: words, part} = machineState();
    if (text.textContent !== words) text.textContent = words;
    meter.hidden = share.hidden = part === null;
    if (part !== null) {
      meter.style.setProperty('--part', `${Math.round(part * 100)}%`);
      share.textContent = `${Math.round(part * 100)}%`;
    }
    box.classList.toggle('is-ready', runner.state === 'ready');
  };
  lines.add(draw);
  draw();
}
// The times go at the end of the Code runner panel. The page passes no judgement on them.
function showTimes({tag, version}) {
  const part = document.createElement('div'), heading = document.createElement('p'), name = tag.slice(0, -version.length - 1);
  part.className = 'runner-setting-note start-times';
  heading.append(Object.assign(document.createElement('strong'), {textContent: 'Start times on this device'}));
  const draw = () => {
    const said = times.said;
    part.hidden = !said;
    if (said) part.replaceChildren(heading, ...(said.ready === undefined ? [`${said.count} of ${said.of} page openings so far. ${name} ${version}.`] :
      [`Ready: ${seconds(said.ready)} (limit 2 s)`, `First result: ${seconds(said.result)} (limit 3 s)`, `Middle of the last ${said.of} page openings. ${name} ${version}.`])
      .map(text => Object.assign(document.createElement('p'), {textContent: text})));
  };
  times = startTimes({runner, version, changed: draw});
  document.getElementById('code-runner-dialog').append(part);
  draw();
}

// Runs task(ask, stage) on the machine, which starts if it has to. ask(name, data) is one
// of the runtime's commands. The task returns how the program ended, in the shared code
// runner's words. tell(words, phase) hears how far it is.
export const work = (task, tell) => new Promise((done, fail) => runner.execute(client, '', {type: 'run', task}, reply => {
  if (reply.cancelled) fail(Error(reply.stage));
  else if (reply.stage) tell(reply.stage, reply.phase);
  else if (reply.error) fail(Error(reply.error));
  else done();
}));
// Ends the program that runs. The machine goes on.
export const interrupt = () => frame.call('interrupt').catch(() => { /* The request that it was for says why. */ });
// The machine has gone, and with it the program that it held.
export const onGone = act => runner.addEventListener('change', () => { if (runner.state === 'stopped') act(); });
