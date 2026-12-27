// SPDX-License-Identifier: MIT
// The breaks of lesson 1.1's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ...[0, 1, 6, 12, 14, 20, 100, -1].map(n => [`a count of ${n}`, ['"good morning\\n", 13', `"good morning\\n", ${n}`]]),
  ['the second count changed to 3', ['"bye\\n", 4', '"bye\\n", 3']],
  ['fd 2 in place of 1', ['write(1, "good', 'write(2, "good']],
  ['wirte, misspelt', ['write(1, "good', 'wirte(1, "good']],
  ['no semicolon after the first write', ['13);', '13)']],
  ['a quotation mark lost', ['morning\\n",', 'morning\\n,']],
  ['curly quotation marks', ['"good morning\\n"', '\u201cgood morning\\n\u201d']],
  ['no \\n in the greeting, count 12', ['"good morning\\n", 13', '"good morning", 12']],
  ['printf in place of the first write', ['write(1, "good morning\\n", 13);', 'printf("good morning\\n");']],
  ['the example pasted in', ['write(1, "good morning\\n", 13);', 'write(1, "hello\\n", 3);']],
  ...COMMON,
]);
