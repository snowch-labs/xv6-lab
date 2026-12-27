// SPDX-License-Identifier: MIT
// Breaks that fit any program of the course, as [name, [old text, new text]].
export const COMMON = [
  ['exit(1) in place of exit(0)', ['exit(0)', 'exit(1)']],
  ['no closing brace', ['}\n', '\n']],
  ['an include lost', ['#include "user/user.h"\n', '']],
  ['stdio.h in place of user.h', ['user/user.h', 'stdio.h']],
  ['return 0 in place of exit(0)', ['  exit(0);\n}', '  return 0;\n}']],
];
// Applies each edit whose old text is in the answer.
export const edited = (answer, edits) => edits.filter(([, [from]]) => answer.includes(from)).map(([name, [from, to]]) => [name, answer.replace(from, to)]);
