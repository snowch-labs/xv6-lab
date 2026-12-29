// SPDX-License-Identifier: MIT
// Lesson 14.3: the header is the commit point. The power goes off after save's blocks are in the
// log, before the header that names them: after the reboot, a is there and empty. The fix: commit()
// that writes the header first; the power goes off just after it, and xv6 never starts again,
// because the replay copies old blocks of the log over the file system's own.
import {COMMIT, save, show} from './parts.mjs';

const headerFirst = `  if (log.lh.n > 0) {
    write_head();
    write_log();
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
`;
const BODY = String.raw`\bcommit\s*\(\s*\)\s*\{(?:(?!\n\})[^])*`;
// write_log() before any write_head(), then write_head(), then install_trans(0), then the header cleared and written again.
const ORDER = String.raw`\bcommit\s*\(\s*\)\s*\{(?:(?!\n\}|\bwrite_head\s*\()[^])*\bwrite_log\s*\(\s*\)\s*;(?:(?!\n\})[^])*\bwrite_head\s*\(\s*\)\s*;(?:(?!\n\})[^])*\binstall_trans\s*\(\s*0\s*\)\s*;(?:(?!\n\})[^])*\blog\.lh\.n\s*=\s*0\s*;(?:(?!\n\})[^])*\bwrite_head\s*\(\s*\)\s*;`;
const programs = [{name: 'save', source: save}, {name: 'show', source: show}];

export default {
  id: 'log-header',
  title: 'The header is the commit point',
  objective: 'Say what the disk holds after the power goes off at each step of a commit.',
  intro: [
    'The log on the disk is a header block and room for 30 blocks after it. The header holds a count and the number of each block\u2019s home. A commit writes the blocks into the log (`write_log`), then the header (`write_head`), then copies each block home (`install_trans`), and last writes the header again with a count of 0. When xv6 starts, it reads the header, and copies home every block that it names.',
    'These lines are the body of `commit()` in `kernel/log.c`, with two `printf` lines added. The page runs `save`, which makes the file `a` and writes `hello` and a new line to it, and turns the power off in the middle: after `save` has written its blocks to the log, before the header. Then it starts xv6 again on the same disk, and runs `show`, which prints how many bytes `a` holds.',
  ],
  focus: [4],
  program: `  if (log.lh.n > 0) {
    write_log();
    printf("log written\\n");
    write_head();
    printf("header written\\n");
    install_trans(0);
    log.lh.n = 0;
    write_head();
  }
`,
  kernel: {file: 'kernel/log.c', from: COMMIT, programs, commands: [{line: 'save', writes: 11}, {reboot: {}}, 'show'], limit: 100},
  output: true,
  question: {
    text: 'The power goes off after `save`\u2019s second commit has written its blocks to the log, before line 4. What does `show` print after xv6 starts again?',
    choices: [
      {value: 'A', output: 'a holds 6 bytes',
        mistake: 'Blocks that are in the log on the disk are safe',
        head: 'You chose A, but `show` printed `a holds 0 bytes`.',
        text: 'The six bytes were in the log, but the header still said 0 blocks. As it started, xv6 read the header, and copied nothing home.'},
      {value: 'B', output: 'a holds 0 bytes', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The six bytes were in the log, but the header still said 0 blocks, so xv6 copied nothing home. The first commit, which made `a`, had written its header: `a` is there, and empty.'},
      {value: 'C', output: 'no file a',
        mistake: 'A program that did not finish leaves nothing behind',
        head: 'You chose C, but `show` printed `a holds 0 bytes`.',
        text: '`save` committed twice. The first commit, which made `a`, wrote its header before the power went off, so `a` is there. Only the second, the six bytes, was lost.'},
    ],
    none: {head: '`show` printed `a holds 0 bytes`.',
      text: 'The six bytes were in the log, but the header still said 0 blocks, so xv6 copied nothing home. The first commit, which made `a`, had written its header: `a` is there, and empty.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, runs `save` until the power goes off, starts xv6 again on the same disk, and runs `show`. Then read Output.',
  why: [
    'Output shows `save`\u2019s two commits: the first wrote its log and its header, and the second only its log. The power went off before line 4. On the disk, the log held the new blocks, but the header still said 0, and xv6 believes only the header.',
    'Writing one block is all or nothing: the disk writes the whole block, or none of it. So the header\u2019s one block is the moment of the commit. Before it reaches the disk, the transaction never happened, whatever the log holds. After it, the transaction happened, whatever was copied home: xv6 copies it again as it starts.',
    'That is why the order matters. The blocks go into the log first, and the header that names them after them. A header must never name a block that is not in the log yet.',
  ],
  tries: ['The page turns the power off as the kernel starts its twelfth write to the disk for `save`. Swap lines 2 and 4, and run again. What did the header name when the power went off?'],
  takeaway: 'A commit happens when its header reaches the disk. The blocks must be in the log before the header that names them, and they are copied home only after it.',
  fix: {
    lang: 'c',
    focus: [2, 3],
    goal: ['These lines are `commit()` with the header written first, before the blocks are in the log. The page runs `save`, and turns the power off after the ninth block that it writes to the disk: with these lines, just after `save`\u2019s second header, before its blocks reach the log. Then it starts xv6 again, and xv6 never reaches the shell. Put the steps in the right order. The page then runs `show` after that reboot, and again after one in the middle of a second `save`, after its header. Output shows:', {code: 'a holds 0 bytes\na holds 6 bytes'}],
    program: headerFirst,
    lab: {file: 'kernel/log.c', from: COMMIT, programs, commands: [{line: 'save', writes: 9}, {reboot: {}}, 'show', {line: 'save', writes: 4}, {reboot: {}}, 'show'], limit: 40,
      expect: ['', '', 'a holds 0 bytes', '', '', 'a holds 6 bytes'],
      require: [
        {file: 'kernel/log.c', source: String.raw`\bcommit\s*\(\s*\)\s*\{(?:(?!\n\}|\bwrite_head\s*\()[^])*\bwrite_log\s*\(`, text: 'Output is right, but a header is written before `write_log();`. Had the power gone off just after it, that header would name blocks that are not in the log yet. Write no header before the log.'},
        {file: 'kernel/log.c', source: ORDER, text: 'Output is right, but the steps are not all there in order: `write_log();`, `write_head();`, `install_trans(0);`, `log.lh.n = 0;` and `write_head();`.'},
      ],
      hints: [
        {stage: 'boot', command: 'reboot', file: 'kernel/log.c', source: String.raw`${BODY}\bwrite_head\s*\(\s*\)\s*;\s*\n\s*write_log\s*\(`, text: 'Its header named blocks whose copies in the log were old, and the replay copied them over the disk\u2019s own blocks. Write the log first, `write_log();`, and the header after it.'},
        {stage: 'boot', command: 'reboot', text: 'When the power went off, the header named blocks that were not yet in the log, and the replay copied old blocks home. Write the blocks to the log first, then the header.'},
        {stage: 'boot', text: 'xv6 did not reach the shell the first time: a commit as it started went wrong. Are all five steps there, in this order: `write_log();`, `write_head();`, `install_trans(0);`, `log.lh.n = 0;`, `write_head();`?'},
        {stage: 'run', out: '^no file a', text: '`a` is not there at all: no block was copied to its home on the disk, and after the reboot the header named none. `install_trans(0)` copies the `log.lh.n` blocks of the log, so it must come before `log.lh.n = 0;`.'},
        {stage: 'run', out: '^a holds 0 bytes', text: 'The six bytes were lost. The power went off after four writes of the second `save`: in the right order, its three blocks of the log and then its header. Does `write_head();` come right after `write_log();`, while `log.lh.n` still counts the blocks?'},
        {stage: 'run', out: '^a holds 6 bytes', text: '`a` holds the six bytes, though the power went off before the header could name them. Does `commit()` write the header before the blocks are in the log? Write the log first.'},
        {stage: 'kernel', text: 'The kernel did not build. Read the compiler\u2019s words: they name a line of these lines.'},
        {stage: 'panic', text: 'The kernel stopped. Are all five steps there, each once: `write_log();`, `write_head();`, `install_trans(0);`, `log.lh.n = 0;`, `write_head();`?'},
      ]},
    solution: {change: [['    write_head();\n    write_log();\n', '    write_log();\n    write_head();\n']],
      why: 'With the log written first, a header on the disk names only blocks that are already in the log.'},
    pass: 'The header now reaches the disk only after the blocks it names, so a commit cut short is lost whole, or kept whole.',
  },
};
