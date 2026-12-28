// SPDX-License-Identifier: MIT
// The breaks of lesson 7.7's answer beyond the ones that every lesson gets.
import {edited} from './common.mjs';

export default answer => [...edited(answer, [
  ['SPP left as it is', ['  x &= ~SSTATUS_SPP;\n', '']],
  ['SPIE cleared', ['  x |= SSTATUS_SPIE;\n', '  x &= ~SSTATUS_SPIE;\n']],
  ['no SPIE', ['  x |= SSTATUS_SPIE;\n', '']],
  ['no write back', ['  w_sstatus(x);\n', '']],
  ['= in place of &=', ['x &= ~SSTATUS_SPP;', 'x = ~SSTATUS_SPP;']],
  ['without ~', ['x &= ~SSTATUS_SPP;', 'x &= SSTATUS_SPP;']],
  ['x = x & ~SSTATUS_SPP', ['x &= ~SSTATUS_SPP;', 'x = x & ~SSTATUS_SPP;']],
  ['x &= (~SSTATUS_SPP)', ['x &= ~SSTATUS_SPP;', 'x &= (~SSTATUS_SPP);']],
  ['x = ~SSTATUS_SPP & x', ['x &= ~SSTATUS_SPP;', 'x = ~SSTATUS_SPP & x;']],
]), ['the clear in w_sstatus', answer.replace('  x &= ~SSTATUS_SPP;\n', '').replace('w_sstatus(x);', 'w_sstatus(x & ~SSTATUS_SPP);')]];
