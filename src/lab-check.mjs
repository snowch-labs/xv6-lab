// SPDX-License-Identifier: MIT
// What a kernel lab says about one build: from the runtime's reply to the `lab` command and the
// learner's files to {pass, stage, head, text, file, line}. The lab's hints are tried in order,
// and the first one that fits says it; otherwise the words here do.
//   stage 'kernel'  the kernel did not build: a hint can name `message`, a pattern for the compiler's words
//   stage 'program' a lab program did not build or link: `message` too
//   stage 'boot'    the kernel did not reach the shell
//   stage 'panic'   the kernel stopped with a panic: a hint can name `where`, a pattern for the function
//   stage 'run'     a command ran, and its output is not what `expect` says for it: a hint can name `out`.
//                   `expect` is a list, one text for each command.
//   stage 'endless' a command did not end: a hint can name `out`, what it showed until then
// A hint of the last two stages can also name `command`, the command it is about.
// Each hint can also name `file` and `source`, a pattern that the learner's file must fit.

// A C file as the patterns read it: without its comments, so that a comment that holds code, such as
// `// acquire()`, does not count (issue 20). Strings stay, a comment becomes a space, as in C, and its line ends stay, so that
// patterns that look at the start of a line still see it. Other files, such as user/usys.pl, are read as they are.
const C_COMMENT = /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\/\/[^\n]*|\/\*[^]*?(?:\*\/|$)/g;
export const readable = files => Object.fromEntries(Object.entries(files).map(([name, text]) =>
  [name, /\.[ch]$/.test(name) && typeof text === 'string' ? text.replace(C_COMMENT, part => /^["']/.test(part) ? part : part.replace(/[^\n]/g, '') + ' ') : text]));

const fits = (hint, facts, files) => (!hint.message || new RegExp(hint.message).test(facts.message ?? ''))
  && (!hint.out || new RegExp(hint.out).test(facts.out ?? ''))
  && (!hint.where || new RegExp(hint.where).test(facts.where ?? ''))
  && (!hint.command || hint.command === facts.command)
  && (!hint.source || new RegExp(hint.source, 'm').test(files[hint.file] ?? ''));

// The power going off and coming back (a lab with a reboot): what a run of the transcript shows. A
// reboot shows what the kernel printed as it started again, without the two lines that every start
// prints; a command that the power cut short shows what it printed until then. `marked` adds the
// page's own words, in brackets, for Output: every reboot starts with the power going off, whether it
// went off in the middle of a command, at the shell's prompt, or after a panic.
export const POWER_OFF = '[the power goes off]\n', POWER_ON = '[the power comes back, and xv6 starts again]\n';
export const runOut = run => run.reboot ? run.out.replace(/^\n*xv6 kernel is booting\n\n/, '').replace(/init: starting sh\n$/, '') : run.out;
export const marked = run => run.reboot ? POWER_OFF + POWER_ON + runOut(run) : run.out;

// The file and line that a compiler's message names, such as kernel/sysproc.c:12: error: ...
export const place = message => { const m = /^((?:kernel|user)\/[\w.]+):(\d+):/m.exec(message ?? ''); return m ? {file: m[1], line: Number(m[2])} : {}; };

export function labVerdict(lab, reply, given) {
  const files = readable(given);
  const hint = (stage, facts) => (lab.hints ?? []).find(h => h.stage === stage && fits(h, facts, files));
  const say = (stage, facts, head, text) => { const own = hint(stage, facts); return {pass: false, stage, head, text: own?.text ?? text, own: Boolean(own)}; };
  if (!reply.ok) {
    const message = reply.out ?? '';
    if (reply.stage === 'kernel' && /undefined reference|defined twice|kernel\.ld/.test(message)) return {...say('kernel', {message}, 'The kernel did not link.', 'Each file built, but the linker could not join them. Its words below name the function or variable.'), message};
    if (reply.stage === 'kernel') return {...say('kernel', {message}, 'The kernel did not build.', 'The compiler names the file and the line. Read its words below, and look at that line.'), ...place(message), message};
    return {...say('program', {message}, `The program ${reply.program ?? ''} did not build.`, 'Your kernel built, but the lab\u2019s program could not use it. Read the words below.'), message};
  }
  const boot = reply.boot?.end ?? {};
  const panicOf = end => {
    const p = end.panic;
    // Where it happened: the function, and in a file that was compiled here, its line, which the page opens.
    const where = p.where ? ` It happened in \`${p.where.replace(/\+.*/, '')}\`.` : '';
    const verdict = say('panic', {where: p.where, message: p.message}, 'The kernel stopped with a panic.',
      `It says \`${p.message}\`${p.cause ? `: ${p.cause}` : ''}.${where}`);
    if (p.line) { verdict.head = `The kernel stopped with a panic, at line ${p.line} of \`${p.file}\`.`; verdict.file = p.file; verdict.line = p.line; }
    return verdict;
  };
  if (boot.panic) return panicOf(boot);
  if (!boot.prompt) return say('boot', {}, 'The kernel did not start.', boot.timeout ? 'It did not reach the shell in time. Did a change make it wait, or loop, as it starts?' : 'The machine broke down while the kernel started. Put back the lines that you did not mean to change.');
  // Numbers that must not repeat: with two calls on one number, the table loses one of them, and the output
  // may be right or wrong. Either way, this is what to mend.
  const repeats = r => { const seen = [...(files[r.file] ?? '').matchAll(new RegExp(r.distinct, 'gm'))].map(m => m[1]); return new Set(seen).size !== seen.length; };
  const twice = (lab.require ?? []).find(r => r.distinct && repeats(r));
  if (twice) return {pass: false, stage: 'require', head: 'Not right yet.', text: twice.text, file: twice.file};
  for (const [i, run] of (reply.transcript ?? []).entries()) {
    const want = lab.expect[i] ?? '', out = runOut(run);
    // A command that a reboot follows may end with a panic, when the lab means it to (its output, the
    // panic's line too, is what `expect` says), or with the power going off.
    const again = reply.transcript[i + 1]?.reboot;
    if (run.end.panic && !(again && out.replace(/\n$/, '') === want)) return panicOf(run.end);
    if (run.reboot && !run.end.prompt && !((run.end.panic || run.end.off) && again)) {
      if (run.end.panic) return panicOf(run.end);
      return {...say('boot', {command: 'reboot'}, 'xv6 did not start again.', 'After the power came back, the kernel did not reach the shell. What did the disk hold when the power went off?'), stage: 'boot'};
    }
    // A run that did not end gets no hint about its output, as what it showed is not all it would show,
    // but a lab's hint for a command that did not end can name what it showed until then.
    if (!run.end.prompt && !run.end.off && !run.end.panic) return {...say('endless', {out: run.out, command: run.command}, `\`${run.command}\` did not end.`, 'The shell did not come back. Does your system call wait for something, or loop?'), stage: 'run'};
    // The how-manyth run of this command it was, as a learner counts them.
    const nth = reply.transcript.slice(0, i).filter(r => r.command === run.command).length, name = run.reboot ? 'the start after the power came back' : `\`${run.command}\``;
    const time = nth ? `, the ${['', 'second', 'third', 'fourth', 'fifth'][nth] ?? `${nth + 1}th`} time` : '';
    if (out.replace(/\n$/, '') !== want) return {...say('run', {out, command: run.command}, 'Not right yet.', `Look at what ${name} showed${time}. It should show exactly this:`), expect: want};
  }
  if ((reply.transcript ?? []).length < (lab.commands ?? []).length) return say('run', {}, 'Not every command ran.', 'Build and check again.');
  // A rule with `source` is a pattern the file must fit, also when the output is right.
  const missing = (lab.require ?? []).find(r => r.source && !new RegExp(r.source, 'm').test(files[r.file] ?? ''));
  if (missing) return {pass: false, stage: 'require', head: 'Almost.', text: missing.text, file: missing.file};
  return {pass: true, stage: 'pass', head: 'Done.', text: lab.pass};
}
