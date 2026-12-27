// SPDX-License-Identifier: MIT
// node serve.mjs [--port N]: builds the site and serves it on this computer, at the address
// it has on GitHub Pages. tools/runtime-assets.sh makes the runtime's files first.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {build} from './build.mjs';

const {values: {port}} = parseArgs({options: {port: {type: 'string', default: '8347'}}});
const types = {'.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8'};
const COURSE = '/xv6-lab/', origin = `http://127.0.0.1:${port}`;
const site = fs.mkdtempSync(path.join(os.tmpdir(), 'xv6-site-'));
await build(site);
process.on('exit', () => fs.rmSync(site, {recursive: true, force: true}));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(0));

http.createServer((request, response) => {
  const send = (type, body) => response.writeHead(200, {'content-type': type, 'content-length': body.length, 'cache-control': 'no-cache'}).end(body);
  const name = decodeURIComponent(new URL(request.url, origin).pathname);
  if (name === '/') return response.writeHead(302, {location: COURSE}).end();
  const [prefix, folder] = [COURSE, site];
  let file = path.join(folder, name.slice(prefix.length));
  if (file.endsWith('/') || name === prefix) file = path.join(file, 'index.html');
  if (!name.startsWith(prefix) || !file.startsWith(folder + path.sep) || !fs.existsSync(file)) return response.writeHead(404).end('Not found');
  if (fs.statSync(file).isDirectory()) return response.writeHead(301, {location: name + '/'}).end();
  send(types[path.extname(file)] ?? 'application/octet-stream', fs.readFileSync(file));
}).listen(Number(port), '127.0.0.1', () => console.log(`${origin}${COURSE}`));
