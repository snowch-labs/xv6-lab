// SPDX-License-Identifier: MIT
// The trial runtime's frame. It speaks the frame protocol of the shared shell (runtime-frame.mjs
// in course-and-lab-shared): a course loads frame.html from the runtime's version folder in a
// same-origin frame and sends {type: 'connect'} with a MessagePort. Requests are {id, cmd, args},
// answers {id, ok: true, result} or {id, ok: false, code, error}, progress {id, progress: [done, all]},
// and events {event: 'crash'}. The machine itself runs in worker.mjs.
const version = new URL('./', import.meta.url).pathname.split('/').at(-2);
const FEATURES = ['c', 'xv6', 'kernel-lab', 'network', 'reboot'];
const ports = new Set();
let worker = null, ready = null, next = 0, program = null, fresh = false;
const waiting = new Map();
const emit = event => { for (const port of ports) port.postMessage(event); };

function spawn() {
  fresh = true;
  // The same version mark as this file, so that a browser never keeps an old worker.
  worker = new Worker(new URL('worker.mjs' + new URL(import.meta.url).search, import.meta.url), {type: 'module'});
  ready = new Promise((done, fail) => {
    worker.onmessage = ({data}) => {
      if (data.event === 'ready') return done();
      const asked = waiting.get(data.id);
      if (!asked) return;
      if (data.part !== undefined) return asked.progress?.(Math.round(data.part * 100), 100);
      waiting.delete(data.id);
      if ('error' in data) asked.no(Object.assign(Error(data.error), {code: data.code}));
      else asked.yes(data.reply);
      // The emulator broke during the run. The reply says so; the next request gets a new worker.
      if (data.restart) { worker.terminate(); worker = ready = null; }
    };
    worker.onerror = event => { event.preventDefault?.(); gone('The machine broke down.'); fail(Error('The machine did not load')); };
  });
}
// The worker has gone: every request that waits for it fails, and the course hears of it.
function gone(words) {
  worker?.terminate();
  worker = ready = null;
  for (const [id, asked] of waiting) { waiting.delete(id); asked.no(Object.assign(Error(words), {code: 'crash'})); }
  emit({event: 'crash', code: 'crash', error: words});
}
async function ask(name, data, progress) {
  if (!worker) spawn();
  await ready;
  return new Promise((yes, no) => { waiting.set(++next, {yes, no, progress}); worker.postMessage({id: next, name, data}); })
    .catch(error => { if (error.code === 'crash') gone(error.message); throw error; });
}

// A new worker has no program. The last one that was built is built again there.
async function again() {
  if (!worker) spawn();
  if (fresh && program) await ask('build', program);
  fresh = false;
}

const handlers = {
  hello: () => ({version, features: FEATURES, storage: false, saved: 'none'}),
  status: () => ({version, running: Boolean(worker)}),
  start: (args, progress) => ask('start', {}, progress),
  build: async args => { const reply = await ask('build', args); program = reply.ok ? args : null; fresh = false; return reply; },
  run: async args => { await again(); return ask('run', args); },
  trials: async args => { await again(); return ask('trials', args); },
  usage: () => ({total: {files: 0, bytes: 0}}),
  // Kernel labs: build the learner's kernel, boot it and type commands; then type more.
  lab: args => ask('lab', args),
  type: args => ask('type', args),
  // A step of the host at the other end of the network card's wire: ping, arp, udp or frame.
  send: args => ask('send', args),
  inspect: args => ask('inspect', args),
  interrupt: async () => worker ? ask('interrupt') : {interrupted: false},
  // Stop ends what runs. A machine with nothing to do is thrown away, so that its memory is free.
  async stop() {
    if (!worker) return {stopped: false};
    const {stopped} = await ask('stop');
    if (!stopped) { worker.terminate(); worker = ready = null; }
    return {stopped};
  },
};

function serve(port) {
  port.onmessage = async ({data}) => {
    const {id, cmd, args} = data || {};
    if (!Object.hasOwn(handlers, cmd)) return port.postMessage({id, ok: false, code: 'unknown', error: 'Unknown command'});
    try {
      port.postMessage({id, ok: true, result: await handlers[cmd](args || {}, (done, all) => port.postMessage({id, progress: [done, all]}))});
    } catch (error) {
      port.postMessage({id, ok: false, code: typeof error?.code === 'string' ? error.code : 'failed', error: String(error?.message || error), detail: null});
    }
  };
}
addEventListener('message', event => {
  if (event.origin !== location.origin || event.source !== parent || event.data?.type !== 'connect' || !event.ports?.[0]) return;
  ports.add(event.ports[0]);
  serve(event.ports[0]);
  event.ports[0].postMessage({id: 0, ok: true, result: {connected: true, version}});
});
if (parent !== window) parent.postMessage({type: 'runtime-frame-ready', version}, location.origin);
