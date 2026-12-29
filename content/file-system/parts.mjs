// SPDX-License-Identifier: MIT
// What the kernel lessons of Chapter 13 share: their user programs, and xv6's lines that a lesson's
// part stands in for. The course's copy is the same code in lines of at most 33 characters, with
// shorter comments.
export {c} from '../traps/parts.mjs';

// The body of fsinit() in kernel/fs.c: it reads the superblock as xv6 starts.
export const FSINIT = `  readsb(dev, &sb);
  if(sb.magic != FSMAGIC)
    panic("invalid file system");
  initlog(dev, &sb);
`;

// The body of readsb() in kernel/fs.c, after its declaration.
export const READSB = `  bp = bread(dev, 1);
  memmove(sb, bp->data, sizeof(*sb));
  brelse(bp);
`;

// bread() in kernel/bio.c, after its declaration.
export const BREAD = `  b = bget(dev, blockno);
  if(!b->valid) {
    virtio_disk_rw(b, 0);
    b->valid = 1;
  }
  return b;
`;

// The body of brelse() in kernel/bio.c.
export const BRELSE = `  if(!holdingsleep(&b->lock))
    panic("brelse");

  releasesleep(&b->lock);

  acquire(&bcache.lock);
  b->refcnt--;
  if (b->refcnt == 0) {
    // no one is waiting for it.
    b->next->prev = b->prev;
    b->prev->next = b->next;
    b->next = bcache.head.next;
    b->prev = &bcache.head;
    bcache.head.next->prev = b;
    bcache.head.next = b;
  }
  
  release(&bcache.lock);
`;

// In sys_open() in kernel/sysfile.c: a file that is opened without O_CREATE is found by its name,
// and locked.
export const OPEN = `    if((ip = namei(path)) == 0){
      end_op();
      return -1;
    }
    ilock(ip);
`;

// The end of iget() in kernel/fs.c: an inode that is not in the table takes a free slot.
export const IGET = `  // Recycle an inode cache entry.
  if(empty == 0)
    panic("iget: no inodes");

  ip = empty;
  ip->dev = dev;
  ip->inum = inum;
  ip->ref = 1;
  ip->valid = 0;
  release(&icache.lock);

  return ip;
`;

// The start of namex() in kernel/fs.c, and its loop over the names of a path.
export const NAMEX_START = `  if(*path == '/')
    ip = iget(ROOTDEV, ROOTINO);
  else
    ip = idup(myproc()->cwd);
`;
export const NAMEX_LOOP = `  while((path = skipelem(path, name)) != 0){
    ilock(ip);
    if(ip->type != T_DIR){
      iunlockput(ip);
      return 0;
    }
    if(nameiparent && *path == '\\0'){
      // Stop one level early.
      iunlock(ip);
      return ip;
    }
    if((next = dirlookup(ip, name, 0)) == 0){
      iunlockput(ip);
      return 0;
    }
    iunlockput(ip);
    ip = next;
  }
`;

// The loop of balloc() in kernel/fs.c over the bits of one bitmap block.
export const BALLOC_LOOP = `    for(bi = 0; bi < BPB && b + bi < sb.size; bi++){
      m = 1 << (bi % 8);
      if((bp->data[bi/8] & m) == 0){  // Is block free?
        bp->data[bi/8] |= m;  // Mark block in use.
        log_write(bp);
        brelse(bp);
        bzero(dev, b + bi);
        return b + bi;
      }
    }
`;

// The body of bfree() in kernel/fs.c, after its declarations.
export const BFREE = `  bp = bread(dev, BBLOCK(b, sb));
  bi = b % BPB;
  m = 1 << (bi % 8);
  if((bp->data[bi/8] & m) == 0)
    panic("freeing free block");
  bp->data[bi/8] &= ~m;
  log_write(bp);
  brelse(bp);
`;

// The loop of writei() in kernel/fs.c: one block of the file at a time.
export const WRITEI_LOOP = `  for(tot=0; tot<n; tot+=m, off+=m, src+=m){
    bp = bread(ip->dev, bmap(ip, off/BSIZE));
    m = min(n - tot, BSIZE - off%BSIZE);
    if(either_copyin(bp->data + (off % BSIZE), user_src, src, m) == -1) {
      brelse(bp);
      break;
    }
    log_write(bp);
    brelse(bp);
  }
`;

// The second half of bmap() in kernel/fs.c: a block of the file past the 12 direct ones.
export const BMAP_INDIRECT = `  bn -= NDIRECT;

  if(bn < NINDIRECT){
    // Load indirect block, allocating if necessary.
    if((addr = ip->addrs[NDIRECT]) == 0)
      ip->addrs[NDIRECT] = addr = balloc(ip->dev);
    bp = bread(ip->dev, addr);
    a = (uint*)bp->data;
    if((addr = a[bn]) == 0){
      a[bn] = addr = balloc(ip->dev);
      log_write(bp);
    }
    brelse(bp);
    return addr;
  }
`;

// itrunc() in kernel/fs.c: its loop over the direct blocks, and its part for the indirect block.
export const ITRUNC_DIRECT = `  for(i = 0; i < NDIRECT; i++){
    if(ip->addrs[i]){
      bfree(ip->dev, ip->addrs[i]);
      ip->addrs[i] = 0;
    }
  }
`;
export const ITRUNC_INDIRECT = `  if(ip->addrs[NDIRECT]){
    bp = bread(ip->dev, ip->addrs[NDIRECT]);
    a = (uint*)bp->data;
    for(j = 0; j < NINDIRECT; j++){
      if(a[j])
        bfree(ip->dev, a[j]);
    }
    brelse(bp);
    bfree(ip->dev, ip->addrs[NDIRECT]);
    ip->addrs[NDIRECT] = 0;
  }
`;

// A program that writes 13 blocks of 1000 bytes to the file that it is given: the letters a to m,
// one letter for each 1000 bytes.
export const BIG = `#include "kernel/types.h"
#include "kernel/fcntl.h"
#include "user/user.h"

char b[1000];

int
main(int argc, char *argv[])
{
  int fd = open(argv[1],
    O_CREATE|O_WRONLY);
  for(int i = 0; i < 13; i++){
    memset(b, 'a' + i, 1000);
    write(fd, b, 1000);
  }
  close(fd);
  exit(0);
}
`;
