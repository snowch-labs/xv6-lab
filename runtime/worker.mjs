// SPDX-License-Identifier: MIT
// The machine of the trial runtime: the xv6 kernel in the riscv-rust emulator, and TCC,
// which compiles the learner's C program in the browser. frame.mjs passes the course's
// requests here, one at a time, and `stop` at once.
//
// A run should not wait for xv6 to start. So a machine is started ahead, while the learner
// reads: xv6 boots, its shell types `workbench`, and the machine stops at the kernel's
// exec(), before exec reads the program from the disk. At Run, the disk with the learner's
// program takes the place of the old disk, and the machine goes on. Nothing of the program
// file was read before that point, and the program file always has the same size and the same
// blocks on the disk, so xv6 sees only the new program. The page checks this for every
// program: if any other block of the disk differs, the machine starts from the beginning.
// After each run the machine is thrown away and the next one starts.
// A stop during a boot ends the boot; the next request starts one again.
import init, {WasmRiscv} from './riscv_emu_rust_wasm.js';
import {buildExercise} from './workbench/build.js';
import {replaceGuestFile} from './workbench/filesystem.js';
import {readElf} from './workbench/elf.js';
import {buildKernel, compile as compileC, prepare as withHeaders} from './kernel-build.mjs';
import {addFile, stubs, explainPanic, symbolsOf, LAYOUT, readLayout, DISK_LAYOUT, readDiskLayout, processes, mappings} from './kernel-lab.mjs';
import {Host, GUEST, describe, hex, fromHex} from './network.mjs';

const FILES = {
  emulator: 'riscv_emu_rust_wasm_bg.wasm', compiler: 'tcc.wasm', kernel: 'kernel.bin', disk: 'fs.bin', user: 'user-base.bin', headers: 'headers.json',
};
const CHUNK = 200_000;                    // emulated cycles between two looks at the clock and the messages
const RUN = 20_000;                       // the same while a program runs: less output is lost if the emulator breaks
const PROMPT = '$ ';
let poisoned = false, zombieCall, symbols, assets, base, parked = null, parking = null, built = null, last = null, stopping = false, busy = false;

const pause = () => new Promise(done => setTimeout(done, 0));
// Every byte the console showed, zero bytes too: get_output() returns 0 also when there is none.
const text = vm => String.fromCharCode(...vm.take_output());
const refused = (code, error) => Object.assign(Error(error), {code});

async function load(progress) {
  const names = Object.keys(FILES), got = {};
  let done = 0;
  await Promise.all(names.map(async name => {
    const reply = await fetch(new URL(FILES[name], import.meta.url)).catch(() => null);
    if (!reply?.ok) throw refused('network', `${FILES[name]} did not arrive`);
    got[name] = new Uint8Array(await reply.arrayBuffer());
    progress(++done, names.length + 1);
  }));
  await init({module_or_path: got.emulator});
  progress(names.length + 1, names.length + 1);
  assets = {compiler: got.compiler, kernel: got.kernel, disk: got.disk, user: got.user, files: JSON.parse(new TextDecoder().decode(got.headers))};
  // The disk with the program file as every build makes it: same size, same blocks.
  base = replaceGuestFile(assets.disk, 'workbench', assets.user);
  symbols = readElf(assets.kernel).symbols;
}

// The blocks of a file, as filesystem.js reads them.
function fileBlocks(disk, name) {
  const view = new DataView(disk.buffer, disk.byteOffset), B = 1024, u32 = at => view.getUint32(at, true);
  const inode = n => u32(B + 24) * B + n * 64, blocks = n => {
    const at = inode(n), list = [];
    for (let i = 0; i < Math.ceil(u32(at + 8) / B); i++) list.push(i < 12 ? u32(at + 12 + i * 4) : u32(u32(at + 60) * B + (i - 12) * 4));
    return list;
  };
  const root = blocks(1);
  for (let i = 0; i < u32(inode(1) + 8); i += 16) {
    const at = root[Math.floor(i / B)] * B + (i % B), entry = new TextDecoder().decode(disk.subarray(at + 2, at + 16)).replace(/\0.*$/s, '');
    if (entry === name) return new Set(blocks(view.getUint16(at, true)));
  }
  return new Set();
}
// Whether a machine started with `before` may go on with `after`.
function onlyProgram(before, after) {
  const program = fileBlocks(after, 'workbench');
  for (let block = 0; block < after.length / 1024; block++) {
    if (program.has(block)) continue;
    for (let i = block * 1024; i < (block + 1) * 1024; i++) if (before[i] !== after[i]) return false;
  }
  return true;
}

// A machine stopped at exec() of the program, with what it showed so far.
async function park(disk, {wait = true} = {}) {
  const vm = WasmRiscv.new();
  vm.setup_program(new Uint8Array(assets.kernel));
  vm.setup_filesystem(new Uint8Array(disk));
  const error = new Uint8Array(1), exec = vm.get_address_of_symbol('exec', error);
  if (error[0]) throw refused('start', 'The kernel has no exec()');
  let out = '';
  for (let i = 0; !out.endsWith(PROMPT); i++) {
    if (i > 2000) throw refused('start', 'xv6 did not start');
    vm.run_cycles(CHUNK);
    out += text(vm);
    if (wait && i % 4 === 3) { await pause(); if (stopping) { vm.free(); throw refused('stopped', 'Stopped'); } }
  }
  for (const char of 'workbench\n') vm.put_input(char.charCodeAt(0));
  for (let i = 0; !vm.run_until_breakpoints(new BigUint64Array([exec]), CHUNK); i++) {
    if (i > 500) throw refused('start', 'The shell did not start the program');
    if (wait && i % 4 === 3) { await pause(); if (stopping) { vm.free(); throw refused('stopped', 'Stopped'); } }
  }
  text(vm);
  return {vm, disk};
}
function prepare() {
  parking ??= park(base).then(machine => { parked = machine; }, () => { parked = null; }).finally(() => { parking = null; });
  return parking;
}

// What the kernel knows about processes, read while the machine is in the kernel, where its
// page table maps the kernel's memory. struct proc: state at byte 24, pid at byte 56.
const PROC = {size: 360, count: 64, state: 24, pid: 56};
// The same for the process table that a lesson's run shows (kernel-lab.mjs reads it): the
// layout of struct proc in the course's own kernel, as kernel-lab.mjs's LAYOUT finds it.
const TABLE = {size: 360, state: 24, parent: 32, pid: 56, sz: 72, pagetable: 80, name: 344, nproc: 64};
const LIVE = new Set([1, 2, 3]), ZOMBIE = 4;  // SLEEPING, RUNNABLE, RUNNING; and ZOMBIE
function kernel(vm) {
  // The emulator finds only functions by name, so the kernel's own symbol table gives the rest.
  const at = name => { const found = symbols.get(name); if (!found) throw refused('start', `The kernel has no ${name}`); return BigInt(found.value); };
  const where = {exit: at('exit'), proc: at('proc'), cpus: at('cpus'), getpid: at('sys_getpid')};
  const word = address => { const flag = new Uint8Array(1), value = vm.load_doubleword(BigInt(address), flag); if (flag[0]) throw refused('failed', 'Kernel memory could not be read'); return Number(value & 0xffffffffn); };
  const current = () => vm.load_doubleword(where.cpus, new Uint8Array(1));
  // Where exit() calls sched(): the ending process is a zombie there, and it never comes back.
  // Found in the kernel's own code, as a call (jal, or auipc and jalr) whose target is sched().
  zombieCall ??= (() => {
    const half = a => Number((vm.load_doubleword(BigInt(a - a % 8), new Uint8Array(1)) >> BigInt(a % 8 * 8)) & 0xffffn);
    const word = a => (half(a) | half(a + 2) << 16) >>> 0, sched = Number(at('sched')), from = Number(where.exit);
    for (let a = from; a < from + 4096; a += 2) {
      const i = word(a), op = i & 0x7f, rd = i >> 7 & 31;
      if (op === 0x6f && rd === 1) {
        const imm = (i >> 31 ? -1 << 20 : 0) | (i & 0xff000) | (i >> 9 & 0x800) | (i >> 20 & 0x7fe);
        if (a + imm === sched) return BigInt(a);
      }
      if (op === 0x17 && rd === 1) {
        const j = word(a + 4);
        if ((j & 0x707f) === 0x67 && (j >> 7 & 31) === 1 && (j >> 15 & 31) === 1 && a + (i & ~0xfff) + (j >> 20) === sched) return BigInt(a + 4);
      }
    }
    throw refused('start', 'exit() of the kernel does not call sched()');
  })();
  return {
    exit: where.exit, zombie: zombieCall, getpid: where.getpid,
    // Every process in the table, as the inspector of a lab shows them.
    table: () => processes(address => vm.load_doubleword(BigInt(address), new Uint8Array(1)), Number(where.proc), TABLE),
    pid: () => word(current() + BigInt(PROC.pid)),
    state: () => word(current() + BigInt(PROC.state)),
    // Processes of the program: every live one but init (1) and the shell (2).
    live: () => { let n = 0; for (let i = 0; i < PROC.count; i++) { const p = where.proc + BigInt(i * PROC.size); if (LIVE.has(word(p + BigInt(PROC.state))) && word(p + BigInt(PROC.pid)) > 2) n++; } return n; },
  };
}

// Runs the built program on a parked machine. `limit` is in millions of emulated cycles, so
// a slow phone and a fast computer call the same program endless. A run ends when every
// process of the program has ended and the shell shows its prompt again.
async function run(limit = 60) {
  if (!built) throw refused('not-built', 'Build the program first');
  if (last?.build === built) return last.result;
  if (!parked) await prepare();
  let machine = parked;
  parked = null;
  if (!machine || !onlyProgram(machine.disk, built.disk)) { machine?.vm.free(); machine = await park(built.disk); }
  const {vm} = machine, start = performance.now(), k = kernel(vm), cycles = limit * 1e6;
  vm.setup_filesystem(new Uint8Array(built.disk));
  // The program's own process: the machine stands in its exec(). Its exit status is the run's.
  // A child may end with another status, which only the parent's wait() sees.
  const own = k.pid();
  let out = '', end, done = false, status = 0, spent = 0, rounds = 0, table;
  // getpid(): the first time that a process of the program calls it, the run keeps a snapshot of
  // the process table, so that a lesson can show the state of each process at that moment.
  // After the snapshot the machine no longer stops there, so that a program that calls getpid()
  // often runs as fast as before.
  let stops = new BigUint64Array([k.exit, k.zombie, k.getpid]);
  try {
    while (!end) {
      try {
        // The machine stops at the kernel's exit(), where a0 is the status, and where exit()
        // calls sched(), when the process is a zombie. The program has ended when a process
        // of it is a zombie there and no other process of it is alive. (At the entry of
        // exit() that is too early: another process may still be inside its own exit().)
        if (vm.run_until_breakpoints(stops, RUN) && k.pid() > 2) {
          if (vm.read_pc() === k.getpid) { table ??= k.table(); stops = new BigUint64Array([k.exit, k.zombie]); }
          else if (vm.read_pc() === k.exit) {
            if (k.pid() === own) status = Number(BigInt.asIntN(32, vm.read_register(10)));
          } else if (k.state() === ZOMBIE && k.live() === 0) done = true;
        }
      } catch (error) {
        if (!(error instanceof WebAssembly.RuntimeError)) throw error;
        // The emulator itself failed, as it does when a program returns from main. Its
        // WebAssembly is not safe to use after that, so frame.mjs starts a new worker.
        poisoned = true; end = {broke: true};
        try { out += text(vm); } catch {}
        break;
      }
      // The cycles that really ran: a stop at a breakpoint comes before RUN of them.
      spent += vm.last_cycles();
      rounds++;
      out += text(vm);
      if (done && out.includes(PROMPT)) end = {status};
      else if (out.length > 20000) end = {output: true};
      else if (spent > cycles) end = {timeout: true};
      else if (rounds % (CHUNK / RUN) === 0) { await pause(); if (stopping) end = {stopped: true}; }
    }
  } finally { if (!poisoned) vm.free(); }
  // The shell's prompt shows when the first process ends, and may stand between lines of
  // the processes that end later. It is the shell's, not the program's.
  const prompt = out.lastIndexOf(PROMPT);
  if (prompt >= 0 && (end.status !== undefined || end.timeout)) out = out.slice(0, prompt) + out.slice(prompt + PROMPT.length);
  // xv6 ends a process that breaks a rule, and says so: that process ends with exit status -1.
  // Each process that breaks one says so. Only the program's own process decides how the run
  // ended: when it broke a rule, that is the end. A child that broke one does not change the end
  // (an exit status, or a run that did not end by itself): `child` says how the first such child
  // was stopped (it ended with exit status -1, as with exit(-1)), so that the page can still call
  // it a crash. An instruction that the processor does not have (scause 2) is SIGILL, and a fault
  // on memory is SIGSEGV.
  const TRAP = /usertrap\(\): unexpected scause (0x[0-9a-f]+) pid=(\d+)\s+sepc=(0x[0-9a-f]+) stval=(0x[0-9a-f]+)\n?/g, traps = [...out.matchAll(TRAP)];
  const trap = traps.find(t => Number(t[2]) === Number(own));
  out = out.replace(TRAP, '');
  const signal = t => Number(t[1]) === 2 ? 4 : 11, child = !trap && traps[0];
  if (trap) end = {signal: signal(trap), scause: trap[1]};
  // A zero byte shows nowhere on a screen, so Output shows it as a sign.
  out = out.replaceAll('\0', '\u2400');
  const result = {out, end, regs: [], crash: trap ? {line: 0, address: Number(trap[3])} : null, ...(child && {child: {signal: signal(child), scause: child[1], address: Number(child[3])}}), ...(table && {processes: table}), ms: Math.round(performance.now() - start)};
  last = {build: built, result};
  if (!poisoned) prepare();
  return result;
}

async function build({source}) {
  built = null;
  try {
    const made = await buildExercise('user', String(source ?? ''), assets);
    built = {disk: made.disk};
    return {ok: true, code: [], labels: {}, messages: [], out: ''};
  } catch (error) {
    // TCC's messages name the file as user/workbench.c, sometimes with one user/ more.
    // Two of TCC's messages say a character that a beginner may not see, so they say it in
    // words. (The upstream build of TCC left them unfilled, with %c and %s in them.)
    const said = String(error?.message ?? error).replace(/'(?:%c|[^'])' expected \(got (?:"(?:%s|[^"]*)"|'(?:%s|[^']*)')\)/, 'a character is missing here').replace(/'<eof>'/, 'the end of the file').replace(/missing terminating (?:%c|["']) character/, 'missing terminating quotation mark').replace(/^(?:user\/)+workbench\.c/, 'workbench.c'), where = /^workbench\.c:(\d+)(?::\d+)?:\s*(?:(error|warning):\s*)?(.*)$/.exec(said);
    const stage = /symbol|slot|relocation/i.test(said) && !where ? 'link' : 'compile';
    return {ok: false, stage, out: said, messages: [{line: where ? Number(where[1]) : 0, kind: where?.[2] ?? 'error', text: where ? where[3] : said}]};
  }
}

// ---- Kernel labs ----------------------------------------------------------------------------
// A lab builds the learner's kernel, adds the lab's programs to a copy of the disk, boots, and
// types the lab's commands at the shell. The machine stays, so that the learner can type more.
// The machine's network card has a host at the other end of its wire (network.mjs), which
// answers what xv6 sends. A lab's command can also be a step of that host's (`netStep`).
let lab = null, labFiles = null, compilerModule = null;

async function loadLab() {
  if (labFiles) return;
  const get = async name => { const r = await fetch(new URL(name, import.meta.url)).catch(() => null); if (!r?.ok) throw refused('network', `${name} did not arrive`); return r; };
  const [sources, tar] = await Promise.all([get('kernel-sources.json').then(r => r.json()), get('kernel-objects.tar').then(r => r.arrayBuffer())]);
  // kernel-objects.tar: ustar, one object per entry.
  const bytes = new Uint8Array(tar), prebuilt = {};
  for (let at = 0; at + 512 <= bytes.length && bytes[at];) {
    const name = new TextDecoder().decode(bytes.subarray(at, at + 100)).replace(/\0.*$/s, '').replace(/^\.\//, '');
    const size = parseInt(new TextDecoder().decode(bytes.subarray(at + 124, at + 136)).replace(/\0.*$/s, '').trim() || '0', 8);
    if (name.endsWith('.o')) prebuilt[name] = bytes.slice(at + 512, at + 512 + size);
    at += 512 + Math.ceil(size / 512) * 512;
  }
  const objects = sources.Makefile.match(/^OBJS = \\\n([^]*?)\n\n/m)[1].match(/\$K\/(\w+)\.o/g).map(o => o.slice(3));
  labFiles = {original: {...assets.files, ...sources}, prebuilt, objects};
}

// A frame on the wire, as a lab's reply lists it: who sent it, what it is, its bytes, and what is
// wrong with it, also when xv6 sent it to someone other than the host.
const wire = (from, frame, host) => {
  const d = describe(frame), problems = [...d.problems, ...from === 'xv6' ? host.misdirected(frame) : []];
  const text = problems.length === d.problems.length ? d.text : `${d.text.replace(/ \(.*\)$/, '')} (${problems.join('; ')})`;
  return {from, text, kind: d.kind, problems, hex: hex(frame)};
};
// Gives the host each frame that xv6's card sent, and the card what the host answers. Each goes
// into machine.frames, the frames of the step that runs. The host answers between two runs of
// CHUNK cycles, as a wire with some delay would.
function pump(machine) {
  const {vm, host} = machine;
  for (let frame; (frame = vm.take_frame()).length;) {
    machine.frames.push(wire('xv6', frame, host));
    for (const answer of host.receive(frame)) { vm.put_frame(answer); machine.frames.push(wire('host', answer, host)); }
  }
}

// The machine's disk, as its writes left it. The emulator keeps the disk to itself, so for a lab that
// turns the power off and on (`reboot`), the machine stops at each call of the kernel's
// virtio_disk_rw(b, write), and a write's block goes into machine.disk as well: xv6 writes every
// block through it, and the buffer stays locked until the disk is done. The next boot starts from
// machine.disk. With machine.off (a number), that many more blocks may be written: the power goes off
// as the kernel starts the next write, which never reaches the disk. Returns true when it went off.
function runChunk(machine) {
  const {vm, keep} = machine;
  if (!keep) { vm.run_cycles(CHUNK); return false; }
  for (let left = CHUNK; left > 0;) {
    const stopped = vm.run_until_breakpoints(keep.stop, left);
    left -= vm.last_cycles();
    if (!stopped) return false;
    if (!(vm.read_register(11) & 0xffffffffn)) continue;   // a read
    if (machine.off === 0) return true;
    const flag = new Uint8Array(1), word = at => vm.load_doubleword(BigInt(at), flag);
    const b = Number(vm.read_register(10)), at = b + keep.blockno, block = Number((word(at - at % 8) >> BigInt(at % 8 * 8)) & 0xffffffffn), bytes = new Uint8Array(keep.size);
    for (let i = 0; i < keep.size; i += 8) new DataView(bytes.buffer).setBigUint64(i, word(b + keep.data + i), true);
    if (flag[0] || (block + 1) * keep.size > machine.disk.length) throw refused('failed', 'A block that the kernel wrote could not be read');
    machine.disk.set(bytes, block * keep.size);
    machine.writes++;
    if (machine.off) machine.off--;
  }
  return false;
}

// Runs the machine until the shell's prompt shows after `from` characters of output, the kernel
// panics, the limit (emulated cycles) is spent, the power goes off (runChunk), or `done(frames)`
// says that the step is done. Returns {out, end, frames}.
async function untilPrompt(machine, limit, done = null) {
  const start = machine.out.length;
  for (let spent = 0; ; spent += CHUNK) {
    const {vm} = machine;
    let off;
    try { off = runChunk(machine); } catch (error) {
      if (!(error instanceof WebAssembly.RuntimeError)) throw error;
      poisoned = true; machine.broken = true;
      return {out: machine.out.slice(start), end: {broke: true}, frames: machine.frames};
    }
    machine.out += text(vm);
    pump(machine);
    const out = machine.out.slice(start), frames = machine.frames;
    if (off) { machine.off = null; return {out, end: {off: true, writes: machine.writes}, frames}; }
    if (/panic: [^\n]*\n/.test(out)) { machine.broken = true; return {out, end: {panic: explainPanic(out, machine.symbols, machine.lines)}, frames}; }
    if (done) { if (done(frames)) return {out, end: {prompt: true, answered: true}, frames}; }
    else if (out.endsWith(PROMPT)) return {out: out.slice(0, -PROMPT.length), end: {prompt: true}, frames};
    if (spent > limit) return {out, end: done ? {prompt: true, answered: false} : {timeout: true}, frames};
    if (spent % (CHUNK * 4) === 0) { await pause(); if (stopping) return {out, end: {stopped: true}, frames}; }
  }
}

// `writes`: the kernel may write that many blocks to the disk, and the power goes off as it starts the
// next, if the command has not ended by then (a lab with a reboot).
async function typeLine(machine, line, limit, writes) {
  machine.frames = [];
  machine.writes = 0; machine.off = writes ?? null;
  for (const c of line + '\n') machine.vm.put_input(c.charCodeAt(0));
  const got = await untilPrompt(machine, limit);
  // The shell echoes what was typed: the transcript shows it once, as the command.
  if (got.out.startsWith(line + '\n')) got.out = got.out.slice(line.length + 1);
  return got;
}

// A step of the host's, which a lab's command can be instead of a line for the shell:
//   {ping: {id, seq, data}}   the host pings xv6, and the step ends at the matching reply;
//   {arp: {}}                 the host asks who has xv6's address, and the step ends at the reply;
//   {udp: {port, from, data}} the host sends a UDP datagram to xv6's port;
//   {frame: 'hex'}            the host sends these bytes as they are.
// Each may have `wait`: how long the step runs, in millions of cycles, at most (20 by default).
// The host first asks with ARP when it does not know xv6's hardware address. In the transcript
// the step's `command` says what the host did, and its `out` has one line per frame on the wire,
// "host: ..." or "xv6: ...", as network.mjs describes it, so that a lab's `expect` can check it.
// What xv6 printed meanwhile is in `console`.
async function netStep(machine, step, limit) {
  const {host, vm} = machine, kind = ['ping', 'arp', 'udp', 'frame'].find(k => k in step);
  if (!kind) throw refused('bad-step', 'A step of the host is ping, arp, udp or frame');
  const args = step[kind] === true ? {} : step[kind] ?? {};
  let sent, command, done = null;
  if (kind === 'ping') {
    sent = host.ping(args); command = `ping ${GUEST.ip}`;
    const seq = host.seq;
    done = frames => frames.some(f => f.from === 'xv6' && f.kind === 'echo-reply' && !f.problems.length && describe(fromHex(f.hex)).seq === seq && describe(fromHex(f.hex)).id === (args.id ?? 1));
  } else if (kind === 'arp') {
    sent = [host.arp()]; command = `arp ${GUEST.ip}`;
    done = frames => frames.some(f => f.from === 'xv6' && f.kind === 'arp-reply' && !f.problems.length && describe(fromHex(f.hex)).sip === GUEST.ip);
  } else if (kind === 'udp') {
    if (!Number.isInteger(args.port)) throw refused('bad-step', 'A udp step needs a port');
    sent = host.udp(args); command = `udp ${GUEST.ip}:${args.port} ${JSON.stringify(String(args.data ?? ''))}`;
  } else {
    sent = [fromHex(step.frame)]; command = `frame of ${sent[0].length} bytes`;
  }
  machine.frames = [];
  for (const frame of sent) { vm.put_frame(frame); machine.frames.push(wire('host', frame, host)); }
  const wait = Math.min(limit, (step.wait ?? 20) * 1e6);
  // A step that waits for no answer runs for all of `wait`, then says what was on the wire.
  const got = await untilPrompt(machine, wait, done ?? (() => false));
  if (!done && got.end.answered === false) got.end = {prompt: true};
  return {command, step, out: got.frames.map(f => `${f.from}: ${f.text}\n`).join(''), console: got.out, frames: got.frames, end: got.end};
}

// A reboot: the power goes off, and comes on again. The machine stops where it is, at the shell, after a
// panic or where the power went off, and the same kernel boots on its disk as its writes left it
// (runChunk). {reboot: {writes}}: this boot may write `writes` blocks, and the power goes off at the next.
// The step ends at the shell's prompt; its `out` is what the kernel printed as it started.
async function reboot(machine, step, limit) {
  const args = step.reboot === true ? {} : step.reboot ?? {};
  if (!poisoned) machine.vm.free();
  const vm = WasmRiscv.new();
  vm.setup_program(new Uint8Array(machine.image));
  vm.setup_filesystem(new Uint8Array(machine.disk));
  Object.assign(machine, {vm, broken: false, host: new Host(), frames: [], writes: 0, off: args.writes ?? null});
  const got = await untilPrompt(machine, limit);
  return {command: 'reboot', reboot: args, out: got.out, end: got.end, frames: []};
}
const isReboot = command => typeof command === 'object' && command !== null && 'reboot' in command;

async function labBuild({files = {}, programs = [], commands = [], limit = 600}) {
  await loadLab();
  lab?.vm.free(); lab = null;
  const all = {...labFiles.original, ...files}, kernelFiles = Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith('kernel/')));
  let built;
  try {
    built = await buildKernel({compiler: compilerModule ??= await WebAssembly.compile(assets.compiler), files: kernelFiles, original: labFiles.original, prebuilt: labFiles.prebuilt, objects: labFiles.objects});
  } catch (error) {
    return {ok: false, stage: 'kernel', out: error.message, messages: error.messages ?? [error.message]};
  }
  // The lab's programs, with the stubs of the learner's new system calls.
  let disk = new Uint8Array(assets.disk);
  for (const program of programs) {
    try {
      const extra = stubs({usys: all['user/usys.pl'], syscalls: all['kernel/syscall.h'], original: labFiles.original['user/usys.pl']});
      const made = await buildExercise('user', program.source + '\n' + extra, {...assets, files: all});
      disk = addFile(disk, program.name, made.elf);
    } catch (error) {
      // TCC names the program user/workbench.c, sometimes with one user/ more: it is the lab's program.
      const said = String(error.message ?? error).replace(/^(?:user\/)+workbench\.c/, `user/${program.name}.c`);
      return {ok: false, stage: 'program', program: program.name, out: said, messages: [said], compiled: built.compiled};
    }
  }
  const vm = WasmRiscv.new();
  vm.setup_program(new Uint8Array(built.image));
  vm.setup_filesystem(disk);
  const machine = {vm, out: '', image: built.image, symbols: symbolsOf(built.image), lines: built.lines, host: new Host(), frames: [], writes: 0, off: null}, start = performance.now();
  // For the inspector: struct proc as the learner's headers lay it out. Without it, the rest still works.
  try {
    const helper = {...kernelFiles, 'kernel/inspect-layout.c': LAYOUT};
    machine.layout = readLayout((await compileC(compilerModule ??= await WebAssembly.compile(assets.compiler), 'kernel/inspect-layout.c', withHeaders('kernel/inspect-layout.c', helper))).bytes);
  } catch { machine.layout = null; }
  // A lab that turns the power off and on keeps a copy of the disk (runChunk).
  if (commands.some(c => isReboot(c) || (typeof c === 'object' && c !== null && 'writes' in c))) {
    try {
      const helper = {...kernelFiles, 'kernel/disk-layout.c': DISK_LAYOUT};
      const layout = readDiskLayout((await compileC(compilerModule, 'kernel/disk-layout.c', withHeaders('kernel/disk-layout.c', helper))).bytes);
      const rw = machine.symbols.find(s => s.name === 'virtio_disk_rw');
      if (!rw) throw Error('no virtio_disk_rw');
      machine.keep = {...layout, stop: new BigUint64Array([BigInt(rw.value)])};
      machine.disk = new Uint8Array(disk);
    } catch (error) { vm.free(); throw refused('no-disk', `The disk cannot be kept for a reboot: ${error.message}`); }
  }
  const boot = await untilPrompt(machine, limit * 1e6);
  const transcript = [];
  // A command may end with a panic, or with the power going off, when a reboot comes next.
  if (boot.end.prompt) for (const [i, command] of commands.entries()) {
    const got = typeof command === 'string' ? {command, ...await typeLine(machine, command, limit * 1e6)}
      : isReboot(command) ? await reboot(machine, command, limit * 1e6)
      : 'line' in command ? {command: command.line, writes: command.writes, ...await typeLine(machine, command.line, limit * 1e6, command.writes)}
      : await netStep(machine, command, limit * 1e6);
    transcript.push(got);
    if (!got.end.prompt && !((got.end.panic || got.end.off) && isReboot(commands[i + 1]) && !poisoned)) break;
  }
  const last = transcript.at(-1)?.end ?? boot.end;
  if (last.prompt) lab = machine; else if (!poisoned) machine.vm.free();
  return {ok: true, compiled: built.compiled, warnings: built.messages, boot, transcript, ms: Math.round(performance.now() - start)};
}

async function labType({line = '', limit = 600}) {
  if (!lab) throw refused('not-booted', 'Build and boot the kernel first');
  const got = await typeLine(lab, String(line), limit * 1e6);
  if (!got.end.prompt) { if (!poisoned) lab.vm.free(); lab = null; }
  return got;
}

// A step of the host's on the booted lab machine, as in a lab's commands: {step: {ping: {}}}.
async function labSend({step = {}, limit = 600}) {
  if (!lab) throw refused('not-booted', 'Build and boot the kernel first');
  const got = await netStep(lab, step, limit * 1e6);
  if (!got.end.prompt) { if (!poisoned) lab.vm.free(); lab = null; }
  return got;
}

// The inspector: the kernel's processes, and the page table of one of them. The machine first runs
// to the next acquire(), which only the kernel calls, so that the kernel's page table is in use.
async function labInspect({pid}) {
  if (!lab) throw refused('not-booted', 'Build and boot the kernel first');
  if (!lab.layout) throw refused('no-layout', 'The inspector cannot read struct proc in this kernel');
  const at = name => lab.symbols.find(s => s.name === name)?.value;
  const acquire = at('acquire'), table = at('proc');
  if (acquire === undefined || table === undefined) throw refused('no-symbol', 'The kernel has no acquire() or proc[]');
  if (!lab.vm.run_until_breakpoints(new BigUint64Array([BigInt(acquire)]), 50_000_000)) throw refused('busy', 'The kernel did not come to a place where it can be read');
  lab.out += text(lab.vm);
  const read = address => { const error = new Uint8Array(1), value = lab.vm.load_doubleword(BigInt(address), error); if (error[0]) throw refused('unreadable', `Address 0x${address.toString(16)} could not be read`); return value; };
  const list = processes(read, table, lab.layout);
  if (pid === undefined) return {processes: list};
  const one = list.find(p => p.pid === pid);
  if (!one) throw refused('no-process', `There is no process ${pid}`);
  return {processes: list, pid, mappings: mappings(read, one.pagetable)};
}

const commands = {
  lab: labBuild,
  type: labType,
  send: labSend,
  inspect: labInspect,
  async start(data, progress) {
    if (!assets) await load(progress);
    await prepare();
    return {load: 0};
  },
  build,
  run: () => run(),  // The course's limit is in milliseconds; this runtime counts emulated cycles.
  async trials({trials = [{}]}) {
    const results = [];
    for (const trial of trials) results.push(Object.keys(trial).length ? {...await run(), changed: 0} : await run());
    return results;
  },
  usage: () => ({total: {files: 0, bytes: 0}}),
};

let queue = Promise.resolve();
onmessage = ({data: {id, name, data}}) => {
  if (name === 'stop' || name === 'interrupt') { const was = busy; if (was) stopping = true; postMessage({id, reply: {stopped: was, interrupted: was}}); return; }
  queue = queue.then(async () => {
    if (!commands[name]) return postMessage({id, error: 'Unknown command', code: 'unknown'});
    busy = true; stopping = false;
    try {
      if (name !== 'start' && !assets) await commands.start({}, () => {});
      const reply = await commands[name](data ?? {}, (done, all) => postMessage({id, part: done / all}));
      postMessage({id, reply, ...(poisoned && {restart: true})});
    } catch (error) {
      postMessage({id, error: String(error?.message ?? error), code: error?.code ?? (error instanceof WebAssembly.RuntimeError ? 'crash' : 'failed')});
    } finally { busy = false; stopping = false; }
  });
};
postMessage({event: 'ready'});
