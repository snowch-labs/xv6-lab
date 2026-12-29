// SPDX-License-Identifier: MIT
// Lesson 14.4: as xv6 starts, it replays a committed log: it copies home every block that the
// header names, and then clears the header. A replay cut short by the power is simply done again,
// because copying a block twice gives the same disk. The fix: a replay that clears the header first,
// "so that it is never done twice", loses the transaction when the power goes off in the middle.
import {RECOVER, save, show} from './parts.mjs';

const clearFirst = `  read_head();
  int n = log.lh.n;
  // clear the log first, so that
  // it is never replayed twice
  log.lh.n = 0;
  write_head();
  log.lh.n = n;
  install_trans(1);
  log.lh.n = 0;
`;
const BODY = String.raw`\brecover_from_log\s*\(\s*void\s*\)\s*\{(?:(?!\n\})[^])*`;
// The replay, then the header cleared and written.
const ORDER = String.raw`${BODY}\bread_head\s*\(\s*\)\s*;(?:(?!\n\})[^])*\binstall_trans\s*\(\s*1\s*\)\s*;(?:(?!\n\})[^])*\blog\.lh\.n\s*=\s*0\s*;(?:(?!\n\})[^])*\bwrite_head\s*\(\s*\)\s*;`;
const programs = [{name: 'save', source: save}, {name: 'show', source: show}];

export default {
  id: 'log-replay',
  title: 'Replay, and replay again',
  objective: 'Say what xv6 does with a committed log as it starts, and why it may do it twice.',
  intro: [
    'As xv6 starts, before the first program runs, it reads the log\u2019s header. If the header names blocks, a transaction was committed and perhaps not yet copied home: xv6 copies each block home from the log, and then writes the header again with a count of 0. This is the replay.',
    'These lines are the body of `recover_from_log()` in `kernel/log.c`, with one `printf` added. The page runs `save`, and turns the power off just after its second header: the six bytes are committed, and not yet home. xv6 starts again and replays, and the page turns the power off again, after the replay has copied one block. Then xv6 starts a third time, and the page runs `show`.',
  ],
  focus: [4, 5, 6],
  program: `  read_head();
  printf("replay: %d blocks\\n",
    log.lh.n);
  install_trans(1);
  log.lh.n = 0;
  write_head();
`,
  kernel: {file: 'kernel/log.c', from: RECOVER, programs, commands: [{line: 'save', writes: 12}, {reboot: {writes: 1}}, {reboot: {}}, 'show'], limit: 100},
  output: true,
  question: {
    text: 'The first replay copies one of the three blocks home, and the power goes off. What does `show` print after the third start?',
    choices: [
      {value: 'A', output: 'a holds 6 bytes', right: true,
        head: 'You chose A. Your guess is right.',
        text: 'The header still named the three blocks, so the third start replayed all of them again. The block that the cut replay had copied was copied once more, and came out the same.'},
      {value: 'B', output: 'a holds 0 bytes',
        mistake: 'A replay cut short loses the transaction',
        head: 'You chose B, but `show` printed `a holds 6 bytes`.',
        text: 'The cut replay never reached line 6, so the header still named the three blocks, and the third start replayed them all.'},
      {value: 'C', label: 'Something broken: one block was copied twice',
        mistake: 'Doing a replay again changes the disk again',
        head: 'You chose C, but `show` printed `a holds 6 bytes`.',
        text: 'A replay copies whole blocks, each to its home. Copying the same block to the same place again gives the same disk.'},
    ],
    none: {head: '`show` printed `a holds 6 bytes`.',
      text: 'The cut replay never reached line 6, so the header still named the three blocks, and the third start replayed all of them again. A block copied twice comes out the same.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, runs `save` until the power goes off, starts xv6 twice more, and runs `show`. Then read Output.',
  why: [
    'Output shows `replay: 3 blocks` twice. The first replay copied one block and lost power before line 6, so the header still said 3, and the next start replayed all three.',
    'That is safe because the log holds whole blocks: the new bytes of each block, not a change such as "add 1". Copying a block home sets it to the log\u2019s copy, whatever it held before, so a second copy changes nothing. A replay may stop anywhere, and be done again from the start, as often as the power goes off.',
    'So the header is cleared last, on line 6, once every block is home. Until then the log keeps the transaction, for the next start.',
  ],
  tries: ['Take out line 6, and run again. Output is the same. What would each later start do, until the next commit writes a new header?'],
  takeaway: 'As xv6 starts, it copies home every block that a committed header names, and only then clears the header. A replay cut short is done again, and copying a block twice changes nothing.',
  fix: {
    lang: 'c',
    focus: [5, 6],
    goal: ['These lines clear the header before the blocks are home, so that a replay is never done twice. The page turns the power off as before: after `save`\u2019s second header, and again after the replay\u2019s first write to the disk. Now `show` prints `a holds 0 bytes`: the six bytes are lost. Keep the transaction in the log until the replay is done. Output shows:', {code: 'a holds 6 bytes'}],
    program: clearFirst,
    lab: {file: 'kernel/log.c', from: RECOVER, programs, commands: [{line: 'save', writes: 12}, {reboot: {writes: 1}}, {reboot: {}}, 'show'], limit: 100,
      expect: ['', '', '', 'a holds 6 bytes'],
      require: [
        {file: 'kernel/log.c', source: String.raw`${BODY}\binstall_trans\s*\(\s*1\s*\)`, text: 'Output is right, but the replay must call `install_trans(1)`. The 1 says that it is a replay: as xv6 starts, no block of the log is kept in the cache for it, so none may be let go.'},
        {file: 'kernel/log.c', source: ORDER, text: 'Output is right, but the replay does not end by clearing the header: after `install_trans(1);`, set `log.lh.n = 0;` and call `write_head();`, or every start copies the same blocks again.'},
      ],
      hints: [
        {stage: 'run', out: '^a holds 0 bytes', file: 'kernel/log.c', source: String.raw`${BODY}\bwrite_head\s*\(\s*\)\s*;(?:(?!\n\})[^])*\binstall_trans\s*\(`, text: 'The six bytes are lost: the header on the disk was cleared before the blocks were home, so the next start found nothing to replay. Clear the header after `install_trans(1);`, not before it.',
          more: 'Take out lines 2 to 7, and add `write_head();` after the last line.'},
        {stage: 'run', out: '^a holds 0 bytes', text: 'The six bytes are lost. Does the replay read the header, `read_head();`, and copy the blocks home, `install_trans(1);`, while the header on the disk still names them?'},
        {stage: 'kernel', text: 'The kernel did not build. Read the compiler\u2019s words: they name a line of these lines.'},
        {stage: 'boot', text: 'The kernel did not reach the shell. Does the replay copy only the blocks that the header names, and each once?'},
        {stage: 'panic', text: 'The kernel stopped as it started. Does the replay call `read_head();` first, then `install_trans(1);`, then clear the header?'},
      ]},
    solution: {change: [['  int n = log.lh.n;\n  // clear the log first, so that\n  // it is never replayed twice\n  log.lh.n = 0;\n  write_head();\n  log.lh.n = n;\n  install_trans(1);\n  log.lh.n = 0;\n', '  install_trans(1);\n  log.lh.n = 0;\n  write_head();\n']],
      why: 'The header names the blocks until all of them are home, so a replay cut short is done again at the next start.'},
    pass: 'A replay cut short now leaves the log as it was, and the next start finishes it.',
  },
};
