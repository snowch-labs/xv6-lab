// SPDX-License-Identifier: MIT
// What the kernel lessons of Chapter 14 share: their user programs, and xv6's lines in kernel/log.c
// that a lesson's part stands in for. The course's copy is the same code in lines of at most 33
// characters, with shorter comments.

// A user program that uses open(): these lines before main, the body, and exit(0) and a brace.
export const program = (body, before = '') => `#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"
${before}
int
main(void)
{
${body}  exit(0);
}
`;

// save: makes the file a, and writes 6 bytes to it. Two operations write blocks: the one that makes
// a (open), and the one that writes it (write). Each commits on its own.
export const save = program(`  int fd = open("a",
    O_CREATE|O_WRONLY);
  write(fd, "hello\\n", 6);
  close(fd);
`);
// show: what a holds after a reboot.
export const show = program(`  char buf[16];
  int fd = open("a", O_RDONLY);
  if(fd < 0){
    printf("no file a\\n");
    exit(0);
  }
  int n = read(fd, buf, 16);
  printf("a holds %d bytes\\n",
    n);
`);
// two: two processes do what save does, each to its own file, at the same time.
export const two = program(`  int pid = fork();
  char *name = "a";
  if(pid == 0)
    name = "b";
  int fd = open(name,
    O_CREATE|O_WRONLY);
  write(fd, "hello\\n", 6);
  close(fd);
  if(pid == 0)
    exit(0);
  wait(0);
`);
// four: four processes each make a file and write 3 blocks to it, at the same time.
export const four = program(`  char name[2] = "p";
  for(int i = 0; i < 4; i++){
    name[0] = 'p' + i;
    if(fork() == 0){
      int fd = open(name,
        O_CREATE|O_WRONLY);
      write(fd, buf, 3072);
      exit(0);
    }
  }
  for(int i = 0; i < 4; i++)
    wait(0);
`, '\nchar buf[3072];\n');
// mkbig: a file of 30 blocks, written 3 blocks at a time.
export const mkbig = program(`  int fd = open("big",
    O_CREATE|O_WRONLY);
  for(int i = 0; i < 10; i++)
    write(fd, buf, 3072);
  close(fd);
`, '\nchar buf[3072];\n');

// The loop of begin_op().
export const BEGIN = `  acquire(&log.lock);
  while(1){
    if(log.committing){
      sleep(&log, &log.lock);
    } else if(log.lh.n + (log.outstanding+1)*MAXOPBLOCKS > LOGSIZE){
      // this op might exhaust log space; wait for commit.
      sleep(&log, &log.lock);
    } else {
      log.outstanding += 1;
      release(&log.lock);
      break;
    }
  }
`;
// The body of log_write(), from its first test to its last line.
export const LOG_WRITE = `  if (log.lh.n >= LOGSIZE || log.lh.n >= log.size - 1)
    panic("too big a transaction");
  if (log.outstanding < 1)
    panic("log_write outside of trans");

  acquire(&log.lock);
  for (i = 0; i < log.lh.n; i++) {
    if (log.lh.block[i] == b->blockno)   // log absorbtion
      break;
  }
  log.lh.block[i] = b->blockno;
  if (i == log.lh.n) {  // Add new block to log?
    bpin(b);
    log.lh.n++;
  }
  release(&log.lock);
`;
// The first half of end_op(): whether this operation commits.
export const END = `  acquire(&log.lock);
  log.outstanding -= 1;
  if(log.committing)
    panic("log.committing");
  if(log.outstanding == 0){
    do_commit = 1;
    log.committing = 1;
  } else {
    // begin_op() may be waiting for log space,
    // and decrementing log.outstanding has decreased
    // the amount of reserved space.
    wakeup(&log);
  }
  release(&log.lock);
`;
// The body of commit().
export const COMMIT = `  if (log.lh.n > 0) {
    write_log();     // Write modified blocks from cache to log
    write_head();    // Write header to disk -- the real commit
    install_trans(0); // Now install writes to home locations
    log.lh.n = 0;
    write_head();    // Erase the transaction from the log
  }
`;
// The body of recover_from_log(): the replay, as xv6 starts.
export const RECOVER = `  read_head();
  install_trans(1); // if committed, copy from log to disk
  log.lh.n = 0;
  write_head(); // clear the log
`;
