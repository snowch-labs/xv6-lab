// SPDX-License-Identifier: MIT

// Every program of this chapter starts with these lines, and ends with exit(0) and a brace.
const c = body => `#include "kernel/types.h"
#include "user/user.h"

int
main(void)
{
${body}  exit(0);
}
`;

export default {
  id: 'bad-address',
  title: 'A bad address ends only its process',
  objective: 'Say what happens to a process that uses an address in none of its pages, and to its parent.',
  intro: [
    'The child asks for 4096 bytes: `p[0]` to `p[4095]`. Line 10 writes to `p[4096]`, the byte after them, past the end of the child\u2019s memory. The parent waits for the child and shows its exit status.',
  ],
  focus: [10],
  program: c(`  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[4096] = 'b';
    exit(0);
  }
  wait(&status);
  printf("parent: %d\\n", status);
`),
  output: true,
  question: {
    line: 10,
    text: 'What will Output show?',
    choices: [
      {value: 'A', label: 'Nothing: xv6 stops the whole program',
        mistake: 'A bad address stops every process of the program',
        head: 'You chose A, but the parent goes on.',
        text: 'xv6 ended only the child, the process that used the bad address. The parent went on.'},
      {value: 'B', output: 'parent: -1', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'xv6 ended the child with exit status -1, and the parent went on and showed it.'},
      {value: 'C', output: 'parent: 0',
        mistake: 'Memory grows by itself when a program writes past the end',
        head: 'You chose C, but the child never came to `exit(0)`.',
        text: 'Writing past the end does not give a process more memory, so xv6 ended the child there.'},
    ],
    none: {head: 'Output shows `parent: -1`.',
      text: 'xv6 ended the child with exit status -1, and the parent went on and showed it.'},
  },
  run: 'Choose Run. Then read Output.',
  why: [
    'Line 10 wrote past the end of the child\u2019s memory. That address is not the child\u2019s, so the processor stopped there and handed over to the kernel. xv6 ended the child as if it had called `exit(-1)`, so line 11 never ran.',
    'Only the child was ended. The parent has memory of its own, which the bad write did not touch, so it went on, and `wait` gave it the status -1.',
    'A process can use only the memory that it has. The memory of other processes and of the kernel is never its, so it cannot change them.',
    'The kernel gives memory in whole pages of 4096 bytes. If a program asks for 100 bytes, it gets a whole page, and xv6 does not stop it in the rest of that page either. Use only the bytes that you asked for.',
  ],
  tries: ['Change 4096 to 8192 on line 9. Guess what Output shows now, and then run the program.'],
  takeaway: 'xv6 ends a process that uses an address in none of its pages, with exit status -1. The other processes go on.',
  fix: {
    lang: 'c',
    focus: [13, 14],
    goal: ['Output should show this line:', {code: 'child failed'},
      'The child writes past the end of its memory, and xv6 ends it. But the parent says `child ok` without looking. Let the parent get the child\u2019s exit status, and say `child failed` when it is not 0. When the child ends well, it should still say `child ok`.',
      {strong: 'The C here:', text: '`if (status != 0) { ... } else { ... }` runs the lines in the first braces when `status` is not 0, and the lines in the second braces when it is 0.'}],
    program: c(`  int status;
  if (fork() == 0) {
    char *p = sbrk(4096);
    p[5000] = 'z';
    exit(0);
  }
  wait(0);
  printf("child ok\\n");
`),
    // The child is meant to be stopped by xv6: its parent's report is what is checked.
    expect: {out: 'child failed', child: true},
    // With an address that is in the child's page, the child ends well, and the parent should say so.
    also: [{change: ['p[5000]', 'p[100]'], expect: {out: 'child ok'},
      hints: [{ended: 'crash', text: 'Output is right here, but when the child writes to `p[100]`, which is in its memory, xv6 still stops the child, because it does not end with `exit(0)`. Keep `exit(0);` as the last line of the child.'},
        {out: 'child failed', text: 'Output is right here, but when the child writes to `p[100]`, which is in its memory, it ends with `exit(0)`, and the parent should say `child ok`. Say `child failed` only when `status` is not 0.'}],
      general: 'Output is right here, but when the child writes to `p[100]`, which is in its memory, the parent should say only `child ok`. Keep the `printf` of `child ok` for that case.'}],
    without: [
      {source: String.raw`^(?<![^])(?![^]*p\[5000\] = 'z';)`, text: 'Keep the line `p[5000] = \'z\';` in the child as it is: the parent should find out that the child failed, and the check also runs your program with another address there.'},
      {source: String.raw`^(?<![^])(?![^]*\bfork\s*\(\s*\))`, text: 'Keep `fork()`: the child should fail, and the parent should say so.'},
      {source: String.raw`^( *)if\s*\(\s*fork\s*\(\s*\)\s*==\s*0\s*\)\s*\{(?:(?!\n\1\}|\bexit\s*\()[^])*\n\1\}`, text: 'Keep `exit(0);` as the last line of the child: a child must end with `exit`, or it goes on where it should not.'},
      {source: String.raw`\bexit\s*\(\s*(?!0\s*\))[^)]*\)\s*;\s*\}\s*wait`, text: 'Keep `exit(0);` as the last line of the child: a child that ends well says so with exit status 0, and the parent tells the two cases apart by it.'},
      {source: String.raw`\bsbrk\s*\(\s*(?!4096\s*\))[^)]*\)`, text: 'Keep `sbrk(4096)` in the child: the child should fail, and the parent should find that out from its exit status.'},
    ],
    hints: [
      {phase: 'output', out: '^child ok\\n?$', source: String.raw`\bwait\s*\(\s*0\s*\)`, text: 'The parent still calls `wait(0)`, which gives it no exit status. Call `wait(&status)`, and then test `status`.',
        more: 'Change `wait(0)` to `wait(&status)`, and put the `printf` lines in `if (status != 0) { ... } else { ... }`.'},
      {phase: 'output', out: '^child ok\\n?$', source: String.raw`^(?<![^])(?![^]*\}\s*(?:(?:int\s+)?\w+\s*=\s*)?wait\s*\(\s*&\s*status\s*\))`, text: 'The parent does not call `wait(&status)` after the child\u2019s braces, so it does not get the child\u2019s exit status. Put `wait(&status);` right after the `}` of the child, and then test `status`.'},
      {phase: 'output', out: '^child ok\\n?$', text: 'The parent says `child ok`, but xv6 ended the child with status -1. After `wait(&status)`, say `child failed` when `status` is not 0.'},
      {phase: 'output', out: '^child failed\\nchild ok\\n?$|^child ok\\nchild failed\\n?$', text: 'Both lines showed. Put the `printf` of `child ok` in the `else` braces, so that only one of them runs.'},
      {phase: 'output', out: '^$', text: 'Nothing showed. After `wait(&status)`, the parent should say `child failed` or `child ok`.'},
      {phase: 'output', text: 'Look at the words in Output. It should show exactly `child failed`.'},
    ],
    general: 'Output should show exactly this:',
    solution: {change: [['  wait(0);\n  printf("child ok\\n");\n', '  wait(&status);\n  if (status != 0) {\n    printf("child failed\\n");\n  } else {\n    printf("child ok\\n");\n  }\n']],
      why: '`wait(&status)` gives the parent the child\u2019s exit status, -1 here, and the parent says what it means.'},
    pass: 'The parent found out from the exit status that xv6 had ended the child, and went on.',
  },
};
