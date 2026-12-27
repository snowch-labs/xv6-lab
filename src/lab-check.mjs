// SPDX-License-Identifier: MIT
// What a kernel lab says about one build: from the runtime's reply to the `lab` command and the
// learner's files to {pass, stage, head, text, file, line}. The lab's hints are tried in order,
// and the first one that fits says it; otherwise the words here do.
//   stage 'kernel'  the kernel did not build: a hint can name `message`, a pattern for the compiler's words
//   stage 'program' a lab program did not build or link: `message` too
//   stage 'boot'    the kernel did not reach the shell
//   stage 'panic'   the kernel stopped with a panic: a hint can name `where`, a pattern for the function
//   stage 'run'     a command ran, and its output is not what `expect` says: a hint can name `out`
// Each hint can also name `file` and `source`, a pattern that the learner's file must fit.

const fits = (hint, facts, files) => (!hint.message || new RegExp(hint.message).test(facts.message ?? ''))
  && (!hint.out || new RegExp(hint.out).test(facts.out ?? ''))
  && (!hint.where || new RegExp(hint.where).test(facts.where ?? ''))
  && (!hint.source || new RegExp(hint.source, 'm').test(files[hint.file] ?? ''));

// The file and line that a compiler's message names, such as kernel/sysproc.c:12: error: ...
export const place = message => { const m = /^((?:kernel|user)\/[\w.]+):(\d+):/m.exec(message ?? ''); return m ? {file: m[1], line: Number(m[2])} : {}; };

export function labVerdict(lab, reply, files) {
  const hint = (stage, facts) => (lab.hints ?? []).find(h => h.stage === stage && fits(h, facts, files));
  const say = (stage, facts, head, text) => { const own = hint(stage, facts); return {pass: false, stage, head, text: own?.text ?? text, own: Boolean(own)}; };
  if (!reply.ok) {
    const message = reply.out ?? '';
    if (reply.stage === 'kernel') return {...say('kernel', {message}, 'The kernel did not build.', 'The compiler names the file and the line. Read its words below, and look at that line.'), ...place(message), message};
    return {...say('program', {message}, `The program ${reply.program ?? ''} did not build.`, 'Your kernel built, but the lab\u2019s program could not use it. Read the words below.'), message};
  }
  const boot = reply.boot?.end ?? {};
  const panicOf = end => {
    const p = end.panic;
    const where = p.where ? ` It happened in \`${p.where.replace(/\+.*/, '')}\`.` : '';
    return say('panic', {where: p.where, message: p.message}, 'The kernel stopped with a panic.',
      `It says \`${p.message}\`${p.cause ? `: ${p.cause}` : ''}.${where}`);
  };
  if (boot.panic) return panicOf(boot);
  if (!boot.prompt) return say('boot', {}, 'The kernel did not start.', boot.timeout ? 'It did not reach the shell in time. Did a change make it wait, or loop, as it starts?' : 'The machine broke down while the kernel started. Put back the lines that you did not mean to change.');
  for (const [i, run] of (reply.transcript ?? []).entries()) {
    if (run.end.panic) return panicOf(run.end);
    if (!run.end.prompt) return say('run', {out: run.out}, `\`${run.command}\` did not end.`, 'The shell did not come back. Does your system call wait for something, or loop?');
    if (i === reply.transcript.length - 1) {
      const out = run.out.replace(/\n$/, '');
      if (out !== lab.expect) return {...say('run', {out: run.out}, 'Not right yet.', 'Look at what the program showed. It should show exactly this:'), expect: lab.expect};
    }
  }
  if ((reply.transcript ?? []).length < (lab.commands ?? []).length) return say('run', {}, 'Not every command ran.', 'Build and check again.');
  // A rule with `source` is a pattern the file must fit; one with `distinct` catches numbers that must not repeat.
  const repeats = r => { const seen = [...(files[r.file] ?? '').matchAll(new RegExp(r.distinct, 'gm'))].map(m => m[1]); return new Set(seen).size !== seen.length; };
  const missing = (lab.require ?? []).find(r => r.distinct ? repeats(r) : !new RegExp(r.source, 'm').test(files[r.file] ?? ''));
  if (missing) return {pass: false, stage: 'require', head: 'Almost.', text: missing.text, file: missing.file};
  return {pass: true, stage: 'pass', head: 'Done.', text: lab.pass};
}
