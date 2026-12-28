// SPDX-License-Identifier: MIT
// Decides whether a C program does what the goal of a fix asks. It reads the results of a run on
// xv6, and the text of the program only to choose a hint. No page code, so tests can use it.
// After the end of main, a C program on xv6 runs on into whatever follows, and the processor
// stops it at an instruction it does not have: SIGILL. (A memory fault is SIGSEGV.)
export const RAN_ON = '`main` ended without calling `exit(0)`, so the program ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.';

export const shown = out => out.replace(/\n$/, '');
// Whether `out` is the texts of `turns`, one for each process, mixed: each in its own order.
// xv6's printf writes one byte at a time, so two processes that take turns can mix one line.
// `before` is what one process showed before the others existed: it comes first, unmixed.
export function interleaves(out, turns, before = '') {
  if (!turns) return false;
  const all = out.endsWith('\n') ? out : out + '\n';
  if (!all.startsWith(before)) return false;
  const [a, b] = turns, text = all.slice(before.length);
  if (text.length !== a.length + b.length) return false;
  let row = Array.from({length: b.length + 1}, (_, j) => b.slice(0, j) === text.slice(0, j));
  for (let i = 1; i <= a.length; i++) {
    const next = [row[0] && a[i - 1] === text[i - 1]];
    for (let j = 1; j <= b.length; j++) next[j] = (row[j] && a[i - 1] === text[i + j - 1]) || (next[j - 1] && b[j - 1] === text[i + j - 1]);
    row = next;
  }
  return row[b.length];
}
// The program as the checks read it: without comments, without lines that start with `#`, and
// with strings kept as they are.
const code = source => source.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\/\/[^\n]*|\/\*[^]*?(?:\*\/|$)/g, part => /^["']/.test(part) ? part : ' ').replace(/^\s*#.*$/gm, '');

// What to ask the runtime for: a C program runs on xv6 once.
export const trials = () => ({trials: [{}]});

const CHILD_RAN_ON = 'A child process came to the end of `main` without calling `exit(0)`, so it ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.';
const CHILD_CRASH = 'xv6 stopped a child process, because it used memory that it may not use. Put back the lines that you did not mean to change.';
// What to say when the fix has no hint of its own for how the program ended.
const USUAL = {
  endless: 'The program did not end. Does a loop go round for ever, or does a process wait for something that never comes?',
  crash: 'xv6 stopped the program, because it used memory that it may not use. Put back the lines that you did not mean to change.',
  status: 'The program did not end as it should. Each process should end with `exit(0)`.',
  broke: 'The simulated computer broke down while your program ran. On xv6 a program must end with `exit(0)`. Does yours?',
};

function hint(fix, phase, {source = '', message = '', out = '', status}) {
  return (fix.hints ?? []).find(item => item.phase === phase
    && (!item.message || new RegExp(item.message).test(message))
    && (!item.source || new RegExp(item.source).test(code(source)))
    && (item.out === undefined || new RegExp(item.out).test(out))
    && (item.status === undefined || item.status === status));
}

// A hint for a program that was not built, or undefined. The compiler's own words
// still show, with the page's plain words for them.
export const buildHint = (fix, source, build) =>
  hint(fix, 'build', {source, message: build.messages.map(item => item.text).join('\n') + '\n' + build.out})?.text;

// What to say about an outcome of verdict(). A hint may have two texts: `text` points to the place, and
// `more` says plainly what to do there. The second one is for a learner who has been pointed to that place
// before. `told` is a Set that the page keeps. Hints that share the same `more` point to the same place.
export function advice(told, {text, more}) {
  if (!more) return text;
  if (told.has(more)) return more;
  told.add(more);
  return text;
}

// Returns {pass, phase, text}. `usual` is true when the text is not the lesson's own. `more` is the plainer
// text of a hint that has two. `output` is what Output should show, when the text is about that in general.
export function verdict(fix, source, [first]) {
  const fail = (phase, facts = {}) => {
    const own = hint(fix, phase, {source, ...facts});
    // A crash of a child only, while the program's own process ended: the words speak of the child, as Run does.
    const childOnly = phase === 'crash' && !first.end.signal && first.child;
    const usual = childOnly ? (first.child.signal === 4 ? CHILD_RAN_ON : CHILD_CRASH)
      : phase === 'crash' && first.end.signal === 4 ? RAN_ON : USUAL[phase];
    return {pass: false, phase, text: own?.text ?? usual ?? fix.general, usual: !own, more: own?.more,
      output: phase === 'output' && !own ? fix.expect.out : undefined};
  };
  if (first.end.stopped) return {pass: false, phase: 'stopped', text: 'The check was stopped.', usual: true};
  // What the fix does not allow. A list says why, in its first item that fits.
  // An item with `out` refuses only a program whose Output fits it too.
  const refused = [fix.without].flat().find(item => item && new RegExp(item.source, 'm').test(code(source)) && (item.out === undefined || new RegExp(item.out).test(first.out)));
  if (refused) return {pass: false, phase: 'without', text: refused.text};
  if (first.end.broke) return fail('broke');
  // What a program showed before it waited for ever can tell why it waited.
  if (first.end.timeout) return fail('endless', {out: shown(first.out)});
  if (first.end.signal) return fail('crash');
  // A child that xv6 stopped, while the program's own process ended by itself, is a crash too,
  // unless the fix expects one (`expect.child`), as a lesson about a bad address does. A run of
  // `also` has its own `expect`, so there a stopped child is a crash unless that one says so.
  if (first.child && !fix.expect.child) return fail('crash');
  if (first.end.status !== (fix.expect.status ?? 0)) return fail('status', {out: shown(first.out), status: first.end.status});
  // With `whole`, Output counts to its last byte, also a last \n.
  const out = fix.expect.whole ? first.out : shown(first.out);
  if (fix.expect.out !== undefined && out !== fix.expect.out && !interleaves(first.out, fix.expect.turns, fix.expect.before)) return fail('output', {out});
  // Some right answers need another word than `pass`.
  return {pass: true, phase: 'pass', text: hint(fix, 'pass', {source})?.text ?? fix.pass};
}

// The whole check of a program that ran: its own run, and then each run of `fix.also`, which is the
// same program with one change. Such a run checks a path that the first one did not take, as a
// file that does open where the first run had none. `ask(command, data)` speaks to the runtime.
// Returns the outcome, the results of the first run, and whether another program was built.
export async function check(fix, source, ask) {
  const results = await ask('trials', trials(fix));
  let outcome = verdict(fix, source, results), rebuilt = false;
  for (const {change: [from, to], expect, hints = [], general} of outcome.pass ? fix.also ?? [] : []) {
    // Without its old text the run would check nothing, and a typed answer could pass (issue 19).
    if (!source.includes(from)) {
      outcome = {pass: false, phase: 'also', text: `Keep \`${from.trim().split('\n')[0]}\` as it was written: the check also runs your program with that text changed.`, usual: true};
      break;
    }
    rebuilt = true;
    const built = await ask('build', {source: source.replaceAll(from, to)});
    const [result] = built.ok ? await ask('trials', trials(fix)) : [null];
    if (result?.end.stopped) { outcome = {pass: false, phase: 'stopped', text: 'The check was stopped.', usual: true}; break; }
    if (result && result.end.status === (expect.status ?? 0) && shown(result.out) === expect.out && (!result.child || expect.child)) continue;
    const own = result && hints.find(item => (item.out === undefined || new RegExp(item.out).test(shown(result.out))) && (!item.ended || item.ended === (result.child && !expect.child || result.end.signal ? 'crash' : result.end.status === 0 ? 'exit' : 'other')));
    outcome = {pass: false, phase: 'also', text: own?.text ?? general, usual: !own, more: own?.more};
    break;
  }
  return {outcome, results, rebuilt};
}
