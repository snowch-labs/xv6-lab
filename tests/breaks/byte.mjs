// SPDX-License-Identifier: MIT
// The breaks of each step of the kernel project "Follow a byte", beyond the lines that the step adds,
// which tests/break-project.mjs deletes, doubles and swaps by itself. Each is [name, files]: the
// step's answer with one or more changes. Some are right answers written another way, which must pass.
const edit = (files, file, ...pairs) => ({...files, [file]: pairs.reduce((text, [from, to]) => {
  if (!text.includes(from)) throw Error(`${file}: no ${JSON.stringify(from)}`);
  return text.replace(from, () => to);
}, files[file])});
const EXEC = 'kernel/exec.c', PIPE = 'kernel/pipe.c', FS = 'kernel/fs.c', LOG = 'kernel/log.c', BIO = 'kernel/bio.c';
const ARG = `    // the byte ~ in this argument
    for(int k = 0; argv[argc][k]; k++)
      if(argv[argc][k] == '~')
        printf("exec: ~ at %p\\n",
               (void *)(sp + k));
`;
const PUT = `      if(ch == '~')
        printf("pipe: pid %d puts ~ at %d\\n",
               pr->pid, pi->nwrite % PIPESIZE);
`;
const TAKE = `    if(pi->data[pi->nread % PIPESIZE] == '~')
      printf("pipe: pid %d takes ~ from %d\\n",
             pr->pid, pi->nread % PIPESIZE);
`;
const STORE = '      pi->data[pi->nwrite++ % PIPESIZE] = ch;\n', LOAD = '    ch = pi->data[pi->nread++ % PIPESIZE];\n';
const COPYIN = '    if(either_copyin(bp->data + (off % BSIZE), user_src, src, m) == -1) {\n      brelse(bp);\n      break;\n    }\n';
const FOUND = `    // the byte ~ in what was copied
    for(int k = 0; k < m; k++)
      if(bp->data[off % BSIZE + k] == '~'){
        printf("file: offset %d, block %d, byte %d\\n",
               off + k, bp->blockno, off % BSIZE + k);
`;
const TO_LOG = `    if(log.lh.block[tail] == markblock)
      printf("log: block %d to log block %d\\n",
             markblock, log.start+tail+1);
`;
const HOME = `    if(log.lh.block[tail] == markblock)
      printf("log: log block %d to block %d\\n",
             log.start+tail+1, markblock);
`;
const READ = '  b->fromdisk = 0;\n  if(!b->valid) {\n    virtio_disk_rw(b, 0);\n    b->valid = 1;\n    b->fromdisk = 1;\n  }\n';
const COPYOUT = '    if(either_copyout(user_dst, dst, bp->data + (off % BSIZE), m) == -1) {\n      brelse(bp);\n      tot = -1;\n      break;\n    }\n';
const BACK = `    // the byte ~, copied to a process
    for(int k = 0; user_dst && k < m; k++)
`;
const FULL_BACK = BACK + `      if(bp->data[off % BSIZE + k] == '~')
        printf("back: block %d, byte %d, %s\\n",
               bp->blockno, off % BSIZE + k,
               bp->fromdisk ? "disk" : "cache");
`;

export default {
  stack: answer => [
    ['sp, not sp + k', edit(answer, EXEC, ['(void *)(sp + k));', '(void *)sp);'])],
    ['the loop before sp moves down', edit(answer, EXEC, [ARG, ''], ['    sp -= strlen(argv[argc]) + 1;\n', ARG + '    sp -= strlen(argv[argc]) + 1;\n'])],
    ['the loop stops at the first ~', edit(answer, EXEC, [ARG, `    // the byte ~ in this argument
    for(int k = 0; argv[argc][k]; k++)
      if(argv[argc][k] == '~'){
        printf("exec: ~ at %p\\n",
               (void *)(sp + k));
        break;
      }
`])],
    ['argv[0] in place of argv[argc]', edit(answer, EXEC, ['    for(int k = 0; argv[argc][k]; k++)\n      if(argv[argc][k] == \'~\')', '    for(int k = 0; argv[0][k]; k++)\n      if(argv[0][k] == \'~\')'])],
    ['the address with %d', edit(answer, EXEC, ['~ at %p\\n",\n               (void *)(sp + k));', '~ at %d\\n",\n               (int)(sp + k));'])],
    ['the address with %x', edit(answer, EXEC, ['~ at %p\\n",\n               (void *)(sp + k));', '~ at %x\\n",\n               (int)(sp + k));'])],
    ['right: a while loop and a pointer', edit(answer, EXEC, [ARG, `    // the byte ~ in this argument
    char *s = argv[argc];
    while(*s){
      if(*s == '~')
        printf("exec: ~ at %p\\n",
               (void *)(sp + (s - argv[argc])));
      s++;
    }
`])],
    ['right: the loop to strlen()', edit(answer, EXEC, ['    for(int k = 0; argv[argc][k]; k++)\n', '    for(int k = 0; k < strlen(argv[argc]); k++)\n'])],
    ['only the last argument, after the loop', edit(answer, EXEC, [ARG, ''], ['  ustack[argc] = 0;\n', `  ustack[argc] = 0;
  for(int k = 0; argv[argc-1][k]; k++)
    if(argv[argc-1][k] == '~')
      printf("exec: ~ at %p\\n",
             (void *)(sp + k));
`])],
  ],
  pipe: answer => [
    ['the place after nwrite++', edit(answer, PIPE, [PUT + STORE, STORE + PUT])],
    ['the place after nread++', edit(answer, PIPE, [TAKE + LOAD, LOAD + TAKE.replace('if(pi->data[pi->nread % PIPESIZE] == \'~\')', 'if(ch == \'~\')')])],
    ['nwrite without % PIPESIZE', edit(answer, PIPE, ['pr->pid, pi->nwrite % PIPESIZE);', 'pr->pid, pi->nwrite);'])],
    ['nread without % PIPESIZE', edit(answer, PIPE, ['pr->pid, pi->nread % PIPESIZE);', 'pr->pid, pi->nread);'])],
    ['the two words swapped: puts in piperead()', edit(answer, PIPE, ['pipe: pid %d puts ~ at %d', 'pipe: pid %d takes ~ from %d'], ['pipe: pid %d takes ~ from %d\\n",\n             pr->pid, pi->nread', 'pipe: pid %d puts ~ at %d\\n",\n             pr->pid, pi->nread'])],
    ['the place before the store, by i', edit(answer, PIPE, ['pr->pid, pi->nwrite % PIPESIZE);', 'pr->pid, i);'])],
    ['right: piperead() looks at ch after it, with nread - 1', edit(answer, PIPE, [TAKE + LOAD, LOAD + `    if(ch == '~')
      printf("pipe: pid %d takes ~ from %d\\n",
             pr->pid, (pi->nread - 1) % PIPESIZE);
`])],
    ['right: myproc() in place of pr', edit(answer, PIPE, ['               pr->pid, pi->nwrite % PIPESIZE);', '               myproc()->pid, pi->nwrite % PIPESIZE);'])],
    ['piperead() prints i, its place in the reader\'s buffer', edit(answer, PIPE, ['             pr->pid, pi->nread % PIPESIZE);', '             pr->pid, i);'])],
  ],
  file: answer => [
    ['the place in the block as the offset', edit(answer, FS, ['               off + k, bp->blockno, off % BSIZE + k);', '               off % BSIZE + k, bp->blockno, off % BSIZE + k);'])],
    ['the offset by tot', edit(answer, FS, ['               off + k, bp->blockno, off % BSIZE + k);', '               tot + k, bp->blockno, off % BSIZE + k);'])],
    ['the place in the block by off + k', edit(answer, FS, ['               off + k, bp->blockno, off % BSIZE + k);', '               off + k, bp->blockno, off + k);'])],
    ['the place in the block by k', edit(answer, FS, ['               off + k, bp->blockno, off % BSIZE + k);', '               off + k, bp->blockno, k);'])],
    ['the loop before either_copyin()', edit(answer, FS, [FOUND + '      }\n', ''], [COPYIN, FOUND + '      }\n' + COPYIN])],
    ['the loop from the start of the buffer', edit(answer, FS, ['      if(bp->data[off % BSIZE + k] == \'~\'){', '      if(bp->data[k] == \'~\'){'])],
    ['the block by bmap() of the offset', edit(answer, FS, ['               off + k, bp->blockno, off % BSIZE + k);', '               off + k, bmap(ip, off), off % BSIZE + k);'])],
    ['right: the bytes read from src', edit(answer, FS, [FOUND, `    // the byte ~ in what was copied
    for(int k = 0; k < m; k++)
      if((bp->data + (off % BSIZE))[k] == '~'){
        printf("file: offset %d, block %d, byte %d\\n",
               off + k, bp->blockno, off % BSIZE + k);
`])],
  ],
  log: answer => [
    ['the log line before bwrite(to)', edit(answer, LOG, [TO_LOG, ''], ['    memmove(to->data, from->data, BSIZE);\n', '    memmove(to->data, from->data, BSIZE);\n' + TO_LOG])],
    ['the home line before bwrite(dbuf)', edit(answer, LOG, [HOME, ''], ['    memmove(dbuf->data, lbuf->data, BSIZE);  // copy block to dst\n', '    memmove(dbuf->data, lbuf->data, BSIZE);  // copy block to dst\n' + HOME])],
    ['every block printed', edit(answer, LOG, [TO_LOG, '    printf("log: block %d to log block %d\\n",\n           log.lh.block[tail], log.start+tail+1);\n'], [HOME, '    printf("log: log block %d to block %d\\n",\n           log.start+tail+1, log.lh.block[tail]);\n'])],
    ['the log block as log.start + tail', edit(answer, LOG, ['markblock, log.start+tail+1);', 'markblock, log.start+tail);'], ['             log.start+tail+1, markblock);', '             log.start+tail, markblock);'])],
    ['markblock kept for every block that writei() fills', edit(answer, FS, ['        markblock = bp->blockno;\n', ''], ['    log_write(bp);\n    brelse(bp);\n  }\n\n  if(off > ip->size)', '    markblock = bp->blockno;\n    log_write(bp);\n    brelse(bp);\n  }\n\n  if(off > ip->size)'])],
    ['the home line only in a replay', edit(answer, LOG, [HOME, HOME.replace('if(log.lh.block[tail] == markblock)', 'if(recovering && log.lh.block[tail] == markblock)')])],
    ['markblock kept as the offset\'s block number', edit(answer, FS, ['        markblock = bp->blockno;\n', '        markblock = off / BSIZE;\n'])],
    ['right: the test as markblock == the block', edit(answer, LOG, ['    if(log.lh.block[tail] == markblock)\n      printf("log: block', '    if(markblock == log.lh.block[tail])\n      printf("log: block'])],
    ['the values swapped in write_log()', edit(answer, LOG, ['             markblock, log.start+tail+1);', '             log.start+tail+1, markblock);'])],
    ['the values swapped in install_trans()', edit(answer, LOG, ['             log.start+tail+1, markblock);\n', '             markblock, log.start+tail+1);\n'])],
  ],
  back: answer => [
    ['fromdisk never set back to 0', edit(answer, BIO, [READ, READ.replace('  b->fromdisk = 0;\n', '')])],
    ['fromdisk never set to 1', edit(answer, BIO, [READ, READ.replace('    b->fromdisk = 1;\n', '')])],
    ['fromdisk set after the read, from b->valid', edit(answer, BIO, [READ, '  if(!b->valid) {\n    virtio_disk_rw(b, 0);\n    b->valid = 1;\n  }\n  b->fromdisk = !b->valid;\n'])],
    ['no user_dst test', edit(answer, FS, [BACK, BACK.replace('user_dst && k < m', 'k < m')])],
    ['the test of user_dst the wrong way', edit(answer, FS, [BACK, BACK.replace('user_dst && k < m', '!user_dst && k < m')])],
    ['the words swapped', edit(answer, FS, ['bp->fromdisk ? "disk" : "cache"', 'bp->fromdisk ? "cache" : "disk"'])],
    ['fromdisk set in bget(), for a new buffer', edit(answer, BIO, [READ, '  if(!b->valid) {\n    virtio_disk_rw(b, 0);\n    b->valid = 1;\n  }\n'], ['      b->valid = 0;\n', '      b->valid = 0;\n      b->fromdisk = 1;\n'])],
    ['right: the print after either_copyout()', edit(answer, FS, [FULL_BACK, ''], [COPYOUT, COPYOUT + FULL_BACK])],
    ['the place in the block by k', edit(answer, FS, ['               bp->blockno, off % BSIZE + k,', '               bp->blockno, k,'])],
    ['the place in the block by off + k', edit(answer, FS, ['               bp->blockno, off % BSIZE + k,', '               bp->blockno, off + k,'])],
    ['the loop from the start of the buffer, the place by k', edit(answer, FS, ['      if(bp->data[off % BSIZE + k] == \'~\')\n        printf("back:', '      if(bp->data[k] == \'~\')\n        printf("back:'], ['               bp->blockno, off % BSIZE + k,', '               bp->blockno, k,'])],
    ['the word chosen by bp->valid', edit(answer, FS, ['bp->fromdisk ? "disk" : "cache"', 'bp->valid ? "disk" : "cache"'])],
  ],
};
