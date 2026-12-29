// SPDX-License-Identifier: MIT
// node build.mjs            writes the site to out/site
// node build.mjs offline    writes the one page that stands there while the course is offline
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {offlinePage} from './layout.mjs';
import {fileURLToPath} from 'node:url';
import {COURSE} from './content/course.mjs';
import {REFERENCE} from './content/manuals.mjs';
import {LIST, listCourseFiles} from './src/shell/course-files.mjs';
import {chapterPage, contents, extraPage, homePage, howPage, lessonPage, projectPage} from './layout.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));

// The committed pin, and the source block of the same release. Without a pin the block is not
// used, so emptying runtime.json is enough to take the course offline.
export function pinned(folder = root) {
  const pin = JSON.parse(fs.readFileSync(path.join(folder, 'runtime.json'))), file = path.join(folder, 'runtime-block.html');
  const block = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const names = /data-runtime="([^"]+)"/.exec(block)?.[1], tag = pin.runtimes[0]?.tag;
  if (!tag) return {pin, block: ''};
  if (tag !== names) throw Error(`runtime.json pins ${tag}, but runtime-block.html is for ${names ?? 'nothing'}. README.md says how to fill in both.`);
  return {pin, block};
}
// The trial runtime has no release, so its block is made here, from its files in runtime/: what
// runs, the notices, and the complete source of each part. `up` leads from a page to the site root.
const SOURCE_FILES = ['xv6-source.tar.gz', 'riscv-rust-source.tar.gz', 'tcc-source.tar.gz'];
const NOTICES = [['NOTICE.html', 'Runtime notices, licences and sources'], ['COPYING-TCC.txt', 'Licence of TinyCC (LGPL-2.1-or-later)'],
  ['NOTICE-tcc.txt', 'Notices of what is linked into the C compiler'], ['LICENSES-runtime-dependencies.txt', 'Licences of the emulator\'s Rust libraries']];
export function trialBlock(folder = path.join(root, 'runtime')) {
  if (!SOURCE_FILES.every(name => fs.existsSync(path.join(folder, name)))) return '';
  const size = bytes => `${bytes.toLocaleString('en')} bytes (${bytes < 1e6 ? `${(bytes / 1e3).toPrecision(bytes < 1e4 ? 2 : 3)} KB` : `${(bytes / 1e6).toPrecision(2)} MB`})`;
  const row = name => { const bytes = fs.readFileSync(path.join(folder, name)); return [name, size(bytes.length), createHash('sha256').update(bytes).digest('hex')]; };
  const rows = SOURCE_FILES.map(row);
  return up => `<div class="runtime-sources" data-runtime="runtime-xv6-v0.0.11">
<p>Your programs run in the trial runtime: the xv6 kernel in a RISC-V emulator, and TinyCC, a C compiler under the LGPL-2.1-or-later, in your browser.</p>
<p class="source-links">${NOTICES.map(([name, text]) => `<a href="${up}runtime/v0.0.11/${name}">${text}</a>`).join(' ')}</p>
<p>Complete corresponding source for exactly these files:</p>
<ul class="source-files">
${rows.map(([name, bytes, sum]) => `<li><a href="${up}runtime/v0.0.11/${name}">${name}</a>, ${bytes}. SHA-256 <code>${sum}</code></li>`).join('\n')}
</ul>
<p class="source-links"><a href="https://github.com/snowch-labs/course-and-lab-shared/blob/main/docs/licence-compliance-and-remediation.md#report-a-concern">Report missing source or a licence concern</a></p>
</div>
`;
}

export async function build(out, {pin, block} = pinned()) {
  block ||= trialBlock();
  fs.rmSync(out, {recursive: true, force: true});
  const write = (name, text) => {
    const file = path.join(out, name);
    fs.mkdirSync(path.dirname(file), {recursive: true});
    fs.writeFileSync(file, text);
  };
  const course = {...COURSE, block};
  fs.cpSync(path.join(root, 'src'), path.join(out, 'app'), {recursive: true});
  // The trial runtime, in the folder that its pin names.
  fs.cpSync(path.join(root, 'runtime'), path.join(out, 'runtime/v0.0.11'), {recursive: true});
  write('app/manuals-data.mjs', `export const REFERENCE = ${JSON.stringify(REFERENCE)};\n`);
  // A released runtime is pinned here. The trial runtime is not: its files are course files.
  const released = Boolean(pin.runtimes[0]?.runtime_url);
  if (released) write('runtime.json', JSON.stringify(pin, null, 2) + '\n');
  write('LICENSE.txt', fs.readFileSync(path.join(root, 'LICENSE')));
  write('index.html', homePage(course));
  write(`${course.how.folder}/index.html`, howPage(course));
  // The home page of all courses shows this number.
  const ready = course.chapters.length;
  write('course.json', JSON.stringify({chapters: {ready, planned: contents(course.plan, course.chapters).total - ready}}) + '\n');
  // xv6's own files, for the chapter tasks that change the kernel: the runtime's build makes them.
  const json = name => { try { return JSON.parse(fs.readFileSync(path.join(root, 'runtime', name), 'utf8')); } catch { return {}; } };
  const sources = {...json('headers.json'), ...json('kernel-sources.json')};
  for (const chapter of course.chapters) {
    write(`${chapter.folder}/index.html`, chapterPage(course, chapter));
    for (const unit of [...chapter.lessons, chapter.task, chapter.practice, chapter.second].filter(Boolean)) write(`${chapter.folder}/${unit.folder}/index.html`, lessonPage(course, chapter, unit, sources));
    if (chapter.extra) write(`${chapter.folder}/${chapter.extra.folder}/index.html`, extraPage(course, chapter, chapter.extra));
  }
  for (const project of course.projects) write(`${project.key}/index.html`, projectPage(course, project, sources));
  // Each page names its styles and scripts with the version of all of them. Without that, a browser
  // may show a new page with styles that it still has from before.
  const names = () => fs.readdirSync(out, {recursive: true}).filter(name => fs.statSync(path.join(out, name)).isFile()).sort(), read = name => fs.readFileSync(path.join(out, name));
  const sums = createHash('sha256');
  for (const name of names()) if (/\.(css|m?js)$/.test(name)) sums.update(name).update(createHash('sha256').update(read(name)).digest());
  const mark = sums.digest('hex').slice(0, 12);
  for (const name of names()) if (name.endsWith('.html')) write(name, String(read(name)).replace(/(<link rel="stylesheet" href="|<script(?: type="module")? src=")([^"?]+)"/g, `$1$2?v=${mark}"`));
  // For the course without a connection: the worker, which serves only its own folder, and the list
  // of every file with its SHA-256. The trial runtime's files are in the list, as the lessons are,
  // so the list pins no runtime ("runtime": null) and Settings saves the whole course at once.
  write('sw.js', "self.COURSE_ID = 'xv6-trial';\nimportScripts('app/shell/course-worker.js');\n");
  write(LIST, JSON.stringify(await listCourseFiles(Object.fromEntries(names().map(name => [name, read(name)])), {runtime: released}), null, 1) + '\n');
}

// GitHub Pages shows 404.html for every address that has no file.
export function offline(out) {
  fs.rmSync(out, {recursive: true, force: true});
  fs.mkdirSync(out, {recursive: true});
  for (const name of ['index.html', '404.html']) fs.writeFileSync(path.join(out, name), offlinePage(COURSE));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await (process.argv[2] === 'offline' ? offline : build)(path.join(root, 'out/site'));
  console.log('out/site');
}
