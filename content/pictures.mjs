// SPDX-License-Identifier: MIT
// The small still pictures that stand before the program of a lesson. A picture shows parts that
// the learner cannot see in the code, and does not give the answer of the question away.
// `label` says the same in words, for a learner who cannot see the picture.
const text = (kind, x, y, words, anchor = 'middle') => `<text class="${kind}" x="${x}" y="${y}" text-anchor="${anchor}">${words}</text>`;
const box = (x, y, width, height, words = '', marked = false) => `<rect class="box${marked ? ' is-marked' : ''}" x="${x}" y="${y}" width="${width}" height="${height}"/>${text('value', x + width / 2, y + height / 2 + 5, words)}`;
const picture = (height, label, caption, ...parts) => ({picture: {label, caption, svg: `<svg class="pic" viewBox="0 0 320 ${height}" role="img" aria-label="${label}">${parts.join('')}</svg>`}});

// fork(): one process before line 8, and two after it, both at line 9.
const proc = (x, y, name, at) => `<rect class="part" x="${x}" y="${y}" width="130" height="50" rx="8"/>` + text('head', x + 65, y + 21, name) + text('note', x + 65, y + 41, at);
export const FORK = picture(176, 'Before line 8 there is one process. Line 8 makes a second one, the child. After line 8 there are two processes, the parent and the child, and both are about to run line 9.',
  'Before and after `fork()` on line 8.',
  text('note', 160, 14, 'before line 8'), proc(95, 22, 'Process', 'about to run line 8'),
  '<path class="pic-line" d="M140 74 L75 110 M180 74 L245 110"/>', text('note', 160, 102, 'after line 8'),
  proc(10, 118, 'Parent', 'about to run line 9'), proc(180, 118, 'Child', 'about to run line 9'));

// write(): the six bytes of a text, with the first three, which a count of 3 writes, marked.
export const BYTES = picture(80, 'The text hello with a line end is six bytes in a row: h, e, l, l, o and the line end. Each byte has its number above it, from 1 to 6. Bytes 1 to 3, h, e and l, are marked.',
  'The six bytes of `"hello\\n"`. A count of 3 writes the first three.',
  ...['h', 'e', 'l', 'l', 'o', '\\n'].flatMap((letter, i) => [text('note', 30 + i * 52, 18, String(i + 1)), box(5 + i * 52, 28, 50, 46, letter, i < 3)]));

// pipe(): the two ends of a pipe, the write end fds[1] on the left and the read end fds[0] on the right.
const end = (x, name, what) => text('head', x, 42, name) + text('note', x, 62, what);
export const PIPE = picture(84, 'A pipe drawn as a tube between its two ends. On the left is the write end, fds[1]: a write puts bytes in there. On the right is the read end, fds[0]: a read takes bytes out there.',
  'The two ends of the pipe that `pipe(fds)` makes.',
  end(45, 'fds[1]', 'write end'), '<path class="pic-line" d="M86 40 H110 M210 40 H234 M104 34 L110 40 L104 46 M228 34 L234 40 L228 46"/>',
  '<rect class="part" x="110" y="18" width="100" height="44" rx="8"/>', text('note', 160, 45, 'pipe'), end(275, 'fds[0]', 'read end'));
