// SPDX-License-Identifier: MIT
// The breaks of lesson 13.4's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

const START = "  if(*path == '/')\n    ip = iget(ROOTDEV, ROOTINO);\n  else\n    ip = idup(myproc()->cwd);\n";
const ROOT = '    ip = iget(ROOTDEV, ROOTINO);\n', CWD = '    ip = idup(myproc()->cwd);\n';
export default answer => edited(answer, [
  ['the test turned round', ["  if(*path == '/')\n", "  if(*path != '/')\n"]],
  ['path[0]', ["  if(*path == '/')\n", "  if(path[0] == '/')\n"]],
  ['a test of the string "/"', ["  if(*path == '/')\n", '  if(path == "/")\n']],
  ['the root in both', [CWD, ROOT]],
  ['the current directory in both', [ROOT, CWD]],
  ['cwd without idup', [CWD, '    ip = myproc()->cwd;\n']],
  ['through a variable p', [START, "  struct proc *p = myproc();\n" + START.replace('myproc()->cwd', 'p->cwd')]],
  ['a test of myproc() alone', [START, START.replace("*path == '/'", 'myproc() == 0')]],
  ['braces', ["  if(*path == '/')\n" + ROOT + '  else\n' + CWD, "  if(*path == '/'){\n" + ROOT + '  } else {\n' + CWD + '  }\n']],
  ['a ?:', ["  if(*path == '/')\n" + ROOT + '  else\n' + CWD, "  ip = *path == '/' ?\n    iget(ROOTDEV, ROOTINO) :\n    idup(myproc()->cwd);\n"]],
]);
