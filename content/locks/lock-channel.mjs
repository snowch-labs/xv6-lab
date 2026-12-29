// SPDX-License-Identifier: MIT
// Lesson 12.5: sleep(chan, lk) and wakeup(chan) meet only on the same channel, an address that both
// sides agree on. The example sleeps on its own variable; the fix is exit() waking the wrong process.
import {c, NAP, EXIT_WAKE} from './parts.mjs';

const nap = c(`  int t = uptime();
  sleep(1);
  printf("%d\\n", uptime() - t);
`);
const wake = who => `  // give the children to init
  reparent(p);

  // wake the parent: it may
  // sleep in wait()
  wakeup1(${who});
`;
const BODY = String.raw`\bexit\s*\(\s*int\s+status\s*\)\s*\{(?:(?!\n\})[^])*`;
const WAKES = String.raw`\bwakeup1\s*\(\s*(?:original_parent|p\s*->\s*parent)\s*\)\s*;`;

export default {
  id: 'lock-channel',
  title: 'Asleep on the right address',
  objective: 'Say what a sleep channel is, and why a wakeup must name the same one.',
  intro: [
    '`sleep(chan, lk)` puts a process to sleep on a channel: any address that the sleeper and the waker agree on. `wakeup(chan)` wakes every process that sleeps on that same address. The address is only a name; nothing is stored there.',
    'These are the last lines of `sys_sleep()` in `kernel/sysproc.c`. At each tick, the timer\u2019s handler adds 1 to `ticks` and calls `wakeup(&ticks)`. Line 4 now sleeps on `&ticks0`, the address of the call\u2019s own variable, in place of `&ticks`. The test for a killed process is left out.',
  ],
  focus: [4],
  program: `  acquire(&tickslock);
  ticks0 = ticks;
  while(ticks - ticks0 < n)
    sleep(&ticks0, &tickslock);
  release(&tickslock);
  return 0;
`,
  kernel: {file: 'kernel/sysproc.c', from: NAP, programs: [{name: 'nap', source: nap}], commands: ['nap'], limit: 100},
  output: true,
  question: {
    text: '`nap` sleeps for 1 tick, and prints how many ticks passed. What happens?',
    choices: [
      {value: 'A', output: '1',
        mistake: 'A tick wakes every process that sleeps',
        head: 'You chose A, but `nap` never printed.',
        text: 'The timer wakes only the processes that sleep on `&ticks`. `nap` slept on `&ticks0`, an address that no one ever wakes, so it slept for ever, and the page stopped it.'},
      {value: 'B', label: 'Nothing: `nap` sleeps for ever', right: true,
        head: 'You chose B. Your guess is right.',
        text: 'The timer wakes only the processes that sleep on `&ticks`. `nap` slept on `&ticks0`, an address that no one ever wakes, so it slept for ever, and the page stopped it.'},
      {value: 'C', label: 'xv6 stops with a panic: no one wakes that channel',
        mistake: 'The kernel checks that a channel has a waker',
        head: 'You chose C, but there was no panic.',
        text: 'A channel is only an address, and the kernel cannot know who might wake it. `nap` slept on `&ticks0`, which no one ever wakes, so it slept for ever, and the page stopped it.'},
    ],
    none: {head: '`nap` never printed, and the page stopped it.',
      text: 'The timer wakes only the processes that sleep on `&ticks`. `nap` slept on `&ticks0`, an address that no one ever wakes, so it slept for ever.'},
  },
  run: 'Choose Run. The page builds xv6 with these lines, starts it, and runs `nap`. Then read Output.',
  why: [
    'Each tick, `wakeup(&ticks)` went through the table of processes, and made RUNNABLE each one that was SLEEPING with its channel equal to `&ticks`. `nap`\u2019s channel was `&ticks0`, so it was passed over, every tick.',
    'Line 3 would have tested the ticks again, but only a woken process tests anything. A sleeper does nothing until a wakeup names its channel.',
    'The pairs that xv6 uses: `&ticks` for the timer, `&pi->nread` for a pipe\u2019s reader and `&pi->nwrite` for its writer, and a process\u2019s own record, `p`, for a parent in `wait`. A waker that names another address wakes no one, and the kernel cannot tell.',
    'The sleeper tests `ticks` while it holds `tickslock`, and a waker needs that lock to change `ticks`. `sleep` takes the process\u2019s own lock, `p->lock`, before it lets go of `tickslock`, and `wakeup` needs `p->lock` to wake it. So a wakeup cannot slip in between the test and the sleep.',
  ],
  tries: ['Change line 4 to sleep on `&ticks` again, and run `nap`.'],
  takeaway: '`sleep(chan, lk)` and `wakeup(chan)` meet only on the same channel, an address that both sides agree on. A wakeup on another address is lost, and the sleeper sleeps on.',
  fix: {
    lang: 'c',
    focus: [6],
    goal: ['These lines are in `exit()` in `kernel/proc.c`. `p` is the process that ends, and `original_parent` its parent, whose lock is held. A parent in `wait()` sleeps on its own record: `sleep(p, &p->lock)`, where that `p` is the parent. `wakeup1(x)` wakes the process `x`, if it sleeps on the channel `x`. Now `echo hi` shows `hi`, and the shell, which waits for each command, never comes back. Mend the lines, so that the page can type `echo hi` twice. Output shows:', {code: 'hi\nhi'}],
    program: wake('p'),
    lab: {file: 'kernel/proc.c', from: EXIT_WAKE, commands: ['echo hi', 'echo hi'], limit: 100, expect: ['hi', 'hi'],
      require: [
        {file: 'kernel/proc.c', source: String.raw`${BODY}\breparent\s*\(\s*p\s*\)\s*;`, text: 'Output is right, but keep `reparent(p);`: it gives the children of the process that ends to `init`, which waits for them. `echo` has no children, so this run cannot show it.'},
        {file: 'kernel/proc.c', source: String.raw`${BODY}${WAKES}`, text: 'Output is right, but `exit()` should wake its parent, which may sleep in `wait()` on the channel of its own record: `wakeup1(original_parent);`.'},
      ],
      hints: [
        {stage: 'endless', file: 'kernel/proc.c', source: String.raw`${BODY}\bwakeup1\s*\(\s*p\s*\)`, text: '`echo hi` ended, but the shell never came back. The shell sleeps in `wait()`, on the channel of its own record. `wakeup1(p)` wakes the process that ends, which does not sleep, and no one else.',
          more: 'Wake the parent: `wakeup1(original_parent);`.'},
        {stage: 'endless', text: '`echo hi` ended, but the shell, its parent, never came back from `wait()`. Does `exit()` wake the parent, on the channel that `wait()` sleeps on, its record: `wakeup1(original_parent);`?'},
        {stage: 'panic', message: '^wakeup1$', text: 'It says `wakeup1`: `wakeup1(x)` must be called while `x`\u2019s lock is held. Here `exit()` holds its parent\u2019s lock, `original_parent->lock`, and its own.'},
        {stage: 'panic', message: '^acquire$', text: 'It says `acquire`: a lock was taken twice. `wakeup()` takes the lock of every process it looks at, and `exit()` already holds two of them. Use `wakeup1()`, which takes no lock.'},
        {stage: 'panic', text: 'The kernel stopped. Keep `reparent(p);`, and wake the parent with `wakeup1(original_parent);`.'},
      ]},
    solution: {change: [['  wakeup1(p);\n', '  wakeup1(original_parent);\n']],
      why: 'The parent sleeps in `wait()` on the channel of its own record, so `exit()` must wake that one.'},
    pass: 'The child now wakes its parent on the channel that `wait()` sleeps on.',
  },
};
