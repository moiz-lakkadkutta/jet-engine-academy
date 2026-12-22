#!/usr/bin/env node
/* Node-only unit tests of the QA harness (no browser): the determinism shim (lib/clock.cjs), the loop probe
   (lib/probe.cjs) against fake windows, lessons.json, the QA_NO_BROWSER exit and the --as refusals. Run by tools/test.mjs. Prints "N passed, M failed". */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { installQaClock } = require('../lib/clock.cjs');
const { installLoopProbe } = require('../lib/probe.cjs');

let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) pass++; else { fail++; console.log(`FAIL  ${name}${info !== undefined ? '  ' + JSON.stringify(info) : ''}`); } };
const near = (a, b) => Math.abs(a - b) < 1e-9;

/* ---------- clock ---------- */
function fakeWin() { return { performance: { now: () => 123 }, Date, Math: {}, setTimeout, clearTimeout, setInterval, clearInterval }; }
{
  /* smooth scrolling is made instant: the behaviour option reaching the native call is 'auto' */
  const got = [];
  class El { scrollTo(o) { got.push(['el.scrollTo', o]); } scrollIntoView(o) { got.push(['el.into', o]); } scrollBy(x, y) { got.push(['el.by', x, y]); } }
  const w = Object.assign(fakeWin(), { Element: El, scrollTo(o) { got.push(['win.scrollTo', o]); } });
  installQaClock(w, {});
  const e = new El(); const opt = { left: 5, behavior: 'smooth' };
  e.scrollTo(opt); e.scrollIntoView({ block: 'center', behavior: 'smooth' }); e.scrollIntoView(true); e.scrollBy(3, 4); w.scrollTo({ top: 9, behavior: 'smooth' });
  ok('clock: el.scrollTo smooth becomes auto, other fields kept', got[0][1].behavior === 'auto' && got[0][1].left === 5, got[0]);
  ok('clock: the caller\'s options object is not changed', opt.behavior === 'smooth');
  ok('clock: scrollIntoView smooth becomes auto; boolean form untouched', got[1][1].behavior === 'auto' && got[1][1].block === 'center' && got[2][1] === true, got.slice(1, 3));
  ok('clock: scrollBy(x, y) passes through', got[3][1] === 3 && got[3][2] === 4, got[3]);
  ok('clock: window.scrollTo smooth becomes auto', got[4][1].behavior === 'auto', got[4]);
}
{
  const w = fakeWin(), c = installQaClock(w, { seed: 7 });
  const F = 1000 / 60;
  ok('clock: performance.now frozen at 0 before any step', w.performance.now() === 0);
  ok('clock: Date.now frozen at the epoch', w.Date.now() === Date.UTC(2026, 0, 15, 12, 0, 0));
  ok('clock: new Date() uses frozen time', new w.Date().getTime() === Date.UTC(2026, 0, 15, 12, 0, 0));
  ok('clock: new Date(x) still parses', new w.Date(0).getTime() === 0 && new w.Date(2020, 1, 3).getMonth() === 1);
  ok('clock: new Date() instanceof Date', new w.Date() instanceof Date);
  const seen = [];
  w.requestAnimationFrame(ts => seen.push(['a', ts]));
  const id = w.requestAnimationFrame(ts => seen.push(['b', ts]));
  w.cancelAnimationFrame(id);
  ok('clock: rAF does not run without a step', seen.length === 0 && c.pendingRaf === 1);
  c.stepSync(1);
  ok('clock: one step runs queued rAF once with the frame timestamp', seen.length === 1 && seen[0][0] === 'a' && near(seen[0][1], F), seen);
  ok('clock: cancelAnimationFrame removes the callback', !seen.some(s => s[0] === 'b'));
  ok('clock: one step advances exactly 16.67 ms', near(w.performance.now(), F) && c.frames === 1);
  let loops = 0; const loop = () => { loops++; w.requestAnimationFrame(loop); };
  w.requestAnimationFrame(loop);
  c.stepSync(10);
  ok('clock: a self-queuing loop runs once per step', loops === 10, loops);
  ok('clock: time after 11 steps is 11 frames', near(w.performance.now(), 11 * F));
  const fired = [];
  w.setTimeout(() => fired.push('t100'), 100);
  w.setTimeout(() => fired.push('t0'), 0);
  const iv = w.setInterval(() => fired.push('iv50'), 50);
  c.stepSync(1);
  ok('clock: setTimeout 0 fires on the next step', fired.join() === 't0', fired);
  c.stepSync(2);
  ok('clock: setTimeout 100 has not fired after 50 ms', !fired.includes('t100'));
  c.stepSync(3);
  ok('clock: setTimeout 100 fires once 100 ms of stepped time passed', fired.filter(f => f === 't100').length === 1, fired);
  ok('clock: setInterval 50 fired twice in 100 ms', fired.filter(f => f === 'iv50').length === 2, fired);
  w.clearInterval(iv); c.stepSync(10);
  ok('clock: clearInterval stops it', fired.filter(f => f === 'iv50').length === 2);
  ok('clock: timers fire before rAF in a frame', (() => { const o = []; w.requestAnimationFrame(() => o.push('raf')); w.setTimeout(() => o.push('tm'), 0); c.stepSync(1); return o.join() === 'tm,raf'; })());
  const r1 = [w.Math.random(), w.Math.random(), w.Math.random()];
  const w2 = fakeWin(); installQaClock(w2, { seed: 7 });
  const r2 = [w2.Math.random(), w2.Math.random(), w2.Math.random()];
  ok('clock: Math.random is seeded (same sequence on reinstall)', r1.join() === r2.join(), [r1, r2]);
  ok('clock: Math.random in [0,1) and varies', r1.every(x => x >= 0 && x < 1) && new Set(r1).size === 3);
  const w3 = fakeWin(); installQaClock(w3, { seed: 8 });
  ok('clock: another seed gives another sequence', w3.Math.random() !== r1[0]);
  const err = (() => { w.requestAnimationFrame(() => { throw new Error('boom'); }); let n = 0; w.requestAnimationFrame(() => n++); c.stepSync(1); return n; })();
  ok('clock: a throwing callback does not stop the others in its frame', err === 1 && c.errors.length === 1);
}
{
  const w = fakeWin(), c = installQaClock(w);
  let n = 0; const tick = () => { n++; w.requestAnimationFrame(tick); }; w.requestAnimationFrame(tick);
  await c.step(5);
  ok('clock: async step(5) runs 5 frames', n === 5 && c.frames === 5);
}

/* ---------- probe ---------- */
/* a fake browser frame scheduler: callbacks queued before a tick all run with that tick's timestamp */
function fakeBrowser() {
  let q = [], t = 0, seq = 0;
  const w = { requestAnimationFrame: cb => { q.push(cb); return ++seq; } };
  /* repeat: run this frame with the previous frame's timestamp (headless Chrome does this during load) */
  w.tick = repeat => { if (!repeat) t += 16; const run = q; q = []; for (const cb of run) cb(t); return run.length; };
  w.run = (n, every) => { for (let i = 0; i < n; i++) { if (every) every(i); w.tick(); } };
  return w;
}
function probeRun(setup, frames = 320, opts = {}) {
  const w = fakeBrowser(), p = installLoopProbe(w, { frames: 300, warm: 30, cap: 64, ...opts });
  setup(w); w.run(frames); return p.report();
}
{
  const clean = probeRun(w => { const loop = () => w.requestAnimationFrame(loop); w.requestAnimationFrame(loop); });
  ok('probe: one loop passes and records 300 frames', !clean.fail && clean.done && clean.frames === 300, clean);
  ok('probe: median frame time from timestamps', clean.medianFrameMs === 16, clean.medianFrameMs);
  const two = probeRun(w => { const a = () => w.requestAnimationFrame(a), b = () => w.requestAnimationFrame(b); w.requestAnimationFrame(a); w.requestAnimationFrame(b); });
  ok('probe: two distinct loops in one frame pass', !two.fail && two.steady === 2, two);
  const late = probeRun(w => { const a = () => w.requestAnimationFrame(a); w.requestAnimationFrame(a); let n = 0; const s = () => { if (++n === 60) { const b = () => w.requestAnimationFrame(b); w.requestAnimationFrame(b); } w.requestAnimationFrame(s); }; w.requestAnimationFrame(s); });
  ok('probe: a steady extra loop starting after the warm-up passes', !late.fail, late);
  /* module 07 before a5d3627: kick() from inside loop() while rafId is 0 queues `loop` a second time */
  const dup = probeRun(w => { let rafId = 0, n = 0; const kick = () => { if (!rafId) rafId = w.requestAnimationFrame(loop); }; function loop() { rafId = 0; if (++n === 10) kick(); rafId = w.requestAnimationFrame(loop); } kick(); });
  ok('probe: same function twice in one frame fails "dup"', dup.fail && dup.fail.kind === 'dup' && dup.fail.frame === 11, dup.fail);
  /* two independent chains of the same function: both requests are pending at once, every frame */
  const twin = probeRun(w => { const loop = () => w.requestAnimationFrame(loop); w.requestAnimationFrame(loop); w.requestAnimationFrame(loop); });
  ok('probe: two chains of one function fail "dup"', twin.fail && twin.fail.kind === 'dup' && twin.fail.frame === 1, twin.fail);
  /* one chain whose successive frames share a timestamp (module 01 in headless Chrome: two load frames both at
     t=49.998): each request is made inside the previous run, so the function is never pending twice */
  const rep = probeRun(w => { const loop = () => w.requestAnimationFrame(loop); w.requestAnimationFrame(loop); w.tick(); w.tick(true); w.tick(true); });
  ok('probe: one chain with a repeated frame timestamp passes', !rep.fail && rep.done, rep.fail);
  const fork = probeRun(w => { let f = 0; const loop = () => { f++; w.requestAnimationFrame(() => loop()); if (f >= 40) w.requestAnimationFrame(() => loop()); }; w.requestAnimationFrame(() => loop()); });
  ok('probe: closure fork after the warm-up fails "growth"', fork.fail && fork.fail.kind === 'growth' && fork.frames < 60, fork.fail);
  const fork0 = probeRun(w => { const loop = () => { w.requestAnimationFrame(() => loop()); w.requestAnimationFrame(() => loop()); }; w.requestAnimationFrame(() => loop()); });
  ok('probe: closure fork from the first frame fails "runaway"', fork0.fail && fork0.fail.kind === 'runaway' && fork0.frames < 10, fork0.fail);
  const lin = probeRun(w => { const a = () => w.requestAnimationFrame(a); w.requestAnimationFrame(a); let n = 0; const s = () => { n++; w.requestAnimationFrame(s); if (n > 40 && n < 45) w.requestAnimationFrame(() => { const k = () => w.requestAnimationFrame(() => k()); k(); }); }; w.requestAnimationFrame(s); });
  ok('probe: callbacks rising 3 frames in a row above steady fails "growth"', lin.fail && lin.fail.kind === 'growth', lin.fail);
  /* after a failure the wrapper drops callbacks, so a fork stops instead of hanging */
  const w = fakeBrowser(); installLoopProbe(w, {});
  const loop = () => { w.requestAnimationFrame(() => loop()); w.requestAnimationFrame(() => loop()); }; w.requestAnimationFrame(() => loop());
  let last = 0; for (let i = 0; i < 40; i++) last = w.tick();
  ok('probe: a failed page stops queuing frames', last === 0, last);
  const idle = probeRun(() => {});
  ok('probe: an idle page (no rAF) passes with 0 frames', !idle.fail && idle.frames === 0);
}

/* ---------- lesson pages (lessons.json): every entry resolves to a file, ids are unique ---------- */
{
  const { readFileSync, existsSync } = await import('node:fs');
  const L = JSON.parse(readFileSync(new URL('../lessons.json', import.meta.url), 'utf8'));
  const root = new URL('../../../', import.meta.url);
  const ids = L.pages.map(p => p.id);
  ok('lessons: ids are unique and start with lesson-', new Set(ids).size === ids.length && ids.every(i => /^lesson-/.test(i)), ids);
  for (const p of L.pages) {
    const dir = L.paths[p.at];
    ok(`lessons: ${p.id} resolves to a file (${dir}/${p.file})`, !!dir && existsSync(new URL(`${dir}/${p.file}`, root)));
    ok(`lessons: ${p.id} has a "first" view`, p.views && 'first' in p.views);
  }
}

/* ---------- no browser: a coded failure, never green ---------- */
{
  /* Playwright looks for its browsers in an empty folder, so tier 1 has no browser (or, without node_modules,
     no Playwright): either way it must exit 3 with QA_NO_BROWSER and the fix on the first stderr line */
  const { spawnSync } = await import('node:child_process');
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const empty = mkdtempSync(join(tmpdir(), 'qa-no-browser-'));
  const qa = fileURLToPath(new URL('../qa.mjs', import.meta.url));
  for (const cmd of [['tier1', '--page', 'all'], ['fetch-vendor']]) {
    const r = spawnSync(process.execPath, [qa, ...cmd], { env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: empty }, encoding: 'utf8', timeout: 60000 });
    const first = (r.stderr || '').split('\n')[0];
    ok(`no browser: ${cmd[0]} exits 3`, r.status === 3, { status: r.status, signal: r.signal });
    ok(`no browser: ${cmd[0]} names QA_NO_BROWSER and the fix on the first stderr line`, /^QA_NO_BROWSER: .+\. Fix: cd tools\/qa && npm ci && npx playwright install chromium-headless-shell chromium$/.test(first), first);
  }
  rmSync(empty, { recursive: true, force: true });
}

/* ---------- --as refuses a dirty harness or stray files (checked before the browser starts) ---------- */
{
  const { spawnSync, execFileSync } = await import('node:child_process');
  const { writeFileSync, rmSync, mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const qa = fileURLToPath(new URL('../qa.mjs', import.meta.url)), repo = fileURLToPath(new URL('../../../', import.meta.url));
  /* no browser for these runs: if a regression let --as through, tier 1 stops at QA_NO_BROWSER (exit 3) instead of running */
  const empty = mkdtempSync(join(tmpdir(), 'qa-as-no-browser-'));
  /* the outside-file case needs a clean tools/qa, or the tools/qa refusal comes first */
  const qaDirty = execFileSync('git', ['status', '--porcelain', '--', 'tools/qa'], { cwd: repo, encoding: 'utf8' }).trim() !== '';
  const cases = [
    ['an untracked file in tools/qa', new URL(`./.as-dirty-${process.pid}.tmp`, import.meta.url), /^qa: --as main: tools\/qa has uncommitted changes \(/],
    ...(qaDirty ? [] : [['an untracked file outside tools/qa', new URL(`../../../.as-stray-${process.pid}.tmp`, import.meta.url), /^qa: --as main: untracked files outside tools\/qa \(\.as-stray-/]])
  ];
  if (qaDirty) console.log('note: tools/qa has uncommitted changes, so the --as outside-file case is skipped this run');
  for (const [what, file, want] of cases) {
    const f = fileURLToPath(file);
    try {
      writeFileSync(f, 'qa unit test: --as must refuse while this file exists\n');
      const r = spawnSync(process.execPath, [qa, 'tier1', '--page', 'all', '--as', 'main'], { encoding: 'utf8', timeout: 60000, env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: empty } });
      const first = (r.stderr || '').split('\n')[0];
      ok(`--as refuses with ${what}: exits 1`, r.status === 1, { status: r.status, signal: r.signal });
      ok(`--as refuses with ${what}: says why on the first stderr line`, want.test(first), first);
    } finally { rmSync(f, { force: true }); }
  }
  rmSync(empty, { recursive: true, force: true });
}

console.log(`qa harness units: ${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
