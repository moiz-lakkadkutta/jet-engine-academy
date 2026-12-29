#!/usr/bin/env node
/* The golden journey (plan finish-2026-12-20, lane P2b): one learner's path through the course in Chromium.
     node tools/qa/golden-journey.mjs [--viewport 390|1280]       (QA_VIEWPORT works too; default 1280)
     node tools/qa/qa.mjs journey [--viewport 390|1280]           (both viewports when none is given)

   hub → module → ▶ Start unit → Watch step 1 → one Practise answer → the review queue, plus:
     - the prototype-key migration (a learner with only jet-lessons-practice keeps m1 and is counted)
     - progress kept after a reload mid-unit
     - Back from the unit to its module (the concept, #c=<unit>)
     - "N to review" changing after a Practise answer, and in a second open tab (the storage event)
     - the review sheet: one row per unit with skills due, each a link into the unit at #review
     - storage off: the §13 notice, and no count (hidden rather than wrong)
   Served over http from the repository root on a free local port, so every page shares one origin (as on GitHub
   Pages) and the storage event reaches the other tab. Fixtures: kit/course/fixtures/progress.js.

   UNIT (tools/qa/golden-journey-config.mjs) is the one constant that says where the unit lives: its built page,
   modules/NN/units/<unit>.html, and its Watch route.
   A step whose hook is not in the course yet prints
     PENDING [JOURNEY_HOOK_MISSING] <step> · <what is missing> · tried <selector> · waits for: <the lane that owns it>
   and the journey goes on by URL. Only the steps named in PENDING_OK (golden-journey-config.mjs) may be pending; any
   other missing hook is a FAIL. P2 is done when PENDING_OK is empty. Exit: 0 passed, 1 a failure, 3 no browser.
   On a failure the page's screenshot goes to QA_ARTIFACTS (or the OS temp folder).
   Last line: "golden journey <vp>: N passed, M failed, P pending". */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const QA = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(QA, '../..');
const require = createRequire(import.meta.url);
const J = require(path.join(ROOT, 'kit/course/course.js'));
const F = require(path.join(ROOT, 'kit/course/fixtures/progress.js'));

import { UNIT, PENDING_OK } from './golden-journey-config.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const VPS = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } };
const vpName = String(arg('viewport', process.env.QA_VIEWPORT || '1280'));
if (!VPS[vpName]) { console.error(`QA_BAD_ARG: --viewport ${vpName}. Fix: use --viewport 390 or --viewport 1280`); process.exit(2); }

let pw;
try { pw = await import(pathToFileURL(path.join(QA, 'node_modules/playwright/index.mjs')).href); }
catch (e) { console.error(`QA_NO_BROWSER: Playwright is not installed in tools/qa (${e.code || e.message}). Fix: cd tools/qa && npm ci && npx playwright install chromium-headless-shell chromium`); process.exit(3); }

/* ---------------------------------------------------------------- a static server on the repository root */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webm': 'audio/webm', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  const f = path.join(ROOT, path.normalize(p).replace(/^([/\\])+/, ''));
  if (!f.startsWith(ROOT + path.sep) && f !== ROOT) { r.writeHead(403); return r.end(); }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { r.writeHead(404); return r.end('not found'); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(f).pipe(r);
  });
});
await new Promise(res => server.listen(0, '127.0.0.1', res));
const ORIGIN = `http://127.0.0.1:${server.address().port}/`;
const url = p => ORIGIN + p;

let pass = 0, fail = 0, pending = 0;
const ok = (c, m, detail) => { if (c) { pass++; console.log('ok      ' + m); } else { fail++; console.log('FAIL    ' + m + (detail !== undefined ? '  · got ' + JSON.stringify(detail) : '')); } return c; };
/* a missing hook: PENDING (printed, not gated) only while PENDING_OK names it; otherwise a FAIL */
const pend = (step, what, tried, fix) => {
  if (PENDING_OK[step]) { pending++; console.log(`PENDING [JOURNEY_HOOK_MISSING] ${step} · ${what} · tried ${tried} · waits for: ${PENDING_OK[step]}`); }
  else { fail++; console.log(`FAIL    [JOURNEY_HOOK_MISSING] ${step} · ${what} · tried ${tried} · fix: ${fix}`); }
};

const T0 = Date.UTC(2026, 11, 20, 9), DAY = F.DAY;
const browser = await pw.chromium.launch();
/* nothing from the network, in any context: the hub's visit counter would hold the page's load for 30 s when its site is silent, and count each test as a visit */
{ const make = browser.newContext.bind(browser); browser.newContext = async o => { const c = await make(o); await c.route(u => /^https?:/.test(u.href) && !u.href.startsWith(ORIGIN), r => r.abort()); return c; }; }
const ART = process.env.QA_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), 'golden-journey-'));
const shots = [];
const shot = async (pg, name) => { const f = path.join(ART, `journey-${vpName}-${name}.png`); try { await pg.screenshot({ path: f, fullPage: true }); shots.push(f); } catch (e) {} };

/* the hub's count: { n, text } (n null when no count shows) */
async function hubCount(pg) {
  const el = pg.locator('#review');
  if (!(await el.count())) return { n: null, text: '' };
  const text = (await el.innerText()).trim().replace(/\s+/g, ' ');
  const m = /^(\d+) to review$/.exec(text);
  return { n: m ? +m[1] : text === '✓ All caught up' ? 0 : NaN, text };
}
const seed = async (pg, storage) => {
  await pg.evaluate(s => { localStorage.clear(); for (const k of Object.keys(s)) localStorage.setItem(k, s[k]); }, storage);
};

try {
  const ctx = await browser.newContext({ viewport: VPS[vpName] });
  await ctx.clock.setFixedTime(T0);
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  const FX = F.fixtures(J, T0);

  /* 1. the hub, for a prototype learner: only jet-lessons-practice, m1 started; the migration runs on arrival */
  await pg.goto(url('index.html'));
  await seed(pg, FX.prototype.storage);
  await pg.reload();
  let c = await hubCount(pg);
  ok(c.n === 2, 'migration: the hub counts the prototype learner\'s due skills ("2 to review")', c.text);
  const st = await pg.evaluate(K => ({ skills: localStorage.getItem(K.skills), mark: localStorage.getItem(K.migrated), old: localStorage.getItem(K.practice) }), J.KEYS);
  ok(st.skills && JSON.parse(st.skills).skills['m1.euler'].unit === 'm1', 'migration: jet-course-skills holds m1.euler with its unit id');
  ok(st.mark && JSON.parse(st.mark).sig === J.fingerprint(st.old), 'migration: the marker matches the old text');
  ok(st.old === FX.prototype.storage[J.KEYS.practice], 'migration: jet-lessons-practice kept, unchanged');
  ok(await pg.locator('#primary .btn-primary').count() === 1 && (await pg.evaluate(() => { const e = document.getElementById('review'); return e ? e.parentElement.id : null; })) === 'primary', '"N to review" sits beside "Continue" in the primary slot');

  /* 2. the review queue: the sheet lists m1 and f1, each a link into its unit at #review */
  if (!(await pg.locator('button#review').count())) throw new Error('no "N to review" button to open the review sheet');
  await pg.click('#review');
  const sheet = pg.locator('#jrs');
  ok(await sheet.isVisible(), 'review sheet opens');
  ok(await pg.evaluate(() => document.activeElement && document.activeElement.id === 'jrs-h'), 'review sheet: focus on its heading');
  const rows = await sheet.locator('.jrs-row').evaluateAll(a => a.map(x => x.innerText.replace(/\s+/g, ' ').trim()));
  ok(rows.length === 2 && /^UNIT f1 /.test(rows[0]) && /^UNIT m1 One equation runs every fan 1 skill due$/.test(rows[1]), 'review sheet: one row per unit with skills due, in course order, with its count', rows);
  const startHref = await sheet.locator('#jrs-start').getAttribute('href').catch(() => null);
  ok(new RegExp('^' + J.REVIEW_PAGE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(#|$)').test(startHref || ''), 'review sheet: "Start review" leads to the spaced-review page (DESIGN.md §13)', startHref);
  await pg.keyboard.press('Escape');
  ok(!(await sheet.count()) && await pg.evaluate(() => document.activeElement && document.activeElement.id === 'review'), 'review sheet: Escape closes it and returns focus to "N to review"');

  /* 3. hub → module */
  const modLink = pg.locator(`a[data-course-to="${UNIT.module}"]`).first();
  if (await modLink.count()) { await modLink.click(); await pg.waitForLoadState(); ok(pg.url().startsWith(url(J.page(UNIT.module).path)), 'hub → module'); }
  else { pend('hub → module', `the hub has no link to chapter ${UNIT.module} (the page is not in the new course yet)`, `a[data-course-to="${UNIT.module}"]`, 'the module joins the course (JetCourse MIGRATED) in lane D2/P2a'); await pg.goto(url(J.page(UNIT.module).path + '#c=' + UNIT.id)); }

  /* 4. module → ▶ Start unit */
  await pg.waitForSelector(UNIT.card, { state: 'attached', timeout: 15000 }).catch(() => null);
  const start = pg.locator(UNIT.startUnit).first();
  if (await start.count()) {
    const card = (await pg.locator(UNIT.card).first().innerText()).replace(/\s+/g, ' ').trim();
    ok(/^↻ Review due · 1 skill Unit m1 · One equation runs every fan 1 skill to review today Review unit ›$/.test(card), 'concept card: chip, name, meta and button from kit/course (m1.euler due: "Review unit")', card);
    await start.scrollIntoViewIfNeeded(); await start.click(); await pg.waitForLoadState();
    ok(pg.url().startsWith(url(UNIT.page)), 'module → ▶ Start unit opens the unit');
  } else { pend('module → ▶ Start unit', 'the module\'s concept card has no unit button (DESIGN.md §13 concept card)', UNIT.startUnit, 'put the concept card back (modules/05-turbomachinery/src/40-ui.js unitCard)'); await pg.goto(url(UNIT.page)); }

  /* 5. Watch, step 1 */
  const [watch] = await Promise.all([ctx.waitForEvent('page', { timeout: 3000 }).catch(() => null), pg.click(UNIT.watch.open)]);
  const wp = watch || pg;
  await wp.waitForLoadState();
  await wp.waitForSelector(UNIT.watch.count, { timeout: 15000 }).catch(() => null);
  const count = (await wp.locator(UNIT.watch.count).innerText().catch(() => '')).trim();
  ok(/^1\s*\/\s*\d+$/.test(count), 'Watch opens at step 1', count);
  if (wp !== pg) await wp.close();
  else { await pg.goBack(); await pg.waitForLoadState(); }
  if (!pg.url().startsWith(url(UNIT.page))) await pg.goto(url(UNIT.page));

  /* 6. one Practise answer that masters m1.euler. Set up through the page's own API: the skill on its own, two clean
        answers in and every type of problem done, so the next clean answer masters it (due back tomorrow). */
  await pg.evaluate(() => {
    const id = 'm1.euler', S = window.JetSkills[id], kinds = new Set();
    for (let i = 0; i < 400; i++) { const P = S.gen(Math.random, { solo: true }); if (P.kind && P.kind !== 'one') kinds.add(P.kind); }
    Object.assign(window.JetPractice.skill(id), { stage: 2, streak: 2, mastered: false, box: -1, due: 0, seen: [...kinds], cleanK: [...kinds], owed: [], last: null });
    window.JetPractice.mark('m1.check');   // saves the state
  });
  await ctx.clock.setFixedTime(T0 + DAY + 3600e3);   // a day on: what was mastered today is due
  await pg.goto(url('index.html'));
  const before = await hubCount(pg);
  await ctx.clock.setFixedTime(T0);
  await pg.goto(url(UNIT.page + '#practise'));
  await pg.waitForSelector(UNIT.practise + ' input', { timeout: 15000 });
  /* where Practise opens: at the first mission not finished, by name. This learner has three right answers in m1.euler and has mastered or
     finished the skills before OPENS, so m1.euler's mission is done; then the learner picks m1.euler, to master it. The same rule is worked out
     here from the stored record, and once more on a page with a planted fault, which must open somewhere else */
  const OPENS = 'm1.derive', opened = p => p.evaluate(() => window.__practice && window.__practice.id);
  const due = await pg.evaluate(sel => { const S = JSON.parse(localStorage.getItem('jet-course-skills')).skills; return [...document.querySelectorAll(sel + ' .skillnav button[data-s]')].map(b => b.dataset.s).find(id => !(S[id] && (S[id].mastered || S[id].right >= 3))); }, UNIT.practise);
  const at = await opened(pg);
  ok(at === OPENS && due === OPENS, `Practise opens at ${OPENS}, the first mission not finished`, { opened: at, firstNotFinished: due });
  { const c = await browser.newContext({ viewport: VPS[vpName], storageState: await ctx.storageState() }), p = await c.newPage(); await c.clock.setFixedTime(T0); let put = 0;
    await c.route(u => u.href.split('#')[0] === url(UNIT.page), async r => { const h = await (await r.fetch()).text(); r.fulfill({ contentType: 'text/html; charset=utf-8', body: h.replace('ids.find(running)', () => { put++; return 'ids.filter(running).pop()'; }) }); });
    await p.goto(url(UNIT.page + '#practise')); await p.waitForSelector(UNIT.practise + ' input', { timeout: 15000 }); const wrong = await opened(p);
    ok(put === 1 && !!wrong && wrong !== OPENS, 'planted: a Practise that opens at the last open mission is seen', { put, opened: wrong }); await c.close(); }
  await pg.locator(UNIT.practise + ' .skillnav button[data-s="m1.euler"]').click();
  const item = await pg.evaluate(() => window.__practice && { id: window.__practice.id, stage: window.__practice.stage, ans: window.__practice.P.ans, multi: !!window.__practice.P.multi });
  ok(item && item.id === 'm1.euler' && item.stage === 2, 'Practise: m1.euler, on your own', item);
  if (item && item.multi) {
    const steps = await pg.evaluate(() => window.__practice.P.steps.map(s => s.v));
    const ins = pg.locator(UNIT.practise + ' input');
    for (let i = 0; i < await ins.count(); i++) await ins.nth(i).fill(String(+steps[i].toPrecision(6)));
  } else await pg.locator(UNIT.practise + ' form.final input').fill(String(+item.ans.toPrecision(6)));
  await pg.locator(UNIT.practise + ' form.final button').getByText('Check', { exact: true }).click();
  const sk = await pg.evaluate(() => window.JetPractice.skill('m1.euler'));
  ok(sk.mastered === true, 'Practise: one clean answer masters m1.euler', { streak: sk.streak, mastered: sk.mastered });
  await shot(pg, 'practise');

  /* 7. a reload mid-unit keeps the progress */
  await pg.reload();
  ok(await pg.evaluate(() => window.JetPractice.skill('m1.euler').mastered === true), 'reload mid-unit: m1.euler still mastered');

  /* 8. Back from the unit to its module */
  const back = pg.locator(UNIT.back).first();
  if (await back.count()) { await back.click(); await pg.waitForLoadState(); ok(/modules\/05-turbomachinery\/index\.html/.test(pg.url()) && /[#&]c=m1(&|$)/.test(new URL(pg.url()).hash), 'Back goes from the unit to its module, at the concept'); }
  else pend('unit → Back to module', 'the unit page has no course bar Back to its concept (DESIGN.md §13)', UNIT.back, 'lane P2a adds the unit course bar');

  /* 9. the hub again, a day on: "N to review" went up by the skill just mastered */
  await ctx.clock.setFixedTime(T0 + DAY + 3600e3);
  await pg.goto(url('index.html'));
  const after = await hubCount(pg);
  ok(Number.isInteger(before.n) && after.n === before.n + 1, '"N to review" changes after the Practise answer (+1, m1.euler mastered)', [before.text, after.text]);

  /* 10. two tabs: an answer elsewhere updates this hub's count without a reload (the storage event) */
  const pg2 = await ctx.newPage();
  await pg2.goto(url(UNIT.page));
  /* focus stays where the learner left it when the other tab's change redraws the hub (review of PR #55) */
  await pg.focus('#review');
  const storageSeen = () => pg.evaluate(() => { window.__st = window.__st || 0; if (!window.__stOn) { window.__stOn = 1; addEventListener('storage', () => { window.__st++; }); } return window.__st; });
  let seen = await storageSeen();
  await pg2.evaluate(() => { const s = window.JetPractice.skill('m1.euler'); s.due = Date.now() + 10 * 864e5; s.box = 2; s.tries++; window.JetPractice.mark('m1.check'); });
  await pg.waitForFunction(n => { const e = document.getElementById('review'); return e && e.innerText.trim().startsWith(n + ' '); }, after.n - 1, { timeout: 5000 }).catch(() => null);
  const tab = await hubCount(pg);
  ok(tab.n === after.n - 1, 'two tabs: the hub\'s count follows a review answered in the other tab', [after.text, tab.text]);
  ok(await pg.evaluate(() => document.activeElement && document.activeElement.id === 'review'), 'two tabs: focus stays on "N to review" when the other tab redraws it', await pg.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.tagName)));
  /* the sheet open, focus on Close: a change in the other tab redraws the sheet, and focus stays on Close */
  await pg.click('#review');
  await pg.locator('#jrs button', { hasText: 'Close' }).focus();
  seen = await storageSeen();
  await pg2.evaluate(() => { window.JetPractice.skill('m1.dh').tries++; window.JetPractice.mark('m1.check'); });
  await pg.waitForFunction(n => window.__st > n, seen, { timeout: 5000 }).catch(() => null);
  ok(await pg.evaluate(() => { const a = document.activeElement; return !!a && a.closest('#jrs') && a.textContent.trim() === 'Close'; }), 'two tabs: with the review sheet open, focus stays on Close when the other tab redraws it', await pg.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.textContent.trim().slice(0, 20))));
  ok(await pg.getAttribute('#review', 'aria-expanded') === 'true', 'two tabs: the redrawn "N to review" says the sheet is open (aria-expanded true)', await pg.getAttribute('#review', 'aria-expanded'));
  await pg.keyboard.press('Escape');
  ok(await pg.evaluate(() => document.activeElement && document.activeElement.id === 'review'), 'two tabs: after the redraw, Escape still returns focus to "N to review"');
  ok(await pg.getAttribute('#review', 'aria-expanded') === 'false', 'two tabs: after Escape, aria-expanded is false');
  await pg2.close();

  /* 10b. the review queue: "N to review" → the sheet → "Start review" → the spaced-review page, with an item */
  await pg.click('#review');
  await pg.click('#jrs-start');
  await pg.waitForLoadState();
  ok(pg.url().startsWith(url(J.REVIEW_PAGE)), 'review queue: "Start review" opens the spaced-review page');
  await pg.waitForSelector('#m input, #m .doneall', { timeout: 15000 }).catch(() => null);
  ok(await pg.locator('#m input').count() > 0, 'review queue: the review page shows a due skill to answer');
  await pg.goto(url('index.html'));

  /* 11. All caught up */
  await pg.evaluate(() => { const st = JSON.parse(localStorage.getItem('jet-course-skills')); for (const id of Object.keys(st.skills)) if (st.skills[id].mastered) st.skills[id].due = Date.now() + 5 * 864e5; localStorage.setItem('jet-course-skills', JSON.stringify(st)); const o = JSON.parse(localStorage.getItem('jet-lessons-practice')); for (const id of Object.keys(o.skills)) if (o.skills[id].mastered) o.skills[id].due = Date.now() + 5 * 864e5; localStorage.setItem('jet-lessons-practice', JSON.stringify(o)); });
  await pg.reload();
  c = await hubCount(pg);
  ok(c.n === 0 && c.text === '✓ All caught up', 'nothing due: "All caught up"', c.text);
  ok(!errs.length, 'no page errors', errs);
  if (fail) await shot(pg, 'end');
  await ctx.close();

  /* 12. storage off: the notice, and no count */
  const off = await browser.newContext({ viewport: VPS[vpName] });
  await off.addInitScript(() => { const no = () => { throw new DOMException('blocked', 'SecurityError'); }; Object.defineProperty(window, 'localStorage', { get: no, configurable: true }); });
  const po = await off.newPage(), errs2 = [];
  po.on('pageerror', e => errs2.push(e.message));
  await po.goto(url('index.html'));
  ok(await po.locator('#store-note').isVisible(), 'storage off: the hub shows "Your progress can\'t be saved in this browser…"');
  ok(!(await po.locator('#review').count()), 'storage off: no "N to review" (hidden rather than wrong)');
  await po.click('#store-note-x');
  ok(!(await po.locator('#store-note').isVisible()), 'storage off: the notice can be dismissed');
  ok(!errs2.length, 'storage off: no page errors', errs2);
  if (fail) await shot(po, 'storage-off');
  await off.close();

  /* 12b. Safari private mode: storage reads, every write throws, and the hub writes nothing before its check */
  const priv = await browser.newContext({ viewport: VPS[vpName] });
  await priv.addInitScript(() => { Storage.prototype.setItem = function () { throw new DOMException('quota', 'QuotaExceededError'); }; });
  const pp = await priv.newPage();
  await pp.goto(url('index.html'));
  ok(await pp.locator('#store-note').isVisible(), 'private mode (writes throw): the hub shows the storage notice');
  await priv.close();

  /* 13. a first visit: no count at all */
  const fresh = await browser.newContext({ viewport: VPS[vpName] }), pf = await fresh.newPage();
  await pf.goto(url('index.html'));
  ok(!(await pf.locator('#review').count()) && !(await pf.locator('#store-note').isVisible()), 'first visit: no count and no notice');
  await fresh.close();
} catch (e) {
  fail++; console.log('FAIL    the journey stopped: ' + (e && e.message ? e.message.split('\n')[0] : e));
} finally {
  await browser.close();
  server.close();
}
if (fail && shots.length) console.log('screenshots: ' + shots.join(', '));
console.log(`golden journey ${vpName}: ${pass} passed, ${fail} failed, ${pending} pending`);
process.exit(fail ? 1 : 0);   // a PENDING step named in PENDING_OK gates nothing; any other missing hook is already a FAIL
