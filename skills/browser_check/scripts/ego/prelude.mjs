// browser_check ego prelude — `browser-check run` (and `look`) puts this in front of every script it sends to ego-browser.
// It runs inside ego-browser's own Node runtime on the PC (top-level await works; taskSpace/listTaskSpaces/help are
// ego globals). The script after it uses `bc.*`. The line below is replaced with this run's settings.
const __bcCfg = /*__BC_CFG__*/ { windowScript: null, kit: {}, light: true, settleMs: 15000, url: null, guard: null, console: true, deadlineMs: 0 };
const __bcFs = await import('node:fs');
const __bcCp = await import('node:child_process');
// In ego's script host a script that has loaded a module and not yet talked to the browser never gets its timers
// back: `await sleep(200)` before the first browser call hung until the caller's limit (measured 2026-11-02, 0.6.1.13;
// with one browser call first it ran normally). This read-only round trip keeps a wait at the top of a script working.
try { await listTaskSpaces(); } catch { /* the script's own first browser call will report it */ }

// Every script runs in one long-lived Node process inside ego (same pid across runs, measured 2026-11-02), so killing
// the ego-browser client at a time limit did NOT stop it: it kept running and kept its space open. Since ego 0.6.6.28 it
// stops at once, still leaving its space open, and a call killed on a server does not reach the PC (measured 2026-12-30).
// A script therefore
// checks its own limit before every browser call and stops itself there; closing the space is never cut short.
const __bcT0 = Date.now();
let __bcClosing = false;
const __bcCheckDeadline = () => {
  if (__bcCfg.deadlineMs && !__bcClosing && Date.now() - __bcT0 > __bcCfg.deadlineMs) {
    throw Object.assign(new Error(`browser_check: this run passed its time limit (${__bcCfg.deadlineMs} ms) and stopped before its next browser call`), { code: 'BC_DEADLINE' });
  }
};
const __bcKey = (page) => (page.spaceId ?? '') + ':' + (page.label || 'p1');

// Commands a browser_check script must not send (each from a rule or a measurement): clearing cookies, cache or
// storage reaches the user's whole ego profile · closing the browser · window bounds/state (on 2026-10-21 a "minimize
// my space's window" call minimized the user's own window — the space's tab belongs to it) · Fetch interception
// (deadlocks in ego: the paused request waits on a page command queued behind it) · creating or closing targets
// outside ego's task-space API. Wrapped once per class (TaskSpace, Page, its keyboard and mouse): every method also
// checks the time limit, and an action whose receipt reports a new window hands it to bc.popups at once, so the write
// guard reaches it before anything else happens (measured 2026-11-02: a window a click opened had no guard).
const __bcDeny = /^(Storage\.|Network\.(clearBrowserCookies|clearBrowserCache|deleteCookies|setCookies?$|getCookies$|getAllCookies$)|Browser\.(close|setWindowBounds|crash|resetPermissions|grantPermissions|setDownloadBehavior)|Fetch\.|Target\.(closeTarget|createTarget|createBrowserContext|disposeBrowserContext)|Page\.(close|crash|setDownloadBehavior)|Debugger\.pause)/;
const __bcOpeners = new Set(['click', 'dblclick', 'press']);
const __bcWrap = (obj) => {
  const proto = obj && Object.getPrototypeOf(obj);
  if (!proto || proto === Object.prototype || proto.__bcWrapped) return;
  for (const name of Object.getOwnPropertyNames(proto)) {
    const d = Object.getOwnPropertyDescriptor(proto, name);
    if (name === 'constructor' || !d || typeof d.value !== 'function') continue;
    const orig = d.value;
    proto[name] = function (...args) {
      __bcCheckDeadline();
      if (name === 'cdp' && __bcDeny.test(String(args[0]))) throw new Error('browser_check refuses ' + args[0] + ' (SKILL.md §1)');
      const r = orig.apply(this, args);
      if (!__bcOpeners.has(name) || !r || typeof r.then !== 'function') return r;
      return r.then(async (rec) => { if (rec && rec.popups && rec.popups.length && bc.__task) await bc.popups(bc.__task); return rec; });
    };
  }
  proto.__bcWrapped = true;
};
const __bcWrapPage = (p) => { __bcWrap(p); try { __bcWrap(p.keyboard); __bcWrap(p.mouse); } catch { /* not a full page handle */ } };
// Each opened space is reported as one @@OUT BC_SPACE line: when a run hangs and the PC relay has to stop it, the relay
// closes exactly these spaces once ego answers again, instead of leaving one more space behind per retry (2026-11-17).
try { const __origTask = globalThis.taskSpace; if (typeof __origTask === 'function') globalThis.taskSpace = async (...a) => { const t = await __origTask(...a); try { console.log('@@OUT BC_SPACE ' + JSON.stringify(String((t && t.name) || a[0] || ''))); } catch { /* report only */ } __bcWrap(t); try { __bcWrapPage(t.page('p1')); } catch { /* no p1 */ } return t; }; } catch { /* read-only global — bc.run still wraps */ }

// In-page hooks, installed before the page's own scripts on every document (Page.addScriptToEvaluateOnNewDocument)
// and once into the current document. __bcInflight counts fetch/XHR still open inside the page,
// because counting CDP network events missed long requests and stayed above 0 (measured 2026-10-21).
// __bcGuard, when on, rejects non-GET fetch/XHR/sendBeacon and form submits unless the path is allowed.
const __bcHook = `(() => {
  const w = window; if (w.__bcHooked) return; w.__bcHooked = 1; w.__bcInflight = 0; w.__bcInflightWrite = 0;
  w.__bcGuard = w.__bcGuard || null;
  const safe = (m) => !m || /^(GET|HEAD|OPTIONS)$/i.test(m);
  const allowed = (u) => { const g = w.__bcGuard; if (!g) return true; try { const x = new URL(u, location.href); return g.allow.some((a) => x.pathname === a || x.pathname.startsWith(a.endsWith('/') ? a : a + '/') || x.href === a); } catch (e) { return false; } };
  const note = (kind, m, u) => { const g = w.__bcGuard; if (!g) return; const b = { kind, method: String(m || ''), url: String(u || '').slice(0, 200) }; g.blocked.push(b); try { console.info('[bc-guard] blocked ' + JSON.stringify(b)); } catch (e) { /* console replaced */ } };
  const of = w.fetch;
  if (of) w.fetch = function (input, init) {
    const m = (init && init.method) || (input && input.method) || 'GET'; const u = (input && input.url) || String(input);
    if (w.__bcGuard && !safe(m) && !allowed(u)) { note('fetch', m, u); return Promise.reject(new TypeError('bc-guard: blocked ' + m)); }
    const wr = !safe(m); w.__bcInflight++; if (wr) w.__bcInflightWrite++;
    return of.apply(this, arguments).finally(() => { w.__bcInflight--; if (wr) w.__bcInflightWrite--; });
  };
  const X = w.XMLHttpRequest && w.XMLHttpRequest.prototype;
  if (X) {
    const oo = X.open, os = X.send;
    X.open = function (m, u) { this.__bcM = m; this.__bcU = u; return oo.apply(this, arguments); };
    X.send = function () {
      if (w.__bcGuard && !safe(this.__bcM) && !allowed(this.__bcU)) { note('xhr', this.__bcM, this.__bcU); throw new TypeError('bc-guard: blocked ' + this.__bcM); }
      const wr = !safe(this.__bcM); w.__bcInflight++; if (wr) w.__bcInflightWrite++;
      let done = false; const end = () => { if (!done) { done = true; w.__bcInflight--; if (wr) w.__bcInflightWrite--; } };
      this.addEventListener('loadend', end); return os.apply(this, arguments);
    };
  }
  if (navigator.sendBeacon) { const ob = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = function (u, d) { if (w.__bcGuard && !allowed(u)) { note('beacon', 'POST', u); return false; } return ob(u, d); }; }
  document.addEventListener('submit', (e) => { const f = e.target; const m = (f && f.method) || 'GET'; if (w.__bcGuard && !safe(m) && !allowed(f.action)) { e.preventDefault(); e.stopImmediatePropagation(); note('form', m, f.action); } }, true);
})();`;

const bc = {
  /** The --url this run was given (or null). */
  url: __bcCfg.url,
  /** One line the runner keeps as data: @@OUT <tag> <json>. U+2028/U+2029 are written as \u escapes (JSON.parse gives the same value back) so no reader takes them for a line end. */
  out(tag, value) { console.log('@@OUT ' + tag + ' ' + JSON.stringify(value === undefined ? null : value).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')); },
  /** One image the runner saves as a file: @@IMG <name> <base64>. */
  img(name, buf) { console.log('@@IMG ' + String(name).replace(/[^\w.-]/g, '_') + ' ' + Buffer.from(buf).toString('base64')); },

  /**
   * Open (or resume) a task space, run fn({ task, page }), and always close the space afterwards — even when fn
   * throws (a dead script otherwise left the space open, measured 2026-10-21). Closing waits until the page has no
   * request in flight; if it never settles the space is left open and reported, never forced (cutting a token-refresh response can log a site out).
   */
  async run(name, fn, { prep = true } = {}) {
    const task = await taskSpace(name);
    const page = task.page('p1');
    __bcWrap(task); __bcWrapPage(page);
    __bcClosing = false; bc.__task = task; bc.__seen.add(__bcKey(page));
    let result; let error = null;
    try {
      if (prep) await bc.prep(page);
      if (__bcCfg.guard) bc.out('GUARD', await bc.guardWrites(page, { allow: __bcCfg.guard.allow || [] }));
      result = await fn({ task, page });
    } catch (e) { error = e; }
    __bcClosing = true;
    // What the guard refused — on a logged-in site this shows the token-refresh POST if it was not allowed
    // (a logged-in site fell to its login screen with the guard on, 2026-10-21; nothing reached the server, the login survived).
    if (__bcCfg.guard) {
      try {
        const rep = await bc.guardReport(page);
        for (const p of await bc.otherPages(task, page)) { const r = await bc.guardReport(p).catch(() => null); if (r && rep) rep.blocked.push(...r.blocked.map((b) => ({ ...b, page: p.label }))); }
        bc.out('GUARD_BLOCKED', rep);
      } catch { /* page gone */ }
    }
    const closed = await bc.finish(task, page);
    // `kind`, not `code`: the redactor masks any field named code (an OAuth code), and this one has to stay readable.
    if (error) { bc.out('RUN_ERROR', { kind: error.code || null, message: String(error.message || error).slice(0, 300) }); throw error; }
    return { result, closed };
  },

  /** The task's pages other than `page`. */
  async otherPages(task, page) { return (await task.pages()).filter((p) => p.label !== page.label); },

  /**
   * New windows of this task (a click on a target=_blank link, a window.open): each gets the same write guard, in-flight
   * counter and event record as the first page, and is settled before the space closes. bc.run's page actions call this
   * when their receipt reports a window; call it yourself after anything else that may open one. Returns the new ones as
   * [{ label, url, error? }]. Limit: the guard is installed when the window is noticed, so a request sent in the first
   * moments of its load goes out unblocked (measured 2026-11-02) — bc.beforeGuard names those afterwards.
   */
  async popups(task) {
    const found = [];
    let pages;
    try { pages = await task.pages(); } catch { return found; }
    for (const p of pages) {
      const key = __bcKey(p);
      if (bc.__seen.has(key)) continue;
      bc.__seen.add(key);
      __bcWrapPage(p);
      const item = { label: p.label };
      try {
        if (__bcCfg.guard) await bc.guardWrites(p, { allow: __bcCfg.guard.allow || [] });
        await bc.prep(p);
        if (bc.__watching) await bc.watch(p);
      } catch (e) { item.error = String(e && e.message || e).slice(0, 160); }
      try { item.url = await p.url(); } catch { /* still loading */ }
      found.push(item);
    }
    return found;
  },
  __seen: new Set(),
  __task: null,
  __watching: false,
  __console: {},
  __metrics: {},

  /** Hooks for in-flight counting (and the write guard), light colour scheme, extension UI detected. */
  async prep(page, { light = __bcCfg.light } = {}) {
    await page.cdp('Page.addScriptToEvaluateOnNewDocument', { source: __bcHook }, { timeout: 5000 });
    try { await page.evaluate(__bcHook); } catch { /* about:blank before the first navigation */ }
    if (light) await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] }, { timeout: 5000 });
    const viewport = await bc.fixViewport(page);
    return { light, viewport };
  },

  /**
   * A tab opened in a minimized ego window that was never shown has a 0x0 page (measured 2026-10-26: innerWidth 0,
   * windowState "minimized") — nothing paints, so screencast gets no frame and the page text is only "root". Such a
   * page gets its window's size (else 1280x800) through device metrics, the way --width does; the window itself is
   * not touched. A page that already has a size is left alone.
   */
  async fixViewport(page) {
    let size;
    try { size = await page.evaluate(() => [innerWidth, innerHeight]); } catch (e) { return { fixed: false, why: String(e && e.message || e).slice(0, 120) }; }
    if (size[0] > 0 && size[1] > 0) return { fixed: false, size };
    let width = 1280, height = 800;
    try {
      const w = await page.cdp('Browser.getWindowForTarget', {}, { timeout: 5000 }); const b = w && w.bounds;
      if (b && b.width > 200 && b.height > 200) { width = b.width; height = b.height; }
    } catch { /* default size */ }
    await page.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, { timeout: 5000 });
    bc.__metrics[__bcKey(page)] = { raw: { width, height, deviceScaleFactor: 1, mobile: false } };
    return { fixed: true, size, width, height };
  },

  /**
   * Give the page an exact CSS width. A desktop-style override is scaled by ego's page zoom: with zoom 110 %, asking for
   * 768 / 1024 / 1280 gave innerWidth 698 / 931 / 1164 — the wrong side of a breakpoint (measured 2026-11-02) — so the
   * size is corrected from what the page reports (then exact on all three). mobile: true is not scaled. Zoom is kept per
   * site, so call it again after a navigation that changes site. Undo with Emulation.clearDeviceMetricsOverride.
   */
  async setWidth(page, width, height = 844, { mobile = width < 768 } = {}) {
    const set = (w, h) => page.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mobile ? 3 : 1, mobile }, { timeout: 5000 });
    const read = async () => { await page.waitForTimeout(150); return page.evaluate(() => [innerWidth, innerHeight]); };
    await set(width, height);
    let got = await read();
    if (!mobile && got[0] > 0 && got[0] !== width) {
      const k = width / got[0];
      await set(Math.round(width * k), Math.round(height * k));
      got = await read();
    }
    bc.__metrics[__bcKey(page)] = { width, height, mobile };
    return { asked: width, width: got[0], height: got[1] };
  },

  /** Wait until no fetch/XHR is open and the resource count is stable for 5 checks 500 ms apart. */
  async settle(page, maxMs = __bcCfg.settleMs) {
    const t0 = Date.now(); let ok = 0; let lastN = -1; let s = null;
    while (Date.now() - t0 < maxMs) {
      try { s = await page.evaluate(() => ({ p: typeof window.__bcInflight === 'number' ? window.__bcInflight : null, w: typeof window.__bcInflightWrite === 'number' ? window.__bcInflightWrite : null, n: performance.getEntriesByType('resource').length, url: location.href })); }
      catch (e) { s = { p: null, err: String(e && e.message || e).slice(0, 120) }; }
      if (s.url === 'about:blank') return { settled: true, ms: Date.now() - t0, s };
      if (s.p === 0 && s.n === lastN) { if (++ok >= 5) return { settled: true, ms: Date.now() - t0, s }; } else ok = 0;
      lastN = s.n;
      await page.waitForTimeout(500);
    }
    return { settled: false, ms: Date.now() - t0, s };
  },

  /**
   * Dismiss a JavaScript dialog still open on any of these pages and report it (DIALOG_DISMISSED). An open dialog — a
   * "[session ended]" alert after a logout, a confirm a click raised — makes every page.evaluate fail at once, so settle
   * never read the page and the space was left open: 24 spaces in one evening (2026-11-17). Dismiss = cancel: a confirm
   * answers false, so what it asked about does not happen. bc.finish calls this first; `look` does the same per step.
   */
  async dismissDialogs(task, pages) {
    const found = [];
    for (const p of pages) {
      try {
        const inf = await p.info();
        if (!inf || !inf.dialog) continue;
        const d = typeof inf.dialog === 'object' ? inf.dialog : { message: inf.dialog };
        const item = { space: task.name, page: p.label, dialog: { type: d.type || null, message: String(d.message ?? '').slice(0, 200), url: d.url || null }, dismissed: await p.dismissDialog() };
        bc.out('DIALOG_DISMISSED', item); found.push(item);
      } catch { /* a page it cannot read — settle reports it */ }
    }
    return found;
  },

  /**
   * Close the task space only after the page settles; otherwise leave it open and say so.
   * A page that never settles with only read requests open (no POST/PUT/… in flight) is blanked first, then closed:
   * live pages keep a GET waiting forever — a long poll held open for the next event — so every space that looked at
   * one stayed open and piled up in ego (2026-10-26, six spaces). Cutting a GET changes nothing; an
   * open write (a token refresh, say) still leaves the space open, as before. Every window of the task is treated the
   * same way: closing the space closes them all, so a window a click opened must not be cut mid-write either (2026-11-02).
   */
  async finish(task, page) {
    __bcClosing = true;
    let pages = page ? [page] : [];
    try { await bc.popups(task); pages = page ? [page, ...(await bc.otherPages(task, page))] : await task.pages(); } catch { /* the first page alone */ }
    await bc.dismissDialogs(task, pages);
    const states =await Promise.all(pages.map(async (p) => ({ p, st: await bc.settle(p) })));
    let cut = null;
    for (const { p, st } of states) {
      if (!st.settled && st.s && st.s.w === 0) {
        try {
          // The last sample is up to 500 ms old — a write started since then must keep the space open (10-26 Codex review)
          const w = await p.evaluate(() => (typeof window.__bcInflightWrite === 'number' ? window.__bcInflightWrite : null));
          if (w !== 0) throw new Error(`write in flight (${w})`);
          await p.goto('about:blank');
          st.settled = true; cut = st.s;
        } catch (e) { st.cutError = String(e && e.message || e).slice(0, 120); }
      }
      if (!st.settled) { bc.out('LEFT_OPEN', { space: task.name, page: p.label, why: 'requests still in flight', state: st.s }); return { closed: false, settle: st }; }
    }
    await task.finish({ keep: [] });
    const ms = states.length ? Math.max(...states.map(({ st }) => st.ms || 0)) : 0;
    const settle = cut ? { ms, cut: 'read requests only', state: cut } : { ms };
    if (states.length > 1) settle.windows = states.length;
    return { closed: true, settle };
  },

  /**
   * A capture that also works while the ego window is minimized or closed with X:
   * 1. page.screenshot — works while minimized since ego 0.6.3.12 (0.1 s, measured 2026-11-21 on 0.6.3.17; before,
   *    chrome.dll refused it: "Cannot capture a screenshot while the window is minimized"), and since 0.6.6.28 also in
   *    a hidden window (every ego window closed with X — before, it timed out there);
   * 2. screencast — keeps painting while minimized; the frame after a short wait is used, because the first frame can
   *    be the one painted before the latest change (measured 2026-10-21) — see bc.__cast for frames ego no longer lets
   *    us ack;
   * 3. no frame after a timeout = every ego window was closed with X (ego hides them and stops painting): reopen the
   *    ego window and minimize it at once (2026-10-21), then screencast again. A refusal for another
   *    reason ("Cannot capture this page." — DRM content since 0.6.1.9) is not a window problem, so nothing is reopened.
   * fullPage on screencast: the page is resized to its own height for one frame (bc.__castFull).
   * The first try waits 3 s, not longer: a window that paints answers in under 2 s (0.06-1.9 s measured 2026-10-21), and
   * a hidden one never does — an 8 s wait made a capture in a window closed with X take 19 s.
   */
  async shot(page, name = 'shot', { fullPage = false, timeoutMs = 3000 } = {}) {
    const t0 = Date.now();
    try {
      const p = await bc.__guardTime(page.screenshot({ fullPage }), timeoutMs);
      const buf = __bcFs.readFileSync(p); try { __bcFs.unlinkSync(p); } catch { /* temp file */ }
      bc.img(name + '.png', buf); return { ok: true, via: 'screenshot', ms: Date.now() - t0 };
    } catch (e) {
      const why = String(e && e.message || e);
      // After a timeout, 1.5 s without a frame means nothing is painting. A minimized window does paint, only later: with
      // a second tab open its first frame took 1-1.6 s (measured 2026-11-02, 0.6.2.5), which 1.5 s sometimes missed.
      let frame = await bc.__cast(page, { waitMs: /minimized/i.test(why) ? 4000 : 1500 });
      let reopened = null, viewport, full;
      // A 0x0 page (a page this run opened itself, not through bc.run) paints once it has a size.
      if (!frame) { viewport = await bc.fixViewport(page); if (viewport.fixed) frame = await bc.__cast(page); }
      if (!frame && /timeout/i.test(why) && __bcCfg.windowScript) { reopened = bc.ensureWindow(); frame = await bc.__cast(page); }
      if (!frame) return { ok: false, ms: Date.now() - t0, why: why.slice(0, 160), reopened, viewport };
      if (fullPage) { full = await bc.__castFull(page); if (full.frame) frame = full.frame; delete full.frame; }
      bc.img(name + '.png', Buffer.from(frame, 'base64'));
      return { ok: true, via: 'screencast', ms: Date.now() - t0, firstTry: why.slice(0, 80), reopened, viewport: viewport && viewport.fixed ? viewport : undefined, fullPage: full };
    }
  },
  /**
   * The whole page on screencast, which only ever sends the viewport: make the viewport as tall as the document for one
   * frame (measured 2026-11-02 with a 5800 px page: the mark at its very bottom was in the frame, 0.9 s, window
   * minimized), then put the size back. Limits: 10000 CSS px (5000 at a mobile width — that frame is 3x larger), and a
   * page that scrolls inside its own panel does not grow, so only what the panel shows is captured.
   */
  async __castFull(page) {
    const k = __bcKey(page); const keep = bc.__metrics[k]; const mobile = !!(keep && keep.mobile);
    const max = mobile ? 5000 : 10000;
    const dim = () => page.evaluate(() => ({ w: innerWidth, h: innerHeight, sh: Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0) }));
    const d0 = await dim();
    if (d0.sh <= d0.h) return { frame: null, whole: true, note: 'the document fits the viewport; a panel that scrolls inside the page is not expanded' };
    try {
      await bc.setWidth(page, d0.w, Math.min(d0.sh, max), { mobile });
      let d1 = await dim();
      // Taller viewport, taller page (100vh sections): follow it once, no further.
      if (d1.sh > d1.h && d1.h < max) { await bc.setWidth(page, d0.w, Math.min(d1.sh, max), { mobile }); d1 = await dim(); }
      await page.waitForTimeout(300);
      const frame = await bc.__cast(page, { waitMs: 5000 });
      return { frame, whole: d1.sh <= d1.h, height: d1.h, pageHeight: d1.sh };
    } finally {
      // Put back exactly what was there: bc.setWidth's exact width, or the plain override bc.fixViewport set (not scaled).
      if (keep && keep.raw) { await page.cdp('Emulation.setDeviceMetricsOverride', keep.raw, { timeout: 5000 }).catch(() => {}); bc.__metrics[k] = keep; }
      else if (keep) await bc.setWidth(page, keep.width, keep.height, { mobile: keep.mobile }).catch(() => {});
      else { await page.cdp('Emulation.clearDeviceMetricsOverride', {}, { timeout: 5000 }).catch(() => {}); delete bc.__metrics[k]; }
    }
  },
  async __guardTime(p, ms) { let t; try { return await Promise.race([p, new Promise((_, j) => { t = setTimeout(() => j(new Error('timeout ' + ms + 'ms')), ms); })]); } finally { clearTimeout(t); } },
  /**
   * Screencast frames for bc.shot. ego 0.6.3.12 (changelog 2026-11-12) refuses any page.cdp params that carry a
   * sessionId (Target.* aside) so a command never runs in the wrong session — and Page.screencastFrameAck names its
   * frame with exactly that key, so frames can no longer be acked (measured 2026-11-21 on 0.6.3.17: "does not take
   * sessionId in params"; before this, the throw stopped the whole script). Without an ack Chromium sends one frame
   * and waits, and that frame can predate the latest paint (2026-10-21), so after settleMs the screencast is restarted
   * once and its first frame is used. Ack is tried once per run and dropped after the refusal.
   */
  async __cast(page, { waitMs = 3000, settleMs = 600 } = {}) {
    let last = null; let firstAt = 0; let frames = 0;
    const pull = async () => {
      for (const e of await bc.events(page, { keep: (x) => x.method !== 'Page.screencastFrame' })) if (e.method === 'Page.screencastFrame') {
        last = e.params.data; frames++; if (!firstAt) firstAt = Date.now();
        if (bc.__ackRefused) continue;
        try { await page.cdp('Page.screencastFrameAck', { sessionId: e.params.sessionId }, { timeout: 3000 }); }
        catch (err) { if (/does not take sessionId/i.test(String(err && err.message || err))) bc.__ackRefused = true; else throw err; }
      }
    };
    const start = () => page.cdp('Page.startScreencast', { format: 'png', everyNthFrame: 1 }, { timeout: 5000 });
    const stop = async () => { try { await page.cdp('Page.stopScreencast', {}, { timeout: 5000 }); } catch { /* page gone */ } };
    await start();
    try {
      const t0 = Date.now(); let restartedAt = 0; let before = 0;
      while (Date.now() - t0 < waitMs) {
        await pull();
        if (restartedAt) { if (frames > before || Date.now() - restartedAt >= settleMs * 2) break; }
        else if (firstAt && Date.now() - firstAt >= settleMs) {
          if (!bc.__ackRefused) break;
          await stop(); before = frames; await start(); restartedAt = Date.now();
        }
        await page.waitForTimeout(100);
      }
    } finally { await stop(); }
    return last;
  },

  /** Reopen ego's window and minimize it at once when every ego window was closed with X (PC helper script). */
  ensureWindow() {
    if (!__bcCfg.windowScript) return { ok: false, why: 'no window helper' };
    try {
      const out = __bcCp.execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', __bcCfg.windowScript, 'ensure'], { timeout: 20000, windowsHide: true, encoding: 'utf8' });
      return JSON.parse(out.trim().split(/\r?\n/).pop() || '{}');
    } catch (e) { return { ok: false, why: String(e && e.message || e).slice(0, 160) }; }
  },

  /**
   * Console, exceptions, log and network events. Call before the step you want to watch.
   * ego's SDK from v2.2 asks every page session to hide console messages and call stacks from CDP, because a page can
   * notice them and detect automation (browser-runtime.ts, enableEgoAutomation). With that on, a page throwing errors
   * reports console 0 and exceptions 0 and the guard loses its record across a move (measured 2026-11-02), so this
   * turns it off unless the run asked not to (--no-console): a checking tool that cannot see errors reports a false
   * clean bill. While off, the page can detect CDP. An older browser has no such domain and already reports everything.
   * A one-line probe then shows whether console messages really arrive; bc.problems says so instead of counting 0.
   */
  async watch(page, { console: wantConsole = __bcCfg.console } = {}) {
    const k = __bcKey(page);
    // Asked for either way, so --no-console means the same on a browser whose SDK leaves the hiding off (before v2.2).
    try { await page.cdp(wantConsole ? 'egoAutomated.disable' : 'egoAutomated.enable', {}, { timeout: 5000 }); } catch { /* older browser */ }
    for (const d of ['Runtime', 'Network', 'Log']) await page.cdp(d + '.enable', {}, { timeout: 5000 });
    await bc.events(page);
    bc.__watching = true;
    bc.__console[k] = wantConsole ? await bc.__probeConsole(page) : 'hidden';
    return true;
  },
  /** 'on' when a console line written now reaches the event record, 'blind' when it does not. */
  async __probeConsole(page) {
    const mark = '[bc-watch] ' + Math.random().toString(36).slice(2);
    try { await page.evaluate((m) => { console.debug(m); }, mark); } catch { return 'blind'; }
    const seen = (e) => e.method === 'Runtime.consoleAPICalled' && e.params && e.params.args && e.params.args[0] && e.params.args[0].value === mark;
    for (let i = 0; i < 10; i++) {
      await bc.events(page);
      if ((bc.__ev[__bcKey(page)] || []).some(seen)) return 'on';
      await page.waitForTimeout(50);
    }
    return 'blind';
  },
  /** Pull ego's event buffer (reading it empties it) and keep it per page so helpers can share it. */
  async events(page, { keep = () => true } = {}) {
    const got = await page.events();
    const k = __bcKey(page);
    bc.__ev[k] = bc.__ev[k] || [];
    for (const e of got) if (keep(e)) { bc.__ev[k].push(e); if (bc.__ev[k].length > 20000) bc.__ev[k].shift(); }
    return got;
  },
  __ev: {},
  /**
   * Only what matters: errors, failed or 4xx/5xx requests — browser-extension noise kept apart. consoleState: 'on' (the
   * counts can be trusted) · 'hidden' (--no-console) · 'blind' (console reporting is off in this ego) · 'not watched'.
   * Unless it is 'on', a console or exception count of 0 means "not known" and is null in summary.
   */
  async problems(page) {
    await bc.events(page);
    const k = __bcKey(page);
    const ev = bc.__ev[k] || [];
    const isExt = (u) => /^(chrome|moz)-extension:\/\//.test(String(u || ''));
    const reqUrl = {}; for (const e of ev) if (e.method === 'Network.requestWillBeSent') reqUrl[e.params.requestId] = e.params.request.url;
    const out = { console: [], exceptions: [], log: [], failed: [], http: [], ext: [] };
    for (const e of ev) {
      const p = e.params || {};
      if (e.method === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'assert')) {
        const u = p.stackTrace && p.stackTrace.callFrames && p.stackTrace.callFrames[0] && p.stackTrace.callFrames[0].url;
        const item = { type: p.type, text: (p.args || []).map((a) => a.value ?? a.description ?? a.type).join(' ').slice(0, 300), url: u || '' };
        (isExt(u) ? out.ext : out.console).push(item);
      } else if (e.method === 'Runtime.exceptionThrown') {
        const d = p.exceptionDetails || {}; const u = d.url || (d.stackTrace && d.stackTrace.callFrames && d.stackTrace.callFrames[0] && d.stackTrace.callFrames[0].url) || '';
        const item = { text: String((d.exception && d.exception.description) || d.text || '').slice(0, 300), url: u };
        (isExt(u) ? out.ext : out.exceptions).push(item);
      } else if (e.method === 'Log.entryAdded' && p.entry && p.entry.level === 'error') {
        (isExt(p.entry.url) ? out.ext : out.log).push({ source: p.entry.source, text: String(p.entry.text).slice(0, 300), url: p.entry.url || '' });
      } else if (e.method === 'Network.loadingFailed' && !p.canceled) {
        out.failed.push({ url: String(reqUrl[p.requestId] || '').slice(0, 200), error: p.errorText, blockedReason: p.blockedReason || undefined });
      } else if (e.method === 'Network.responseReceived' && p.response && p.response.status >= 400) {
        out.http.push({ status: p.response.status, url: String(p.response.url).slice(0, 200), type: p.type });
      }
    }
    out.summary = { console: out.console.length, exceptions: out.exceptions.length, log: out.log.length, failed: out.failed.length, http: out.http.length, ext: out.ext.length };
    out.consoleState = bc.__console[k] || 'not watched';
    if (out.consoleState === 'hidden' || out.consoleState === 'blind') { out.summary.console = out.summary.console || null; out.summary.exceptions = out.summary.exceptions || null; }
    return out;
  },

  /**
   * What the page sent that could change something: every request other than GET/HEAD/OPTIONS seen since bc.watch,
   * with its response status (null = no answer yet), oldest first. `since` = an index from bc.mark(page) to see only
   * what one step sent. A click that saved or sent something shows up here.
   */
  async sent(page, { since = 0 } = {}) {
    await bc.events(page);
    const ev = (bc.__ev[__bcKey(page)] || []).slice(since);
    const list = []; const byId = {};
    for (const e of ev) {
      const p = e.params || {};
      if (e.method === 'Network.requestWillBeSent' && p.request && !/^(GET|HEAD|OPTIONS)$/i.test(p.request.method)) {
        const item = { method: p.request.method, url: String(p.request.url).slice(0, 200), type: p.type, status: null };
        list.push(item); byId[p.requestId] = item;
      } else if (e.method === 'Network.responseReceived' && byId[p.requestId]) byId[p.requestId].status = p.response.status;
      else if (e.method === 'Network.loadingFailed' && byId[p.requestId]) byId[p.requestId].status = 'failed: ' + (p.blockedReason || p.errorText);
    }
    return list;
  },
  /** A position in this page's event record, for bc.sent(page, { since }). */
  async mark(page) { await bc.events(page); return (bc.__ev[__bcKey(page)] || []).length; },

  /**
   * Opt-in write guard for this page: non-GET fetch/XHR/sendBeacon and form submits are refused in the page unless
   * their path is in `allow`. It self-tests first (a POST to a non-existent path must be refused) and throws
   * otherwise. Not covered: WebSocket messages, requests a service/shared worker sends itself, and top-level
   * navigations that POST without a form submit event. (Browser-level interception, the old transport-C guard,
   * deadlocks in ego: a request paused by Fetch waits on a page command queued behind it — measured 2026-10-21.)
   */
  async guardWrites(page, { allow = [] } = {}) {
    const set = `window.__bcGuard = { allow: ${JSON.stringify(allow)}, blocked: [] }; window.__bcGuardAt = performance.now();`;
    await page.cdp('Page.addScriptToEvaluateOnNewDocument', { source: set }, { timeout: 5000 });
    await page.cdp('Page.addScriptToEvaluateOnNewDocument', { source: __bcHook }, { timeout: 5000 });
    await page.evaluate(set + __bcHook);
    const r = await page.evaluate(async () => { try { await fetch('/__bc_guard_selftest', { method: 'POST', body: 'x' }); return 'sent'; } catch (e) { return String(e && e.message || e); } });
    if (!/bc-guard: blocked/.test(r)) throw Object.assign(new Error('guard-self-test failed: ' + r), { code: 'guard-self-test' });
    await page.evaluate(() => { const g = window.__bcGuard; if (g) g.blocked = g.blocked.filter((b) => !/__bc_guard_selftest/.test(b.url)); });
    return { selfTest: 'passed', allow };
  },
  /**
   * Requests that started in this document before the guard reached it, from the page's own timing record. A window a
   * click opens starts loading before it can be guarded: a POST it sent while loading reached the server and was on no
   * list (measured 2026-11-02). The record has no method, so these MAY have written; they cannot be undone, only told.
   */
  async beforeGuard(page) {
    return page.evaluate(() => (typeof window.__bcGuardAt !== 'number' ? [] : performance.getEntriesByType('resource')
      .filter((e) => ['fetch', 'xmlhttprequest', 'beacon'].includes(e.initiatorType) && e.startTime < window.__bcGuardAt)
      .map((e) => e.name.slice(0, 200))));
  },
  async guardReport(page) {
    const here = await page.evaluate(() => (window.__bcGuard ? { blocked: window.__bcGuard.blocked, allow: window.__bcGuard.allow } : null));
    // A page that moves to another document (a failed login refresh redirecting to /login) starts that document's list
    // empty — the console marks every block leaves are collected too, so what was refused survives the move (10-21).
    await bc.events(page);
    const seen = new Set(); const blocked = [];
    const add = (b) => { if (!b || /__bc_guard_selftest/.test(String(b.url))) return; const key = b.kind + ' ' + b.method + ' ' + b.url; if (!seen.has(key)) { seen.add(key); blocked.push(b); } };
    for (const e of bc.__ev[__bcKey(page)] || []) {
      if (e.method !== 'Runtime.consoleAPICalled') continue;
      const a = e.params && e.params.args && e.params.args[0];
      const s = a && typeof a.value === 'string' ? a.value : '';
      if (s.startsWith('[bc-guard] blocked ')) { try { add(JSON.parse(s.slice('[bc-guard] blocked '.length))); } catch { /* not ours */ } }
    }
    for (const b of (here && here.blocked) || []) add(b);
    if (!here && !blocked.length) return null;
    return { blocked, allow: here ? here.allow : null };
  },

  /** Run one of the plugin's in-page kits (scripts/kit/*.js), sent along with this script. */
  async kit(page, name) { return page.evaluate(bc.kitSource(name)); },
  /** A kit's source text — e.g. for first-load injection: page.cdp('Page.addScriptToEvaluateOnNewDocument', { source }).
   *  The runner sends only kits named as bc.kit(page, '<name>') or bc.kitSource(page, '<name>'). */
  kitSource(pageOrName, maybeName) {
    const name = maybeName === undefined ? pageOrName : maybeName;
    const src = __bcCfg.kit[name];
    if (!src) throw new Error('kit not sent: ' + name + " (write bc.kit(page, '" + name + "') or bc.kitSource(page, '" + name + "') in the script so the runner includes it)");
    return src;
  },
};
// ---- end of browser_check prelude; the user script follows ----
