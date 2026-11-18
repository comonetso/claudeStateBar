#!/usr/bin/env node
/*
 * browser_check ego relay — runs on the PC, in the user's own non-elevated logon session (Task Scheduler, RunLevel
 * Limited). Why it exists (measured 2026-10-21): ego lite has no network port (a Mojo pipe only) and refuses any
 * elevated caller — "ego lite closed the connection because ego-browser is running as administrator" — and an
 * administrator's SSH session on Windows is always elevated. So a server can reach the PC over SSH but cannot run
 * ego-browser there itself; it hands the script to this relay through entry.cmd instead.
 *
 * Listens on 127.0.0.1 only (random port, written to ./port). Every request needs the token in ./token.
 *   POST /run     body = the complete ego-browser script → { exit, ms, timedOut, stdout, stderr }
 *                 header x-bc-timeout = ms (default 300000, max 1800000)
 *   GET  /health  → { ok, version, pid, dir, ego: { bin, running } }
 * Before a run it starts ego (minimized) if ego is not running, so ego's own auto-start does not throw a window
 * onto the screen. At most 3 runs at a time; the rest wait. The log keeps time, ms, exit and sizes — never scripts.
 * A second copy exits at once if one already answers /health (the scheduler starts it every minute).
 *
 * Stalled ego (2026-10-25): ego stayed up and its windows answered, but one tab held the agent channel and every run,
 * even help(), timed out with no output for 2.5 h until ego was restarted by hand. So after STALL_RUNS timed-out runs
 * in a row the relay asks ego for its task-space list (a round trip of ~0.1 s on a healthy ego); if that fails too it
 * restarts ego (window.ps1 restart: polite close, force only if ego stays, profile kept) and does not restart again
 * within RESTART_GAP_MS. New runs wait while the probe runs. /health shows the state.
 *
 * Held as stalled (2026-11-17: one click hung ego at 19:12, callers kept opening new task spaces every few minutes for
 * 1.5 h and the PC froze): once a probe fails, new runs are refused at once (503, stalled: true) instead of each waiting
 * out its limit; ego is probed again every STALL_RECHECK_MS (restarted at most every RESTART_GAP_MS) and runs are
 * accepted again only after a probe answers. Then the task spaces those hung runs reported opening (prelude.mjs prints
 * them) are closed — a single slow run while ego answers closes nothing, since a later run may resume its space.
 * A run whose caller closes the connection is stopped here too, and counts as hung after PROBE_MS without output.
 */
import http from 'node:http';
import { spawn, execFile } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, appendFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { homedir } from 'node:os';

export const RELAY_VERSION = 3;
const DIR = dirname(fileURLToPath(import.meta.url));
const TOKEN_FILE = join(DIR, 'token');
const PORT_FILE = join(DIR, 'port');
const LOG_FILE = join(DIR, 'relay.log');
const MAX_BODY = 16 * 1024 * 1024;
const MAX_OUT = 96 * 1024 * 1024;
const MAX_PARALLEL = 3;
const STALL_RUNS = 3;                      // timed-out runs in a row before ego is probed
const PROBE_MS = 30000;
const RESTART_GAP_MS = 15 * 60 * 1000;     // at most one restart per 15 min, so a broken ego is not restarted in a loop
const PROBE_SCRIPT = "const s = await listTaskSpaces(); console.log('bc-probe ' + s.length);\n";
const STALL_RECHECK_MS = 60 * 1000;        // while ego is held as stalled, probe it again this often (the scheduler's own pace)
const STALLED_WHY = 'ego is not answering, so the PC relay refused this run without starting it (nothing was opened in ego). '
  + 'The relay is probing and restarting ego by itself; try again in a few minutes.';
const SPACE_LINE = /^@@OUT BC_SPACE (".*")\s*$/gm;   // printed by prelude.mjs each time a script opens a task space

const log = (m) => { try { appendFileSync(LOG_FILE, new Date().toISOString() + ' ' + m + '\n'); } catch { /* disk */ } };

/** ego-browser.exe: $EGO_BROWSER, the link ego keeps to its active version, then the newest installed version. */
export function findEgoBrowser(env = process.env, home = homedir()) {
  const c = [];
  if (env.EGO_BROWSER) c.push(env.EGO_BROWSER);
  c.push(join(home, '.local', 'share', 'ego', 'active_version_dir', 'ego-browser.exe'));
  const app = join(env.ProgramFiles || 'C:\\Program Files', 'Citro Labs', 'ego lite', 'Application');
  try {
    const vers = readdirSync(app).filter((d) => /^\d+(\.\d+)+$/.test(d)).sort((a, b) => b.split('.').map(Number).reduce((r, n, i) => r || n - (a.split('.').map(Number)[i] || 0), 0));
    for (const v of vers) c.push(join(app, v, 'ego-browser.exe'));
  } catch { /* not installed there */ }
  return c.find((p) => { try { return existsSync(p) && statSync(p).isFile(); } catch { return false; } }) || null;
}

function egoRunning() {
  return new Promise((res) => execFile('tasklist.exe', ['/FI', 'IMAGENAME eq ego.exe', '/NH', '/FO', 'CSV'], { windowsHide: true, timeout: 5000 }, (e, out) => res(!e && /"ego\.exe"/i.test(String(out)))));
}
function windowPs(action, ms) {
  const t0 = Date.now();
  return new Promise((res) => execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(DIR, 'window.ps1'), action], { windowsHide: true, timeout: ms }, (e, out, errOut) => {
    const took = Date.now() - t0;
    try { res({ ...JSON.parse(String(out).trim().split(/\r?\n/).pop()), ms: took }); } catch {
      // Keep the reason itself: e.message starts with the whole command line, which used up the old 120-character cut
      // and hid why a restart failed (2026-11-17). PowerShell's own error text is on stderr.
      const why = e ? (String(errOut || '').trim() || String(e.message)).replace(/\s+/g, ' ').slice(0, 600) : 'no output';
      res({ ok: false, why, ms: took, killed: !!(e && e.killed) });
    }
  }));
}
const ensureWindow = () => windowPs('ensure', 25000);

function readToken() {
  if (!existsSync(TOKEN_FILE)) writeFileSync(TOKEN_FILE, randomBytes(24).toString('hex') + '\n', { mode: 0o600 });
  return readFileSync(TOKEN_FILE, 'utf8').trim();
}

async function alreadyRunning(token) {
  if (!existsSync(PORT_FILE)) return false;
  const port = Number(readFileSync(PORT_FILE, 'utf8').trim());
  if (!port) return false;
  return new Promise((res) => {
    const r = http.get({ host: '127.0.0.1', port, path: '/health', headers: { 'x-bc-token': token }, timeout: 2000 }, (resp) => { resp.resume(); res(resp.statusCode === 200); });
    r.on('error', () => res(false)); r.on('timeout', () => { r.destroy(); res(false); });
  });
}

let running = 0; const queue = [];
const slot = () => new Promise((res) => { if (running < MAX_PARALLEL) { running++; res(); } else queue.push(res); });
const free = () => { const n = queue.shift(); if (n) n(); else running--; };

/** Task-space names the script reported opening (prelude.mjs prints one @@OUT BC_SPACE line per taskSpace call). */
export function spacesIn(text) {
  const names = [];
  for (const m of String(text).matchAll(SPACE_LINE)) { try { const v = JSON.parse(m[1]); if (typeof v === 'string' && v) names.push(v); } catch { /* not ours */ } }
  return [...new Set(names)];
}

/**
 * Run one script. `signal` aborts it — the server closed the connection, so nobody will read the answer
 * (2026-11-17: a caller killed its own ssh at 19:14, the script kept running here and held ego).
 * Besides the output it reports `aborted`, `silentMs` (time since the last output) and `spaces` it opened.
 */
function runEgo(bin, body, timeoutMs, signal) {
  return new Promise((resolve) => {
    const t0 = Date.now(); let lastOut = 0;
    const child = spawn(bin, ['nodejs'], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = ''; let err = ''; let size = 0; let timedOut = false; let aborted = false;
    const cap = (d, which) => { lastOut = Date.now(); size += d.length; if (size > MAX_OUT) { child.kill(); return; } if (which === 'o') out += d; else err += d; };
    child.stdout.on('data', (d) => cap(d, 'o'));
    child.stderr.on('data', (d) => cap(d, 'e'));
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    const onAbort = () => { aborted = true; child.kill(); };
    if (signal) { if (signal.aborted) onAbort(); else signal.addEventListener('abort', onAbort, { once: true }); }
    const done = (o) => {
      clearTimeout(timer); if (signal) signal.removeEventListener('abort', onAbort);
      resolve({ ...o, aborted, silentMs: Date.now() - (lastOut || t0), spaces: spacesIn(out + '\n' + err) });
    };
    child.on('error', (e) => done({ exit: -1, ms: Date.now() - t0, timedOut, stdout: out, stderr: err + '\n[relay] spawn failed: ' + e.message }));
    child.on('close', (code) => done({ exit: code, ms: Date.now() - t0, timedOut, stdout: out, stderr: err }));
    child.stdin.end(body);
  });
}

let stallStreak = 0; let lastRestartAt = 0; let healing = null;
// Held as stalled (2026-11-17): once a probe fails, new runs are refused at once instead of each waiting out its limit
// and opening yet another task space in a hung ego — callers retried every few minutes and the spaces piled up.
let stalled = false; let stalledAt = 0; let recheck = null;
let hungSpaces = [];                  // spaces opened by the runs of the current streak of hung runs
const orphanSpaces = new Set();       // spaces hung runs left open once ego was held as stalled — closed when it answers

const cleanScript = (names) => `const want = new Set(${JSON.stringify(names)}); let n = 0;\n`
  + "for (const x of await listTaskSpaces()) { if (x && x.ownership !== 'user' && want.has(x.name)) { try { const t = await taskSpace(x.name); await t.finish({ keep: [] }); n++; } catch { } } }\n"
  + "console.log('bc-clean ' + n);\n";

async function probeEgo(bin) {
  const p = await runEgo(bin, Buffer.from(PROBE_SCRIPT), PROBE_MS);
  return { ok: !p.timedOut && p.exit === 0, text: `${p.timedOut ? 'timeout' : 'exit=' + p.exit} ms=${p.ms}` };
}
/** Close the spaces hung runs left behind: only names those runs reported themselves, never a user-owned space. */
async function cleanup(bin) {
  const names = [...orphanSpaces]; orphanSpaces.clear();
  if (!names.length) return;
  const r = await runEgo(bin, Buffer.from(cleanScript(names)), PROBE_MS);
  const m = /bc-clean (\d+)/.exec(r.stdout + '\n' + r.stderr);
  log(`cleanup ${names.length} spaces left by hung runs - closed ${m ? m[1] : '?'} ${r.timedOut ? 'TIMEOUT' : 'exit=' + r.exit}`);
}
function holdStalled(bin) {
  if (!stalled) { stalled = true; stalledAt = Date.now(); log('ego held as stalled - new runs are refused until it answers'); }
  for (const s of hungSpaces) orphanSpaces.add(s);
  hungSpaces = [];
  if (!recheck) recheck = setInterval(() => startHeal(bin), STALL_RECHECK_MS);
}
async function recover(bin) {
  const was = stalled; stalled = false; stallStreak = 0; hungSpaces = [];
  if (recheck) { clearInterval(recheck); recheck = null; }
  if (was) log(`ego answers again after ${Math.round((Date.now() - stalledAt) / 1000)}s - runs accepted again`);
  await cleanup(bin);
}
/** Probe ego after a streak of hung runs; restart it only when the probe fails too (a long script that hit its own limit is not a stall). */
async function heal(bin) {
  const streak = stallStreak;
  let p = await probeEgo(bin);
  if (p.ok) {
    if (stalled) { log(`heal probe ok ${p.text} - ego answers`); await recover(bin); }
    else { stallStreak = 0; hungSpaces = []; log(`heal probe ok ${p.text} after ${streak} timeouts - ego answers, no restart`); }
    return;
  }
  holdStalled(bin);
  const since = Date.now() - lastRestartAt;
  if (lastRestartAt && since < RESTART_GAP_MS) { log(`heal probe ${p.text} after ${streak} timeouts - restart skipped, last restart ${Math.round(since / 1000)}s ago`); return; }
  lastRestartAt = Date.now();
  const r = await windowPs('restart', 60000);
  log(`heal probe ${p.text} after ${streak} timeouts - restarted ego ok=${r.ok} stopped=${r.stopped ?? '-'} ms=${r.ms}${r.killed ? ' killed' : ''}${r.why ? ' why=' + r.why : ''}`);
  p = await probeEgo(bin);
  log(`heal probe after restart ${p.ok ? 'ok' : 'failed'} ${p.text}${p.ok ? '' : ` - still refusing runs, next probe in ${STALL_RECHECK_MS / 1000}s`}`);
  if (p.ok) await recover(bin);
}
function startHeal(bin) {
  if (healing) return;
  healing = heal(bin).catch((e) => log('heal failed ' + e.message)).finally(() => { healing = null; });
}
function noteRun(bin, r) {
  // A run its caller gave up on (connection closed) after PROBE_MS without output counts like a timeout: on 2026-11-17
  // most callers' own limits (40-150 s) cut their runs before the relay's 5 min, which slowed the streak down.
  const hung = r.timedOut || (r.aborted && r.silentMs >= PROBE_MS);
  if (!hung) { if (!stalled) { stallStreak = 0; hungSpaces = []; } return; }
  stallStreak++;
  if (stalled) { for (const s of r.spaces) orphanSpaces.add(s); return; }
  hungSpaces.push(...r.spaces);
  if (stallStreak >= STALL_RUNS) startHeal(bin);
}

async function main() {
  mkdirSync(DIR, { recursive: true });
  const token = readToken();
  if (await alreadyRunning(token)) process.exit(0);
  const server = http.createServer((req, res) => {
    const send = (code, obj) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
    if (req.headers['x-bc-token'] !== token) { send(403, { ok: false, why: 'bad token' }); req.resume(); return; }
    if (req.method === 'GET' && req.url === '/health') {
      egoRunning().then((up) => send(200, { ok: true, version: RELAY_VERSION, pid: process.pid, dir: DIR, ego: { bin: findEgoBrowser(), running: up },
        heal: { timeoutsInARow: stallStreak, healing: !!healing, lastRestart: lastRestartAt ? new Date(lastRestartAt).toISOString() : null,
          stalled, stalledSince: stalled ? new Date(stalledAt).toISOString() : null, spacesToClose: orphanSpaces.size } }));
      req.resume(); return;
    }
    if (req.method !== 'POST' || req.url !== '/run') { send(404, { ok: false, why: 'unknown' }); req.resume(); return; }
    const chunks = []; let n = 0;
    req.on('data', (d) => { n += d.length; if (n > MAX_BODY) { send(413, { ok: false, why: 'script too large' }); req.destroy(); } else chunks.push(d); });
    req.on('end', async () => {
      if (n > MAX_BODY) return;
      const timeoutMs = Math.min(Math.max(Number(req.headers['x-bc-timeout']) || 300000, 5000), 1800000);
      const bin = findEgoBrowser();
      if (!bin) { send(500, { ok: false, why: 'ego-browser.exe not found on this PC' }); return; }
      if (healing) await healing;
      const refuse = () => { log(`run refused in=${n} - ego held as stalled since ${new Date(stalledAt).toISOString()}`); send(503, { ok: false, stalled: true, why: STALLED_WHY }); };
      if (stalled) { refuse(); return; }
      await slot();
      if (stalled) { free(); refuse(); return; }   // it waited in the queue while ego was found stalled
      const ac = new AbortController();
      res.on('close', () => { if (!res.writableEnded) ac.abort(); });   // the caller is gone: stop its script here too
      try {
        let started = null;
        if (!(await egoRunning())) started = await ensureWindow();
        const r = await runEgo(bin, Buffer.concat(chunks), timeoutMs, ac.signal);
        log(`run exit=${r.exit} ms=${r.ms} in=${n} out=${r.stdout.length}${r.timedOut ? ' TIMEOUT' : ''}${r.aborted ? ` ABORTED caller-gone silent=${r.silentMs}` : ''}${started ? ' started-ego' : ''}`);
        noteRun(bin, r);
        if (!r.aborted) send(200, { ok: true, ...r, startedEgo: started });
      } catch (e) { log('run failed ' + e.message); if (!res.writableEnded) send(500, { ok: false, why: String(e.message).slice(0, 200) }); }
      finally { free(); }
    });
  });
  server.listen(0, '127.0.0.1', () => {
    const port = server.address().port;
    writeFileSync(PORT_FILE, String(port) + '\n');
    log(`listening 127.0.0.1:${port} pid=${process.pid} v${RELAY_VERSION}`);
  });
}

const norm = (p) => resolve(p).toLowerCase();
if (process.argv[1] && norm(fileURLToPath(import.meta.url)) === norm(process.argv[1])) main();
