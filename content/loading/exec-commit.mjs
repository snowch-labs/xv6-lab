// SPDX-License-Identifier: MIT
// Lesson 15.4: exec builds the whole new program in new memory, and changes the process only at the end,
// when nothing can fail any more. The example prints, at `bad`, how much new memory a late failure frees;
// the fix sets p->sz as soon as the stack is made, so a failure leaves the old program with a wrong size.
import {c, BAD, STACK, BIG} from './parts.mjs';

const big = c(BIG);
const BODY = String.raw`\bexec\s*\(\s*char\s*\*\s*path\s*,\s*char\s*\*\s*\*\s*argv\s*\)\s*\{(?:(?!\n\})[^])*`;
// p->sz set in the part, before the arguments are copied.
const EARLY = String.raw`${BODY}\bsz\s*=\s*sz1\s*;(?:(?!\bfor\s*\(\s*argc)[^])*\bp\s*->\s*sz\s*=`;

export default {
  id: 'exec-commit',
  title: 'Nothing changes until nothing can fail',
  objective: 'Say why a failed `exec` can still go back to the old program, even after it has made the new one.',
  intro: [
    '`big` asks `exec` to run `echo` with two words of 3000 letters each. The words and their addresses must fit on one page of stack, 4096 bytes, and these do not. `exec()` tests that only when it copies them, after it has loaded `echo`.',
    'These lines end `exec()` in `kernel/exec.c`: every failure goes to `bad`. `sz` is the size of the new memory made so far. Lines 2 to 4 are new: they print it.',
    {strong: 'The C here:', text: '`memset(s, \'a\', 3000)` sets the 3000 bytes at `s` to the letter a, and `s[3000] = 0` ends the word there.'},
  ],
  focus: [5, 6, 12],
  program: ` bad:
  printf("exec failed: %d bytes",
         sz);
  printf("\\n");
  if(pagetable)
    proc_freepagetable(pagetable,
                       sz);
  if(ip){
    iunlockput(ip);
    end_op();
  }
  return -1;
`,
  kernel: {file: 'kernel/exec.c', from: BAD, programs: [{name: 'big', source: big}], commands: ['big'], limit: 100},
  output: true,
  question: {
    text: 'The page types `big`. What does Output show?',
    choices: [
      {value: 'A', output: 'exec failed: 0 bytes\nexec -1',
        mistake: 'exec checks everything before it makes any memory',
        head: 'You chose A, but `exec` had made 16384 bytes of new memory when it failed.',
        text: '`exec` had already loaded `echo` and made its stack, all in new memory. It freed that, and went back to `big`.'},
      {value: 'B', output: 'exec failed: 16384 bytes\nexec -1', right: true,
        head: 'You chose B. Your guess is right.',
        text: '`exec` had already loaded `echo` and made its stack, all in new memory. It freed that, and went back to `big`, which was still there.'},
      {value: 'C', output: 'exec failed: 16384 bytes',
        mistake: 'Once exec has made the new memory, the old program is gone',
        head: 'You chose C, but `big` went on, and printed `exec -1`.',
        text: 'The new memory was not yet the process\u2019s. `exec` freed it, and `big`\u2019s own memory was still there to go back to.'},
    ],
    none: {head: 'Output shows `exec failed: 16384 bytes`, then `exec -1`.',
      text: '`exec` had already loaded `echo` and made its stack, all in new memory. It freed that, and went back to `big`.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and types `big`. Then read Output.',
  why: [
    '`exec` works in order. It read `echo`\u2019s header, made a new page table, loaded its segment, 0x1088 bytes, into two pages, and added the two pages of the stack: 16384 bytes. Then it copied the words: the first fit, but the second would have gone below the stack\u2019s page, so it went to `bad`.',
    'All of that was in the new page table, which the process did not use yet. `p->pagetable`, `p->sz` and the registers in the trapframe still belonged to `big`. So `bad` freed the new memory, and `exec` returned -1 into `big`, which printed it.',
    'Only after its last test does `exec` change the process: `a1` and the name, and then, under \u201cCommit to the user image\u201d, its page table, its size, `epc` and `sp`. Then it frees the old memory. Nothing after the last test can fail, so `exec` either works as a whole, or the old program goes on as if it had not been called.',
  ],
  tries: ['Add a line after line 4 that prints `myproc()->sz` too: the size of `big`\u2019s own memory, which the failure left as it was.'],
  takeaway: '`exec` builds the new program in new memory, and changes the process only at the end, when nothing can fail any more. A failure before that frees the new memory, and returns -1 to the old program, which is still whole.',
  fix: {
    lang: 'c',
    focus: [10],
    goal: ['These lines of `exec()` add the two pages above the program: the guard page, then the stack. `p->sz` is the size of the process\u2019s memory: when the process ends, xv6 frees that many bytes of it, and then its page table. Now `big` prints `exec -1`, and then xv6 stops with `panic: freewalk: leaf` as `big` ends. Mend the lines, so that the page can type `big`, then `echo hi`. Output shows:', {code: 'exec -1\nhi'}],
    program: `  // Two pages above the program:
  // guard page, then stack
  sz = PGROUNDUP(sz);
  uint64 sz1;
  sz1 = uvmalloc(pagetable, sz,
                 sz + 2*PGSIZE);
  if(sz1 == 0)
    goto bad;
  sz = sz1;
  p->sz = sz;
  uvmclear(pagetable,
           sz - 2*PGSIZE);
  sp = sz;
  stackbase = sp - PGSIZE;
`,
    lab: {file: 'kernel/exec.c', programs: [{name: 'big', source: big}], from: STACK, commands: ['big', 'echo hi'], limit: 100, expect: ['exec -1', 'hi'],
      require: [
        {file: 'kernel/exec.c', source: String.raw`${BODY}\buvmclear\s*\(`, text: 'Output is right, but keep `uvmclear(pagetable, sz - 2*PGSIZE);`: it takes U away from the guard page below the stack, so that a program that runs off its stack stops.'},
      ],
      hints: [
        {stage: 'panic', message: '^freewalk', file: 'kernel/exec.c', source: EARLY, text: '`big` printed `exec -1`, so it went on; then it ended, and xv6 stopped. `p->sz = sz;` changed `big`\u2019s size to that of the new memory before `exec` could know that it would work. When `big` ended, xv6 freed only that many bytes of its memory, and found pages still mapped above them.',
          more: 'Leave `p->sz` alone here: `exec` sets it at the end, with the page table, once nothing can fail. Delete `p->sz = sz;` here.'},
        {stage: 'panic', message: '^freewalk', text: 'xv6 stopped in `freewalk()` as it freed a page table: some of its pages were still mapped, above the size it was freed with. Keep each test with its `goto bad;`, keep `sz = sz1;` right after the test of `sz1`, and change nothing of the process, `p`, here: `exec` changes it only at the end.'},
        {stage: 'run', command: 'big', out: '^$|aaaa', text: '`exec` did not return -1. Keep the two pages of the stack as they were: one page of stack cannot hold two words of 3000 letters, and `exec` must find that out.'},
        {stage: 'panic', text: 'The kernel stopped. Keep the lines as xv6 has them, two pages from `PGROUNDUP(sz)`, each test with its `goto bad;`, and without `p->sz = sz;`: the process changes only at the end of `exec`.'},
        {stage: 'boot', text: 'It did not reach the shell: `exec` failed for it. Keep the lines as xv6 has them: two pages from `PGROUNDUP(sz)`, `sp` at the top, `stackbase` one page below it, and without `p->sz = sz;`.'},
      ]},
    solution: {change: [['  sz = sz1;\n  p->sz = sz;\n', '  sz = sz1;\n']],
      why: 'A failure can still come after these lines, so the process keeps its old size until `exec` commits, at the end.'},
    pass: '`exec` now changes the process only at its end, so `big` goes on whole after the failure.',
  },
};
