// SPDX-License-Identifier: MIT
// Finds what a lesson says its example's Output shows. Only a value that follows "Output shows",
// "shows", "showed", "prints" or "printed", or stands before "shows", counts: backticks also mark
// code names, such as `install_trans(1)`.
// A list goes on: "printed 0, and line 4 `0x80`", "`one` once and `two` twice".
// A value is in backticks, or a bare number. `save`\u2019s is a name in the code, not a value.
const VALUE = String.raw`(?:\x60([^\x60]+)\x60(?![\u2019']s)|(-?\d+)\b)`;
const FIRST = new RegExp(String.raw`(?:Output show|\bshows|\bshowed|\bprints|\bprinted)(?: only)?:? ${VALUE}`, 'g');
const NEXT = new RegExp(String.raw`^(?: once| twice)?(?:, and then |, then |, and | and |, )(?:line \d+ )?${VALUE}`);

// "`two` shows twice".
const BEFORE = /\x60([^\x60]+)\x60 shows\b/g;

const texts = value => typeof value === 'string' ? [value]
  : Array.isArray(value) ? value.flatMap((item, i) => item?.code && /Output shows:$/.test(value[i - 1]) ? [`Output shows \x60${item.code}\x60`] : texts(item))
  : value && !value.code ? Object.values(value).flatMap(texts) : [];

// The texts that speak of the real run: why, question.none, and each choice's feedback. The label
// and `mistake` of a wrong choice are the wrong guess itself, so they are left out.
function places(lesson) {
  const {none, choices} = lesson.question;
  return [['why', lesson.why], ['question.none', [none?.head, none?.text]],
    ...choices.map(choice => [`choice ${choice.value}`, [choice.head, choice.text, choice.right && choice.label]])];
}

export function claims(lesson) {
  const found = [];
  for (const [place, value] of places(lesson)) {
    for (const sentence of texts(value)) {
      for (const match of sentence.matchAll(BEFORE)) found.push({place, fragment: match[1], sentence});
      for (const match of sentence.matchAll(FIRST)) {
        let next = match, at = match.index;
        while (next) {
          found.push({place, fragment: next[1] ?? next[2], sentence});
          at += next[0].length;
          next = NEXT.exec(sentence.slice(at));
        }
      }
    }
  }
  return found;
}

// Whether the Output holds the fragment, and not only a part of a longer word or number. A bare
// number may stand in Output as any number of the same value, as 0 does for 0x0000000000000000.
// One letter stands for a run of it, as "`A` and `B` mixed" does.
export function holds(out, fragment) {
  if (/^\d+$/.test(fragment) && (out.match(/\b(?:0x[0-9a-f]+|\d+)\b/g) ?? []).some(number => BigInt(number) === BigInt(fragment))) return true;
  const escaped = fragment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), word = fragment.length > 1;
  return new RegExp(`${word && /^\w/.test(fragment) ? '(?<!\\w)' : ''}${escaped}${word && /\w$/.test(fragment) ? '(?!\\w)' : ''}`).test(out);
}

// Whether Output holds these whole lines, one after another.
export const holdsLines = (out, lines) => `\n${out.replace(/\n$/, '')}\n`.includes(`\n${lines}\n`);

// The fix's goal shows what Output should show, as code blocks. A `$ ` line is a command that the
// page types, and a block that is a program is not Output.
export const goalBlocks = lesson => [lesson.fix.goal].flat().flatMap(item => item?.code ? [item.code] : []);

// Lines as they are compared with a goal: without the typed commands, the page's words about the
// power (in square brackets), and spaces at the end of a line.
export const goalLines = text => text.split('\n').filter(line => !line.startsWith('$ ') && !/^\[.*\]$/.test(line)).map(line => line.trimEnd()).join('\n').replace(/\n$/, '');
