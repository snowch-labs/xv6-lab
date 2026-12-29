// SPDX-License-Identifier: MIT
// The breaks of lesson 18.3's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => edited(answer, [
  ['dport without ntohs', ['findport(ntohs(udp->dport));', 'findport(udp->dport);']],
  ['the port 3000 itself', ['findport(ntohs(udp->dport));', 'findport(3000);']],
  ['htons for ntohs', ['findport(ntohs(udp->dport));', 'findport(htons(udp->dport));']],
  ['no test of 0', ['  if(pt == 0){\n    // no program bound the port\n    release(&netlock);\n    return;\n  }\n', '']],
  ['no release before return', ['    release(&netlock);\n    return;\n', '    return;\n']],
  ['without braces', ['  if(pt == 0){\n    // no program bound the port\n    release(&netlock);\n    return;\n  }\n', '  if(pt == 0)\n    release(&netlock);\n    return;\n']],
  ['pt != 0', ['  if(pt == 0){', '  if(pt != 0){']],
  ['!pt', ['  if(pt == 0){', '  if(!pt){']],
]);
