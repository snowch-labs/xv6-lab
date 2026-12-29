// SPDX-License-Identifier: MIT
// The course without a connection, in a real browser, with the real worker (sw.js, the shared
// course-worker.js) and the trial runtime built by tools/runtime-assets.sh:
//
//   sh tools/runtime-assets.sh && node tests/offline-browser.mjs
//
// It builds the site and serves it at the address it has on GitHub Pages. A learner saves the
// course in Settings on a lesson. Then the server ends every connection and answers no more.
// Every page of the course opens, each as a new load; on lesson 1.1 the runtime's frame comes
// from the saved copy, TinyCC compiles the program, and xv6 runs it; and Settings says that the
// course is saved. Last, Remove takes the copy away again. It follows C Foundry's
// tests/offline-browser.cjs. Screenshots go to $SHOTS (default out/shots); $CHROMIUM names another
// browser to use. The server says no-store, so nothing comes from the browser's own cache.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {build} from '../build.mjs';
const {chromium} = createRequire(import.meta.url)('playwright');

const PORT = 8351, COURSE = '/xv6-lab/', BASE = `http://127.0.0.1:${PORT}${COURSE}`, MINUTE = 60_000;
const SHOTS = process.env.SHOTS || 'out/shots';
const STATUS = '#xv6-trial-offline-status';
const LESSON = 'calls/write/', TASK = 'calls/task/';
const ok = message => console.log('  ok', message);

const site = fs.mkdtempSync(path.join(os.tmpdir(), 'xv6-offline-'));
await build(site);
const list = JSON.parse(fs.readFileSync(path.join(site, 'course-files.json')));
assert.equal(list.runtime, null);
for (const name of ['frame.html', 'frame.mjs', 'worker.mjs', 'kernel.bin', 'fs.bin', 'tcc.wasm', 'riscv_emu_rust_wasm_bg.wasm'])
  assert.ok(list.files.some(file => file.path === `runtime/v0.0.11/${name}`), `course-files.json lists runtime/v0.0.11/${name}; run tools/runtime-assets.sh first`);
ok(`course-files.json lists ${list.files.length} files, the trial runtime's among them, with "runtime": null`);

// A static server like serve.mjs. While `online` is false it ends every connection at once.
const types = {'.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8'};
let online = true;
const server = http.createServer((request, response) => {
  if (!online) return request.socket.destroy();
  const name = decodeURIComponent(new URL(request.url, BASE).pathname);
  let file = path.join(site, name.slice(COURSE.length));
  if (file.endsWith('/') || name === COURSE) file = path.join(file, 'index.html');
  if (!name.startsWith(COURSE) || !file.startsWith(site + path.sep) || !fs.existsSync(file)) return response.writeHead(404).end('Not found');
  if (fs.statSync(file).isDirectory()) return response.writeHead(301, {location: name + '/'}).end();
  const body = fs.readFileSync(file);
  response.writeHead(200, {'content-type': types[path.extname(file)] ?? 'application/octet-stream', 'content-length': body.length, 'cache-control': 'no-store'}).end(body);
});
await new Promise(done => server.listen(PORT, '127.0.0.1', done));
const cut = () => { online = false; server.closeAllConnections(); };

fs.mkdirSync(SHOTS, {recursive: true});
const browser = await chromium.launch(process.env.CHROMIUM ? {executablePath: process.env.CHROMIUM} : {});
const errors = [];
const report = {};
const says = (page, pattern, timeout = MINUTE) => page.waitForFunction(([selector, source]) =>
  new RegExp(source).test(document.querySelector(selector)?.textContent ?? ''), [STATUS, pattern.source], {timeout});
const settings = async page => {
  await page.locator('#app-status-open:enabled').click();
  await page.locator('#course-offline').waitFor();
};
try {
  const context = await browser.newContext({viewport: {width: 390, height: 844}});
  context.on('page', page => page.on('pageerror', error => errors.push(`${page.url()}: ${error}`)));
  if (process.env.DEBUG) context.on('requestfailed', request => console.log('failed', request.url(), request.failure()?.errorText));
  if (process.env.DEBUG) context.on('weberror', error => console.log('weberror', String(error.error())));
  // The learner has read the code runner's introduction before, so a run does not open it.
  await context.addInitScript(() => { try { localStorage.setItem('xv6-trial:code-runner-intro:1', '1'); } catch { /* Not here. */ } });

  // Save the course in Settings.
  const page = await context.newPage();
  await page.goto(BASE + LESSON);
  await page.waitForFunction(() => window.courseCopyReady, null, {timeout: MINUTE});
  await settings(page);
  await says(page, /^This course is not saved on this device\.$/);
  report.size = await page.textContent('#xv6-trial-offline-size');
  assert.match(report.size, /^About \d+(\.\d)? MB to download\.$/);
  await page.screenshot({path: path.join(SHOTS, 'offline-1-settings.png')});
  const began = Date.now();
  await page.click('#course-offline [data-part=save]');
  await says(page, /^Every lesson is saved on this device, with the files that run your programs\. Every file was checked\.$/, 5 * MINUTE);
  report.savedMs = Date.now() - began;
  assert.equal(await page.getAttribute('#app-status-open', 'data-offline-state'), 'saved');
  await page.screenshot({path: path.join(SHOTS, 'offline-2-saved.png')});
  ok(`Settings saves the course (${report.size.replace(/^About | to download\.$/g, '')}) and checks every file`);
  await page.close();

  // A page opened with a connection opens the runtime's frame early, also from the network.
  // Then the connection goes. The frame has checked its files against the saved copy, so the
  // run gets the frame's worker and the machine from there.
  const task = await context.newPage();
  await task.goto(BASE + TASK);
  await task.waitForFunction(() => window.courseCopyReady, null, {timeout: MINUTE});
  await task.locator('iframe[src*="runtime/v0.0.11/frame.html"]').waitFor({state: 'attached', timeout: MINUTE});
  const early = task.frames().find(frame => frame.url().includes('/runtime/v0.0.11/frame.html'));
  await early.waitForFunction(() => window.courseCopyReady, null, {timeout: 20_000}).catch(() => {});
  cut();
  await task.locator('[data-run]').click();
  await task.waitForFunction(() => (document.querySelector('[data-output]')?.textContent ?? '').trim().length > 0
    || /went wrong|did not/.test(document.querySelector('[data-status]')?.textContent ?? ''), null, {timeout: 4 * MINUTE});
  await task.screenshot({path: path.join(SHOTS, 'offline-early-frame.png')});
  const status = await task.textContent('[data-status]');
  assert.doesNotMatch(status, /went wrong|did not/, `${TASK} after the connection went: ${status}`);
  assert.ok((await task.textContent('[data-output]')).trim(), 'the console shows the boot');
  await task.close();
  ok(`on ${TASK}, opened with a connection, the frame that opened early runs the lab from the saved copy without one`);

  // No connection at all from here on.
  cut();
  const other = await context.newPage();
  const pages = fs.readdirSync(site, {recursive: true}).filter(name => name.endsWith('index.html')).map(name => name.replace(/index\.html$/, '')).sort();
  for (const address of pages) {
    const answer = await other.goto(BASE + address);
    assert.equal(answer.status(), 200, address);
    await other.locator('h1').first().waitFor({state: 'attached', timeout: 10_000});
    assert.notEqual(await other.textContent('h1'), 'This page is not on this device', address);
  }
  report.pages = pages.length;
  ok(`every page of the course opens without a connection, ${pages.length} of them`);

  // A lesson compiles and runs its program from the saved copy: the frame, TinyCC and xv6.
  await other.goto(BASE + LESSON);
  await other.locator('[data-choices] input').first().check();
  await other.locator('button[data-next=run]').click();
  const ran = Date.now();
  await other.locator('[data-step=run] [data-run]').click();
  await other.waitForFunction(() => (document.querySelector('[data-output]')?.textContent ?? '').trim().length > 0, null, {timeout: 4 * MINUTE});
  report.runMs = Date.now() - ran;
  report.output = (await other.textContent('[data-output]')).trim();
  const frame = await other.evaluate(() => document.querySelector('iframe[src*="runtime/v0.0.11/frame.html"]')?.src ?? null);
  assert.ok(frame, 'the runtime frame is on the page');
  await other.screenshot({path: path.join(SHOTS, 'offline-3-lesson.png')});
  ok(`lesson ${LESSON} compiles and runs its program from the saved copy: ${JSON.stringify(report.output)}`);

  // Settings says so, without a connection.
  await settings(other);
  await says(other, /^Every lesson is saved on this device, with the files that run your programs\. You can use this course without a connection\.$/);
  await other.screenshot({path: path.join(SHOTS, 'offline-4-settings.png')});
  ok('Settings says that the course is saved, without a connection');

  // Remove stops the machine and takes the copy away; the learner's work stays.
  await other.click('#course-offline [data-part=remove]');
  await other.click('#course-offline [data-part=confirm]');
  await says(other, /^The saved course was removed\./);
  assert.equal(await other.evaluate(async () => (await caches.keys()).filter(name => name.includes(':lessons-')).length), 0);
  ok('Remove stops the machine and takes the saved copy away');

  assert.deepEqual(errors, []);
  ok('no script errors');
  console.log('PASS offline', JSON.stringify(report));
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
  fs.rmSync(site, {recursive: true, force: true});
}
