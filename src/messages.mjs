// SPDX-License-Identifier: MIT
// Plain words for a C program that did not build or did not end well. No page code, so
// tests can use it. Text in `backticks` is shown as code.
import {RAN_ON} from './check.mjs';

// Characters that a phone keyboard or a copied document puts in place of plain ones.
const ODD = {'\u2212': 'a minus sign', '\u2013': 'a minus sign', '\u2014': 'a minus sign', '\u201c': 'a quotation mark', '\u201d': 'a quotation mark',
  '\u2018': 'a quotation mark', '\u2019': 'a quotation mark', '\u00a0': 'a space', '\u202f': 'a space', '\uff0c': 'a comma', '\u201a': 'a comma', '\u060c': 'a comma'};
// How a program ended, when it did not end well: {line, text}, or null when it did. Line 0 is the
// whole program.
export function endHelp({end, crash, child}) {
  if (end?.status !== undefined && child) return {line: 0, child: true, text: childHelp(child)};
  if (!end || end.status !== undefined) return null;
  if (end.stopped) return {line: 0, text: 'You stopped the program.'};
  if (end.timeout) return {line: 0, text: 'The program was still running after 60 million steps of the simulated computer, so it was stopped.'};
  if (end.broke) return {line: 0, text: 'The simulated computer broke down while your program ran. On xv6 a program must end with `exit(0)`. Does yours?'};
  if (end.output) return {line: 0, text: 'The program showed more than this page can show, so it was stopped. Does a loop go round for ever?'};
  if (end.signal === 4) return {line: 0, text: RAN_ON};
  const line = crash?.line ?? 0, here = line ? 'This line' : 'An instruction';
  if (end.signal === 11 || end.signal === 7) return {line, text: `${here} used a part of memory that the program may not use, so the system stopped the program.`};
  return {line, text: `${here} caused a fault, so the system stopped the program.`};
}

// A child process that xv6 stopped, while the program's own process ran to its end.
const childHelp = ({signal}) => signal === 4
  ? 'A child process came to the end of `main` without calling `exit(0)`, so it ran on where there is no program, and xv6 stopped it. On xv6 each process must end with `exit(0)`.'
  : signal === 11 || signal === 7 ? 'A child process used a part of memory that it may not use, so xv6 stopped that process, as if it had called `exit(-1)`.'
  : 'A child process caused a fault, so xv6 stopped that process, as if it had called `exit(-1)`.';

// The first thing to look at after a failed build: {line, text}. TCC's own words show under these.
// They do not always name the place, so the page looks at the lines itself. A part of a kernel file
// (`build.part`, kernel-lesson.mjs) is not a whole program, so the words about its last line differ.
export const buildHelp = (source, build) => cHelp(source, build);
function cHelp(source, build) {
  const whole = !build.part;
  const first = build.messages.find(item => item.kind !== 'warning') ?? build.messages[0], said = first?.text ?? build.out;
  const rows = source.split('\n'), count = char => source.replace(/"(?:[^"\\\n]|\\.)*"/g, '""').split(char).length - 1;
  const lineOf = name => rows.findIndex(row => new RegExp(`\\b${name}\\b`).test(row)) + 1;
  const name = /Undefined symbol: ([A-Za-z_]\w*)|'([A-Za-z_]\w*)' undeclared|implicit declaration of function '([A-Za-z_]\w*)'/.exec(said)?.slice(1).find(Boolean);
  let line = first?.line ?? 0;
  if (!line && name) line = lineOf(name);
  const row = rows[line - 1] ?? '';
  const odd = [...row].find(char => ODD[char]);
  if (odd) return {line, text: `This line has a character that only looks like ${ODD[odd]}. Delete that character and type it again. Some keyboards change a character as you type.`};
  if (/unsupported header/.test(said)) return {line, text: 'This page has only the headers of xv6. Use the two `#include` lines of the example.'};
  if (!whole && /cannot use local functions/.test(said)) return {line: 0, text: 'A `}` is missing: the rest of the file now stands inside a block of these lines. Each `{` needs a `}` to close it.'};
  if (name) return {line, text: `Nothing in xv6 or in the program has the name \`${name}\`. Check the spelling: small and large letters count.`};
  if (/missing terminating|unterminated/.test(said)) return {line, text: 'A quotation mark is missing on this line. The text needs a `"` before it and another after it.'};
  if (/redeclaration of '([A-Za-z_]\w*)'/.test(said)) return {line, text: `This line makes the variable \`${/redeclaration of '([A-Za-z_]\w*)'/.exec(said)[1]}\` again, but the program already has it. Make each variable once.`};
  if (/too few arguments/.test(said)) return {line, text: 'A call on this line has too few values in its brackets. Look at how the lesson calls it.'};
  if (/too many arguments/.test(said)) return {line, text: 'A call on this line has too many values in its brackets.'};
  if (count('}') > count('{')) return {line: 0, text: 'There is a `}` too many. Each `}` closes one `{`.'};
  if (count('{') > count('}')) return {line: 0, text: `A \`}\` is missing. Each \`{\` needs a \`}\` to close it${whole ? ', and the last line of the program is a `}`' : ''}.`};
  if (count('(') !== count(')')) {
    const at = rows.findIndex(item => item.split('(').length !== item.split(')').length) + 1;
    return {line: at || line, text: 'A bracket is missing on this line. Count the `(` and the `)`.'};
  }
  // A statement without its semicolon: TCC stops at the line after it.
  const before = [...rows.slice(0, Math.max(0, line - 1)).entries()].reverse().find(([, item]) => item.trim())?.[0];
  const statement = item => /^\s+[A-Za-z_][^;{}]*\)\s*$/.test(item ?? '') && !/^\s*(if|for|while|switch)\b/.test(item);
  if (/expected|is missing here/.test(said) && statement(row)) return {line, text: 'This line needs a `;` at its end. Each statement ends with `;`.'};
  if (/expected|is missing here/.test(said) && before !== undefined && statement(rows[before])) return {line: before + 1, text: 'This line needs a `;` at its end. Each statement ends with `;`.'};
  if (/expected|is missing here/.test(said)) return {line, text: 'Something is missing on this line or on the line before it: often a `;`, a `)` or a `}`.'};
  if (build.stage === 'link') return {line: 0, text: 'The compiler could read the program, but its parts do not fit together.'};
  return {line, text: 'The compiler could not read this line.'};
}
