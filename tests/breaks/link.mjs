// SPDX-License-Identifier: MIT
// The breaks of lesson 4.4's answer beyond the ones that every lesson gets.
import {COMMON, edited} from './common.mjs';

export default answer => [['nlink + 1, link still wrong', answer.replace('link("README", "about")', 'link("about", "README")').replace('st.nlink);', 'st.nlink + 1);')], ...edited(answer, [
  ['link with its names swapped', ['link("README", "about")', 'link("about", "README")']],
  ['link after fstat', ['  link("README", "about");\n  int fd = open("README", 0);\n  struct stat st;\n  fstat(fd, &st);\n', '  int fd = open("README", 0);\n  struct stat st;\n  fstat(fd, &st);\n  link("README", "about");\n']],
  ['two links', ['  link("README", "about");\n', '  link("README", "about");\n  link("README", "more");\n']],
  ['another new name', ['"about"', '"notes"']],
  ['link to a name that exists', ['"about"', '"init"']],
  ['the number typed', ['printf("%d names\\n", st.nlink)', 'printf("2 names\\n")']],
  ['st.size in place of st.nlink', ['st.nlink', 'st.size']],
  ['open of about', ['open("README", 0)', 'open("about", 0)']],
  ['unlink in place of link', ['  link("README", "about");\n', '  unlink("README");\n']],
  ['no stat.h', ['#include "kernel/stat.h"\n', '']],
  ['printf below exit(0)', ['  printf("%d names\\n", st.nlink);\n  exit(0);\n', '  exit(0);\n  printf("%d names\\n", st.nlink);\n']],
  ['nlink copied to k and changed', ['  printf("%d names\\n", st.nlink);\n', '  int k = st.nlink;\n  k = 2;\n  printf("%d names\\n", k);\n']],
  ['st . nlink = 2 with spaces', ['  printf("%d names\\n", st.nlink);\n', '  st . nlink = 2;\n  printf("%d names\\n", st.nlink);\n']],
  ...COMMON,
])];
