// SPDX-License-Identifier: MIT
// A kernel lesson: its example and its program to fix are a part of one xv6 file. The page puts
// that part into the file in place of xv6's own lines, builds that kernel, boots it, and types the
// lesson's commands at its shell (the runtime's `lab` command). No page code, so tests can use it.
//
// A part is described by {file, from, programs, commands, limit, original, ready}: `from` is the text
// of xv6's file that the part stands in for, `original` the whole file as the course has it, and
// `ready` other files, whole, with lines that the chapter gives ready-made (Chapter 18's calls).
import {labVerdict, marked} from './lab-check.mjs';

// The learner's file: xv6's own, with the part in place of `from`.
export const fileWith = (part, source) => ({...part.ready, [part.file]: part.original.replace(part.from, () => source)});

// What the page asks the runtime for.
export const labRequest = (part, source) => ({files: fileWith(part, source), programs: part.programs ?? [], commands: part.commands ?? [], ...part.limit && {limit: part.limit}});

// The line of the file at which the part starts, counted from 1.
const startOf = part => part.original.slice(0, part.original.indexOf(part.from)).split('\n').length;
// The lines of the part. Its last newline ends its last line: the empty text after it is not a line
// of the part, but the first of xv6's own lines after it. A panic there is outside the part.
const linesOf = source => source.replace(/\n$/, '').split('\n').length;

// A kernel that did not build, as a program that did not build: its messages name lines of the part.
// A message about a line outside the part names line 0, the whole part. The line just after the
// part counts as in it here: TCC names the line after a statement that lacks its `;`, and cHelp
// (messages.mjs) goes back from that line to the statement, also from the part's last line.
export function buildOf(part, source, reply) {
  const first = startOf(part), count = source.split('\n').length;
  const messages = (reply.messages ?? [reply.out]).map(text => {
    const m = /^(?:kernel|user)\/[\w.]+:(\d+):\s*(?:(error|warning):\s*)?(.*)$/m.exec(String(text));
    const line = m && String(text).startsWith(part.file) ? Number(m[1]) - first + 1 : 0;
    return {line: line >= 1 && line <= count ? line : 0, kind: m?.[2] ?? 'error', text: m ? m[3] : String(text)};
  });
  return {ok: false, part: true, stage: /undefined reference|defined twice/.test(reply.out ?? '') ? 'link' : 'compile', out: reply.out ?? '', messages};
}

// Output is cut here: a kernel that loops can print without end.
const MOST = 4000;
// The run of a kernel that built, as the page shows it: {out, cut, end, reply}. `end` is one of
// {shell: true} (every command ran, and the shell came back), {panic}, {boot: 'timeout'} (the
// kernel did not reach the shell), {timeout, command} (a command did not end), {stopped: true},
// {broke: true}, {again: 'timeout'} (after a reboot, the kernel did not reach the shell). The power
// going off and the reboot show in Output in the page's own words (lab-check.mjs). A part with `boot: true` shows what the kernel printed as it started also when it
// reached the shell, before the commands' output: the lessons of Chapter 9 print from main().
export function kernelResult(reply, part = {}) {
  const {boot, transcript = []} = reply, last = transcript.at(-1);
  // Before the shell, the console shows what the kernel printed as it started.
  const started = boot.out.replace(/^\n*xv6 kernel is booting\n\n/, '');
  let out = boot.end.prompt ? (part.boot ? started : '') + transcript.map(marked).join('') : started;
  const ended = boot.end.prompt ? last?.end ?? {prompt: true} : boot.end;
  const end = ended.prompt ? {shell: true} : ended.panic ? {panic: ended.panic} : ended.stopped ? {stopped: true} : ended.broke ? {broke: true}
    : ended.off ? {off: true} : last?.reboot ? {again: 'timeout'} : boot.end.prompt ? {timeout: true, command: last.command} : {boot: 'timeout'};
  const cut = out.length > MOST;
  if (cut) out = out.slice(0, MOST);
  return {out, cut, end, reply};
}

// How the run ended, in a few words.
export function kernelWords({end, out = ''}) {
  // xv6 says so when it ends a process for a trap that it does not expect.
  if (end.shell && /usertrap\(\): unexpected scause/.test(out)) return 'The kernel started, and xv6 ended a process: it printed `unexpected scause`. The shell came back.';
  if (end.shell) return 'The kernel started, and the program ran. The shell came back.';
  if (end.panic) return `The kernel stopped with a panic: \`${end.panic.message}\`.`;
  if (end.boot) return 'The kernel did not reach the shell, so the page stopped it.';
  if (end.again) return 'After the power came back, the kernel did not reach the shell, so the page stopped it.';
  if (end.off) return 'The power went off.';
  if (end.timeout) return `\`${end.command}\` did not end, so the page stopped it.`;
  if (end.stopped) return 'You stopped the kernel.';
  return 'The simulated computer broke down.';
}

// The check of a program to fix: the lab's check, on the learner's file.
// A panic's line is a line of the whole file. The learner sees only the part, so the line is counted
// in the part, and a line outside it is not named.
export function kernelVerdict(lab, part, source, reply) {
  const verdict = labVerdict(lab, reply, fileWith(part, source));
  if (verdict.stage !== 'panic' || !verdict.line) return verdict;
  const line = verdict.file === part.file ? verdict.line - startOf(part) + 1 : 0, {file, ...rest} = verdict;
  if (line < 1 || line > linesOf(source)) return {...rest, line: 0, head: 'The kernel stopped with a panic.'};
  return {...rest, line, head: `The kernel stopped with a panic, at line ${line} of these lines.`};
}
