# Lesson content

A lesson is data, with no page layout. The programs, the text and the checks are
here. `course.mjs` lists the chapters and their lessons in order; in this trial there is
one, `processes/fork.mjs`. `how.mjs` is the page on how the course works, `plan.mjs` the
plan of the whole course, `pictures.mjs` the pictures, and `manuals.mjs` what the Manuals
button shows.

## How to plan a chapter

1. **Say what the learner can do at the end of it.** One sentence, about something the
   learner does. "Reads a loop and says how often it runs", not "knows about branches".
2. **Choose the task first.** It asks for exactly that, with a program that the learner
   has not seen.
3. **Work back from the task.** List each thing that it needs and that the learner cannot
   do yet. Each one is a lesson. Leave out what the task does not need.
4. **Put the lessons in order.** Write one line for each: what it adds, and which earlier
   lesson it stands on. If a line needs something that comes later, move it.
5. **Write the example and the question of every lesson before the text of any.** Gaps and
   repeats show here, and they are cheap to mend.

To add the chapter, make a folder such as `loops` with one file for each lesson, for
the task and for the practice page. The folder's name has no number in it. It is in the
address of each page and in the name of the saved work, and a chapter may move later. Then import them in `course.mjs` and add the chapter to
its list, with `number`, `folder`, `title`, `summary` and `lead`. The pages, the links and the
numbers come from that. `plan.mjs` must have a chapter with the same folder at the same place, or
the build stops. The planned chapter on the home page then becomes a link. A lesson's name is used once in the whole course, and the build
stops if it is used again. The task of every chapter is called `task`.

## How to change the plan

`plan.mjs` lists every chapter by part, also the ones that are not written. The home page is made
from that list. A chapter without pages is plain text there, marked Planned.
The build also writes `course.json`, the number of chapters that the
[home page of all courses](https://snowch-labs.github.io/) shows.

- To move, split or rename a chapter that is not written, change its line. A chapter's number is its
  place in the list.
- To make a part optional, give it `optional: true`. The main course ends before the first optional
  part, and the home page puts the optional parts last, under Optional.

## How to write a lesson

`processes/fork.mjs` is the model.

1. **Choose one idea.** If the text needs "also", it may be two lessons.
2. **Look at what comes before it.** Use only the C and the xv6 calls that an earlier lesson
   has shown, or say on the line where it stands what a new piece of C means. Put a lesson
   where the last one leaves the learner. Text names another lesson as `lesson {fork}` and the
   build puts its number there. To move a lesson, move it in `course.mjs`.
3. **Write the example.** About ten lines, and 33 characters wide at most, so that a phone
   shows all of it. The new idea is on one line.
4. **Ask a question that is worth a guess.** It is about the new idea, and it comes before the
   run. Each wrong choice is something that people really believe. Say what in `mistake`. Two
   choices are often a coin toss, so look for a third. Where the answer depends on the order of
   two processes, ask only about what xv6 promises.
5. **Explain what happened.** Two to four short pieces that name the lines. The sentence to
   remember must be true for the whole course. Check each statement about the kernel or C by
   running it, not from memory: on this course's own xv6 (`node serve.mjs`), and in xv6's
   source. Where it matters, say in one sentence that the machine has one processor and that
   its time is not real time.
6. **Give a program to mend that the example does not solve.** Put the fault in another line,
   or in another place of the idea. Copying the example must fail. A learner who has the idea
   needs one small change.
7. **Show what the program should show.** The goal has Output as a block, exactly as it
   appears. Never put it in a sentence, where a word such as "and" looks like part of it.
8. **Check what the program does, not how it is written.** Every right way passes. Where two
   processes print, give what each of them shows in `expect.turns`, so that any mixing of the
   two passes. Refuse with `without` what passes but does not use the idea.
9. **Write the hints from real mistakes.** A hint says what the learner can see and where to
   look: the line, and the place on it. Naming what is missing is not enough. The first hint
   does not give the answer. A hint may have a plainer text in `more`, for a learner who makes
   the same kind of mistake again.
10. **Break the answer with a script:** `tests/break-answer.mjs` changes it in many small ways,
    runs each program on the real runtime, and writes the hint that each one gets. Add the
    lesson's own breaks in `tests/breaks/<lesson>.mjs`, and keep the report in `tests/reports/`.
    Read every hint beside its program: it must be true.

Before you ask for a review, read the page as a beginner on a phone. Most lessons should take
three to five minutes.

## How to run the checks

Make the runtime's files (`sh tools/runtime-assets.sh`), start `node serve.mjs`, and run
`node tests/break-answer.mjs http://127.0.0.1:8347/xv6-lab/CHAPTER/LESSON/` for each lesson.
The main README says more.

- **The runtime's files without the toolchain.** If you do not change the runtime, download the
  files of the live version into `runtime/` (they are not in git) instead of building them:
  `fs.bin headers.json kernel-objects.tar kernel-sources.json kernel.bin tcc.wasm user-base.bin
  riscv_emu_rust_wasm.js riscv_emu_rust_wasm_bg.wasm`, the source archives `xv6-source.tar.gz
  riscv-rust-source.tar.gz tcc-source.tar.gz`, and the licence files `LICENSE.txt LICENSE-xv6.txt
  LICENSE-riscv-rust.txt LICENSES-runtime-dependencies.txt COPYING-TCC.txt NOTICE-tcc.txt`, from
  `https://snowch-labs.github.io/xv6-lab/runtime/vX/`, where `vX` is the version that `build.mjs`
  names.
- **Restart the server after a change.** `node serve.mjs` builds the site once, when it starts. A
  report run after a change without a restart tests the old pages.
- **A change to `src/`, `runtime/`, `compiler/`, `tools/` or `tests/breaks/common.mjs` reruns every report.** Run
  the reports of every lesson (`tests/break-answer.mjs`) and of every task (`tests/break-lab.mjs`)
  into a scratch folder and compare them with the committed ones. Add breaks for what the change does to
  the older lessons: the reports show only the cases that their breaks try.
- **Lines inside a block are not broken by the script.** `tests/break-answer.mjs` deletes, doubles
  and swaps only the lines indented by two spaces. Add the lines of a child's or a loop's block to
  the lesson's own breaks.
- **An `also` run needs its old text exactly.** When the program does not contain an `also` item's
  old text, such as `exit(3)` written as `exit( 3 )`, the check refuses it and asks to keep that text
  as it was written (issue 19). A rule in `without` that keeps the line can say why in the lesson's
  own words; it should ask for exactly that text. An old text that a learner may copy into another
  line, such as `i < 3`, changes that line too: make the old text one that only the intended line has.
- **The first hint that fits is shown.** Put a hint for one case above a wider hint that also fits it.
  The first version of lesson 3.3 (giving memory back, now part of 3.2) once showed a false hint,
  because two of its hints stood in the wrong order.

## What the reviews of Chapter 3 found

The general lessons are in the shared guide, under
[Checks and hints that stay true](https://github.com/snowch-labs/course-and-lab-shared/blob/main/docs/course-design-guide.md#checks-and-hints-that-stay-true).
These are the ones for xv6:

- **xv6 checks whole pages, not bytes.** A process can use the rest of a page past the bytes that
  `sbrk` gave it. So a statement for every case says "an address in none of its pages", not "past
  the end of its memory". (Lesson 3.3 may say "past the end", because there the end is the end of a
  page.) The guard page below the stack is in the process's memory, and xv6 still stops a write
  there.
- **Not every page holds zeros.** A page that `sbrk` gives holds zeros. The pages of a child are
  copies of its parent's, and `exec` fills pages from the program's file.
- **A crash hint fits only a program that still ends with `exit(0)`.** Otherwise it hides the page's
  own words for a program that runs past the end of `main`. In `memory/sbrk.mjs` and
  `memory/no-memory.mjs`, each crash hint's `source` starts with `ENDS`, defined at the top of
  each file, for this.
- **A stopped child is a crash, unless the fix says otherwise.** Set `expect.child` only where a
  lesson means xv6 to stop a child, as lesson 3.3 does.
- **A lab's patterns read C files without their comments.** As lesson checks do, lab checks remove
  `//` and `/* */` comments from `.c` and `.h` files first, and keep their line ends (issue 20). Other
  files, such as `user/usys.pl`, are read as they are. Match the shape of code, such as `for (` and not
  the word "for", and start at the function's own `{` (see `UNLOCKED` in `memory/task.mjs`).
- **A change to `kernel/defs.h` builds almost every kernel file again.** Almost every kernel file
  includes it. In Chapter 3's task a check took about 12 seconds with a change to `defs.h`, and about
  8 with the declaration in `sysproc.c` instead. The task still uses `defs.h`, where xv6 declares
  its functions.

## Fields

| Field | What it holds |
| --- | --- |
| `id` | The lesson's name. It is in the page's address, and the learner's saved work goes by it, so it never changes. No number in it |
| `title`, `objective` | The heading, and the line in the chapter's list |
| `intro`, `note` | What the learner reads before the question. At most two short things in all. The rest belongs in `why`. One small still picture from `content/pictures.mjs` may stand with them, when the question speaks of parts that the learner cannot see in the code |
| `focus` | The lines that the lesson is about, marked until the program has run or changed |
| `program` | The example |
| `output`, `status` | What the page shows after a run: Output, and the exit status |
| `processes` | With `true`, the page also shows the kernel's table of processes as it was when a process of the program first called `getpid()`: the ID, name, state and parent of each, as in lesson 6.3. A run whose processes never call `getpid()` shows no table |
| `question` | `line` it is about, `choices` with one `right`, and `none` for a learner who did not guess. The answer comes when the program has ended, or with `until: 'crash'` when xv6 stopped the program's own process (a stopped child does not count), or with `until: 'endless'` when the page stopped a program that did not end, as in lesson 5.2, whose reader waits for ever |
| `run`, `why`, `tries`, `takeaway` | The rest of the steps. An item of `why` is a paragraph, a `list`, a `table`, or a `head`, a small heading above what follows it |
| `fix` | A program to mend: `lang: 'c'`, `goal`, `program`, `expect`, `without`, `hints`, `general`, `solution`, `pass` |

A choice shows its `label`, or its `output`, or else its `value`. Its `head` and `text`
show after the run. A wrong choice says in `mistake` which wrong idea it tests. The page does not show it.

In text, `` `code` `` marks code. A `list` is a bulleted list and `code` a block. A `table`
has a `head` and `rows`, and four short columns fit on a phone.

`expect.out` is what Output should show, and `expect.status` the exit status that the program
should end with: 0 when it is not given. The exit status is the one of the program's own process,
not of a child that it made. A child that xv6 stopped makes the run a crash, unless `expect.child` is
true: lesson 3.3 lets xv6 stop a child and checks what the parent says about it. `expect.before` and `expect.turns` allow for two
processes: `before` comes first, unmixed, and the two texts of `turns` may mix, each in its own
order. With `expect.whole`, Output counts to its last byte, also a last `\n`; otherwise one last
`\n` does not count. `src/check.mjs` does the check. `without` is a list of `{source, text}`: a
program whose text fits `source` still runs and shows its Output, and the check then refuses it
with `text`. An item with `out` as well refuses only when Output fits that pattern too.

`also` checks a way that the program did not take in its own run. Each item is
`{change: [old text, new text], expect: {out, status}, hints, general}`: once everything else has
passed, the page runs the learner's program with every place of the old text changed, and it must
show `out` and end with exit status `status`, 0 when it is not given. A hint there can name `out`, a pattern for what it showed, or `ended`: `'exit'`, `'crash'` or
`'other'`. An `also` item has its own `expect`, so `expect.child` there says whether a stopped
child is allowed in that run. Lesson 1.4 changes the missing file `notes` to `README`, which xv6 has.

## The kinds of hint

A hint names in `phase` how far the learner's program came. The page tries them in this order
and stops at the first that is not right:

| `phase` | When | What it can also name |
| --- | --- | --- |
| `build` | The compiler or the linker stopped | `message`, a pattern for their words |
| `endless` | The program did not end | `out`, a pattern for what it showed until the page stopped it |
| `crash` | xv6 stopped the program, or a child of it: it used memory that it may not use, or ran on past the end of `main`. A stopped child counts only when the fix has no `expect.child` | |
| `status` | It ended, but not with the exit status of `expect` | `status`, the number it ended with, and `out` |
| `output` | Output is not what `expect` says | `out`, a pattern for what it shows |
| `also` | A run of `also` is not right (its hints are in the `also` item) | |

Every kind can also name `source`, a pattern for the program without its comments.
`endless`, `crash` and `status` have words of their own when no hint fits. `output` then shows
`general` with the block that Output should show, and `build` shows plain words for the
compiler's message. After every check has passed the page shows `pass`, or a hint with the phase
`pass` whose `source` fits: a right answer that needs another word.

A hint can have a second text, `more`. The page shows it in place of `text` when it has already
given a hint with the same `more`. So `text` points to the place, and `more` says what to do there.
After three wrong tries the page offers the answer. `solution` holds it: `change`, a list of
`[old text, new text]` for the program, and `why`, one sentence.

## Projects and practice

The plan has an optional project at the end of each part. **Every chapter ends with a task**, on
the topics of that chapter: it asks the learner to use what the chapter's lessons showed, together,
in one piece of work. Where the chapter's topics live in the kernel, the task is a kernel lab
(below): Chapter 1's task adds a system call, Chapter 2's gives each process a setting of its
own that fork copies, Chapter 3's counts the kernel's free memory, Chapter 4's moves the position of an open file, Chapter 5's writes the part of `piperead` that makes a reader wait, Chapter 6's writes `kill`, Chapter 7's counts how often each process comes into the kernel, by the cause, with a new system call `trapcount`, Chapter 8's follows a process's page table by hand, in a system call `phys` that gives the physical address of a program's address, Chapter 9's makes the first process by hand, in `uvminit()` and `userinit()`, Chapter 10's finishes the disk driver, in `virtio_disk_intr()`: it acknowledges the disk's interrupt and ends each request in the used ring, Chapter 11's writes the loop of `scheduler()` and `yield()`, Chapter 12's writes the sleep lock, `acquiresleep()` and `releasesleep()`, which a program of three readers of one file tests, Chapter 13's counts the free blocks of the disk from its bitmap, in `freeblocks()`, for a system call that comes ready-made, Chapter 14's writes a system call `write2` that changes two files in one transaction, which the check tests by turning the power off in the middle, Chapter 15's writes the part of `exec()` that tests the magic number and loads each segment, which broken copies of `echo` and a copy of a program with a larger BSS test, Chapter 16's finishes the network card driver, `e1000_transmit()` and `e1000_recv()`, which the host tests with 20 pings, once round both rings, Chapter 17's writes xv6's answers to the host in `kernel/net.c`: the ARP reply in `arp_rx()` and the echo reply in `icmp_rx()`, checked by the host's own steps, and Chapter 18's finishes the chapter's small UDP: `udp_rx()` puts each datagram into its port's queue, and `sys_recv()` waits for one and takes the oldest. A chapter is not ready without its task. The projects come with the parts
that need them: Parts 1 to 6 have one each, below. The projects of Parts 3 to 6 are kernel projects.

## How to write a project

A project stands at the end of a part, in a row of its own on the home page. It is optional, and it
does not count in the course's progress: its row says Optional, or how many steps are done. It is
one C program that the learner builds in four or five steps, and `projects/pipeline.mjs` is the
model (`projects/starter.mjs`, for Part 1, is the other). `course.mjs` lists the projects, each with its `part`, counted from 0 in `plan.mjs`. Its page
is `projects/<id>/`, and the learner's work is kept under that name. `src/project.mjs` runs it: the
editor and Run go with the learner to the step that is open, and "Start this project again" clears
the project alone. The form is the RISC-V course's, as the shared guide describes it under "Practice
after the lessons".

- **One program.** Step 1 begins with its `program`. Each later step begins with the program that
  passed the step before, and the page offers the step's `answer` after three wrong tries: the whole
  program after that step. `why` is one sentence about it.
- **Each step** has a `goal` with Output as a block, `help` (one or two hints) and an `outline`, which
  open when the learner asks, and the checks of a lesson's fix: `expect`, `also`, `without`, `hints`
  with their `phase`, `general` and `pass` (see Fields). A goal names the lines that the learner
  types, such as a new list for `exec`. An `also` item whose old text the learner types needs a
  `without` rule that asks for that text exactly, so that the learner knows why.
- **Use only what the project's part and the parts before it showed,** and say on the line what a new piece of C
  means, as a lesson does.
- **The report.** `node tests/break-project.mjs http://127.0.0.1:8347/xv6-lab/projects/<id>/` checks
  every step: the program that it begins with, its answer, and the answer with each line that the
  step adds deleted, doubled and swapped. `tests/breaks/<id>.mjs` adds the project's own breaks, by
  the name of the step. Keep the report in `tests/reports/projects-<id>.md`, and read every hint
  beside its program.

| Field of a project | What it holds |
| --- | --- |
| `id`, `part`, `title`, `objective` | Its name, which never changes, the part, its heading, and one line about it |
| `intro` | What the learner reads first |
| `finished` | `{text, table}`: what the finished program does |
| `steps` | Each `{id, title, goal, help, outline, program, expect, also, without, hints, general, answer, why, pass}`. Only the first step has `program` |

### A kernel project

A project with a `lab` field changes xv6 itself, as a chapter task does, and goes in steps, as a
project does: `projects/watch.mjs`, the project of Part 3, is the model. The page shows the lab's
files as tabs, with Build, boot and check, and the steps above them. The files go from step to step:
each step begins with the files that passed the step before, and "Undo this step in this file" brings
back a file as the step began. `src/kernel-project.mjs` runs it, and each step is checked by
`src/lab-check.mjs`, as a chapter task is. A step's commands may turn the power off and boot again,
as a chapter task's may (see "The power going off, and a reboot"): `projects/byte.mjs`, the project of
Part 5, does, and its Output shows each reboot in the page's own words, as a task's does.

| Field | What it holds |
| --- | --- |
| `lab` | `{files, start, create, limit}`, as in a chapter task: the tabs, the lines that the project gives ready-made or takes out, and how long a command may run. `create` gives the text of a file that xv6 does not have, such as a program for the learner to write (`user/echod.c` in `projects/echo.mjs`); the page sends it always, and a lab program whose `source` is `#include "user/echod.c"` is built from the learner's file |
| `steps` | Each `{id, title, goal, help, outline, programs, commands, expect, require, hints, answer, why, pass}`. `programs` to `hints` are a lab's, for this step alone. `answer` maps each file to `[old text, new text]` pairs that change the files as the answer of the step before left them; the page offers it after three wrong tries, with `why` |

`node tests/break-project.mjs http://127.0.0.1:8347/xv6-lab/projects/<id>/` checks a kernel project
too: for each step, the files that it begins with, its answer, the answer with each line that the step
adds deleted, doubled and swapped, and the project's own breaks in `tests/breaks/<id>.mjs`, which are
`[name, files]` for each step. Each kernel is built and booted, as a chapter task's breaks are.

## A chapter task that changes the kernel

A chapter's `task` with a `lab` field is a kernel lab: the learner changes files of xv6 itself,
the page builds that kernel with TinyCC and boots it, and the lab's commands run at its shell.
`calls/task.mjs` is the first. The page shows the files as tabs, with the course's text of each;
the learner's changes are kept in the browser. After a check that boots, the learner can type
more commands. `src/lab-check.mjs` says what a build shows.

| Field of `lab` | What it holds |
| --- | --- |
| `goal` | What to do, as blocks (text, `code`, `strong`) |
| `files` | The files the learner may change, as tabs, in order: `kernel/...` or `user/...` |
| `start` | Optional: for a file, `[old text, new text]` pairs that take lines out of xv6's own text for the learner to write, or put lines in that the task gives ready-made. The tab starts with the result, and the page sends that file to the runtime even when the learner has not changed it. Each old text must be in the file once, or the build stops (Chapter 5's task takes lines out; Chapter 8's adds the system call `phys` with an empty body for the learner to fill, and a ready-made call `peek` that its program uses to check the answer). Every file that `start` changes must be one of `files` |
| `limit` | Optional: how long a command may run, in millions of the machine's cycles (600, about a minute, when not given). A task whose mistakes make a command wait for ever sets less, so that the learner waits less (Chapter 5's task: 100) |
| `programs` | `{name, source}`: C programs that the page builds with the learner's `user/` files and puts on the disk. New system calls in `user/usys.pl` get their stubs, with the numbers of `kernel/syscall.h` |
| `commands` | What the page types at the shell, in order. A command can also be a step of the host at the other end of the network card's wire: see below |
| `expect` | A list: what each command should show, in order, to the last line (one last `\n` does not count) |
| `require` | What the files must have: `{file, source, text}`, a pattern the file must fit even when the output is right, or `{file, distinct, text}`, a pattern whose first group must not repeat, checked before the output |
| `hints` | `{stage, text}` and what fits: see below |
| `solution` | `{why, changes}`: `changes` maps each file to `[old text, new text]` pairs, which applied to the course's file give the answer |
| `pass` | What the page says when it is right |

A hint names its `stage` and, to fit, what it may name: `kernel` (the kernel did not build;
`message`, a pattern for the compiler's or linker's words), `program` (a lab program did not
build or link; `message`), `panic` (the kernel stopped; `where`, a pattern for the function and
offset, such as `^sys_getppid`), `boot` (the kernel did not reach the shell), `run` (a command's
output is not what `expect` says for it; `out`, a pattern for that output), `endless` (a command did
not end; `out`, a pattern for what it showed until then). A `run` or `endless` hint can name `command`,
the command it is about. A command that does not end gets the page's own words when no `endless` hint
fits. Any hint can name
`file` and `source` too: a pattern that the learner's file must fit. The first hint that fits
says what it says; otherwise the page's own words do. A build error names its file and line, and
the page opens that file there.

### The power going off, and a reboot

From runtime v0.0.11 a lab's commands, and a kernel lesson's, can turn the power off and boot xv6
again on the same disk, as Chapter 14 does for the log. The emulator keeps its disk to itself, so in
a lab that reboots, the runtime stops at each call of the kernel's `virtio_disk_rw(b, 1)` and copies
the block into a disk of its own; the next boot starts from that copy. xv6 writes every block of the
disk there, and keeps the buffer locked until the disk is done.

| Command | What happens |
| --- | --- |
| `{line: 'save', writes: n}` | The shell runs `save`. The kernel may write `n` blocks to the disk, and the power goes off as it starts the next. A command that ends first ends as any other |
| `{reboot: {}}` | The power goes off, if it is still on, and comes back: the same kernel starts on the disk as its writes left it, and the step ends at the shell's prompt. `{reboot: {writes: n}}` lets that start write `n` blocks, and the power goes off at the next |

A reboot may follow a command that ended at the shell, one that the power cut short, or one that
ended with a panic. Its `expect` is what the kernel printed as it started, without `xv6 kernel is
booting` and `init: starting sh`: the lines of a part's `printf`, such as the replay's. A command that
the power cut short is checked by what it printed until then; one that ended with a panic, before a
reboot, passes only when its output, the panic's line too, is its `expect`. Output marks each reboot in
the page's own words, `[the power goes off]` and `[the power comes back, and xv6 starts again]`
(`src/lab-check.mjs`), wherever the power went off. A start that never reaches the shell is the stage `boot`, with `command:
'reboot'`. A lab without these commands runs as before, with no stops.

### The network card and the host

From runtime v0.0.10 the machine has a network card, as QEMU's `virt` machine has one for MIT's
net lab: an Intel 82540EM ("E1000") on a PCI bus. xv6 finds it in `pci_init()` (`kernel/pci.c`),
and `kernel/e1000.c` drives it, as the driver of MIT's 6.S081 net lab does: a ring of transmit descriptors and a ring of receive descriptors,
and an interrupt, IRQ 33, for each frame received. `kernel/net.c` answers ARP requests and pings.
xv6 is 10.0.2.15, hardware address 52:54:00:12:34:56; the host at the other end is 10.0.2.2,
52:55:0a:00:02:02, as in QEMU's user network. xv6 has no system call for the network: a chapter
that needs one adds it, as Chapter 1's task adds one (the next free number is still 22).

The host (`runtime/network.mjs`) answers what xv6 sends while any command runs: ARP requests for
10.0.2.2, pings, and UDP to its echo service on port 7. It drops frames for another hardware
address and packets with a wrong checksum, as a real host does, and it sends with TTL 128. A lab's
command can be one of the host's steps instead of a shell line:

| Step | What the host does | The step ends |
| --- | --- | --- |
| `{arp: {}}` | Asks who has 10.0.2.15 (a broadcast) | At xv6's ARP reply |
| `{ping: {id, seq, data}}` | Pings xv6 (id 1, the next seq and `"ping"` when not given) | At the matching ping reply |
| `{udp: {port, from, data}}` | Sends a UDP datagram to xv6's `port`, from its port `from` (7) | After `wait` |
| `{frame: 'hex'}` | Sends these bytes as one frame | After `wait` |

Each can have `wait`, the most it runs, in millions of cycles (20). The host first asks with ARP
when it does not know xv6's hardware address, so the first `ping` also shows ARP. The step's
`out`, which `expect` checks, has one line for each frame on the wire, such as
`xv6: ping reply 10.0.2.15 > 10.0.2.2, id 1 seq 1`. A frame with something wrong in it says what, in
brackets, and the host answers none of them: a wrong checksum (`(the ICMP checksum is wrong)`), a
frame or packet for another address than the host's, or an ARP reply that names another hardware
address than the frame's own. A step ends only at a right answer. What xv6 printed meanwhile is in the step's `console`,
and every run of the transcript, a shell line too, has its `frames`: `{from, text, kind, problems,
hex}`. `tests/network-lab.mjs` checks all of this on the real runtime, with broken drivers, and
`tests/network-lab.md` is what it showed.

Check a lab with `node tests/break-lab.mjs http://127.0.0.1:8347/xv6-lab/CHAPTER/task/` and its
breaks in `tests/breaks/CHAPTER-task.mjs`, and read every hint in the report, as for a lesson.

## A kernel lesson

The lessons of the optional parts change the kernel, and Chapter 7's are the first. Their example
and their program to fix are each a part of one xv6 file: a few lines that stand in for lines of
xv6's own. Run puts the part into the file, builds that kernel with TinyCC, boots it, and types the
lesson's commands at its shell, through the runtime's `lab` command. Each run boots a fresh machine,
so a panic stops only that one. `src/kernel-lesson.mjs` does this. The lesson's steps stay the same:
guess, run, see why, fix.

- **The part is the course's copy.** xv6's lines are often wider than 33 characters. `from` is
  xv6's text, exactly, and the part is the same code in lines of at most 33 characters, with
  shorter comments (`content/traps/parts.mjs` keeps the ones that Chapter 7 shares, `content/page-tables/parts.mjs` Chapter 8's, `content/boot/parts.mjs` Chapter 9's, `content/interrupts/parts.mjs` Chapter 10's, `content/switching/parts.mjs` Chapter 11's, `content/locks/parts.mjs` Chapter 12's, `content/file-system/parts.mjs` Chapter 13's, `content/log/parts.mjs` Chapter 14's, `content/loading/parts.mjs` Chapter 15's, `content/network-card/parts.mjs` Chapter 16's, `content/ping/parts.mjs` Chapter 17's, and `content/udp/parts.mjs` Chapter 18's). The build stops
  when `from` is not in the file exactly once.
- **The kernel prints what the learner cannot see.** A register or a field shows with a kernel
  `printf` in the part. A test such as `p->name[0] == 'l'` or `p->pid == 3` keeps the lines to the
  lesson's program: on a fresh machine, the first program that the shell runs is process 3.
- **A file that does not include `proc.h` cannot test the program's name.** `kernel/vm.c` is one. A print
  that must name the program goes in a file that does, such as `sys_write()` in `kernel/sysfile.c`
  (lessons 8.1 and 8.2), or prints only in a case that `init` and the shell never meet: lesson 8.6
  prints only where `copyout()` finds no page.
- **The learner's variables are bytes of the file.** Every program of a lesson or a lab is linked into a
  fixed slot of one ready-made file (`user-base.bin`: one segment, `filesz` 0x3048, `memsz` 0x3060, whose
  0x18 bytes of BSS are the library's own `malloc` variables), so a global of the learner's has no BSS.
  A lesson that shows an ELF uses xv6's own programs, linked by GNU ld, such as `echo`, `sh` and
  `bssprobe` (lesson 15.2). Chapter 15's task makes a BSS by enlarging `memsz` of a copy of its own program.
- **What one processor can show.** Two processes never run at the same moment here, so a lesson about
  locks shows only what taking turns can show: the timer stopping a process in the middle of a change
  (lesson 12.3), and what a holder of a lock may or may not do while it waits. Where a lesson needs another
  process to run at one exact point, its part calls `yield()` there, and says that it stands for the timer
  at the worst moment (lessons 12.6 and 12.7), so that the run is the same every time. What does not show,
  such as the fence in `acquire`, is said in a sentence.
- **A command can be a step of the host's** (see "The network card and the host"). Output then shows
  the host's line for each frame on the wire, and not what the kernel printed during that step: Chapter
  17's lessons show what xv6 answers by what the host takes or drops, and print nothing.
- **The guess is answered by any end of the example as given:** the shell coming back, a panic, or
  a kernel that never reaches the shell, which the page stops after `limit`.
- **The fix is checked as a lab is**, by `src/lab-check.mjs`, on the learner's file: its commands,
  `expect`, `require` and hints with stages. A test of the part's other paths belongs in the
  commands: in lesson 7.1, `spin` meets the timer and `bad` makes a fault that must end it.

| Field | What it holds |
| --- | --- |
| `kernel` | The example’s part: `{file, from, ready, programs, commands, limit, boot}`. `ready` is optional: `[old text, new text]` pairs for xv6's files, as a lab's `start`, that the page puts in before the part, so that `from` may be in the lines that it adds. Chapter 18's lessons add their UDP and its system calls this way (`content/udp/parts.mjs`), since xv6 has no system call for the network. The page sends every file that `ready` changes with each run. `program` is the part as the lesson shows it. `programs` and `commands` are as in a lab. With `boot: true`, Output also shows what the kernel printed as it started, before the shell: the lines that Chapter 9's examples print from `main()`, and `init: starting sh`. Without it, a kernel that reaches the shell shows only what its commands printed |
| `fix.lab` | The program to fix’s part: `{file, from, ready, programs, commands, limit, expect, require, hints}`, as in a lab. `fix.program` is the part as given, `fix.solution` changes it as in any lesson, and `fix.pass` is what the page says when it is right |

`tests/break-answer.mjs` reports a kernel lesson too: its report starts with the run of the example
as given, and each broken part is built, booted and checked. A build that fails names a line of the
part when the compiler names one in it.
