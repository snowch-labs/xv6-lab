// SPDX-License-Identifier: MIT
// The small still pictures that stand before the program of a lesson. A picture shows parts that
// the learner cannot see in the code, and does not give the answer of the question away.
// `label` says the same in words, for a learner who cannot see the picture.
const text = (kind, x, y, words, anchor = 'middle') => `<text class="${kind}" x="${x}" y="${y}" text-anchor="${anchor}">${words}</text>`;
const picture = (height, label, caption, ...parts) => ({picture: {label, caption, svg: `<svg class="pic" viewBox="0 0 320 ${height}" role="img" aria-label="${label}">${parts.join('')}</svg>`}});

// fork(): one process before line 8, and two after it, both at line 9.
const proc = (x, y, name, at) => `<rect class="part" x="${x}" y="${y}" width="130" height="50" rx="8"/>` + text('head', x + 65, y + 21, name) + text('note', x + 65, y + 41, at);
export const FORK = picture(176, 'Before line 8 there is one process. Line 8 makes a second one, the child. After line 8 there are two processes, the parent and the child, and both are about to run line 9.',
  'Before and after `fork()` on line 8.',
  text('note', 160, 14, 'before line 8'), proc(95, 22, 'Process', 'about to run line 8'),
  '<path class="pic-line" d="M140 74 L75 110 M180 74 L245 110"/>', text('note', 160, 102, 'after line 8'),
  proc(10, 118, 'Parent', 'about to run line 9'), proc(180, 118, 'Child', 'about to run line 9'));
