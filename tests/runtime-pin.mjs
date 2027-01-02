// SPDX-License-Identifier: MIT
// The pin of the runtime that the break reports were run on: one digest of every file that decides
// what a program does. They are the built files whose SHA-256 served-files.json holds, the
// runtime's own scripts in runtime/, and the scripts in src/ that make a kernel lesson's request.
// Each report's first line carries it, so a change of the runtime fails tests/quotes.test.mjs until
// the reports are run again.
import {createHash} from 'node:crypto';
import fs from 'node:fs';

const root = new URL('../', import.meta.url), SERVED = /^runtime\/v[\d.]+\//;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

// src/kernel-lesson.mjs and what it imports.
const REQUEST = ['kernel-lesson.mjs', 'lab-check.mjs'];

// The files: [name in the repository or in served-files.json, address on the site, SHA-256].
export function runtimeFiles() {
  const served = JSON.parse(fs.readFileSync(new URL('served-files.json', root), 'utf8')).files;
  const built = Object.entries(served).filter(([name, entry]) => SERVED.test(name) && entry.sha256)
    .map(([name, entry]) => [name, name, entry.sha256]);
  const version = Object.keys(served).map(name => SERVED.exec(name)?.[0]).find(Boolean);
  const folder = new URL('runtime/', root), own = [
    ...fs.readdirSync(folder).filter(name => name.endsWith('.mjs') || name === 'frame.html'),
    ...fs.readdirSync(new URL('workbench/', folder)).filter(name => name.endsWith('.js')).map(name => 'workbench/' + name),
  ].map(name => ['runtime/' + name, version + name, sha(fs.readFileSync(new URL(name, folder)))]);
  const page = REQUEST.map(name => ['src/' + name, 'app/' + name, sha(fs.readFileSync(new URL('src/' + name, root)))]);
  return [...built, ...own, ...page].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
}

export const pinOf = files => sha(files.map(([name, , sum]) => `${sum}  ${name}\n`).join(''));
export const header = pin => `<!-- runtime ${pin} -->`;

// The line that starts a report, for the scripts that write one. They ran the programs on the
// site at `url`, so its runtime must be the pinned one.
export async function stamp(url) {
  const site = new URL('../../', url), files = runtimeFiles();
  for (const [, name, sum] of files) {
    const reply = await fetch(new URL(name, site));
    let bytes = Buffer.from(await reply.arrayBuffer());
    // build.mjs adds ?v=... to the scripts that a page names.
    if (name.endsWith('.html')) bytes = Buffer.from(String(bytes).replace(/\?v=[0-9a-f]+"/g, '"'));
    if (!reply.ok || sha(bytes) !== sum) throw Error(`${new URL(name, site)} is not the pinned runtime file, so this report would not be true for the pin.`);
  }
  return header(pinOf(files));
}
