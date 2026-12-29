// SPDX-License-Identifier: MIT
// The project of Part 5, a kernel project: follow one byte, `~`, from a process through a pipe, a
// file and the log to the disk, and back. Each step puts a printf into the kernel at the next place
// the byte passes, so the trail grows from step to step. The byte travels with xv6's own programs:
// `echo hi~ | cat > f`, then `cat f` after a reboot. Our own task, not one of MIT's. README.md in
// content/ says what it holds.

// Every program of this project starts with these lines.
const c = body => `#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

${body}`;

// Step 2: 520 bytes, then `~`, through one pipe of 512 bytes: the place goes round. The reader takes
// 7 bytes at a time, so the read that takes the `~` does not start at place 0.
const WRAP = c(`char b[521];

int
main(void)
{
  int fds[2], n, t = 0;
  memset(b, 'a', 520);
  b[520] = '~';
  pipe(fds);
  if(fork() == 0){
    close(fds[1]);
    while((n = read(fds[0],
           b, 7)) > 0)
      t += n;
    printf("read %d\\n", t);
    exit(0);
  }
  close(fds[0]);
  write(fds[1], b, 521);
  close(fds[1]);
  wait(0);
  exit(0);
}
`);
// Step 3: 1030 bytes, then `~`, written to a new file in two parts, 1026 bytes and 5: the byte is in
// the file's second block, and the second write starts at offset 1026, not at a block's edge.
const BIG = c(`char b[1031];

int
main(void)
{
  memset(b, 'a', 1030);
  b[1030] = '~';
  int fd = open("b",
    O_CREATE|O_WRONLY);
  write(fd, b, 1026);
  write(fd, b + 1026, 5);
  close(fd);
  exit(0);
}
`);

// Step 5: the `~` read back from the middle of a block: 1026 bytes, then 5, so the second read starts
// at place 2 of the file's second block.
const FAR = c(`char b[1031];

int
main(void)
{
  memset(b, 'a', 1030);
  b[1030] = '~';
  int fd = open("t",
    O_CREATE|O_WRONLY);
  write(fd, b, 1031);
  close(fd);
  fd = open("t", O_RDONLY);
  read(fd, b, 1026);
  read(fd, b, 5);
  printf("%c\\n", b[4]);
  exit(0);
}
`);

// What each step shows, on the kernel of that step's answer: one entry for each command.
const EXEC = 'exec: ~ at 0x0000000000003fe2';
const OUT1 = [`${EXEC}\nhi~`, 'exec: ~ at 0x0000000000003fe1\nexec: ~ at 0x0000000000003fd1\nexec: ~ at 0x0000000000003fd2\na~ b~~'];
const OUT2 = [`${EXEC}\npipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2\nhi~`, 'pipe: pid 6 puts ~ at 8\npipe: pid 7 takes ~ from 8\nread 521'];
const TRAIL = (a, b, block) => `${EXEC}\npipe: pid ${a} puts ~ at 2\npipe: pid ${b} takes ~ from 2\nfile: offset 2, block ${block}, byte 2`;
const LOGGED = block => `\nlog: block ${block} to log block 4`, HOMED = block => `\nlog: log block 4 to block ${block}`;
const OUT3 = [TRAIL(4, 5, 273), 'file: offset 1030, block 275, byte 6'];
const OUT4 = [TRAIL(4, 5, 256) + LOGGED(256) + HOMED(256), TRAIL(7, 8, 257), '', '', TRAIL(5, 6, 257) + LOGGED(257), '', 'ok~'];
const OUT5 = [TRAIL(4, 5, 273) + LOGGED(273) + HOMED(273), 'back: block 273, byte 2, cache\nhi~', '', 'back: block 273, byte 2, disk\nhi~', TRAIL(5, 6, 274) + LOGGED(274), '', 'back: block 274, byte 2, cache\nok~', 'file: offset 1030, block 276, byte 6\nlog: block 276 to log block 5\nlog: log block 5 to block 276\nback: block 276, byte 6, cache\n~'];

// The lines that the project gives ready-made (lab.start).
const WRITEI_HEAD = '// Write data to inode.\n';
const MARKBLOCK = `// The block that holds the byte ~:
// writei() keeps its number here,
// for the log to follow (step 4).
uint markblock;

`;
const LOG_AT = 'struct log log;\n';
const LOG_EXTERN = 'struct log log;\nextern uint markblock;  // in fs.c\n';
const BUF_AT = '  int disk;    // does disk "own" buf?\n';
const BUF_FIELD = BUF_AT + '  int fromdisk; // did bread() read it\n                // from the disk?\n';

// The places that the answers change.
const ARG = '    ustack[argc] = sp;\n';
const ARG_ANSWER = `    // the byte ~ in this argument
    for(int k = 0; argv[argc][k]; k++)
      if(argv[argc][k] == '~')
        printf("exec: ~ at %p\\n",
               (void *)(sp + k));
    ustack[argc] = sp;
`;
const PUT = '      pi->data[pi->nwrite++ % PIPESIZE] = ch;\n';
const PUT_ANSWER = `      if(ch == '~')
        printf("pipe: pid %d puts ~ at %d\\n",
               pr->pid, pi->nwrite % PIPESIZE);
      pi->data[pi->nwrite++ % PIPESIZE] = ch;
`;
const TAKE = '    ch = pi->data[pi->nread++ % PIPESIZE];\n';
const TAKE_ANSWER = `    if(pi->data[pi->nread % PIPESIZE] == '~')
      printf("pipe: pid %d takes ~ from %d\\n",
             pr->pid, pi->nread % PIPESIZE);
    ch = pi->data[pi->nread++ % PIPESIZE];
`;
const COPIED = '    log_write(bp);\n    brelse(bp);\n  }\n\n  if(off > ip->size)\n';
const FOUND = `    // the byte ~ in what was copied
    for(int k = 0; k < m; k++)
      if(bp->data[off % BSIZE + k] == '~'){
        printf("file: offset %d, block %d, byte %d\\n",
               off + k, bp->blockno, off % BSIZE + k);
      }
`;
const KEEP_AT = `               off + k, bp->blockno, off % BSIZE + k);
      }
`;
const KEEP = `               off + k, bp->blockno, off % BSIZE + k);
        markblock = bp->blockno;
      }
`;
const TO_LOG = '    bwrite(to);  // write the log\n';
const TO_LOG_ANSWER = `    bwrite(to);  // write the log
    if(log.lh.block[tail] == markblock)
      printf("log: block %d to log block %d\\n",
             markblock, log.start+tail+1);
`;
const HOME = '    bwrite(dbuf);  // write dst to disk\n';
const HOME_ANSWER = `    bwrite(dbuf);  // write dst to disk
    if(log.lh.block[tail] == markblock)
      printf("log: log block %d to block %d\\n",
             log.start+tail+1, markblock);
`;
const READ = '  if(!b->valid) {\n    virtio_disk_rw(b, 0);\n    b->valid = 1;\n  }\n';
const READ_ANSWER = '  b->fromdisk = 0;\n  if(!b->valid) {\n    virtio_disk_rw(b, 0);\n    b->valid = 1;\n    b->fromdisk = 1;\n  }\n';
const BACK = '    if(either_copyout(user_dst, dst, bp->data + (off % BSIZE), m) == -1) {\n';
const BACK_ANSWER = `    // the byte ~, copied to a process
    for(int k = 0; user_dst && k < m; k++)
      if(bp->data[off % BSIZE + k] == '~')
        printf("back: block %d, byte %d, %s\\n",
               bp->blockno, off % BSIZE + k,
               bp->fromdisk ? "disk" : "cache");
` + BACK;


// What a step shows, as the page's Output shows it: each command after `$`, and each reboot in the
// page's own words (src/lab-check.mjs).
const show = (commands, outs) => commands.map((command, i) => (command.reboot ? '[the power goes off]\n[the power comes back, and xv6 starts again]' : `$ ${command.line ?? command}`) + (outs[i] ? `\n${outs[i]}` : '')).join('\n');
const C1 = ['echo hi~', 'echo a~ b~~'], C2 = ['echo hi~ | cat', 'wrap'], C3 = ['echo hi~ | cat > f', 'big'];
const C4 = ['echo hi~ | cat > f', {line: 'echo yo~ | cat > g', writes: 9}, {reboot: {}}, 'cat g', {line: 'echo ok~ | cat > h', writes: 13}, {reboot: {}}, 'cat h'];
const C5 = ['echo hi~ | cat > f', 'cat f', {reboot: {}}, 'cat f', {line: 'echo ok~ | cat > h', writes: 13}, {reboot: {}}, 'cat h', 'far'];

// Patterns for hints: the body of a function, from its `{` to the `}` that starts a line.
const IN = String.raw`(?:(?!\n\})[^])*`;
const WRITEI = String.raw`\bwritei\s*\([^)]*\)\s*\{`, READI = String.raw`\breadi\s*\([^)]*\)\s*\{`;
const BREAD = String.raw`\bbread\s*\([^)]*\)\s*\{`;

export default {
  id: 'byte',
  part: 4,
  title: 'Follow a byte',
  objective: 'Follow one byte from a process through a pipe, a file and the log to the disk, and back, and show each place it passes from inside the kernel.',
  intro: [
    'A byte that a program writes goes a long way before it is safe on the disk, and a long way back. In this project you follow one byte, `~`, all the way, with xv6\u2019s own programs: `echo hi~ | cat > f`. The shell joins `echo` and `cat` with a pipe, as lesson {redirect} did by hand, and sends the output of `cat` into the file `f`, as lesson {redirect-file} showed. After the power has gone off and come back, `cat f` brings the byte back.',
    'You change xv6 in five steps. Each step puts a `printf` into the kernel at the next place the byte passes: the new program\u2019s stack, the pipe, a block of the file, the log, and the way back. After each step the page builds your kernel, runs the step\u2019s commands, and checks what they show, so the trail grows from step to step. It uses all of Part 5, and the pipe of Chapter 5. The project is optional. You can stop at any time, because your files are kept in this browser.',
  ],
  finished: {
    text: 'Your finished kernel prints a line at each place the byte `~` passes. `echo hi~ | cat > f` shows the way to the disk, and `cat f` the way back:',
    table: {head: ['Where the byte is', 'What the kernel prints'], rows: [
      ['On `echo`\u2019s new stack, as an argument', '`exec: ~ at 0x0000000000003fe2`'],
      ['In the pipe, put by `echo` and taken by `cat`', '`pipe: pid 4 puts ~ at 2`, `pipe: pid 5 takes ~ from 2`'],
      ['In a block of the file `f`, in the cache', '`file: offset 2, block 256, byte 2`'],
      ['In the log on the disk, then home', '`log: block 256 to log block 4`, `log: log block 4 to block 256`'],
      ['Back to `cat f`, from the cache, or after a reboot from the disk', '`back: block 256, byte 2, disk`'],
    ]},
  },
  lab: {
    files: ['kernel/exec.c', 'kernel/pipe.c', 'kernel/fs.c', 'kernel/log.c', 'kernel/bio.c', 'kernel/buf.h'],
    // Given for steps 4 and 5: markblock, where writei() keeps the byte's block, and a field of
    // struct buf that says whether bread() read the block from the disk.
    start: {
      'kernel/fs.c': [[WRITEI_HEAD, MARKBLOCK + WRITEI_HEAD]],
      'kernel/log.c': [[LOG_AT, LOG_EXTERN]],
      'kernel/buf.h': [[BUF_AT, BUF_FIELD]],
    },
    // A command that waits for ever is stopped sooner than by the page's own limit.
    limit: 100,
  },
  steps: [{
    id: 'stack',
    title: 'Onto the new stack',
    goal: [
      'The byte starts as a letter that you type. The shell reads `echo hi~`, and runs `echo` with `exec`, which puts each argument on the new program\u2019s stack (lesson {exec-stack}). That is the first place where the byte is in the memory of the process that will write it.',
      'In `exec()` in `kernel/exec.c`, in the loop that copies each argument with `copyout()`, look at each byte of the argument that was just copied, `argv[argc]`. For each `~`, print where it is now on the new stack, with `%p`:',
      {code: EXEC},
      'The page builds your kernel, and runs these commands. They should show this:',
      {code: show(C1, OUT1)},
      {list: [
        'The new stack is the page below 0x4000. `exec` puts `echo` at the top, then `hi~` below it, each at an address that is a multiple of 16: `hi~` starts at 0x3fe0, so its `~` is at 0x3fe2.',
        '`echo a~ b~~` gives three lines: one for each `~`, in each argument.',
      ]},
      {strong: 'The C here:', text: '`argv[argc][k]` is the byte at place `k` of the argument; a string ends with a byte 0. `%p` prints an address, here `sp + k`, as 16 hex digits. Give it `(void *)(sp + k)`.'},
    ],
    help: [
      '`sp` is where `copyout()` has just put the argument, so its byte `k` is at `sp + k`. Look after `copyout()`, once `sp` has moved down.',
    ],
    outline: ['in the loop of `exec()`, after the `copyout()` of `argv[argc]`, before `ustack[argc] = sp;`', 'a loop over the bytes of `argv[argc]`, until the byte 0', 'for each `~`: print `sp + k` with `%p`'],
    programs: [],
    commands: C1,
    expect: OUT1,
    hints: [
      {stage: 'run', command: 'echo hi~', out: '^hi~\\n?$', text: 'No `exec:` line: the `~` of `hi~` was not seen. In the loop of `exec()` that copies each argument, after its `copyout()`, look at each byte of `argv[argc]`, the argument of this turn, and print for each `~`.'},
      {stage: 'run', command: 'echo hi~', out: '^exec: ~ at (?!0x)', text: 'The address is not printed as an address. Print it with `%p`, which writes `0x` and 16 hex digits: `printf("exec: ~ at %p\\n", (void *)(sp + k));`.'},
      {stage: 'run', command: 'echo hi~', out: '^exec: ~ at 0x0+3fe0\\n', text: '0x3fe0 is where `hi~` starts, not where its `~` is. The `~` is byte 2 of the argument: print `sp + k`, with the place `k` of the byte.'},
      {stage: 'run', command: 'echo hi~', out: '^exec: ~ at 0x0+3ff2\\n', text: '0x3ff2 is above the argument: the line was printed before `sp` moved down for `hi~`. Look at the bytes after the `copyout()` of this argument, when `sp` is where it went.'},
      {stage: 'run', command: 'echo hi~', out: '^exec: [^\\n]*\\nexec: ', text: '`hi~` has one `~`, but more than one line was printed. Print once for each byte that is `~`: one loop over the argument, with the test `argv[argc][k] == \'~\'`.'},
      {stage: 'run', command: 'echo a~ b~~', out: '^(?:exec: [^\\n]*\\n){0,2}a~ b~~', text: '`a~ b~~` has three `~`, and fewer lines were printed. Look at every byte of every argument, to its end, in the loop that copies each argument, and do not stop at the first `~`.'},
    ],
    answer: {'kernel/exec.c': [[ARG, ARG_ANSWER]]},
    why: 'After `copyout()`, the argument starts at `sp` on the new stack, so a `~` at place `k` of it is at `sp + k`.',
    pass: 'The byte is on `echo`\u2019s stack now, in its `argv`. Next, `echo` writes it into the pipe.',
  }, {
    id: 'pipe',
    title: 'Through the pipe',
    goal: [
      '`echo` writes its arguments to its standard output, which the shell made the write end of a pipe. `pipewrite()` in `kernel/pipe.c` copies each byte from `echo`\u2019s memory into the pipe\u2019s buffer, `pi->data`, of 512 bytes (`PIPESIZE`). `piperead()` copies each byte out of it, into the memory of `cat`. Both do it while they hold the pipe\u2019s lock (lesson {lock-pipe}).',
      'In `pipewrite()`, when the byte that goes into the buffer is `~`, print the process\u2019s ID and the place in the buffer where it goes. In `piperead()`, when the byte that comes out is `~`, print the same for the process that takes it:',
      {code: 'pipe: pid 4 puts ~ at 2\npipe: pid 5 takes ~ from 2'},
      'The page builds your kernel, and runs `echo hi~ | cat`, then `wrap`:',
      {code: WRAP},
      'They should show this:',
      {code: show(C2, OUT2)},
      {list: [
        '`echo` is process 4 and `cat` is process 5: the byte has gone from one process to another.',
        '`nwrite` and `nread` count every byte that went in and came out, and never go back to 0. The place in the buffer is the count modulo 512: `wrap` puts its `~` in as byte 520, at place 8.',
      ]},
    ],
    help: [
      '`pi->data[pi->nwrite++ % PIPESIZE] = ch;` puts the byte at place `pi->nwrite % PIPESIZE`, and then adds 1 to `nwrite`. Print before that line, or use `nwrite - 1` after it.',
      '`pr` is the calling process in both functions: `pr->pid` is its ID.',
    ],
    outline: ['in `pipewrite()`, before the byte goes into `pi->data`: if `ch` is `~`, print `pr->pid` and `pi->nwrite % PIPESIZE`', 'in `piperead()`, before `nread` moves on: if the byte at `pi->nread % PIPESIZE` is `~`, print `pr->pid` and that place'],
    programs: [{name: 'wrap', source: WRAP}],
    commands: C2,
    expect: OUT2,
    hints: [
      {stage: 'run', command: 'echo hi~ | cat', out: '^exec: [^\\n]*\\nhi~', text: 'No `pipe:` line: the `~` went through the pipe unseen. Print in `pipewrite()`, as the byte goes into `pi->data`, and in `piperead()`, as it comes out.'},
      {stage: 'run', command: 'echo hi~ | cat', out: '^exec: [^\\n]*\\npipe: pid \\d+ puts ~ at \\d+\\nhi~', text: 'The `~` went in, but `piperead()` printed nothing as it came out. In `piperead()`, look at the byte at `pi->nread % PIPESIZE` before `nread` moves on, and print the `takes` line for a `~`.'},
      {stage: 'run', command: 'echo hi~ | cat', out: '^exec: [^\\n]*\\npipe: pid \\d+ takes', text: 'The first `pipe:` line should be the one of `pipewrite()`: `echo`, process 4, puts the `~` in before `cat` can take it. Is the `puts` line in `pipewrite()`, and the `takes` line in `piperead()`?'},
      {stage: 'run', command: 'echo hi~ | cat', out: '(?:puts ~ at \\d+\\n[^\\n]*puts|takes ~ from \\d+\\n[^\\n]*takes)', text: '`hi~` has one `~`, but more than one line was printed for it. In each function, test the byte before you print, and print only for a `~`, once.'},
      {stage: 'run', command: 'echo hi~ | cat', out: 'puts ~ at 3\\n', text: '`at 3` is the place after the `~`: the line was printed after `nwrite++`. Print `pi->nwrite % PIPESIZE` before the line that stores the byte, or `(pi->nwrite - 1) % PIPESIZE` after it.'},
      {stage: 'run', command: 'echo hi~ | cat', out: 'takes ~ from 3\\n', text: '`from 3` is the place after the `~`: the line was printed after `nread++`. Print `pi->nread % PIPESIZE` before `nread` moves on, or `(pi->nread - 1) % PIPESIZE` after it.'},
      {stage: 'run', command: 'wrap', out: 'puts ~ at 520\\n', text: '`at 520`: that is how many bytes went in before the `~`, not its place. The buffer has 512 places, and goes round: the place is the count modulo 512, `pi->nwrite % PIPESIZE`.'},
      {stage: 'run', command: 'wrap', out: 'takes ~ from 520\\n', text: '`from 520`: that is how many bytes came out before the `~`, not its place. The buffer has 512 places, and goes round: the place is the count modulo 512, `pi->nread % PIPESIZE`.'},
      {stage: 'run', command: 'wrap', out: 'takes ~ from (?!8\\n)\\d+\\n', text: 'The `~` went in at place 8, so it comes out from place 8. `wrap`\u2019s reader takes 7 bytes at a time: the place in the pipe\u2019s buffer is not the place in the reader\u2019s own buffer, `i`. Print `pi->nread % PIPESIZE`.'},
    ],
    answer: {'kernel/pipe.c': [[PUT, PUT_ANSWER], [TAKE, TAKE_ANSWER]]},
    why: 'Each line looks at the byte at the place that the count gives, modulo the size of the buffer, before the count moves on.',
    pass: 'The byte went from `echo` to `cat` through the pipe\u2019s buffer. Next, `cat` writes it into a file.',
  }, {
    id: 'file',
    title: 'Into a block of a file',
    goal: [
      'The shell gave `cat` the file `f` as its standard output. `cat` writes the byte there, and `writei()` in `kernel/fs.c` copies it into the block of the file that holds that offset: `bmap()` finds the block\u2019s number, and `bread()` gives its buffer in the cache (lesson {block-cache}). The byte is in memory still, in the cache, not yet on the disk.',
      'In the loop of `writei()`, after `either_copyin()` has copied `m` bytes into the buffer at `off % BSIZE`, look at each of them. For each `~`, print its offset in the file, the block\u2019s number, and the byte\u2019s place in the block:',
      {code: 'file: offset 2, block 256, byte 2'},
      'The page builds your kernel, and runs `echo hi~ | cat > f`, then `big`:',
      {code: BIG},
      'They should show this:',
      {code: show(C3, OUT3)},
      {list: [
        'The first block of `f` is 273: blocks 256 to 272 hold the program `big` itself.',
        '`big` writes 1026 bytes, then 5 more with a second `write`, which starts in the middle of the file\u2019s second block: the `~` is at offset 1030 of the file `b`, at byte 1030 \u2212 1024 = 6 of that block.',
      ]},
    ],
    help: [
      'In the loop, `off` is the offset in the file where this turn writes, and `bp->data + (off % BSIZE)` is where its bytes went in the block. The byte `k` of them is at offset `off + k` of the file, and at place `off % BSIZE + k` of the block.',
      '`bp->blockno` is the number of the block on the disk.',
    ],
    outline: ['in the loop of `writei()`, after `either_copyin()`, before `log_write(bp)`', 'a loop over the `m` bytes at `bp->data[off % BSIZE + k]`', 'for each `~`: print `off + k`, `bp->blockno` and `off % BSIZE + k`'],
    programs: [{name: 'big', source: BIG}],
    commands: C3,
    expect: OUT3,
    hints: [
      {stage: 'panic', message: '^bmap: out of range$', text: 'The kernel stopped in `bmap()`: it was asked for a block far past the end of the file. `bmap(ip, bn)` takes the number of a block in the file, `off / BSIZE`, not an offset. And you need not call it: `bp->blockno` is the number of the block that `writei()` has just filled.'},
      {stage: 'run', command: 'echo hi~ | cat > f', out: '^(?:(?!file: )[^\\n]*\\n)*$', text: 'No `file:` line: the `~` went into the file unseen. In the loop of `writei()`, after `either_copyin()` has copied the bytes into the block\u2019s buffer, look at each of the `m` bytes at `bp->data[off % BSIZE + k]`, and print for each `~`.'},
      {stage: 'run', command: 'echo hi~ | cat > f', out: 'file: [^\\n]*\\nfile: ', text: '`hi~` has one `~`, but more than one `file:` line was printed. Print once for each byte that is `~`, in one loop over the `m` bytes of this turn.'},
      {stage: 'run', command: 'big', out: '^(?:(?!file: )[^\\n]*\\n)*$', text: 'No `file:` line for `big`: its `~` was not seen. Its second `write` starts at offset 1026, at place 2 of the block, so the bytes of that turn are at `bp->data[off % BSIZE + k]`, not at the start of the buffer.'},
      {stage: 'run', command: 'big', out: '^file: offset (?:6|4),', text: 'The offset is the `~`\u2019s place in the whole file, and `big` wrote 1030 bytes before it. That is `off + k`: `off` is the offset in the file where this turn of the loop writes.'},
      {stage: 'run', command: 'big', out: '^file: offset (?!1030,)\\d+,', text: '`big` wrote 1030 bytes before its `~`, so it is at offset 1030 of the file. In the loop, `off` is the offset in the file where this turn writes, and `tot` only counts the bytes of this one call: print `off + k`.'},
      {stage: 'run', command: 'big', out: ', byte 1030\\n', text: 'A block holds 1024 bytes, so no byte of a block is at place 1030. The place in the block is the offset modulo the block\u2019s size: `off % BSIZE + k`.'},
      {stage: 'run', command: 'big', out: ', byte (?!6\\n)\\d+\\n', text: 'The `~` is at offset 1030 of the file, in its second block, at place 1030 \u2212 1024 = 6. The second `write` of `big` starts at offset 1026, in the middle of the block: the bytes of this turn are at `off % BSIZE` in the block, so the `~` is at `off % BSIZE + k`.'},
      {stage: 'run', out: 'file: offset -?\\d+, block -?\\d+, byte -?\\d+\\n', file: 'kernel/fs.c', source: String.raw`${WRITEI}${IN}\bprintf\s*\(\s*"file: offset %d, block %d, byte %d\\n"\s*,(?!\s*off\s*\+\s*k\s*,\s*bp\s*->\s*blockno\s*,)`, text: 'Give `printf` the three values in the order of its `%d`: the offset in the file, `off + k`; the block\u2019s number, `bp->blockno`; and the place in the block, `off % BSIZE + k`.'},
    ],
    answer: {'kernel/fs.c': [[COPIED, FOUND + COPIED]]},
    why: 'After `either_copyin()`, the bytes of this turn are at `off % BSIZE` in the block\u2019s buffer, so the `~` among them is at `off + k` in the file and at `off % BSIZE + k` in the block.',
    pass: 'The byte is in a block of the file, in the cache. Next, the log takes it to the disk.',
  }, {
    id: 'log',
    title: 'Through the log',
    goal: [
      '`writei()` gave the block to `log_write()`, which only notes it in the transaction. When the last operation ends, `commit()` in `kernel/log.c` writes the block twice: `write_log()` copies it into a block of the log on the disk, then the header is written, the commit point (lesson {log-header}), and then `install_trans()` copies it home, to its own block.',
      'The log does not know which block holds the byte, so `writei()` must say so. `kernel/fs.c` has `uint markblock;` now, and `kernel/log.c` can see it: in `writei()`, where you print the `~`, also keep the block\u2019s number in `markblock`.',
      'Then, in `write_log()` and `install_trans()`, print a line for the block whose number is `markblock`, once the disk has it, after `bwrite()`:',
      {code: 'log: block 256 to log block 4\nlog: log block 4 to block 256'},
      'The log block for the transaction\u2019s place `tail` is `log.start + tail + 1`: `log.start` is the header\u2019s block.',
      'The page builds your kernel, and runs `echo hi~ | cat > f`. Then it runs the same into `g`, and turns the power off as the kernel starts its tenth write to the disk; it starts xv6 again, and shows `g`. Then into `h`, with the power off at the fourteenth write. It should show this:',
      {code: show(C4, OUT4)},
      {list: [
        '`f`: block 256 went to log block 4, and then home. Block 256 is the second block of the transaction: the first is the bitmap, which `bmap()` changed for the new block (lesson {bitmap}).',
        '`g`: the power went off as the kernel began to write our block into the log, so no `log:` line shows. The header was never written, so after the reboot `g` is empty: the byte is lost, and the file system is whole.',
        '`h`: our block reached the log, and the header too, but the power went off before it went home. The replay as xv6 started copied it home (lesson {log-replay}), so `cat h` shows `ok~`. The replay prints nothing: `markblock` is 0 again in the new kernel.',
        '`g` and `h` each get block 257: the block that `g` had was never marked used on the disk.',
      ]},
    ],
    help: [
      '`log.lh.block[tail]` is the number of the block at place `tail` of the transaction, in both loops.',
      'A line before `bwrite()` would say that the byte is in a block that the power may stop it from reaching. Print after it.',
    ],
    outline: ['in `writei()`, where you print the `~`: `markblock = bp->blockno;`', 'in `write_log()`, after `bwrite(to)`: if `log.lh.block[tail] == markblock`, print it and `log.start+tail+1`', 'in `install_trans()`, after `bwrite(dbuf)`: the same test, and the other line'],
    programs: [],
    commands: C4,
    expect: OUT4,
    hints: [
      {stage: 'run', command: 'echo hi~ | cat > f', out: '^(?:(?!log: )[^\\n]*\\n)*$', file: 'kernel/fs.c', source: String.raw`^(?<![^])(?![^]*${WRITEI}${IN}\bmarkblock\s*=)`, text: 'No `log:` line: the log does not know which block holds the `~`. In `writei()`, where you print the `file:` line, also keep the block\u2019s number: `markblock = bp->blockno;`.'},
      {stage: 'run', command: 'echo hi~ | cat > f', out: '^(?:(?!log: )[^\\n]*\\n)*$', file: 'kernel/fs.c', source: String.raw`${WRITEI}${IN}\bmarkblock\s*=(?!\s*bp\s*->\s*blockno\b)`, text: 'No `log:` line. `log.lh.block[]` holds the numbers of blocks on the disk, such as 256, so `markblock` must hold one too: `markblock = bp->blockno;`, the block that `writei()` has just filled.'},
      {stage: 'run', command: 'echo hi~ | cat > f', out: '^(?:(?!log: )[^\\n]*\\n)*$', text: 'No `log:` line. In `write_log()` and `install_trans()`, test each block of the transaction, `log.lh.block[tail] == markblock`, and print for that one, after its `bwrite()`.'},
      {stage: 'run', command: 'echo hi~ | cat > f', out: '(?:log: block 4 to log block 256\\n|log: log block 256 to block 4\\n)', text: 'The two numbers of a `log:` line are swapped: block 256 holds the `~`, and log block 4 is where it goes in the log. Give `printf` its values in the order of the line: `log: block 256 to log block 4`, then `log: log block 4 to block 256`.'},
      {stage: 'run', command: 'echo hi~ | cat > f', out: '(?:log: block (?!256 )\\d+ to|log: log block \\d+ to block (?!256\\n)\\d+)', text: 'A `log:` line names a block that does not hold the `~`: the transaction has others too, such as the bitmap and the inode\u2019s block, and so have the transactions that made the file. Print only when `log.lh.block[tail] == markblock`, and keep `markblock` in `writei()` only where you print the `~`.'},
      {stage: 'run', command: 'echo hi~ | cat > f', out: '(?:to log block 3\\n|log: log block 3 to)', text: '`log block 3` is the first block of the log, and block 256 is the second of its transaction. Block `log.start` holds the header, so the block for place `tail` is `log.start + tail + 1`.'},
      {stage: 'run', command: 'echo hi~ | cat > f', out: 'byte 2\\nlog: log block', text: 'The line of `write_log()` is missing: print it there, after `bwrite(to)`, for the block whose number is `markblock`.'},
      {stage: 'run', command: 'echo hi~ | cat > f', out: 'to log block \\d+\\n?$', text: 'The `home` line is missing. Print it in `install_trans()`, after `bwrite(dbuf)`, for the block whose number is `markblock`, whether or not xv6 is replaying the log.'},
      {stage: 'run', command: 'echo yo~ | cat > g', out: 'log: block', text: 'The power went off as the kernel began to write our block into the log, yet the line says it is there. Print after `bwrite(to)` in `write_log()`: only then does the disk have the block.'},
      {stage: 'run', command: 'echo ok~ | cat > h', out: 'log: log block', text: 'The power went off as the kernel began to write our block home, yet the line says it is there. Print after `bwrite(dbuf)` in `install_trans()`: only then does the disk have the block.'},
      {stage: 'run', command: 'echo hi~ | cat > f', out: '(?:log: block[^\\n]*\\n){2}|(?:log: log block[^\\n]*\\n[^\\n]*log: log block)', text: 'A line was printed twice for one block. Each loop copies each block of the transaction once: print once, for the block whose number is `markblock`.'},
    ],
    answer: {'kernel/fs.c': [[KEEP_AT, KEEP]], 'kernel/log.c': [[TO_LOG, TO_LOG_ANSWER], [HOME, HOME_ANSWER]]},
    why: '`writei()` keeps the number of the byte\u2019s block, and each loop of the commit prints only for that block, after `bwrite()` has put it on the disk.',
    pass: 'The byte went into the log and home, and a power cut at either point left the file whole. Last, it comes back.',
  }, {
    id: 'back',
    title: 'Back from the disk',
    goal: [
      '`cat f` reads the byte back: `readi()` in `kernel/fs.c` copies it from the block\u2019s buffer into `cat`\u2019s memory. `bread()` in `kernel/bio.c` gives that buffer. It reads the block from the disk only when the cache does not have it (lesson {block-cache}).',
      '`struct buf` in `kernel/buf.h` has a field `fromdisk` now. In `bread()`, set it to 1 when `bread()` reads the block from the disk, and to 0 when the cache had it.',
      'In the loop of `readi()`, before `either_copyout()`, look at the `m` bytes at `off % BSIZE` in the buffer, as in step 3, but only when `user_dst` is 1, when `dst` is an address of a process\u2019s memory: `exec` reads each program\u2019s file with `readi()` too, and gives it a kernel address, the new program\u2019s page, so there `user_dst` is 0; the files of `init` and `sh` have bytes `~` in them. For each `~`, print:',
      {code: 'back: block 273, byte 2, cache'},
      'or `disk` in place of `cache`. The page builds your kernel, and runs these commands, the last one this program, `far`:',
      {code: FAR},
      'They should show this:',
      {code: show(C5, OUT5)},
      {list: [
        '`f` is at block 273 now, not 256: blocks 256 to 272 hold the program `far`.',
        'The first `cat f` finds block 273 in the cache: the commit wrote it to the disk, and kept it.',
        'After the reboot, the cache is empty, so the same block comes from the disk.',
        'After the reboot that replayed `h`, block 274 is in the cache already: the replay read it, copied the log block over it, and wrote it home, through the cache.',
        '`far` writes the same bytes as `big` into the file `t`, in one `write`, and reads them back in two parts, 1026 bytes and 5: the second read starts in the middle of the file\u2019s second block, so the `~` is at byte 6 of block 276.',
      ]},
    ],
    help: [
      '`bread()` reads from the disk inside `if(!b->valid)`. Set `fromdisk` in both cases, because a buffer is used again and again, for one block and then for another.',
      'The block that `writei()` filled for a new file came from `bread()` too: `bmap()` takes a free block and clears it with `bzero()`, which reads it first.',
    ],
    outline: ['in `bread()`: `b->fromdisk = 0;`, and `b->fromdisk = 1;` inside `if(!b->valid)`', 'in the loop of `readi()`, before `either_copyout()`: a loop over the `m` bytes, only when `user_dst` is 1', 'for each `~`: print `bp->blockno`, `off % BSIZE + k`, and `disk` or `cache` by `bp->fromdisk`'],
    programs: [{name: 'far', source: FAR}],
    commands: C5,
    expect: OUT5,
    hints: [
      {stage: 'panic', message: '^acquire$', file: 'kernel/fs.c', source: String.raw`${READI}${IN}\bprintf\s*\([^;]*%s`, text: 'The kernel stopped in the middle of the `back:` line, where `%s` stands: `printf` took a number for the address of a string. Give `printf` one value for each `%`, in order: `bp->blockno`, `off % BSIZE + k`, then the word, `"disk"` or `"cache"`.'},
      {stage: 'run', command: 'cat f', out: '^hi~', file: 'kernel/fs.c', source: String.raw`${READI}${IN}!\s*user_dst\b`, text: 'No `back:` line: the test of `user_dst` is the wrong way round. `user_dst` is 1 when `dst` is an address of a process\u2019s memory, as for `cat`\u2019s `read`: print only then.'},
      {stage: 'run', command: 'cat f', out: '^hi~', text: 'No `back:` line: the `~` went back to `cat` unseen. In the loop of `readi()`, before `either_copyout()`, look at the `m` bytes at `bp->data[off % BSIZE + k]` when `user_dst` is 1, and print for each `~`.'},
      {stage: 'run', command: 'reboot', out: 'back: ', text: 'Lines were printed as xv6 started: `exec` loads `init` and `sh` with `readi()`, and their files have bytes `~` in them. It gives `readi()` a kernel address, the new program\u2019s page, so `user_dst` is 0. Print only when `dst` is a process\u2019s address: when `user_dst` is 1.'},
      {stage: 'run', command: 'cat f', out: 'back: [^\\n]*\\nback: ', text: '`f` has one `~`, but more than one line was printed. Print once for each byte that is `~`, in one loop over the `m` bytes of this turn.'},
      {stage: 'run', command: 'cat f', out: '^back: block 273, byte 2, disk\\nhi~\\n?$', file: 'kernel/bio.c', source: String.raw`^(?<![^])(?![^]*${BREAD}${IN}\bfromdisk\s*=\s*0\b)`, text: 'The first `cat f` should find block 273 in the cache, and it says `disk`. A buffer keeps `fromdisk` from the last time it was set, and block 273 was read from the disk once: `bmap()` cleared the new block with `bzero()`, which reads it first. In `bread()`, set `fromdisk` to 0 when the cache has the block, and to 1 when it reads it.'},
      {stage: 'run', command: 'cat f', out: '^back: block 273, byte 2, disk\\nhi~\\n?$', text: 'The first `cat f` should find block 273 in the cache: the commit wrote it to the disk, and kept its buffer. `bread()` must set `fromdisk` to 0 whenever the cache has the block, outside `if(!b->valid)` or in an `else`, and to 1 only inside it, where it reads from the disk. And `readi()` must print `disk` when `fromdisk` is 1, and `cache` when it is 0.'},
      {stage: 'run', command: 'cat f', out: '^back: block 273, byte 2, cache\\nhi~\\n?$', text: 'After the reboot the cache is empty, so `bread()` read block 273 from the disk, yet the line says `cache`. Does `bread()` set `b->fromdisk = 1;` inside `if(!b->valid)`, where it reads the block with `virtio_disk_rw()`, with nothing setting it back to 0 after? And does `readi()` choose the word by `bp->fromdisk`?'},
      {stage: 'run', command: 'cat f', out: '^back: block (?!273,)', text: 'Block 273 holds the `~`, as step 3 showed. Print `bp->blockno`, the block of the buffer that `readi()` copies from.'},
      {stage: 'run', command: 'cat f', out: '^back: block 273, byte (?!2,)', text: 'The `~` is at place 2 of block 273, as step 3 showed. The bytes of this turn are at `off % BSIZE` in the block: print `off % BSIZE + k`.'},
      {stage: 'run', command: 'far', out: '^(?:(?!back: )[^\\n]*\\n)*$', text: 'No `back:` line for `far`: its `~` was not seen. Its second read starts at offset 1026, at place 2 of the block, so the bytes of that turn are at `bp->data[off % BSIZE + k]`, not at the start of the buffer.'},
      {stage: 'run', command: 'far', out: '\\nback: block 276, byte (?!6,)', text: '`far`\u2019s second read starts at offset 1026, at place 2 of the block, so its bytes are at `bp->data[off % BSIZE + k]`, and the `~` is at byte 6. Look there, and print `off % BSIZE + k`: not `k`, and not `off + k`, which is its place in the file.'},
    ],
    answer: {'kernel/bio.c': [[READ, READ_ANSWER]], 'kernel/fs.c': [[BACK, BACK_ANSWER]]},
    why: '`bread()` says in each buffer whether it read the block from the disk, and `readi()` prints for each `~` that goes to a process, with that word.',
    pass: 'The byte went from `echo`\u2019s stack through the pipe, a block of the file and the log to the disk, and came back to `cat`, from the cache or from the disk.',
  }],
};
