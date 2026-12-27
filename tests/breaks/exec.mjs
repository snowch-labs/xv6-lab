// SPDX-License-Identifier: MIT
// The breaks of lesson 2.5's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => edited(answer, [
  ['the list unchanged', ['{"echo", "hi", "there", 0}', '{"hi", "there", 0}']],
  ['x as the first text', ['{"echo", "hi"', '{"x", "hi"']],
  ['an empty first text', ['{"echo", "hi"', '{"", "hi"']],
  ['no 0 at the end', ['"there", 0}', '"there"}']],
  ['hi there as one text', ['{"echo", "hi", "there", 0}', '{"echo", "hi there", 0}']],
  ['echo last', ['{"echo", "hi", "there", 0}', '{"hi", "there", "echo", 0}']],
  ['two names', ['{"echo", "hi", "there", 0}', '{"echo", "echo", "hi", "there", 0}']],
  ['ehco, misspelt in exec', ['exec("echo"', 'exec("ehco"']],
  ['printf in place of exec', ['  exec("echo", argv);\n', '  printf("hi there\\n");\n']],
  ['a printf after exec', ['  exec("echo", argv);\n', '  exec("echo", argv);\n  printf("done\\n");\n']],
  ['0 in quotation marks', ['"there", 0}', '"there", "0"}']],
  ['no semicolon after the list', ['0};', '0}']],
  ['the example pasted in', ['{"echo", "hi", "there", 0}', '{"echo", "hello", 0}']],
  ...COMMON,
]);
