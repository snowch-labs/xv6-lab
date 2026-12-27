# Sending this patch series to TinyCC

These nine patches and the cover letter are made with `git format-patch` on top of TinyCC's
`mob` branch at `ec246b34` (from its GitHub mirror, github.com/TinyCC/tinycc). They are kept on
the branch `claude/tinycc-upstream-series` of xv6-lab, in this folder, and have not been sent.
HOW-TO-SEND.html has the same steps, with more detail.

**The author is a placeholder.** Every patch says `AUTHOR NAME <author@example.com>`. Before
you send, put in the name and email under which you want them in TinyCC's history:

```sh
git clone https://repo.or.cz/tinycc.git && cd tinycc     # or the GitHub mirror
git checkout -b xv6-riscv64-fixes ec246b34
git am /path/to/upstream-tinycc/000[1-9]-*.patch
git rebase ec246b34 --exec 'git commit --amend --no-edit --reset-author'   # uses your git name and email
git format-patch --cover-letter -o out ec246b34    # then copy the cover letter's text from 0000 here
```

**How TinyCC takes changes:** see the "Development" part of TinyCC's home page,
https://bellard.org/tcc/ and https://repo.or.cz/tinycc.git. Two ways:

- Post the patches to the `tinycc-devel` mailing list (`git send-email`), with the cover letter.
- Or push them to the `mob` branch of the repo.or.cz repository, which anyone may push to, and
  write to the list about them.

Before sending, check that `ec246b34` is still close to the head of `mob`; if not, rebase.

**Optional:** TinyCC's `RELICENSING` file lists authors who agree that TinyCC, with their
contributions, may also be used under MIT-style terms. Adding your name is your own choice, and not
needed for the patches to be taken; if you want to, send it as a commit of its own.

**What was tested** (in the cover letter too): every commit builds a cross `riscv64-tcc`; the
new test `tests/tests2/164_riscv_kernel.c` passes under `qemu-riscv64`; and the same 114 programs
of `tests2` pass before and after the series under qemu.
