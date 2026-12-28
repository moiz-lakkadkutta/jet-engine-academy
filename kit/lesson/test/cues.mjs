#!/usr/bin/env node
/* Browser test of the picture cue contract (player.js, the comment above cuePic): node kit/lesson/test/cues.mjs
   Serves the repo, opens fixture/watch.html (and m1, f1-1) in headless Chromium with ?mute, so the silent caption timer
   paces the sentences (at least 1.4 s each); the test waits on the caption's current sentence (#cap .s.on).
   Each part below opens a page of its own and shares nothing with the others, so SIDE of them run at once, in one browser: most of a
   part's time is waiting for the caption timer. A new check goes inside a part (or in a new one), never between two.
   Exits non-zero on any failure and prints "cues: N passed, M failed". */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs';
(await import('./units.mjs')).pick(process.argv.slice(2));   // it takes no unit: a name that is not registered is still refused

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = await new Promise(res => { const s = http.createServer((req, rsp) => {
  let f = path.join(ROOT, decodeURIComponent(req.url.split(/[?#]/)[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
  rsp.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(rsp);
}).listen(0, '127.0.0.1', () => res(s)); });
const BASE = `http://127.0.0.1:${srv.address().port}/`;
const FIX = 'kit/lesson/test/fixture/watch.html?mute';

let pass = 0, fail = 0;
const ok = (name, cond, info = '') => { if (cond) pass++; else { fail++; console.log(`FAIL ${name}${info ? ': ' + info : ''}`); } };
const browser = await chromium.launch({ headless: true });
/* part(run) keeps a part for the end of the file, where they start in this order. A part that throws fails on its own, with its line; the others go on */
const SIDE = 4, parts = [], part = run => parts.push({ run, line: new Error().stack.split('\n')[2].match(/:(\d+):\d+\)?$/)?.[1] });
try {

/* the default viewport follows the lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280 sets QA_VIEWPORT); a check that
   needs one size names it */
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 860 } }[process.env.QA_VIEWPORT || '1280'] || { width: 1280, height: 860 };
async function open(url, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: opts.width || VP.width, height: opts.height || VP.height }, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
  await ctx.route(u => !u.href.startsWith(BASE), r => /fonts\.(googleapis|gstatic)/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/css', body: '' }) : r.abort());
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(BASE + url); await page.waitForFunction(() => window.__lesson);
  return { page, ctx, errors };
}
const sentence = (page, n) => page.waitForFunction(n => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')) === n, n, { timeout: 15000 });
const step = page => page.$eval('#count', e => +e.textContent.split('/')[0]);
const shown = (page, sel) => page.$eval(`.pic svg ${sel}`, e => e.classList.contains('at'));
const settle = page => page.waitForTimeout(1000);   // past the 750 ms morph
const hasMorph = page => page.$$eval('.pic svg animate.lp-mo, .pic svg animateTransform.lp-mo', a => a.length);
const ariaEq = page => page.$eval('#eq', e => e.getAttribute('aria-label'));

/* (a) a data-at part is hidden before its sentence and shown at it */
part(async () => { const { page, ctx } = await open(FIX);
  await page.click('#play'); await sentence(page, 0);
  ok('a: cue1 hidden at sentence 0', !(await shown(page, '.cue1')));
  ok('a: cue2 hidden at sentence 0', !(await shown(page, '.cue2')));
  await sentence(page, 1);
  ok('a: cue1 shown at sentence 1', await shown(page, '.cue1'));
  ok('a: cue2 still hidden at sentence 1', !(await shown(page, '.cue2')));
  await sentence(page, 2);
  ok('a: cue2 shown at sentence 2', await shown(page, '.cue2'));
  /* (b) paused or unplayed shows every part */
  await page.click('#play');   // pause
  ok('b: paused step shows every part', await page.$$eval('.pic [data-at]', a => a.every(e => e.classList.contains('at'))));
  await ctx.close(); });
part(async () => { const { page, ctx } = await open(FIX);
  ok('b: unplayed step shows every part', await page.$$eval('.pic [data-at]', a => a.length > 0 && a.every(e => e.classList.contains('at'))));
  await ctx.close(); });

/* (c) Next from i to i+1 on the same stage morphs; (h) the clock runs after the step change */
part(async () => { const { page, ctx } = await open(FIX);
  await settle(page);
  const samples = page.evaluate(() => new Promise(res => {   // sample the arm's x2 (and the curve, dot) on every frame for 1 s from the click
    const out = [], t0 = performance.now();
    const f = () => { const s = document.querySelector('.pic svg'), l = s.querySelector('[data-k="arm"]'), c = s.querySelector('[data-k="dot"]');
      out.push({ x2: l.x2.animVal.value, cx: c.cx.animVal.value, vb: s.getAttribute('viewBox') }); if (performance.now() - t0 < 1000) requestAnimationFrame(f); else res(out); };
    document.querySelector('#next').click(); requestAnimationFrame(f); }));
  const s = await samples;
  ok('c: arm x2 passes strictly between 120 and 260', s.some(x => x.x2 > 120.5 && x.x2 < 259.5), JSON.stringify(s.map(x => x.x2).slice(0, 8)));
  ok('c: dot cx passes strictly between 120 and 260', s.some(x => x.cx > 120.5 && x.cx < 259.5));
  ok('c: the viewBox glides (more than two values)', new Set(s.map(x => x.vb)).size > 2);
  const end = await page.$eval('.pic svg [data-k="arm"]', l => [l.x2.animVal.value, l.getAttribute('x2')]);
  ok('c: arm x2 ends at 260', end[0] === 260 && end[1] === '260', String(end));
  ok('c: path d ends at the new d', await page.$eval('.pic svg [data-k="curve"]', p => p.getAttribute('d') === 'M20 160 Q140 100 260 160' && !p.querySelector('animate')));
  ok('c: the unmatched old part is gone', await page.$$eval('.pic .onlyA', a => a.length === 0));
  ok('c: the unmatched new part is there', await page.$$eval('.pic .onlyB', a => a.length === 1));
  ok('c: the morph cleaned up after itself', (await hasMorph(page)) === 0);
  ok('h: SMIL clock runs after a morph', await page.$eval('.pic svg', s => !s.animationsPaused()));
  await ctx.close(); });

/* (d) a jump of 2 (a step chip, then #step=) does not morph and renders the end state */
part(async () => { const { page, ctx } = await open(FIX);
  await page.click('.track button:nth-child(3)');
  ok('d: chip jump lands on step 3', (await step(page)) === 3);
  ok('d: chip jump does not morph', (await hasMorph(page)) === 0);
  ok('d: chip jump renders the end state', await page.$eval('.pic svg [data-k="arm"]', l => l.x2.animVal.value === 340));
  ok('d: chip jump keeps no ghost', await page.$$eval('.pic .onlyA', a => a.length === 0));
  await ctx.close(); });
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=3'));
  ok('d: #step=3 renders the end state', (await step(page)) === 3 && (await hasMorph(page)) === 0 && await page.$eval('.pic svg [data-k="arm"]', l => l.x2.animVal.value === 340));
  await page.click('.track button:nth-child(1)');   // back by 2: a cut
  ok('d: back by 2 does not morph', (await hasMorph(page)) === 0 && await page.$eval('.pic svg [data-k="arm"]', l => l.x2.animVal.value === 120));
  await ctx.close(); });

/* (e) morphed parts keep .at through sentence 0 of the new step; new cued parts still build */
part(async () => { const { page, ctx } = await open(FIX);
  await page.click('#play'); await sentence(page, 0);
  const lost = page.evaluate(() => new Promise(res => {   // watch the arm from the moment the new picture is in
    let seen = false; const mo = new MutationObserver(() => { const a = document.querySelector('.pic svg[aria-label="fixture rig B"] [data-k="arm"]'); if (a && !a.classList.contains('at')) seen = true; });
    mo.observe(document.querySelector('.pic'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    setTimeout(() => { mo.disconnect(); res(seen); }, 1200); }));
  await page.click('#next'); await sentence(page, 0);
  ok('e: the morphed arm (data-at=1) is shown at sentence 0', await shown(page, '[data-k="arm"]'));
  ok('e: a new cued part (cue1) is hidden at sentence 0', !(await shown(page, '.cue1')));
  ok('e: the arm never blinked out', !(await lost));
  await sentence(page, 1);
  ok('e: cue1 builds at sentence 1', await shown(page, '.cue1'));
  await ctx.close(); });

/* (f) reduced motion (round 4, S1: the contract changed from "the end state at once"): the build still follows the voice,
   sentence by sentence, but each part arrives at once (no fade, no growing arrow), nothing in the picture runs, the board
   follows eqAt (without moving), and a step change cuts (no morph). Paused: everything shows */
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=2'), { reduce: true });
  await page.click('#play'); await sentence(page, 0);
  ok('f: playing, a cued part waits for its sentence (cue1 hidden at sentence 0)', !(await shown(page, '.cue1')) && !(await shown(page, '.cue2')));
  await page.click('#next'); await sentence(page, 0);
  ok('f: no morph', (await hasMorph(page)) === 0 && await page.$eval('.pic svg [data-k="arm"]', l => l.x2.animVal.value === 340));
  ok('f: no running animations in .pic', await page.$eval('.pic', p => p.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length === 0));
  ok('f: at sentence 0 the parts cued later are hidden', !(await shown(page, '.cue1')) && !(await shown(page, '.cue2')));
  ok('f: the board follows eqAt: eqAt[0] at sentence 0', (await ariaEq(page)) === 'P = ?', await ariaEq(page));
  ok('f: SMIL stays paused', await page.$eval('.pic svg', s => s.animationsPaused()));
  await sentence(page, 1);
  ok('f: cue1 shows at sentence 1, at once (no animation on it or in it)', await page.$eval('.pic svg .cue1', e => e.classList.contains('at') && +getComputedStyle(e).opacity === 1 && e.getAnimations({ subtree: true }).length === 0));
  ok('f: cue2 still waits at sentence 1', !(await shown(page, '.cue2')));
  await sentence(page, 2);
  ok('f: cue2 shows at sentence 2, at once', await page.$eval('.pic svg .cue2', e => e.classList.contains('at') && e.getAnimations({ subtree: true }).length === 0));
  ok('f: the board at sentence 2 is eqAt[2], with no animation', (await ariaEq(page)) === 'P = T' && await page.$eval('#eq', e => e.getAnimations({ subtree: true }).length === 0), await ariaEq(page));
  ok('f: no running animations in .pic at sentence 2', await page.$eval('.pic', p => p.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length === 0));
  await page.click('#play');   // pause
  ok('f: paused, every part shows and the board is step.eq', await page.$$eval('.pic [data-at]', a => a.every(e => e.classList.contains('at'))) && (await ariaEq(page)) === 'P = T × ω');
  await ctx.close(); });

/* (g) eqAt: sentence 0 shows eqAt[0], sentence 2 eqAt[2]; not playing shows step.eq */
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=3'));
  ok('g: not playing shows step.eq', (await ariaEq(page)) === 'P = T × ω');
  await page.click('#play'); await sentence(page, 0);
  ok('g: sentence 0 shows eqAt[0]', (await ariaEq(page)) === 'P = ?', await ariaEq(page));
  await sentence(page, 1);
  ok('g: sentence 1 still eqAt[0]', (await ariaEq(page)) === 'P = ?');
  await sentence(page, 2);
  ok('g: sentence 2 shows eqAt[2]', (await ariaEq(page)) === 'P = T', await ariaEq(page));
  await page.click('#again');   // "Explain again" does not drive eqAt
  ok('g: Explain again shows step.eq', (await ariaEq(page)) === 'P = T × ω', await ariaEq(page));
  await page.click('#play'); await sentence(page, 0); await page.click('#play');   // play, then pause
  ok('g: paused shows step.eq', (await ariaEq(page)) === 'P = T × ω');
  await ctx.close(); });

/* (h) after a step change the loops run again (same picture: the svg is kept, its clock was paused) */
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=5'));
  await page.$eval('.pic svg', s => { s.pauseAnimations(); s.querySelector('.spin').style.animationPlayState = 'paused'; });
  ok('h: (setup) paused', await page.$eval('.pic svg', s => s.animationsPaused()));
  await page.click('#next');
  ok('h: step 6 keeps the same picture', (await step(page)) === 6);
  ok('h: SMIL clock unpaused on the step', await page.$eval('.pic svg', s => !s.animationsPaused()));
  ok('h: CSS loop running on the step', await page.$eval('.pic svg .spin', e => e.getAnimations().some(a => a.playState === 'running')));
  await ctx.close(); });

/* (j) a highlight swells: the part's stroke widens and comes back (no opacity blink), it glows in its own colour, and the
   board's term for the same quantity (data-q) swells at the same moment; reduced motion: a still outline instead */
const swellRun = (page, n, sel) => page.evaluate(([n, sel]) => new Promise(res => {   // every frame for 900 ms from sentence n
  const out = [], on = () => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on'));
  const scale = e => { const m = getComputedStyle(e).transform; return m === 'none' ? 1 : +m.slice(7).split(',')[0]; };
  const wait = () => { if (on() !== n) return requestAnimationFrame(wait); const t0 = performance.now();
    const f = () => { const p = document.querySelector('.pic svg ' + sel), cs = getComputedStyle(p);
      let op = 1; for (let e = p; e && e.tagName !== 'svg'; e = e.parentElement) op *= +getComputedStyle(e).opacity;
      const sh = p.querySelector('circle, line') || p;
      out.push({ sw: parseFloat(getComputedStyle(sh).strokeWidth), op, filter: cs.filter, stroke: getComputedStyle(sh).stroke,
        swirl: scale(document.querySelector('#eq .tk[data-q="swirl"]')), blade: scale(document.querySelector('#eq .tk[data-q="blade"]')) });
      if (performance.now() - t0 < 900) requestAnimationFrame(f); else res(out); };
    f(); };
  wait(); }), [n, sel]);
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=7'));
  ok('j: (setup) the board tags Vθ₂ as swirl and U as blade', await page.$$eval('#eq .tk[data-q]', a => a.map(e => e.dataset.q).join() === 'blade,swirl'));
  await page.click('#play');
  const s = await swellRun(page, 1, '.hiq'), mx = Math.max(...s.map(x => x.sw));
  ok('j: the part\'s stroke widens mid-swell (×1.8 of 4)', mx > 4 * 1.6 && mx <= 4 * 1.8 + 0.01, `max ${mx}`);
  ok('j: the stroke comes back to 4', s[s.length - 1].sw === 4, String(s[s.length - 1].sw));
  ok('j: no opacity blink', Math.min(...s.map(x => x.op)) > 0.99, `min opacity ${Math.min(...s.map(x => x.op))}`);
  ok('j: the part glows (a drop-shadow mid-swell)', s.some(x => /drop-shadow/.test(x.filter) && !/0px\)?$/.test(x.filter.replace(/\s+/g, ''))), s.map(x => x.filter)[10]);
  ok('j: the board\'s swirl term swells together with the part', s.some(x => x.sw > 4 * 1.4 && x.swirl > 1.1), JSON.stringify(s.map(x => [+x.sw.toFixed(1), +x.swirl.toFixed(2)]).slice(0, 12)));
  ok('j: the blade term (U) stays still', s.every(x => x.blade === 1));
  const r = await swellRun(page, 2, '.hip');
  ok('j: a part with no data-q swells too', Math.max(...r.map(x => x.sw)) > 3 * 1.6);
  ok('j: ...and glows in its own stroke colour', r.some(x => x.filter.includes(x.stroke)), `${r[10].filter} vs ${r[10].stroke}`);
  ok('j: ...and no board term swells', r.every(x => x.swirl === 1 && x.blade === 1));
  await ctx.close(); });
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=7'), { reduce: true });
  await page.click('#play'); await sentence(page, 1);
  ok('j: reduced motion: a still outline on the part', await page.$eval('.pic .hiq', e => e.classList.contains('lp-hi') && e.getAnimations().length === 0 && getComputedStyle(e).strokeWidth === '4px'));
  ok('j: reduced motion: the board term underlined, not swelled', await page.$eval('#eq .tk[data-q="swirl"]', e => e.classList.contains('lp-hi') && e.getAnimations().length === 0));
  await sentence(page, 2);
  ok('j: reduced motion: the outline moves on with the sentence', await page.$eval('.pic svg', s => !s.querySelector('.hiq').classList.contains('lp-hi') && s.querySelector('.hip').classList.contains('lp-hi')));
  await ctx.close(); });

/* (k) idle pause (R8): the loops stop 4 s after the line ends, 4 s after a render that is never played, and while the
   tab is hidden; any step change, and coming back to a tab where they ran, starts them again */
const loops = page => page.$eval('.pic svg', s => ({ smil: !s.animationsPaused(), css: s.querySelector('.spin').getAnimations().some(a => a.playState === 'running') }));
const running = async page => { const l = await loops(page); return l.smil && l.css; };
const stopped = async page => { const l = await loops(page); return !l.smil && !l.css; };
const vis = (page, v) => page.evaluate(v => { if (!window.__visHook) { window.__visHook = 1; Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__vis || 'visible' }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__vis === 'hidden' }); }
  window.__vis = v; document.dispatchEvent(new Event('visibilitychange')); }, v);
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=5'));
  await page.waitForTimeout(3000);
  ok('k: never played: loops still run at 3 s', await running(page));
  await page.waitForTimeout(1800);
  ok('k: never played: loops paused by 4.8 s', await stopped(page), JSON.stringify(await loops(page)));
  await page.click('#play'); await sentence(page, 0);
  ok('k: Play starts them again', await running(page));
  await sentence(page, 1);
  await page.waitForFunction(() => !document.querySelector('#cap .s.on'), null, { timeout: 15000 });   // the line has ended
  await page.waitForTimeout(3000);
  ok('k: loops still run 3 s after the line ends', await running(page));
  await page.waitForTimeout(1800);
  ok('k: loops paused 4.8 s after the line ends', await stopped(page), JSON.stringify(await loops(page)));
  await page.click('#next');
  ok('k: resumed on the next step', (await step(page)) === 6 && await running(page));
  await vis(page, 'hidden');
  ok('k: paused while the tab is hidden', await stopped(page), JSON.stringify(await loops(page)));
  await vis(page, 'visible');
  ok('k: running again when the tab shows', await running(page));
  await ctx.close(); });
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=6'));
  await page.waitForTimeout(4800);
  await vis(page, 'hidden'); await vis(page, 'visible');
  ok('k: loops idle before the tab hid stay paused when it shows', await stopped(page), JSON.stringify(await loops(page)));
  await page.click('#prev');
  ok('k: resumed on Prev', (await step(page)) === 5 && await running(page));
  await ctx.close(); });

/* (l) an ask step at 1280×800 docks the question beside the picture: the picture, the board and the whole question card
   are on screen together, above the control bar (on arrival by ›, and opened at the step). A phone keeps the stack: the
   question heading shows above the bar, under the whole picture when the step is opened, and on arrival by › the heading sits
   just above the bar with as much of the picture as fits (dockAsk's stackAsk; the share is reported, at least half) */
const M1 = 'modules/05-turbomachinery/lessons/m1/watch.html?mute';
/* a step that asks lets Next on only once it is answered: the right choice first, then a still board. A step that asks nothing: as it was */
const answered = async page => { const a = await page.evaluate(() => { const q = LESSON.steps[__lesson.idx()].ask; return q && q.choices ? q.ans : -1; }); if (a < 0) return; await page.click(`.ask .choices button[data-j="${a}"]`); await page.evaluate(() => __lesson.pause()); await page.waitForTimeout(600); };
const onScreen = page => page.evaluate(() => {
  const bar = document.querySelector('.controls').getBoundingClientRect().top, bad = [];
  const box = (sel, name) => { const e = document.querySelector(sel); if (!e || e.closest('[hidden], .off')) return; const r = e.getBoundingClientRect();
    if (r.top < -0.5 || r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom > bar + 0.5) bad.push(`${name} ${[r.left, r.top, r.right, r.bottom].map(Math.round)} (bar ${Math.round(bar)})`); };
  box('.pic svg', 'picture'); box('#eq', 'board'); box('.ask', 'question');
  return bad; });
for (const n of [2, 5, 9, 11, 13]) part(async () => {
  for (const how of ['next', 'open']) {
    const { page, ctx } = await open(M1.replace('?mute', `?mute#step=${how === 'next' ? n - 1 : n}`), { width: 1280, height: 800 });
    if (how === 'next') await page.click('#next');
    await page.waitForTimeout(1200);   // past the smooth reveal scroll
    const bad = await onScreen(page);
    ok(`l: m1 step ${n} at 1280×800 (${how}): picture, board and question on screen`, (await step(page)) === n && bad.length === 0, bad.join('; '));
    await ctx.close();
  }
  for (const how of ['next', 'open']) {
    const { page, ctx } = await open(M1.replace('?mute', `?mute#step=${how === 'next' ? n - 1 : n}`), { width: 390, height: 844 });
    if (how === 'next') await page.click('#next');
    await page.waitForTimeout(1200);   // past the smooth reveal scroll
    const q = await page.evaluate(() => { const r = document.querySelector('.ask h2').getBoundingClientRect(), bar = document.querySelector('.controls').getBoundingClientRect().top; return r.top >= 0 && r.bottom <= bar ? '' : `heading ${Math.round(r.top)}-${Math.round(r.bottom)}, bar ${Math.round(bar)}`; });
    ok(`l: m1 step ${n} at 390 (${how}): the question heading on screen`, !q, q);
    const seen = await page.evaluate(() => { const r = document.querySelector('.pic svg').getBoundingClientRect(), bar = document.querySelector('.controls').getBoundingClientRect().top; return (Math.min(r.bottom, bar) - Math.max(r.top, 0)) / r.height; });
    if (how === 'open') ok(`l: m1 step ${n} at 390 (open): the whole picture on screen above the question`, seen > 0.99, seen.toFixed(2));
    else { ok(`l: m1 step ${n} at 390 (next): at least half the picture on screen above the question`, seen >= 0.5, seen.toFixed(2)); console.log(`REPORT l: m1 step ${n} at 390 (next): ${Math.round(seen * 100)} % of the picture on screen`); }
    await ctx.close();
  }
});

/* (n) sentence 0 starts the build again with a style flush between dropping .at and adding it back, so a CSS animation keyed
   on .at (pics/hook.js's counter) starts again: on Play, and on Play again after a pause */
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=8'));
  const t = () => page.$eval('.pic svg .rise', e => { const a = e.getAnimations().find(x => x.animationName === 'fxrise'); return a ? a.currentTime : -1; });
  await page.waitForTimeout(1500);
  ok('n: (setup) the .at animation runs on the unplayed step', (await t()) > 1300, String(await t()));
  await page.click('#play'); await sentence(page, 0);
  ok('n: Play: the .at animation starts again at sentence 0', (await t()) >= 0 && (await t()) < 800, String(await t()));
  await sentence(page, 1); await page.click('#play'); await page.waitForTimeout(1200);   // pause past 1.2 s
  await page.click('#play'); await sentence(page, 0);
  ok('n: Play again: it starts again once more', (await t()) >= 0 && (await t()) < 800, String(await t()));
  ok('n: the sentence-1 part waits again', !(await shown(page, '.cueR')));
  await ctx.close(); });

/* (o) the docked question at a desktop: answering m1 step 13 (the payoff runs in the picture once Continue shows) keeps the
   picture on screen; feedback, hints and Continue scroll inside the card, never the page. At 1280×800 and at 1024×600,
   where the card is taller than the room (a hint, a wrong try, then the right answer) */
for (const [w, h, fuss] of [[1280, 800, false], [1280, 800, true], [1024, 600, true]]) part(async () => {
  const { page, ctx } = await open(M1.replace('?mute', '?mute#step=12'), { width: w, height: h });
  await page.click('#next'); await page.waitForTimeout(1200);
  const ans = await page.evaluate(() => window.__lesson.B[12].ask.ans), y0 = await page.evaluate(() => scrollY);
  if (fuss) { await page.click('.ask [data-t=hint]'); await page.waitForTimeout(500); await page.click(`.ask .choices button:not([data-j="${ans}"])`); await page.waitForTimeout(500); }
  await page.click(`.ask .choices button[data-j="${ans}"]`); await page.waitForTimeout(1200);
  const r = await page.evaluate(() => { const p = document.querySelector('.pic').getBoundingClientRect(), g = document.querySelector('.ask .go').getBoundingClientRect(), k = document.querySelector('.ask').getBoundingClientRect(), bar = document.querySelector('.controls').getBoundingClientRect().top;
    return { pic: [p.top, p.bottom].map(Math.round), inView: p.top >= 0 && p.bottom <= bar && p.left >= 0 && p.right <= innerWidth, go: g.top >= Math.max(k.top, 0) && g.bottom <= Math.min(k.bottom, bar), y: scrollY, done: !!document.querySelector('.ask .go:not([hidden])') }; });
  const tag = `${w}×${h}${fuss ? ', after a hint and a wrong try' : ''}`;
  ok(`o: m1 step 13 at ${tag}: answered (Continue shows)`, r.done);
  ok(`o: m1 step 13 at ${tag}: the picture stays inside the viewport, above the bar`, r.inView, JSON.stringify(r));
  ok(`o: m1 step 13 at ${tag}: the page did not scroll`, r.y === y0, `${y0} -> ${r.y}`);
  ok(`o: m1 step 13 at ${tag}: Continue is in view in the card`, r.go, JSON.stringify(r));
  await ctx.close(); });

/* (p) keyboard and screen reader: on a phone, arriving by › focuses the question (#askq) without scrolling; Tab goes on to
   the answer box and Check (a formula step) or the first choice. At a desktop, Tab from the question reaches them too */
for (const [n, w, h] of [[5, 390, 844], [13, 390, 844], [5, 1280, 800], [13, 1280, 800]]) part(async () => {
  const { page, ctx } = await open(M1.replace('?mute', `?mute#step=${n - 1}`), { width: w, height: h });
  await page.click('#next'); await page.waitForTimeout(1200);
  if (w < 1024) ok(`p: m1 step ${n} at ${w}: #askq has focus on arrival`, await page.evaluate(() => document.activeElement && document.activeElement.id === 'askq'), await page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.tagName)));
  else await page.focus('#askq');
  if (w < 1024) {   // focus on the question again (as on arrival): the page holds still, the heading above the bar
    const r = await page.evaluate(() => new Promise(res => { const q = document.querySelector('#askq'), y = scrollY; q.blur(); q.focus({ preventScroll: true });
      setTimeout(() => res({ dy: scrollY - y, h: q.getBoundingClientRect().bottom <= document.querySelector('.controls').getBoundingClientRect().top }), 600); }));
    ok(`p: m1 step ${n} at ${w}: focusing the question scrolls nothing and it sits above the bar`, r.dy === 0 && r.h, JSON.stringify(r)); }
  const seq = [];
  for (let i = 0; i < 2; i++) { await page.keyboard.press('Tab'); seq.push(await page.evaluate(() => { const e = document.activeElement; return e.id === 'numIn' ? 'input' : e.matches('.ask form button[type=submit]') ? 'check' : e.matches('.ask .choices button') ? 'choice' + e.dataset.j : e.id || e.tagName; })); }
  ok(`p: m1 step ${n} at ${w}: Tab from the question reaches the answer`, n === 5 ? seq.join() === 'input,check' : seq.join() === 'choice0,choice1', seq.join());
  await ctx.close(); });

/* (m) R7: picture text at 390 px is at least 14 px as rendered (font-size × the text's screen scale), every m1 step.
   Measured once the picture has settled (1.1 s, or the picture's own data-mo + 350 ms: after the morph and viewBox glide), so a glide in progress does not
   count. The picture lanes have landed, so this now fails the run (it was report-only until then). */
part(async () => { const { page, ctx } = await open(M1, { width: 390, height: 844 });
  const n = await page.evaluate(() => window.__lesson.B.length), small = [];
  for (let i = 1; i <= n; i++) {
    await page.evaluate(i => window.__lesson.go(i - 1), i);
    await page.waitForTimeout(Math.max(1100, 350 + (await page.evaluate(() => +(document.querySelector('.pic svg') || {}).dataset?.mo || 0))));   // settled: past this picture's own morph (data-mo)
    small.push(...(await page.$$eval('.pic svg text', (ts, i) => ts.filter(t => t.textContent.trim() && t.getBBox().width > 0).map(t => {
      const m = t.getScreenCTM(), px = parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b);
      return px < 14 ? `step ${i} "${t.textContent.trim().slice(0, 24)}" ${px.toFixed(1)} px` : null; }).filter(Boolean), i)));
  }
  ok('m: R7 every m1 picture text is at least 14 px at 390 px', !small.length, small.join('; '));
  await ctx.close(); });

/* (q) board colours (gate 3, lane F1): a board term is drawn in its quantity's picture colour (--q-*), a product in its
   velocity's (r₂Vθ₂ swirl, ωr₂ blade), anything else in the ink; the "now" highlight (.hl) keeps the term's colour and adds
   an underline and a glow in it */
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=9'));
  const c = await page.evaluate(() => { const col = v => { const d = document.createElement('span'); d.style.color = v; document.querySelector('#eq').appendChild(d); const x = getComputedStyle(d).color; d.remove(); return x; };
    const t = k => { const e = document.querySelector(`#eq .tk[data-k="${k}"]`), cs = getComputedStyle(e); return { c: cs.color, q: e.dataset.q || '', u: getComputedStyle(e, '::after').backgroundColor, sh: cs.textShadow, hl: e.classList.contains('hl') }; };
    return { blade: col('var(--q-blade)'), swirl: col('var(--q-swirl)'), axial: col('var(--q-axial)'), rel: col('var(--q-rel)'), ink: col('var(--ink)'), accent: col('var(--accent-text)'),
      U: t('U'), V: t('V'), c: t('c'), w: t('w'), m: t('m'), dh: t('dh') }; });
  ok('q: ωr₂ is blade, in --q-blade', c.U.q === 'blade' && c.U.c === c.blade, JSON.stringify(c.U));
  ok('q: r₂Vθ₂ (a product) is swirl, in --q-swirl', c.V.q === 'swirl' && c.V.c === c.swirl, JSON.stringify(c.V));
  ok('q: Cx is axial, in --q-axial', c.c.q === 'axial' && c.c.c === c.axial, JSON.stringify(c.c));
  ok('q: W₁ is rel, in --q-rel', c.w.q === 'rel' && c.w.c === c.rel, JSON.stringify(c.w));
  ok('q: ṁ has no quantity and keeps the ink', !c.m.q && c.m.c === c.ink, JSON.stringify(c.m));
  ok('q: the highlighted r₂Vθ₂ keeps --q-swirl, never the accent', c.V.hl && c.V.c === c.swirl && c.V.c !== c.accent, JSON.stringify(c.V));
  ok('q: ...with an underline in its own colour and a glow', c.V.u === c.swirl && c.V.sh !== 'none', JSON.stringify(c.V));
  ok('q: the highlighted Δh₀ (no quantity) keeps the ink, underlined in it', c.dh.hl && c.dh.c === c.ink && c.dh.u === c.ink && c.dh.sh !== 'none', JSON.stringify(c.dh));
  await ctx.close(); });

/* (r) a long caption never covers the picture: at m1 step 12's last sentence (six sentences) the whole picture and the board
   are on screen above the control bar, at 1280×800 and at 390×844, arrived at by › and opened at its link and played (the
   header still on screen), and the sentence being spoken is in view in the caption */
for (const [w, h, how] of [[1280, 800, 'next'], [1280, 800, 'open'], [390, 844, 'next'], [390, 844, 'open']]) part(async () => {
  const { page, ctx } = await open(M1.replace('?mute', `?mute#step=${how === 'next' ? 11 : 12}`), { width: w, height: h });
  await page.$eval('#rate', s => { s.add(new Option('test', '9')); s.value = '9'; });   // the silent timer at its 1.4 s floor per sentence
  if (how === 'next') { await page.click('#next'); if ((await step(page)) === 11) await page.click('#next'); }   // the question warns once, then skips
  await page.click('#play');
  const last = await page.evaluate(() => LP.sentences(window.__lesson.B[11].say).length - 1);
  await sentence(page, last); await page.waitForTimeout(900);
  const r = await page.evaluate(() => { const bar = document.querySelector('.controls').getBoundingClientRect().top, cap = document.querySelector('#cap').getBoundingClientRect(), on = document.querySelector('#cap .s.on').getBoundingClientRect();
    const box = s => { const x = document.querySelector(s).getBoundingClientRect(); return [x.left, x.top, x.right, x.bottom].map(Math.round); }, pic = box('.pic svg'), eq = box('#eq');
    return { n: document.querySelector('#count').textContent, bar: Math.round(bar), pic, eq, header: document.querySelector('header').getBoundingClientRect().bottom > 0,
      inside: [pic, eq].every(([l, t, r, b]) => l >= -0.5 && t >= -0.5 && r <= innerWidth + 0.5 && b <= bar + 0.5), said: on.bottom > cap.top + 2 && on.top < cap.bottom - 2 }; });
  const tag = `${w}×${h} (${how}${how === 'open' ? ', header on screen' : ''})`;
  ok(`r: m1 step 12 at ${tag}: the whole picture and the board above the bar at the last sentence`, r.n.startsWith('12 ') && r.inside && (how === 'next' || r.header), JSON.stringify(r));
  ok(`r: m1 step 12 at ${tag}: the sentence being spoken is in view in the caption`, r.said, JSON.stringify(r));
  await ctx.close(); });

/* (s) the stage holds still between steps: the board's top does not move from m1 step 6 to 7 (within 8 px), and when the
   question card leaves (step 2 answered, Continue) the picture glides from where it was: its first frame within 8 px of its
   old place, no frame-to-frame jump over 24 px, at 1280×800 and at 390×844 */
for (const [w, h] of [[1280, 800], [390, 844]]) part(async () => {
  { const { page, ctx } = await open(M1.replace('?mute', '?mute#step=6'), { width: w, height: h });
    await page.click('#next'); await page.waitForTimeout(300); await page.click('#prev'); await page.waitForTimeout(1200);   // at step 6 by a step, as a viewer arrives
    const top = () => page.$eval('.board', e => Math.round(e.getBoundingClientRect().top)), t6 = await top();
    await page.click('#next'); await page.waitForTimeout(1200);
    const t7 = await top();
    ok(`s: m1 board top holds still from step 6 to 7 at ${w}×${h}`, (await step(page)) === 7 && Math.abs(t7 - t6) <= 8, `${t6} -> ${t7}`);
    await ctx.close(); }
  { const { page, ctx } = await open(M1.replace('?mute', '?mute#step=2'), { width: w, height: h });
    await page.click('.ask .choices button[data-j="0"]'); await page.waitForTimeout(1200);
    const s = await page.evaluate(() => new Promise(res => {
      const pic = document.querySelector('.pic'), cx = () => { const r = pic.getBoundingClientRect(); return (r.left + r.right) / 2; }, out = [cx()], t0 = performance.now();
      document.querySelector('.ask .go').click();
      const f = () => { out.push(cx()); if (performance.now() - t0 < 1000) requestAnimationFrame(f); else res(out); }; f(); }));
    const jump = Math.max(...s.slice(1).map((x, i) => Math.abs(x - s[i])));
    ok(`s: m1 2→3 at ${w}×${h}: the picture starts where it was (x within 8 px)`, Math.abs(s[1] - s[0]) <= 8, s.slice(0, 4).map(Math.round).join());
    ok(`s: m1 2→3 at ${w}×${h}: the picture glides, never jumps (no frame over 24 px)`, jump <= 24, `largest step ${jump.toFixed(1)} px; ${s.map(Math.round).join()}`);
    await ctx.close(); }
});

/* (t) a morph never double-prints: on the board (m1 7→8: the old terms fade out over 250 ms, the new ones in after them) and
   in the picture (the fixture's onlyA ghost and new onlyB part), no frame has an old and a new part both above 0.5 opacity */
part(async () => { const { page, ctx } = await open(M1.replace('?mute', '?mute#step=7'));
  await page.waitForTimeout(600); await answered(page);
  const s = await page.evaluate(() => new Promise(res => {
    const out = [], t0 = performance.now(), op = e => +getComputedStyle(e).opacity;
    document.querySelector('#next').click();
    const nu = [...document.querySelectorAll('#eq .tk')].filter(e => !['U2', 'eq'].includes(e.dataset.k));   // the terms step 7 did not have
    const f = () => { out.push({ t: Math.round(performance.now() - t0), old: Math.max(0, ...[...document.querySelectorAll('#ghosts .tk')].map(op)), nu: Math.max(...nu.map(op)) }); if (performance.now() - t0 < 1000) requestAnimationFrame(f); else res(out); }; f(); }));
  ok('t: m1 7→8 board: the old terms do fade (setup)', s.some(x => x.old > 0.5) && s[s.length - 1].nu > 0.99, JSON.stringify(s.slice(0, 3)));
  const both = s.filter(x => x.old > 0.5 && x.nu > 0.5);
  ok('t: m1 7→8 board: never an old and a new term both above 0.5 opacity', both.length === 0, JSON.stringify(both.slice(0, 3)));
  await ctx.close(); });
part(async () => { const { page, ctx } = await open(FIX);
  await settle(page);
  const s = await page.evaluate(() => new Promise(res => {
    const out = [], t0 = performance.now(), op = e => { let o = 1; for (let x = e; x && x.tagName !== 'svg'; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o; };
    document.querySelector('#next').click();
    const f = () => { const a = document.querySelector('.pic .onlyA'), b = document.querySelector('.pic .onlyB'); out.push({ old: a ? op(a) : 0, nu: b ? op(b) : 0 }); if (performance.now() - t0 < 900) requestAnimationFrame(f); else res(out); }; f(); }));
  ok('t: fixture A→B picture: the ghost does fade (setup)', s.some(x => x.old > 0.5) && s[s.length - 1].nu > 0.99, JSON.stringify(s.slice(0, 3)));
  const both = s.filter(x => x.old > 0.5 && x.nu > 0.5);
  ok('t: fixture A→B picture: never the ghost and the new part both above 0.5 opacity', both.length === 0, JSON.stringify(both.slice(0, 3)));
  await ctx.close(); });

/* (u) a picture sets its own morph (lane R1's hook, player.js moOf): fixture 10→11 has data-mo 1800 and data-mo-hold 300.
   The arm and the frame hold still through the hold, the arm is still mid-tween at 900 ms, it ends exactly at 300; the new
   label waits for the last 30 %. Reduced motion ignores both: the end state at once */
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=10'));
  await settle(page);
  const s = await page.evaluate(() => new Promise(res => {
    const out = [], t0 = performance.now(), op = e => { let o = 1; for (let x = e; x && x.tagName !== 'svg'; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o; };
    document.querySelector('#next').click();
    const f = () => { const v = document.querySelector('.pic svg'), l = v.querySelector('[data-k="arm"]'), b = v.querySelector('.slowB');
      out.push({ t: performance.now() - t0, x2: l.x2.animVal.value, vb: v.getAttribute('viewBox'), lab: b ? op(b) : 0 }); if (performance.now() - t0 < 2100) requestAnimationFrame(f); else res(out); };
    requestAnimationFrame(f); }));
  const hold = s.filter(x => x.t < 260), at = ms => s.reduce((a, x) => Math.abs(x.t - ms) < Math.abs(a.t - ms) ? x : a), end = s[s.length - 1];
  ok('u: data-mo-hold: the arm holds at its old length through the hold', hold.length > 3 && hold.every(x => x.x2 === 120), JSON.stringify(hold.map(x => [Math.round(x.t), +x.x2.toFixed(1)])));
  ok('u: data-mo-hold: the frame (viewBox) holds still through the hold', new Set(hold.map(x => x.vb)).size === 1, [...new Set(hold.map(x => x.vb))].join(' | '));
  ok('u: data-mo: the arm is still mid-tween at 900 ms', at(900).x2 > 125 && at(900).x2 < 295, JSON.stringify(at(900)));
  ok('u: data-mo: the arm ends at 300', end.x2 === 300 && s.filter(x => x.t > 1850).every(x => x.x2 === 300), JSON.stringify(end));
  ok('u: data-mo: the new label is still hidden at 60 % of the morph', s.filter(x => x.t < 1800 * .6).every(x => x.lab < 0.05), JSON.stringify(at(1000)));
  ok('u: data-mo: the new label is in by the end', end.lab > 0.99, JSON.stringify(end));
  ok('u: data-mo: the morph cleaned up after itself', (await hasMorph(page)) === 0);
  await ctx.close(); });
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=10'), { reduce: true });
  await page.click('#next');
  const r = await page.$eval('.pic svg', v => ({ mo: v.querySelectorAll('.lp-mo').length, x2: v.querySelector('[data-k="arm"]').x2.animVal.value, run: v.getAnimations({ subtree: true }).length }));
  ok('u: reduced motion ignores data-mo and data-mo-hold: the end state at once, nothing animating', r.mo === 0 && r.x2 === 300 && r.run === 0, JSON.stringify(r));
  await ctx.close(); });

/* (v) a fixed stage: walking m1 steps 1→14 (window.__lesson.go, as › does), the settled .pic box of neighbouring steps on the
   same data-stage moves at most 8 px (left, top and width at 1280×800; top and width at 390×844), whether or not the step
   has a board or a question card */
for (const [w, h] of [[1280, 800], [390, 844]]) part(async () => {
  const { page, ctx } = await open(M1, { width: w, height: h });
  const n = await page.evaluate(() => window.__lesson.B.length), box = [];
  for (let i = 0; i < n; i++) {
    await page.evaluate(i => window.__lesson.go(i), i); await page.waitForTimeout(1300);
    box.push(await page.evaluate(() => { const p = document.querySelector('.pic'), s = p.querySelector('svg'), r = p.getBoundingClientRect(); return { st: !p.hidden && s ? s.dataset.stage || '' : '', l: r.left, t: r.top, w: r.width, ask: !document.querySelector('.ask').hidden, board: !document.querySelector('.board').classList.contains('off') }; }));
  }
  const bad = [];
  for (let i = 1; i < n; i++) { const a = box[i - 1], b = box[i]; if (!a.st || a.st !== b.st) continue;
    const d = { top: b.t - a.t, width: b.w - a.w, ...(w > 1000 ? { left: b.l - a.l } : {}) };
    Object.entries(d).forEach(([k, v]) => Math.abs(v) > 8 && bad.push(`${i}→${i + 1} ${k} ${Math.round(v)} px (${a.ask ? 'ask' : ''}${a.board ? 'board' : ''}→${b.ask ? 'ask' : ''}${b.board ? 'board' : ''})`)); }
  ok(`v: m1 at ${w}×${h}: the picture holds its place and size between neighbouring steps on a stage`, box.filter(x => x.st).length > 8 && !bad.length, bad.join('; '));
  await ctx.close(); });

/* (w) a phone after answering: what the feedback points at is in the picture, so at 390×844, arrived at by › and answered
   right, at least 60 % of the .pic is on screen above the bar 1.5 s later, with the feedback's first line in view; Continue
   is reachable (in view once the card is scrolled to its end) */
for (const n of [2, 13]) part(async () => {
  const { page, ctx } = await open(M1.replace('?mute', `?mute#step=${n - 1}`), { width: 390, height: 844 });
  await page.click('#next'); await page.waitForTimeout(1200);
  const ans = await page.evaluate(n => window.__lesson.B[n - 1].ask.ans, n);
  await page.click(`.ask .choices button[data-j="${ans}"]`); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => { const bar = document.querySelector('.controls').getBoundingClientRect().top, p = document.querySelector('.pic').getBoundingClientRect(), k = document.querySelector('.ask').getBoundingClientRect(), fb = document.querySelector('.ask .fb'), f = fb.getBoundingClientRect(), lh = parseFloat(getComputedStyle(fb).lineHeight) || 24;
    return { done: !document.querySelector('.ask .go').hidden, seen: (Math.min(p.bottom, bar) - Math.max(p.top, 0)) / p.height, fb: f.top >= Math.max(k.top, 0) - 0.5 && f.top + lh <= Math.min(k.bottom, bar) + 0.5, pic: [p.top, p.bottom].map(Math.round), card: [k.top, k.bottom].map(Math.round), fbTop: Math.round(f.top), bar: Math.round(bar) }; });
  ok(`w: m1 step ${n} at 390 answered: at least 60 % of the picture on screen 1.5 s later`, r.done && r.seen >= 0.6, JSON.stringify(r));
  ok(`w: m1 step ${n} at 390 answered: the feedback's first line in view`, r.fb, JSON.stringify(r));
  ok(`w: m1 step ${n} at 390 answered: the card's window ends above the bar`, r.card[1] <= r.bar + 0.5 && r.card[0] >= 0, JSON.stringify(r));
  const g = await page.evaluate(() => new Promise(res => { const a = document.querySelector('.ask'); a.scrollTop = a.scrollHeight; requestAnimationFrame(() => { const bar = document.querySelector('.controls').getBoundingClientRect().top, k = a.getBoundingClientRect(), c = document.querySelector('.ask .go').getBoundingClientRect();
    res({ ok: c.top >= Math.max(k.top, 0) - 0.5 && c.bottom <= Math.min(k.bottom, bar) + 0.5, go: [c.top, c.bottom].map(Math.round), card: [k.top, k.bottom].map(Math.round), bar: Math.round(bar) }); }); }));
  ok(`w: m1 step ${n} at 390 answered: Continue is reachable`, g.ok, JSON.stringify(g));
  await ctx.close(); });

/* (x) board terms never pass through each other: on m1 3→4, 4→5 and 7→8, in no frame does an old term on its way out, or a
   new term on its way in (above 0.3 opacity), overlap a kept term that is still sliding (more than 2 px from its place) */
for (const n of [3, 4, 7]) part(async () => {
  const { page, ctx } = await open(M1.replace('?mute', `?mute#step=${n}`));
  await page.waitForTimeout(600); await answered(page);
  const r = await page.evaluate(() => new Promise(res => {
    const keys = new Set([...document.querySelectorAll('#eq [data-k]')].map(e => e.dataset.k)), t0 = performance.now(), old = [], nu = []; let moving = 0, ghosts = 0, fresh = 0;
    document.querySelector('#next').click();
    const all = [...document.querySelectorAll('#eq [data-k]')], kept = all.filter(e => keys.has(e.dataset.k)), born = all.filter(e => !keys.has(e.dataset.k));
    const cross = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
    const off = e => { const m = new DOMMatrix(getComputedStyle(e).transform); return Math.hypot(m.e, m.f); };
    const f = () => { const t = performance.now() - t0, gs = [...document.querySelectorAll('#ghosts .tk')].filter(g => +getComputedStyle(g).opacity > 0.3), ns = born.filter(g => +getComputedStyle(g).opacity > 0.3), mv = kept.filter(e => off(e) > 2);
      if (gs.length) ghosts++; if (mv.length) moving++; if (ns.length) fresh++;
      [[gs, old], [ns, nu]].forEach(([set, out]) => set.forEach(g => mv.forEach(m => { if (cross(g.getBoundingClientRect(), m.getBoundingClientRect())) out.push(`${Math.round(t)} ms: "${g.textContent}" over "${m.textContent}"`); })));
      if (t < 1100) requestAnimationFrame(f); else res({ old, nu, moving, ghosts, fresh }); }; f(); }));
  ok(`x: m1 ${n}→${n + 1} board (setup): old terms fade, kept terms slide, new terms come in`, r.moving > 3 && r.ghosts > 0 && r.fresh > 0, JSON.stringify({ ...r, old: r.old.length, nu: r.nu.length }));
  ok(`x: m1 ${n}→${n + 1} board: no old term above 0.3 opacity overlaps a sliding kept term`, !r.old.length, r.old.slice(0, 4).join('; '));
  ok(`x: m1 ${n}→${n + 1} board: no new term above 0.3 opacity overlaps a sliding kept term`, !r.nu.length, r.nu.slice(0, 4).join('; '));
  await ctx.close(); });

/* (y) the caption window shows where text is hidden: m1 step 12's whole caption at 390 (more lines than the window) fades at
   the bottom only; scrolled to its end, at the top only; a caption that fits has no fade */
part(async () => { const { page, ctx } = await open(M1.replace('?mute', '?mute#step=12'), { width: 390, height: 844 });
  await page.waitForTimeout(400);
  const edge = () => page.$eval('#cap', c => ({ over: c.scrollHeight > c.clientHeight + 1, up: c.classList.contains('up'), down: c.classList.contains('down'), mask: getComputedStyle(c).maskImage || getComputedStyle(c).webkitMaskImage, mt: getComputedStyle(c).getPropertyValue('--mt').trim(), mb: getComputedStyle(c).getPropertyValue('--mb').trim() }));
  const a = await edge();
  ok('y: m1 step 12 caption at 390 overflows (setup)', a.over, JSON.stringify(a));
  ok('y: at the top: a fade at the bottom edge only', a.down && !a.up && /gradient/.test(a.mask) && a.mt === '0px' && a.mb !== '0px', JSON.stringify(a));
  await page.$eval('#cap', c => { c.scrollTop = c.scrollHeight; }); await page.waitForTimeout(200);
  const b = await edge();
  ok('y: scrolled to the end: a fade at the top edge only', b.up && !b.down && b.mt !== '0px' && b.mb === '0px', JSON.stringify(b));
  await page.evaluate(() => window.__lesson.go(0)); await page.waitForTimeout(300);
  const c = await edge();
  ok('y: a caption that fits has no fade', !c.over && !c.up && !c.down, JSON.stringify(c));
  await ctx.close(); });

/* (z1) round 4, S1: one stage size, whatever the scroll. On m1 steps 8-13 the picture has one size (within 8 px) whether the
   step is opened at its link and played (the page at its top), reached by › from step 1, or by window.__lesson.go; at
   1280×800 the picture fills most of the stage (at least 55 % of the width, the board and question in their own column),
   at 390×844 most of the width (at least 80 %: a phone's picture is as tall as the room under the header allows) */
for (const [w, h] of [[1280, 800], [390, 844]]) part(async () => {
  const size = page => page.evaluate(() => { const r = document.querySelector('.pic svg').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
  const open1 = {}, walk = {}, jump = {};
  for (let n = 8; n <= 13; n++) { const { page, ctx } = await open(M1.replace('?mute', `?mute#step=${n}`), { width: w, height: h });
    await page.click('#play'); await page.waitForTimeout(1500); open1[n] = await size(page); await ctx.close(); }
  { const { page, ctx } = await open(M1, { width: w, height: h });
    for (let n = 2; n <= 13; n++) { await page.click('#next'); if ((await step(page)) === n - 1) await page.click('#next'); await page.waitForTimeout(n >= 8 ? 1300 : 150); if (n >= 8) walk[n] = await size(page); }
    await ctx.close(); }
  { const { page, ctx } = await open(M1, { width: w, height: h });
    for (let n = 8; n <= 13; n++) { await page.evaluate(i => window.__lesson.go(i), n - 1); await page.waitForTimeout(1300); jump[n] = await size(page); }
    await ctx.close(); }
  const bad = [], all = Object.values(open1).concat(Object.values(walk), Object.values(jump));
  for (let n = 8; n <= 13; n++) [['›', walk], ['go', jump]].forEach(([k, m]) => { const s = m[n], ref = open1[n]; if (!s || Math.abs(s.w - ref.w) > 8 || Math.abs(s.h - ref.h) > 8) bad.push(`step ${n} ${k} ${s && s.w}×${s && s.h} (opened: ${ref.w}×${ref.h})`); });
  for (let n = 9; n <= 11; n++) { const a = open1[8], s = open1[n]; if (Math.abs(s.w - a.w) > 8 || Math.abs(s.h - a.h) > 8) bad.push(`step ${n} opened ${s.w}×${s.h} vs step 8 ${a.w}×${a.h} (one picture frame, 8-11)`); }
  ok(`z1: m1 steps 8-13 at ${w}×${h}: one picture size, opened at the link, by › and by go()`, !bad.length, bad.join('; '));
  const small = all.filter(s => s.w < (w > 1000 ? 0.55 : 0.8) * w);
  ok(`z1: m1 steps 8-13 at ${w}×${h}: the picture is ${w > 1000 ? 'at least 55 %' : 'at least 80 %'} of the width`, !small.length, JSON.stringify(small.slice(0, 3)));
});

/* (z2) a desktop stage: the picture on the left, the board in the right-hand column above the question card; the header in
   view; the same on a step with no question (m1 8) and one with a question (m1 9) */
for (const n of [8, 9]) part(async () => {
  const { page, ctx } = await open(M1.replace('?mute', `?mute#step=${n}`), { width: 1280, height: 800 });
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => { const box = s => document.querySelector(s).getBoundingClientRect(), p = box('.pic svg'), b = box('.board'), k = document.querySelector('.ask'), a = k.hidden ? null : k.getBoundingClientRect();
    return { right: b.left >= p.right - 1, top: Math.abs(b.top - p.top) < 60, under: !a || (a.top >= b.bottom - 1 && Math.abs(a.left - b.left) < 30), head: document.querySelector('header').getBoundingClientRect().top >= 0 }; });
  ok(`z2: m1 step ${n} at 1280×800: the board beside the picture (right), the question under the board, the header in view`, r.right && r.top && r.under && r.head, JSON.stringify(r));
  await ctx.close(); });

/* (z3) the caption at the end of a line keeps its last sentence in view (it used to scroll back to the top): m1 step 12, six
   sentences, at 1280×800 and 390×844 */
for (const [w, h] of [[1280, 800], [390, 844]]) part(async () => {
  const { page, ctx } = await open(M1.replace('?mute', '?mute#step=12'), { width: w, height: h });
  await page.$eval('#rate', s => { s.add(new Option('test', '9')); s.value = '9'; });
  await page.click('#play'); await page.waitForFunction(() => !/Pause/.test(document.querySelector('#play').textContent), null, { timeout: 30000 }); await page.waitForTimeout(700);
  const r = await page.$eval('#cap', c => { const l = c.lastElementChild.getBoundingClientRect(), b = c.getBoundingClientRect(); return { over: c.scrollHeight > c.clientHeight + 1, seen: l.bottom <= b.bottom + 2 && l.bottom > b.top + 2, top: c.scrollTop }; });
  ok(`z3: m1 step 12 at ${w}×${h}: (setup) the caption overflows its window`, r.over, JSON.stringify(r));
  ok(`z3: m1 step 12 at ${w}×${h}: when the line ends, its last sentence stays in view`, r.seen && r.top > 0, JSON.stringify(r));
  await ctx.close(); });

/* (z4) the Play button tells the truth: after a step's line ends it no longer says Pause (Replay); › invites the next step,
   but not on the last one; an answered question's Play goes on (as Continue), and says so */
part(async () => { const { page, ctx } = await open(M1.replace('?mute', '?mute#step=8'));
  await page.$eval('#rate', s => { s.add(new Option('test', '9')); s.value = '9'; });
  await page.click('#play'); await page.waitForTimeout(300);
  ok('z4: (setup) Pause while the line plays', /Pause/.test(await page.textContent('#play')));
  await page.waitForFunction(() => !/Pause/.test(document.querySelector('#play').textContent), null, { timeout: 30000 });
  ok('z4: m1 step 8, line ended: Play says Replay, › invites', /Replay/.test(await page.textContent('#play')) && await page.$eval('#next', e => e.classList.contains('pulse')), await page.textContent('#play'));
  await page.evaluate(() => window.__lesson.go(13)); await page.click('#play');
  await page.waitForFunction(() => !/Pause/.test(document.querySelector('#play').textContent), null, { timeout: 30000 });
  ok('z4: m1 last step, line ended: › does not pulse', await page.$eval('#next', e => !e.classList.contains('pulse')));
  await page.evaluate(() => window.__lesson.go(12)); await page.waitForTimeout(300);
  const ans = await page.evaluate(() => window.__lesson.B[12].ask.ans);
  await page.click(`.ask .choices button[data-j="${ans}"]`); await page.waitForTimeout(300);
  ok('z4: m1 step 13 answered: Play says Continue', /Continue/.test(await page.textContent('#play')), await page.textContent('#play'));
  await page.click('#play'); await page.waitForTimeout(300);
  ok('z4: ...and goes on to step 14', (await step(page)) === 14);
  await ctx.close(); });

/* (z5) the address follows the step (a reload comes back to it), and an address changed by hand goes to its step */
part(async () => { const { page, ctx } = await open(M1);
  await page.evaluate(() => window.__lesson.go(4)); await page.waitForTimeout(200);
  ok('z5: after go(4) the address says #step=5', await page.evaluate(() => location.hash) === '#step=5', await page.evaluate(() => location.hash));
  await page.evaluate(() => { location.hash = '#step=9'; }); await page.waitForTimeout(400);
  ok('z5: #step=9 typed: the player goes to step 9', (await step(page)) === 9);
  await page.reload(); await page.waitForFunction(() => window.__lesson); await page.waitForTimeout(300);
  ok('z5: a reload stays on step 9', (await step(page)) === 9);
  await ctx.close(); });

/* (z6) the last step's card: arriving by Continue, focus lands on its own link (Start practising), not on ›; the link stands
   clear of the words above it (at least 12 px) */
part(async () => { const { page, ctx } = await open(M1.replace('?mute', '?mute#step=13'));
  const ans = await page.evaluate(() => window.__lesson.B[12].ask.ans);
  await page.click(`.ask .choices button[data-j="${ans}"]`); await page.waitForTimeout(300); await page.click('.ask .go'); await page.waitForTimeout(600);
  ok('z6: m1 step 14 by Continue: focus on the card\'s link', await page.evaluate(() => document.activeElement && document.activeElement.matches('.card a.btn')), await page.evaluate(() => document.activeElement && document.activeElement.outerHTML.slice(0, 60)));
  const gap = await page.evaluate(() => { const a = document.querySelector('.card a.btn').getBoundingClientRect(), p = document.querySelector('.card a.btn').closest('p').previousElementSibling.getBoundingClientRect(); return a.top - p.bottom; });
  ok('z6: the link is at least 12 px below the words above it', gap >= 12, String(gap));
  await ctx.close(); });

/* (z7) Captions is honest: with the voice off (muted), the box is ticked and cannot be cleared, and the caption shows */
part(async () => { const { page, ctx } = await open(M1);
  const r = await page.evaluate(() => ({ on: document.querySelector('#cc').checked, locked: document.querySelector('#cc').disabled, shown: getComputedStyle(document.querySelector('.caption')).display !== 'none' }));
  ok('z7: voice off: Captions ticked, locked, and the caption shows', r.on && r.locked && r.shown, JSON.stringify(r));
  await ctx.close(); });

/* (z8) step 1 builds once: on load its picture is whole and still (a build keyed on .at is held at its end); Play builds it
   from the start */
part(async () => { const { page, ctx } = await open(M1);
  await page.waitForTimeout(600);
  const r = await page.$eval('.pic svg', s => s.getAnimations({ subtree: true }).filter(a => a.animationName && Number.isFinite(a.effect.getComputedTiming().endTime)).map(a => ({ n: a.animationName, st: a.playState, end: a.currentTime >= a.effect.getComputedTiming().endTime - 2 })));
  ok('z8: m1 step 1 on load: (setup) it has a finite build animation', r.length > 0, JSON.stringify(r));
  ok('z8: m1 step 1 on load: every build animation held at its end', r.every(x => x.st === 'paused' && x.end), JSON.stringify(r));
  await page.click('#play'); await sentence(page, 0); await page.waitForTimeout(100);
  const t = await page.$eval('.pic svg', s => s.getAnimations({ subtree: true }).filter(a => a.animationName === 'hkcount').map(a => [a.playState, a.currentTime]));
  ok('z8: Play builds it from the start (the count runs again)', t.length > 0 && t.every(([st, c]) => st === 'running' && c < 900), JSON.stringify(t));
  await ctx.close(); });

/* (z9) the answer lands in the picture: the reward selector .pic:has(~ .ask .go:not([hidden])) matches once a question is
   answered right, on choice (fixture 12) and number steps (m1 9 and 11); the picture's aria-label is the pre-answer one
   until then, and data-label-done after */
const reward = page => page.evaluate(() => !!document.querySelector('.pic:has(~ .ask .go:not([hidden]))'));
for (const n of [9, 11]) part(async () => {
  const { page, ctx } = await open(M1.replace('?mute', `?mute#step=${n}`));
  ok(`z9: m1 step ${n}: (setup) no reward before the answer`, !(await reward(page)));
  const v = await page.evaluate(n => window.__lesson.B[n - 1].ask.num, n);
  await page.fill('#numIn', String(v)); await page.click('.ask form button[type=submit]'); await page.waitForTimeout(300);
  ok(`z9: m1 step ${n}: answered right, the reward selector matches`, await reward(page));
  await ctx.close(); });
part(async () => { const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=12'));
  const lab = () => page.$eval('.pic svg', s => s.getAttribute('aria-label')), won = () => page.$eval('.pic .won', e => +getComputedStyle(e).opacity);
  ok('z9: fixture 12 before the answer: the pre-answer label, the reward hidden', (await lab()) === 'fixture answer: a wheel' && (await won()) === 0, await lab());
  await page.click('.ask .choices button[data-j="1"]'); await page.waitForTimeout(200);
  ok('z9: fixture 12 answered: data-label-done is the label, the reward shows', (await lab()) === 'fixture answer: the wheel turns right' && (await won()) === 1, await lab());
  await page.click('#prev'); await page.waitForTimeout(200); await page.click('#next'); await page.waitForTimeout(200);
  ok('z9: fixture 12 back again (answered): still the answered label', (await lab()) === 'fixture answer: the wheel turns right', await lab());
  await ctx.close(); });

/* (z10) a short screen (640×400, a laptop at 200 %): answering m1 step 13 offers "Watch it in the picture", which brings the
   whole picture on screen and plays it again (a fresh copy); the keyboard hint is in the header there, the bar's own hidden */
part(async () => { const { page, ctx } = await open(M1.replace('?mute', '?mute#step=13'), { width: 640, height: 400 });
  ok('z10: 640×400: the keyboard hint shows in the header', await page.$eval('header .hkeys', e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0));
  const ans = await page.evaluate(() => window.__lesson.B[12].ask.ans);
  await page.click(`.ask .choices button[data-j="${ans}"]`); await page.waitForTimeout(800);
  ok('z10: 640×400 answered: "Watch it in the picture" shows', await page.$eval('.ask .replay', e => getComputedStyle(e).display !== 'none'));
  await page.$eval('.pic svg', s => { s.dataset.old = '1'; });
  await page.click('.ask .replay'); await page.waitForTimeout(300);
  const r = await page.$eval('.pic svg', s => { const b = s.getBoundingClientRect(); return { fresh: !s.dataset.old, top: Math.round(b.top), bottom: Math.round(b.bottom), ih: innerHeight }; });
  ok('z10: ...and brings the whole picture on screen, played again', r.fresh && r.top >= 0 && r.bottom <= r.ih, JSON.stringify(r));
  await ctx.close(); });
part(async () => { const { page, ctx } = await open(M1.replace('?mute', '?mute#step=13'), { width: 1280, height: 800 });
  ok('z10: 1280×800: the header hint hidden (the bar has its own), and no replay control after answering', await page.$eval('header .hkeys', e => getComputedStyle(e).display === 'none'));
  const ans = await page.evaluate(() => window.__lesson.B[12].ask.ans);
  await page.click(`.ask .choices button[data-j="${ans}"]`); await page.waitForTimeout(300);
  ok('z10: 1280×800: no "Watch it in the picture" (the picture is on screen)', await page.$eval('.ask .replay', e => getComputedStyle(e).display === 'none'));
  await ctx.close(); });

/* (z11) a step with a card AND a picture (m1 step 14: the end card over P.end) never draws one over the other, at desktop
   (card in the right-hand column) and phone (card, then picture) */
for (const [w, h] of [[1280, 800], [390, 844]]) part(async () => {
  const { page, ctx } = await open(M1.replace('?mute', '?mute#step=14'), { width: w, height: h }); await page.waitForTimeout(600);
  const r = await page.evaluate(() => { const a = document.querySelector('main > .card:not([hidden])')?.getBoundingClientRect(), b = document.querySelector('main > .pic:not([hidden]) svg')?.getBoundingClientRect();
    return a && b ? { hit: a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, a: [a.left, a.top, a.right, a.bottom].map(Math.round), b: [b.left, b.top, b.right, b.bottom].map(Math.round) } : null; });
  ok(`z11: ${w}×${h} step 14: the end card and the picture do not overlap`, r && !r.hit, JSON.stringify(r));
  await ctx.close(); });

/* (z12) m1 step 1 fills a wide stage (lane T1; the owner: "on the first slide itself you lost me"): at a desktop size its
   picture is at least 70 % of the picture column wide, and still is after the window is resized across the dock (a phone
   width, where it is drawn taller than wide as before, and back), with every drawn part inside the cropped frame */
const fits = page => page.evaluate(() => { const pe = document.querySelector('main > .pic'), s = pe.querySelector('svg'), v = s.getAttribute('viewBox').split(/[\s,]+/).map(Number), b = s.getBBox();
  return { pct: Math.round(100 * s.getBoundingClientRect().width / pe.clientWidth), tall: v[3] > v[2], inside: b.x >= v[0] - .5 && b.y >= v[1] - .5 && b.x + b.width <= v[0] + v[2] + .5 && b.y + b.height <= v[1] + v[3] + .5 }; });
for (const [w, h] of [[1280, 800], [1440, 900]]) part(async () => {
  const { page, ctx } = await open(M1, { width: w, height: h }); await page.waitForTimeout(600);
  const r = await fits(page);
  ok(`z12: ${w}×${h} m1 step 1: the picture is at least 70 % of the column wide`, r.pct >= 70, JSON.stringify(r));
  if (w === 1280) {
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(400);
    const n = await fits(page);
    ok('z12: resized to 390×844: the phone arrangement (taller than wide), every part inside the frame', n.inside && n.tall, JSON.stringify(n));
    await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(400);
    const d = await fits(page);
    ok('z12: and back to 1280×800: every part inside the frame, at least 70 % wide', d.inside && d.pct >= 70, JSON.stringify(d));
  }
  await ctx.close(); });

/* (z13) m1 steps 4 and 7, the fan from the side (lane T2; the owner: "it is not changing direction when it is moving from
   green to pink"): upstream of the fan every moving parcel keeps its height (straight in, no swirl); past the fan each one
   spirals round the axis, so its height on the page changes as it goes (pics/side.js) */
for (const n of [4, 7]) part(async () => {
  const { page, ctx } = await open(M1.replace('?mute', `?mute#step=${n}`)); await page.waitForTimeout(400);
  await page.click('#play'); await sentence(page, 0);
  const xf = await page.$eval('.pic svg [data-k=sBl]', e => +e.getAttribute('x') + +e.getAttribute('width') / 2), tr = new Map();
  for (let i = 0; i < 30; i++) {
    const s = await page.$$eval('.pic svg circle:has(> animate[attributeName=cx])', cs => cs.map(c => [c.cx.animVal.value, c.cy.animVal.value, c.classList.contains('hero')]));
    s.forEach(([x, y, h], j) => { const t = tr.get(j) || { h, up: [], dn: [] }; if (x < xf - 12) t.up.push(y); else if (x > xf + 12) t.dn.push(y); tr.set(j, t); });
    await page.waitForTimeout(130);
  }
  const span = a => a.length ? Math.max(...a) - Math.min(...a) : 0, all = [...tr.values()];
  const rep = JSON.stringify(all.map(t => ({ hero: t.h, up: +span(t.up).toFixed(1), nUp: t.up.length, dn: +span(t.dn).toFixed(1), nDn: t.dn.length })));
  ok(`z13: m1 step ${n}: moving parcels in the side view`, all.length >= 3 && all.some(t => t.h), rep);
  ok(`z13: m1 step ${n}: upstream of the fan every parcel keeps its height`, all.every(t => span(t.up) < 0.5) && all.some(t => t.up.length >= 3), rep);
  ok(`z13: m1 step ${n}: past the fan every parcel's height changes (it spirals), the hero's most of all`, all.filter(t => t.dn.length >= 4).every(t => span(t.dn) > 3) && all.some(t => t.h && t.dn.length >= 4 && span(t.dn) > 15), rep);
  await ctx.close(); });

/* a close note on the value in the box `inp`, sent with Enter: the focus stays, the live region is given the note once, Enter again on
   the same value does nothing, and `right`, typed at once, replaces the old value and is right */
async function closeNote(page, inp, box, tag, right) {
  await page.focus(inp); await page.evaluate(q => { const f = document.querySelector(q); window.__put = 0; new MutationObserver(l => { if (l.some(m => m.addedNodes.length)) window.__put++; }).observe(f, { childList: true, subtree: true, characterData: true });
    /* the live regions that are exposed before the note comes: only a text put into one of these is sure to be read */
    const root = f.closest('.item, .ask') || document.body; window.__live = [...root.querySelectorAll('[aria-live=polite],[role=status]')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'); window.__said = 0; window.__was = window.__live.map(e => e.textContent.trim()).join('');
    window.__live.forEach(e => new MutationObserver(l => { if (l.some(m => [...m.addedNodes].some(n => /Close/.test(n.textContent)))) window.__said++; }).observe(e, { childList: true, subtree: true, characterData: true })); }, box);
  await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  const see = () => page.evaluate(([i, q]) => { const f = document.querySelector(q), x = document.querySelector(i); return { t: f.textContent.trim(), html: f.innerHTML, put: window.__put, live: window.__live.filter(e => e.isConnected && e.textContent.trim().startsWith('Close')).length === 1 && [...document.querySelectorAll('[aria-live=polite],[role=status]')].filter(e => /^Close/.test(e.textContent.trim())).length === 1, said: window.__said, shown: !f.hidden && f.getBoundingClientRect().height > 0, focus: !!x && document.activeElement === x, bad: !!x && x.getAttribute('aria-invalid') === 'true', all: !!x && x.selectionStart === 0 && x.selectionEnd === x.value.length }; }, [inp, box]);
  const a = await see(); ok(`${tag}, after a close note the focus stays in the box, its value selected and not marked wrong, and a live region that was there before gets the note once`, /^Close/.test(a.t) && a.focus && a.all && !a.bad && a.shown && a.live && a.said === 1 && a.put === 1, JSON.stringify({ ...a, html: '' }));
  await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await page.waitForTimeout(80); const c = await see(); ok(`${tag}, Enter again on the same value does nothing`, c.html === a.html && c.put === a.put && c.said === a.said && c.focus, `${c.t} · given ${c.put} times`);
  if (right) { await page.keyboard.type(right); await page.keyboard.press('Enter'); await page.waitForTimeout(150); const d = await page.evaluate(([i, q]) => { const x = document.querySelector(i), f = document.querySelector(q); return { gone: !x || x.disabled || /^✓?\s*Right/.test(f.textContent.trim()), t: f.textContent.trim() }; }, [inp, box]); ok(`${tag}, the corrected value typed at once replaces it and is right`, d.gone, d.t); }
}

/* (k3) the shared runtime fixes found by the f1, t1 and c1 panels (lane K3), on fixture/k3-watch.html and k3-practice.html */
part(async () => { const { page, ctx, errors } = await open('kit/lesson/test/fixture/k3-watch.html?mute');
  const submit = async v => { await page.fill('#numIn', v); await page.click('.ask form button[type=submit]'); await page.waitForTimeout(150); };
  const fb = () => page.$eval('.ask .fb', e => ({ t: e.textContent, bad: e.classList.contains('bad'), hidden: e.hidden }));
  // 1. a typed unit is read: 9.504 N where kN is asked is a named mistake, never right
  await submit('9.504 N');
  let f = await fb();
  ok('k3 1: Watch, "9.504 N" for a kN answer is marked wrong, naming both units', f.bad && /That is in N, but the answer is in kN/.test(f.t) && await page.$eval('#numIn', e => e.getAttribute('aria-invalid')) === 'true' && await page.$eval('.ask .go', e => e.hidden), f.t);
  // 2. 9.50 has 3 significant figures: right, not a close note
  await submit('9.50');
  f = await fb();
  ok('k3 2: Watch, "9.50" for 9.504 kN is right (3 significant figures)', /^Right\./.test(f.t.trim()) && !(await page.$eval('.ask .go', e => e.hidden)), f.t);
  // 3. the formula note comes from this question only: no P/ṁ note; the letter o typed for a zero is named
  await page.evaluate(() => window.__lesson.go(1)); await page.waitForTimeout(150);
  await submit('m*(Vj - Vo)');
  f = await fb();
  ok('k3 3: Watch, a thrust formula never gets m1\'s P/ṁ note', !/P\/ṁ/.test(f.t), f.t);
  ok('k3 3: Watch, "Vo" for V₀ is named', /V₀ ends in a zero, not the letter o/.test(f.t), f.t);
  // 7. → on an unanswered question says why it waits, on screen and in a live region; answered, → goes on
  await page.evaluate(() => window.__lesson.go(2)); await page.waitForTimeout(150);
  await page.focus('#askq'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150);
  const kh = await page.evaluate(() => { const h = document.querySelector('.ask .keyhint'); return h && { t: h.textContent, role: h.getAttribute('role'), shown: h.getBoundingClientRect().height > 0 && getComputedStyle(h).visibility !== 'hidden' }; });
  ok('k3 7: → on an unanswered question shows and announces "Answer the question to go on"', kh && /^Answer the question to go on\./.test(kh.t) && kh.role === 'status' && kh.shown && (await step(page)) === 3, JSON.stringify(kh));
  await page.click('.ask .choices button[data-j="1"]'); await page.waitForTimeout(150);
  ok('k3 7: the hint goes once the question is answered', !(await page.$('.ask .keyhint')));
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(200);
  ok('k3 7: answered, → in the question card goes on', (await step(page)) === 4, String(await step(page)));
  // 6. a close note leaves the focus in the box (owner's list, 2026-12-23): read by the live region, the corrected value typed over the old one, and the same value again does nothing
  { const n = await page.evaluate(() => { const e = document.querySelector('.ask .notes'), b = document.querySelector('.ask .fb'); return e && { t: e.textContent, seen: e.getClientRects().length, abs: getComputedStyle(e).position, box: b.getClientRects().length }; }); ok('k3 6: Watch, the region for messages is there from the start, empty and without room, and no empty message box shows', !!n && !n.t && n.seen > 0 && n.abs === 'absolute' && n.box === 0, JSON.stringify(n)); }
  await page.fill('#numIn', '50'); for (let k = 0; k < 2; k++) { await page.click('.ask form button[type=submit]'); await page.waitForTimeout(60); } ok('k3 6: Watch, Check again on the same close value puts the focus in the box', await page.evaluate(() => document.activeElement.id === 'numIn'));   // 50 for 51.64: one figure. Two right figures count in Watch (rules.mjs)
  await submit('99');   // another message, so that 50 is new again
  { const was = await page.evaluate(() => { const a = LESSON.steps.find(s => s.ask && s.ask.num === 51.64).ask, w = [a.num, a.tol]; a.num = 40.02; a.tol = .01; return w; }); await submit('40'); const z = (await fb()).t; await page.evaluate(([n, t]) => { const a = LESSON.steps.find(s => s.ask && s.ask.num === 40.02).ask; a.num = n; a.tol = t; }, was); await submit('99'); await submit('50'); const n = (await fb()).t; await submit('99');
    ok('the zero: in the Watch, 40 for 40.0 says to write the last zero, and 50 for 51.6 does not', /^Close.*If the last figure is a zero, write it too\. This one is not marked wrong/.test(z) && /^Close/.test(n) && !/zero/.test(n), `${z} · ${n}`); }
  await page.fill('#numIn', '50'); await closeNote(page, '#numIn', '.ask .fb', 'k3 6: Watch', '51.68');
  // 4. a unit's own picture styles win over player.css (text, and a class)
  await page.evaluate(() => window.__lesson.go(4)); await page.waitForTimeout(200);
  const ps = await page.evaluate(() => ['.plain', '.mine'].map(s => { const c = getComputedStyle(document.querySelector('.pic svg ' + s)); return [c.fontSize, c.fill, c.fontFamily]; }));
  ok('k3 4: a picture\'s own <style> wins over player.css', ps[0][0] === '22px' && ps[1][0] === '31px' && ps[1][1] === 'rgb(1, 2, 3)' && /monospace/.test(ps[1][2]), JSON.stringify(ps));
  ok('k3: Watch fixture, no page or console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await ctx.close(); });
part(async () => { const PR = 'kit/lesson/test/fixture/k3-practice.html';
  const openP = async q => { const ctx = await browser.newContext({ viewport: VP }); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort()); const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(BASE + PR + q); await page.waitForSelector('form.final input', { state: 'attached' }); return { page, ctx, errors }; };
  const submit = async (page, v) => { await page.fill('form.final input', v); await page.click('form.final button[type=submit]'); await page.waitForTimeout(150); };
  const fbp = page => page.$eval('.item .fb', e => ({ t: e.textContent, bad: e.classList.contains('bad') }));
  let { page, ctx, errors } = await openP('?skill=k3.thrust');
  // 5. a hidden line stays hidden whatever display the page gives it
  ok('k3 5: a hidden "Next review" line is not displayed, whatever the page CSS says', await page.$eval('#due', e => getComputedStyle(e).display) === 'none');
  ok('k3 5: JetPractice.nextReview() is null with nothing mastered', await page.evaluate(() => window.JetPractice.nextReview && window.JetPractice.nextReview() === null));
  ok('k3 5: JetPractice.nextReview() gives the date of the next review', await page.evaluate(() => { const s = window.JetPractice.skill('k3.thrust'); s.mastered = true; s.due = Date.now() + 3 * 864e5; const r = window.JetPractice.nextReview(); s.mastered = false; return r && r.text; }) === 'in 3 days, 1 skill');
  await submit(page, '9.504 N');
  let f = await fbp(page);
  ok('k3 1: Practise, "9.504 N" for a kN answer is marked wrong, naming both units', f.bad && /That is in N, but the answer is in kN/.test(f.t), f.t);
  await page.fill('form.final input', '9.5'); await closeNote(page, 'form.final input', '.item .fb', 'k3 6: Practise');
  ok('k3: Practise fixture, no page errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
  ({ page, ctx, errors } = await openP('?design'));
  await page.fill('form.predict input', '3000'); await page.click('form.predict button[type=submit]'); await page.waitForTimeout(150);
  await submit(page, '57.5 rev/s');
  f = await page.$eval('.item .fb', e => ({ t: e.textContent, bad: e.classList.contains('bad') }));
  ok('k3 1: Do, "57.5 rev/s" for an rpm answer is marked wrong, naming both units', f.bad && /That is in rev\/s, but the answer is in rpm/.test(f.t), f.t);
  await submit(page, '3450 rpm');
  ok('k3 1: Do, "3450 rpm" for an rpm answer is right', /^Right\./.test(await page.$eval('.item .fb', e => e.textContent.trim())), await page.$eval('.item .fb', e => e.textContent));
  await ctx.close();
  ({ page, ctx, errors } = await openP('?skill=k3.derive'));
  await submit(page, 'm*(Vj - Vo)');
  f = await fbp(page);
  ok('k3 3: Practise, a thrust formula never gets m1\'s P/ṁ note, and "Vo" for V₀ is named', !/P\/ṁ/.test(f.t) && /V₀ ends in a zero, not the letter o/.test(f.t), f.t);
  await ctx.close(); });

/* (j) judging and mastery (player batch 2, lane J), through the real practice forms on fixture/j-practice.html */
part(async () => { const { page, ctx, errors } = await (async () => { const ctx = await browser.newContext({ viewport: VP }); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort()); const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(BASE + 'kit/lesson/test/fixture/j-practice.html'); return { page, ctx, errors }; })();
  const say = async (v, form = 'form.final') => { await page.fill(`${form} input`, v); await page.click(`${form} button[type=submit]`); await page.waitForTimeout(30); return page.evaluate(() => { const f = document.querySelector('.item .fb'), go = document.querySelector('.item > .go'); return { t: f.hidden ? '' : f.textContent.trim(), bad: f.classList.contains('bad'), over: !go.hidden }; }); };
  const step = i => `.chain li[data-i="${i}"] form`, num = (ans, x = {}) => ({ steps: [{ label: 'First', show: 'x', v: 85.2, unit: 'K' }, { label: 'Last', show: 'y', v: ans, unit: x.unit ?? 'kJ/kg' }], ask: 'w', ans, unit: 'kJ/kg', tol: Math.abs(ans) * 0.002, traps: [], ...x });
  const play = (P, stage, more) => page.evaluate(([P, s, m]) => window.play(P, s, m), [P, stage, more]);
  const few = (f, n) => !f.bad && !f.over && /^Close: /.test(f.t) && f.t.includes(`${n} significant figure`) && /Not counted as wrong/.test(f.t);
  /* J2: a correct rounding with too few figures gets the free reminder in every box, before any slip message or miss */
  for (const [ans, typed, n, traps, why] of [[-0.2314, '-0.23', 2, [[-0.2296, 'A slip.']], ''], [0.8462, '0.85', 2, [[0.8508, 'A slip.']], ''], [57.4, '57', 2, [[57.1, 'You used cp = 1.']], ''], [44.9, '45', 2, [[45.04, 'You used cp = 1.']], ' (never "You used cp = 1")'], [188.2, '190', 2, [[189.1, 'Divide, do not multiply.']], ''], [0.649352, '0.6', 1, [], ''], [2177.66, '2000', 1, [[1990, 'You took litres from kilograms.']], ''], [-0.135, '-0.14', 2, [], ' (a half, below zero)']]) {
    await play(num(ans, { traps }), 2); let f = await say(typed); ok(`j2: on your own, ${typed} for ${ans} is a free reminder${why}`, few(f, n), f.t);
    f = await say(String(+ans.toPrecision(3))); ok(`j2: then ${ans} to 3 figures is right, and still clean`, f.over && /near answer was not counted as wrong/.test(f.t), f.t);
    await play(num(ans, { traps: [], steps: [{ label: 'First', show: 'x', v: ans, unit: 'kJ/kg', traps }, { label: 'Last', show: 'y', v: 10, unit: 'K' }], ans: 10, unit: 'K' }), 1); f = await say(typed, step(0)); const within = Math.abs(+typed - ans) <= Math.abs(ans) * 0.01;
    ok(`j2: in a guided step, ${typed} for ${ans} too`, few(f, n) || within && !f.bad, f.t);
    await page.evaluate(P => window.check(P), num(ans, { traps })); f = await say(typed); ok(`j2: in a check or a review, ${typed} for ${ans} too`, few(f, n), f.t); }
  { await play(num(9.876, { steps: [{ label: 'Ratio', show: 'x', v: 1.04716, unit: '', tol4: true, traps: [[1.0509, 'You left out η.']] }, { label: 'Last', show: 'y', v: 9.876, unit: 'K' }] }), 1); const f = await say('1.05', step(0)); ok('j2: 1.05 where the box needs 4 decimals is a free note, not the slip near it', !f.bad && /^Close: that is the answer rounded/.test(f.t), f.t); }
  /* and nothing that is not a correct rounding gets it: a slip stays that slip, a wrong number a miss */
  for (const [ans, typed, traps, want] of [[57.4, '56', [[56.1, 'A slip.']], /A slip/], [173, '100', [], /Not yet/], [44.9, '46', [], /Not yet/], [0.8462, '0.8508', [[0.8508, 'A slip.']], /A slip/], [0.7068, '0.7000', [[0.69999, 'λ left out.']], /λ left out/]]) { await play(num(ans, { traps, tol: 1e-5 }), 2); const f = await say(typed); ok(`j2: ${typed} for ${ans} is still marked (${want.source})`, f.bad && want.test(f.t), f.t); }
  /* a right value that only lacks its zero costs nothing, however often */
  { await play({ ...num(0.54), steps: [{ label: 'First', show: 'x', v: 0.38004, unit: 'K' }, { label: 'Last', show: 'y', v: 0.54004, unit: 'kJ/kg' }], ans: 0.54004, tol: 0.002 }, 1); let f = await say('0.38', step(0)); ok('j2: 0.38 for 0.380 is the free reminder', few(f, 2), f.t); await say('0.380', step(0)); f = await say('0.54', step(1)); ok('j2: a second missing zero is still not counted', few(f, 2) && !/second close note/.test(f.t), f.t); f = await say('0.540', step(1)); ok('j2: and the answer is still clean', f.over && !/does not count as clean/.test(f.t) && /Clean/.test(f.t), f.t); }
  /* a correct rounding with too few figures never counts, first or second, in any box; other close notes still do */
  { const clean = f => f.over && !/does not count as clean/.test(f.t) && /near answer was not counted as wrong/.test(f.t), free = f => !f.bad && !f.over && /^Close/.test(f.t) && !/second close note/.test(f.t); let f, g;
    await play(num(593.678), 2); f = await say('600'); g = await say('590'); ok('j2: on your own, 600 and then 590 for 593.678 are both free', free(f) && free(g), g.t); f = await say('594'); ok('j2: and the answer is still clean', clean(f), f.t);
    const two = (a, x) => ({ ...num(593.678), steps: [{ label: 'First', show: 'x', v: a, unit: 'K', ...x }, { label: 'Last', show: 'y', v: 593.678, unit: 'kJ/kg' }] });
    await play(two(85.237), 1); f = await say('90', step(0)); g = await say('85', step(0)); ok('j2: in a step box, 90 and then 85 for 85.237 are both free', free(f) && free(g), `${f.t} · ${g.t}`); await say('85.2', step(0));
    f = await say('598.68', step(1)); g = await say('590', step(1)); ok('j2: in the last step box, 590 after the near value 598.68 is free', free(f) && free(g), g.t); f = await say('594', step(1)); ok('j2: and the problem is still clean', clean(f), f.t);
    await play(two(1.04716, { unit: '', tol4: true }), 1); await say('1', step(0)); f = await say('1.05', step(0)); ok('j2: 1 and then 1.05 where the box needs 4 decimals are both free', free(f), f.t); await say('1.0472', step(0)); f = await say('594', step(1)); ok('j2: and that problem is still clean', clean(f), f.t);
    await play(num(51.68), 2); await say('51'); f = await say('52.0'); ok('j2: 51 (cut off) and then 52.0 (a zero added) for 51.68 still count', /second close note/.test(f.t), f.t); f = await say('50'); ok('j2: a rounding after them is not called the second close note', free(f) && /Not counted as wrong/.test(f.t), f.t); f = await say('51.7'); ok('j2: and that answer is not clean', f.over && /does not count as clean/.test(f.t), f.t);
    const marks = async (a, b) => { await page.fill(`${step(0)} input`, a); await page.fill(`${step(1)} input`, b); await page.click('.item .markall'); await page.waitForTimeout(30); return page.evaluate(() => { const f = document.querySelector('.item .fb'), go = document.querySelector('.item > .go'); return { t: f.hidden ? '' : f.textContent.trim(), bad: f.classList.contains('bad'), over: !go.hidden }; }); };
    await play({ ...num(593.678), multi: true, steps: [{ label: 'First', show: 'x', v: 143.31, unit: 'K', key: true }, { label: 'Last', show: 'y', v: 593.678, unit: 'kJ/kg', key: true }] }, 2); f = await marks('100', '600'); g = await marks('140', '590'); ok('j2: marked together, roundings in every box are free, twice', free(f) && free(g), g.t); f = await marks('143', '594'); ok('j2: and those results are still clean', clean(f), f.t); }
  /* after a close note the focus stays in the box, wherever the box is, and Enter again on the same value costs nothing; another value still counts */
  { const again = async () => { const at = await page.evaluate(() => document.querySelector('.item .fb').innerHTML); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await page.waitForTimeout(30); return at === await page.evaluate(() => document.querySelector('.item .fb').innerHTML); }, read = () => page.evaluate(() => { const f = document.querySelector('.item .fb'); return { t: f.hidden ? '' : f.textContent.trim(), over: !document.querySelector('.item > .go').hidden }; });
    const enter = async v => { await page.keyboard.type(v); await page.keyboard.press('Enter'); await page.waitForTimeout(30); return read(); };
    await play(num(593.678), 1); await page.fill(`${step(0)} input`, '85'); await closeNote(page, `${step(0)} input`, '.item .fb', 'j2: in a step box', '85.2');
    const two = { ...num(51.68), multi: true, steps: [{ label: 'First', show: 'x', v: 143.31, unit: 'K', key: true }, { label: 'Last', show: 'y', v: 51.68, unit: 'kJ/kg', key: true }] };
    await play(two, 2); await page.fill(`${step(0)} input`, '143.31'); await page.fill(`${step(1)} input`, '51'); await page.focus(`${step(1)} input`); await page.keyboard.press('Enter'); await page.waitForTimeout(30);
    let f = await read(), same = await again(); ok('j2: marked together, a close note leaves the focus in its box, and Enter again on the same value changes nothing', /^Close\./.test(f.t) && /Not counted as wrong/.test(f.t) && same && await page.evaluate(q => document.activeElement === document.querySelector(q), `${step(1)} input`), `${f.t} · then ${(await read()).t}`);
    f = await enter('51.7'); ok('j2: the corrected value, typed at once, is right, and those results are still clean', f.over && !/does not count as clean/.test(f.t), f.t);
    await play(num(51.68), 2); await page.fill('form.final input', '51'); await page.focus('form.final input'); await page.keyboard.press('Enter'); await page.waitForTimeout(30); same = await again(); f = await enter('52.0'); ok('j2: after Enter twice on 51, another close value is the second close note, as before', same && /second close note/.test(f.t), f.t); }
  /* 0.38 for 0.380: the note says what is missing, and only there. 380 for 380.3 has its zero already */
  { const Z = /If the last figure is a zero, write it too\./, one = async (ans, typed, tol) => { await play({ steps: [{ label: 'Last', show: 'y', v: ans, unit: 'K' }], ask: 'T', ans, unit: 'K', tol: tol || Math.abs(ans) * .002, traps: [] }, 2); return say(typed); };
    for (const [ans, typed, want] of [[.3803, '0.38', true], [2.4989, '2.5', true], [38.02, '38', true], [-.3803, '-0.38', true], [.3837, '0.38', false], [51.64, '52', false], [51.64, '52.0', false]]) { const f = await one(ans, typed); ok(`the zero: ${typed} for ${ans} is a free note ${want ? 'that says to write the last zero' : 'without a word about zeros to write'}`, !f.bad && /^Close/.test(f.t) && Z.test(f.t) === want, f.t); }
    { const f = await one(380.3, '380'); ok('the zero: 380 for 380.3 is right, its zero is there', f.over && !Z.test(f.t), f.t); }
    await play({ multi: true, ask: 'T', ans: 51.68, unit: 'K', tol: .1, traps: [], steps: [{ label: 'First', show: 'x', v: .3803, unit: 'K' }, { label: 'Last', show: 'y', v: 51.68, unit: 'K' }] }, 1); const f = await say('0.38', step(0)); ok('the zero: in a step box too', Z.test(f.t), f.t); }
  /* a question just drawn: its region for messages is there, exposed and empty, and takes no room; a miss is put into it once, and it is empty again with the message gone */
  { const at = () => page.evaluate(() => { const R = [...document.querySelectorAll('.item [aria-live=polite],.item [role=status]')].filter(e => e.getClientRects().length), n = document.querySelector('.item .notes'), b = document.querySelector('.item .fb'); return { n: R.length, notes: !!n && R.includes(n), t: n ? n.textContent : null, room: n ? n.offsetHeight + (getComputedStyle(n).position === 'absolute' ? 0 : 99) : null, box: b.getClientRects().length, all: R.map(e => e.textContent).join('') }; });
    await play(num(57.4), 2); let a = await at(); ok('live region: there from the start, empty and without room, no empty message box', a.notes && !a.all && a.room <= 1 && a.box === 0, JSON.stringify(a));
    await say('99'); a = await at(); ok('live region: a miss is put into it', /^Not yet/.test(a.t || ''), JSON.stringify(a)); await say('57.4'); await page.click('.item > .go'); await page.waitForTimeout(30); a = await at(); ok('live region: the next question starts with an empty one', a.notes && !a.all, JSON.stringify(a)); }
  /* Check pressed again on the same value: the focus goes back to the box */
  { await play(num(57.4), 2); await page.fill('form.final input', '57'); const go = '.item form.final button[type=submit]'; await page.click(go); await page.waitForTimeout(30); await page.click(go); await page.waitForTimeout(30); ok('Practise: Check again on the same close value puts the focus in the box', await page.evaluate(() => document.activeElement === document.querySelector('form.final input'))); }
  /* several step boxes open: a close note in one silences Enter there only. Another box, already filled, is marked when it is sent, with Enter or with its Check */
  { const three = { ...num(57.4), multi: true, steps: [{ label: 'First', show: 'x', v: 85.2, unit: 'K' }, { label: 'Second', show: 'z', v: 40.37, unit: 'K' }, { label: 'Last', show: 'y', v: 57.4, unit: 'K' }] }, note = () => page.evaluate(() => { const f = document.querySelector('.item .fb'); return { t: f.hidden ? '' : f.textContent.trim(), at: f.closest('li') ? f.closest('li').dataset.i : '', done: document.querySelector('.item .chain li[data-i="1"]').classList.contains('done') }; });
    for (const [by, send] of [['Enter', async () => { await page.focus(`${step(1)} input`); await page.keyboard.press('Enter'); }], ['Check', () => page.click(`${step(1)} button[type=submit]`)]]) for (const [what, v, good] of [['right', '40.37', f => f.done && !f.t], ['wrong', '77.7', f => !f.done && f.at === '1' && /^Not yet/.test(f.t)], ['empty', '', f => !f.done && f.at === '1' && /^Type a number first/.test(f.t)]]) {
      await play(three, 2); await say('99'); await page.fill(`${step(1)} input`, v); await page.fill(`${step(0)} input`, '85'); await page.focus(`${step(0)} input`); await page.keyboard.press('Enter'); await page.waitForTimeout(30); const a = await note(); await page.keyboard.press('Enter'); await page.waitForTimeout(30); const b = await note(); await send(); await page.waitForTimeout(30); const f = await note();
      ok(`j2: a close note in one step box, then ${by} in another that is ${what}: it is marked`, /^Close/.test(a.t) && a.at === '0' && b.t === a.t && good(f), `${a.t.slice(0, 40)} · ${JSON.stringify(f)}`); } }
  /* several boxes open at once: "Use as answer" fills the one the learner was in last, or the first empty one */
  { const many = { multi: true, steps: [['One', 11.1], ['Two', 22.2], ['Three', 33.3]].map(([label, v]) => ({ label, show: 'x', v, unit: 'K', key: true })), ask: 'T', ans: 33.3, unit: 'K', tol: .01, traps: [] };
    const box = '.item .chain li.blank input, .item form.final input', vals = () => page.$$eval(box, l => l.filter(e => e.offsetParent).map(e => e.value).join('|')), n = i => page.locator(box).nth(i);
    const sum = async t => { await page.fill('.item .panel.calc input', t); await page.click('.item .panel.calc [data-k="="]'); await page.click('.item .panel.calc [data-use]'); }, calc = () => page.click('.item [data-t=calc]');
    await play(many, 2); const open = await page.$$eval(box, l => l.filter(e => e.offsetParent && !e.disabled).length); ok('use as answer: the planted problem has several open boxes', open >= 2, String(open));
    await n(0).fill('5'); await n(1).click(); await calc(); await sum('6*7'); let v = await vals(); ok('use as answer: it fills the box the learner was in last', /^5\|42(\||$)/.test(v), v);
    await n(0).click(); await sum('2*4'); v = await vals(); ok('use as answer: another box chosen while the calculator is open', /^8\|42(\||$)/.test(v), v);
    await play(many, 2); await page.evaluate(() => { document.activeElement.blur(); }); await page.$$eval(box, l => { l[0].value = '5'; }); await page.evaluate(() => window.__practice && 0); await calc(); await sum('3*3'); v = await vals(); ok('use as answer: the learner was in no box, so the first empty one', /^5\|9(\||$)/.test(v), v); }
  /* the message at the end of Review is true, however a missed question was finished */
  { const end = async () => { await page.click('.item > .go'); await page.waitForTimeout(30); return page.$eval('.doneall .ctx', e => e.textContent); }, ask = () => page.evaluate(P => window.check(P), num(57.4));
    await ask(); await say('99'); await say('140'); await page.click('.item [data-t=sol]'); let t = await end(); ok('review: finished with the worked solution, the end does not say "right on a later try"', /^Right on the first try: 0 of 1\. The others needed a hint, another try or a worked solution\. To refresh them, look back at: /.test(t), t);
    await ask(); await say('99'); await say('57.4'); t = await end(); ok('review: right on the second try, the same sentence', /The others needed a hint, another try or a worked solution\./.test(t), t);
    await ask(); await page.click('.item [data-t=hint]'); await say('57.4'); t = await end(); ok('review: right at once after a hint, the same sentence', /The others needed a hint, another try or a worked solution\./.test(t), t);
    await ask(); await say('57.4'); t = await end(); ok('review: right at once, no such sentence', /^All 1 right on the first try\./.test(t), t); }
  /* J1: the formula box is filled with the question's own keys alone */
  { await play({ ctx: 'Write the work using cp, T₂ and T₃.', ask: 'w =', expr: 'cp*(T3 - T2)', vars: { T3: [600, 900], cp: [900, 1200], T2: [250, 400] }, traps: [['cp*(T2 - T3)', 'Swapped.']], work: ['w = cp(T₃ − T₂)'] }, 2);
    ok('j1: the keys are cp, T₂, T₃, then the signs', (await page.$$eval('.symkeys button', b => b.map(x => x.textContent).join(' '))) === 'cp T₂ T₃ π + − × ÷ ( ) ^ ² √');
    ok('j1: every key has a spoken name, and T₂ is read as T 2', await page.$$eval('.symkeys button', b => b.every(x => x.getAttribute('aria-label')) && b[1].getAttribute('aria-label') === 'T 2'));
    for (const k of ['cp', '×', '(', 'T₃', '−', 'T₂', ')']) await page.click(`.symkeys [data-sym="${k}"]`);
    const typed = await page.inputValue('form.final input'); await page.click('form.final button[type=submit]'); await page.waitForTimeout(30); ok('j1: the answer typed with the keys alone is right', typed === 'cp×(T₃−T₂)' && /^Right/.test(await page.$eval('.item .fb', e => e.textContent.trim())), typed);
    await play({ ctx: 'Write the work using cp, T₂ and T₃.', ask: 'w =', expr: 'cp*(T3 - T2)', vars: { T3: [600, 900], cp: [900, 1200], T2: [250, 400] }, traps: [['cp*(T2 - T3)', 'Swapped.']], work: ['w = cp(T₃ − T₂)'] }, 2);
    let f = await say('cp*(t2 - t3)'); ok('j1: a slip in small letters is that slip', f.bad && /Swapped/.test(f.t), f.t); f = await say('cp*(t3 - t2)'); ok('j1: small t₂ and t₃ are read as T₂ and T₃', f.over && /^Right/.test(f.t), f.t); }
  /* J5: progress. Two types of problem (kinds), numbers fresh on every draw */
  { const two = `(() => { let n = 0; return r => { const k = JetSkillsRT.cycle('j.two', ['a', 'b']), v = 20 + Math.floor(r() * 900) / 10; return { m: k, steps: [{ label: 'First', show: 'x', v: v / 2 + 3, unit: 'K' }, { label: 'Last', show: 'y', v, unit: 'kJ/kg' }], ask: 'w', ans: v, unit: 'kJ/kg', tol: v * 0.002, traps: [[v * 1.5, 'A slip.']], ctx: 'Type ' + k + '.' }; }; })()`;
    const start = more => page.evaluate(([src, m]) => window.play(eval(src), 2, m), [two, more]), P = () => page.evaluate(() => ({ kind: __practice.P.kind, variant: __practice.P.variant, ans: __practice.P.ans, s0: __practice.P.steps[0].v, stage: __practice.stage })), rec = () => page.evaluate(() => JSON.parse(JSON.stringify(JetPractice.skill('j.num')))), done = () => page.evaluate(() => JetPractice.types('j.num').done), solved = () => page.$eval('.item .solved', e => e.textContent).catch(() => null);
    await start({ streak: 1, seen: ['m:a', 'm:b'], cleanK: ['m:a', 'm:b'], tries: 5 }); let p = await P(); ok('j5: the finished problems are counted beside the circles', (await solved()) === 'Problems finished: 5', await solved());
    await say('3.33'); await say('4.44'); await page.click('.item [data-t=hint]'); let f = await say(String(p.ans)); ok('j5: a type that is done stays done after a right answer, with two misses and a hint', f.over && (await done()) === 2 && !/no longer done/.test(f.t), `${await done()} · ${f.t}`);
    ok('j5: every finished problem moves the count, a clean one or not', (await solved()) === 'Problems finished: 6', await solved());
    await page.click('.item > .go'); p = await P(); await say('3.33'); await say('4.44'); await page.click('.item [data-t=sol]'); ok('j5: a worked solution still takes the type back', (await done()) === 1, String(await done()));
    ok('j5: and it counts as finished too', (await solved()) === 'Problems finished: 7', await solved());
    await start({ streak: 1, seen: ['m:a', 'm:b'], cleanK: ['m:a', 'm:b'], tries: 5, missV: ['j.two:0', 'j.two:1'] }); p = await P(); f = await say(String(p.ans)); ok('j5: fresh numbers are never "this problem before", and a clean answer adds one', !/missed this problem/.test(f.t) && (await rec()).streak === 2, f.t);
    await start({ streak: 0, stage: 1, guided: 1, seen: ['m:a'], cleanK: [], tries: 2 }); p = await P(); f = await say(String(+p.ans.toPrecision(4)), step(0)); ok('j5: the right final answer in a step box is a free note', !f.bad && !f.over && /last step/.test(f.t) && /Not counted as wrong/.test(f.t), f.t);
    await say(String(p.s0), step(0)); f = await say(String(p.ans), step(1)); ok('j5: and the problem is still clean', f.over && /Right on the first try/.test(f.t), f.t);
    await start({ streak: 0, stage: 1, guided: 1, seen: ['m:a'], cleanK: [], tries: 2 }); p = await P(); f = await say(String(p.ans * 1.5), step(0)); ok('j5: another number in a step box is still a miss', f.bad, f.t); }
  /* a formula is the same problem again: getting it right the second time is recall, so that rule stays */
  { await play({ ctx: 'Write w using a.', ask: 'w =', expr: '2*b', vars: { b: [1, 9] }, traps: [], work: ['w = 2b'] }, 2, { missV: ['one'] }); const f = await say('2*b'); ok('j5: a formula missed before still says so', /missed this problem before/.test(f.t), f.t); }
  /* a review: right with help takes the skill back to practice, but its types stay done */
  { await page.evaluate(() => { const P = r => { const k = JetSkillsRT.cycle('j.rv', ['a', 'b']), v = 57.4; return { m: k, steps: [{ label: 'Last', show: 'y', v, unit: 'K' }], ask: 'T', ans: v, unit: 'K', tol: 0.1, traps: [] }; }; window.play(P, 2, { mastered: true, streak: 3, box: 1, due: Date.now() - 1e6, seen: ['m:a', 'm:b'], cleanK: ['m:a', 'm:b'], tries: 9 }); JetPractice.review(document.getElementById('p')); });
    await page.click('.item [data-t=hint]'); const f = await say('57.4'), z = await page.evaluate(() => [JetPractice.types('j.num').done, JetPractice.skill('j.num').mastered, JetPractice.skill('j.num').owed.length]); ok('j5: a review answered right with a hint: relearned from its type, no type lost', f.over && z[0] === 2 && z[1] === false && z[2] === 1, JSON.stringify(z) + f.t); }
  /* J4: a step's own slips are named in that step, whatever words they use; a draw where a slip gives the right answer is drawn again */
  { const own = (msg, first = [], key) => ({ steps: [{ label: 'First', show: 'x', v: 85.2, unit: 'K', traps: first, ...(key ? { key: true } : {}) }, { label: 'Second', show: 'y', v: 40.3, unit: 'K', traps: [[55.5, msg]] }, { label: 'Last', show: 'z', v: 12.3, unit: 'K' }], ask: 'T', ans: 12.3, unit: 'K', tol: 0.05, traps: [] });
    for (const [msg, first, why] of [['That is per minute. An hour is 3,600 s.', [], 'words like "per minute"'], ['A smaller radius means a slower blade.', [], 'the word radius'], ['That is in newtons.', [[70.1, 'That is in newtons.']], 'the same words as the step above']]) { await play(own(msg, first), 1); await say('85.2', step(0)); const f = await say('55.5', step(1)); ok(`j4: a step's own slip is named: ${why}`, f.bad && f.t.includes(msg), f.t); }
    await play({ ...own('x'), traps: [[29.9, 'Adds.']], steps: [{ label: 'First', show: 'x', v: 85.2, unit: 'K', traps: [[70.1, 'Adds.']] }, { label: 'Last', show: 'z', v: 12.3, unit: 'K', traps: [[29.9, 'Add the rise, not the work.']] }] }, 1); await say('85.2', step(0)); let f = await say('29.9', step(1)); ok('j4: the last step names its own slip where a slip of the problem has the same value', f.bad && /Add the rise, not the work/.test(f.t), f.t);
    await play(own('Check U first.', [[70.1, 'Check U first.']], true), 1); await say('85.2', step(0)); f = await say('55.5', step(1)); ok('j4: an exam shown step by step does not blame a box that is already right', f.bad && !/Check U first/.test(f.t), f.t);
    const r = await page.evaluate(() => { const served = (make, N = 300) => { let draws = 0, bad = 0; const S = { ['j.t' + Math.random()]: { title: 't', unit: 'j', gen: r => { draws++; return Object.assign({ ctx: '', hints: [], sense: '' }, make(r)); } } }; JetSkillsRT.add(S); const k = Object.values(S)[0]; for (let i = 0; i < N; i++) { const p = k.gen(Math.random, { solo: true }); if (p.hit) bad++; } return [bad, draws < N * 20]; };
      const hit = r => r() < 0.3, base = { ask: 'x', unit: 'K', tol: 0.1 };
      return { final: served(r => { const h = hit(r); return { ...base, hit: h, ans: 50, steps: [{ label: 'a', show: '', v: 50, unit: 'K' }], traps: [[h ? 50 : 60, 'A slip.']] }; }), guided: served(r => { const h = hit(r); return { ...base, hit: h, ans: 50, steps: [{ label: 'a', show: '', v: 20, unit: 'K', traps: [[h ? 20 : 30, 'A slip.']] }, { label: 'b', show: '', v: 50, unit: 'K' }], traps: [] }; }), inside: served(r => { const h = hit(r); return { ...base, hit: h, ans: 50, steps: [{ label: 'a', show: '', v: 20, unit: 'K', traps: [[h ? 20.15 : 30, 'A slip.']] }, { label: 'b', show: '', v: 50, unit: 'K' }], traps: [] }; }) }; });
    const last = await page.evaluate(() => { let draws = 0; const S = { 'j.last': { title: 't', unit: 'j', gen: () => { draws++; return { ctx: '', hints: [], sense: '', ask: 'x', unit: 'K', tol: 0.1, ans: 50, steps: [{ label: 'a', show: '', v: 50, unit: 'K', traps: [[50.4, 'A slip.']] }], traps: [[50.4, 'A slip.']] }; } } }; JetSkillsRT.add(S); S['j.last'].gen(Math.random, {}); return draws; });
    ok('j4: the last box is tested with the tolerance it is marked with: a slip outside it needs no redraw', last === 1, String(last));
    for (const [k, v] of Object.entries(r)) ok(`j4: no problem is served where a slip is marked right (${k === 'final' ? 'equal to the answer' : k === 'guided' ? 'equal to a guided step' : 'inside a guided step’s tolerance'})`, v[0] === 0 && v[1], JSON.stringify(v)); }
  for (const [ans, typed, free] of [[593.66, '1000', false], [504, '1000', false], [5.985, '10', false], [0.55, '1', false], [996, '1000', true], [9.96, '10', true]]) { await play({ steps: [{ label: 'Last', show: 'y', v: ans, unit: 'K' }], ask: 'T', ans, unit: 'K', tol: ans * 0.002, traps: [] }); const f = await say(typed); ok(`j2: ${typed} for ${ans} is ${free ? 'a rounding: a free note' : 'no rounding: a miss'}`, free ? !f.bad && !f.over && /Not counted as wrong/.test(f.t) : f.bad && !/rounded/.test(f.t), f.t); }
  /* J3: a message flagged soft only takes the place of a plain miss: a right answer, a free note and a named slip come first */
  { const K = 'Keep at least 4 figures until the last step.', P = (traps, steps) => ({ steps: steps || [{ label: 'Last', show: 'y', v: 51.64, unit: 'K' }], ask: 'T', ans: 51.64, unit: 'K', tol: 0.1, traps }), soft = v => [v, K, { soft: true }];
    await play(P([soft(52.6)])); let f = await say('52.6'); ok('j3: a soft message takes the place of "Near, but not a rounding"', f.bad && f.t.includes(K), f.t);
    await play(P([soft(56.2)])); f = await say('56.2'); ok('j3: and of a plain "Check your working"', f.bad && f.t.includes(K), f.t);
    await play(P([soft(52.0)])); f = await say('52'); ok('j3: never of the few-figures reminder', !f.bad && !f.t.includes(K) && /Not counted as wrong/.test(f.t), f.t);
    await play({ ...P([soft(51.6)], [{ label: 'Last', show: 'y', v: 51.68, unit: 'K' }]), ans: 51.68, tol: 0.05 }); f = await say('51.6'); ok('j3: never of the free note about a cut answer', !f.bad && !f.t.includes(K) && /cut off/.test(f.t), f.t);
    await play(P([soft(56.2), [56.3, 'A named slip.']])); f = await say('56.2'); ok('j3: a named slip comes before it', f.bad && /A named slip/.test(f.t), f.t);
    await play(P([soft(51.7)])); f = await say('51.7'); ok('j3: a right answer stays right', f.over, f.t);
    const two = [{ label: 'First', show: 'x', v: 85.2, unit: 'K' }, { label: 'Last', show: 'y', v: 51.64, unit: 'K' }];
    await play(P([soft(52.0), soft(51.95)], two), 1); await say('85.2', step(0)); f = await say('51.95', step(1)); ok('j3: never of the free note for a value close to the step', !f.bad && !f.t.includes(K), f.t);
    await play({ ...P([soft(62.2), [61.9, 'A named slip.']]), ans: 60, tol: 0.1, steps: [{ label: 'Last', show: 'y', v: 60, unit: 'K' }] }); f = await say('62.2'); ok('j3: a value that fits both a named slip and a soft message is the slip, even when the soft one is nearer', f.bad && /A named slip/.test(f.t) && !f.t.includes(K), f.t);
    await play({ ...P([soft(60.75), [61.2, 'A named slip.']]), ans: 60, tol: 0.1, steps: [{ label: 'Last', show: 'y', v: 60, unit: 'K' }] }); f = await say('60.61'); ok('j3: a slip that is named without the message is named with it: 60.61 is nearer 61.2 than the answer', f.bad && /A named slip/.test(f.t) && !f.t.includes(K), f.t);
    f = await say('60.59'); ok('j3: a slip that is not named without the message is not named because of it: 60.59 is nearer the answer', f.bad && !/A named slip/.test(f.t) && f.t.includes(K), f.t);
    /* the rule itself: the same values judged with and without soft messages, alone, in guided boxes and in boxes marked together; only a plain miss may change, and only into the message */
    { const res = await page.evaluate(K => { const S = v => [v, K, { soft: true }], N = (v, m) => [v, m], wrong = [], n = { seen: 0, soft: 0, slip: 0, free: 0, right: 0 };
        const cases = [[60, 0.1, [N(61.2, 'Slip A.'), N(57.5, 'Slip B.')], [60.75, 60.4, 61.5, 57.9, 59.2, 66]], [51.68, 0.05, [N(52.1, 'Slip A.'), N(103.36, 'Slip B.')], [51.6, 52, 51.95, 52.6, 50.9, 103]], [0.8462, 0.0005, [N(0.853, 'Slip A.')], [0.85, 0.849, 0.84, 0.856, 0.9]]];
        const submit = (f, v) => { f.querySelector('input').value = v; f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); };
        const judged = (ans, tol, traps, mode, v) => { const first = { label: 'First', show: 'x', v: 85.2, unit: 'K', key: mode === 'together' }, last = { label: 'Last', show: 'y', v: ans, unit: 'K', key: mode === 'together' };
          window.play({ steps: mode === 'alone' ? [last] : [first, last], multi: mode === 'together', ask: 'T', ans, unit: 'K', tol, traps }, mode === 'guided' ? 1 : 2);
          const q = s => document.querySelector(s), fb = q('.item .fb');
          if (mode === 'alone') submit(q('form.final'), v); else { submit(q('.chain li[data-i="0"] form'), '85.2'); if (mode === 'together') { q('.chain li[data-i="0"] input') && (q('.chain li[data-i="0"] input').value = '85.2'); q('.chain li[data-i="1"] input').value = v; q('.markall').click(); } else submit(q('.chain li[data-i="1"] form'), v); }
          return !q('.item > .go').hidden ? 'right' : (fb.classList.contains('bad') ? 'miss: ' : 'free: ') + fb.textContent.trim(); };
        for (const [ans, tol, slips, softs] of cases) for (const mode of ['alone', 'guided', 'together']) { const vals = new Set([...slips.map(t => t[0]), ...softs].flatMap(x => [String(x), x.toPrecision(3)])); for (let k = -15; k <= 15; k++) for (const d of [3, 4]) vals.add((ans * (1 + k / 500)).toPrecision(d)); for (const d of [1, 2]) vals.add(String(+ans.toPrecision(d)));
          for (const v of vals) { const was = judged(ans, tol, slips, mode, v), now = judged(ans, tol, [...slips, ...softs.map(S)], mode, v); n.seen++; if (was === 'right') n.right++; else if (/^free/.test(was)) n.free++; else if (/Slip [AB]/.test(was)) n.slip++;
            const plain = /^miss/.test(was) && !/Slip [AB]/.test(was) && /Near, but not|Check your working|Check this step/.test(was); if (now === was) continue; if (plain && now.includes(K) && !/Slip [AB]/.test(now)) n.soft++; else wrong.push(`${mode}, ${v} for ${ans}: "${was.slice(0, 70)}" became "${now.slice(0, 70)}"`); } }
        return { wrong, n }; }, K);
      ok('j3: with soft messages, the only change is a plain miss that becomes the message', !res.wrong.length && res.n.soft > 20 && res.n.slip > 20 && res.n.free > 20 && res.n.right > 10, `${JSON.stringify(res.n)}; ${res.wrong.length} other changes; ${res.wrong.slice(0, 3).join(' | ')}`); }
    await play({ ...P([soft(56.2)]), steps: [{ label: 'First', show: 'x', v: 85.2, unit: 'K', traps: [soft(93.3)] }, { label: 'Last', show: 'y', v: 51.64, unit: 'K' }] }, 1); await say('85.2', step(0)); f = await say('56.2', step(1)); ok('j3: a soft message in an earlier box does not count as named above', f.bad && f.t.includes(K), f.t);
    { await play({ multi: true, ask: 'Fill in every box', ans: 51.64, unit: 'K', tol: 0.1, traps: [], steps: [{ label: 'First', show: 'x', v: 85.2, unit: 'K', key: true, traps: [soft(93.3)] }, { label: 'Second', show: 'z', v: 40.3, unit: 'K', key: true, traps: [soft(44.4)] }, { label: 'Last', show: 'y', v: 51.64, unit: 'K', key: true }] });
      const boxes = await page.$$('.chain li.blank input'), vals = ['93.3', '44.4', '60.1']; for (let i = 0; i < boxes.length; i++) await boxes[i].fill(vals[i]); if (await page.$('.markall')) await page.click('.markall'); const notes = await page.$$eval('.stepfb', e => e.map(x => x.textContent)); ok('j3: boxes marked together: a soft message is not a named mistake that later boxes follow from', notes.length === 3 && notes[0].includes(K) && notes[1].includes(K) && !/follow/.test(notes.join(' ')), JSON.stringify(notes)); }
    const n = await page.evaluate(() => { let draws = 0; const S = { 'j.soft': { title: 't', unit: 'j', gen: () => { draws++; return { ctx: '', hints: [], sense: '', ask: 'x', unit: 'K', tol: 0.1, ans: 50, steps: [{ label: 'a', show: '', v: 50, unit: 'K' }], traps: [[50.05, 'soft', { soft: true }]] }; } } }; JetSkillsRT.add(S); S['j.soft'].gen(Math.random, {}); return draws; }); ok('j3: a soft message never causes a redraw', n === 1, String(n)); }
  ok('j: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await ctx.close(); });

/* (i) real lessons load clean and step through every step */
for (const url of ['modules/05-turbomachinery/lessons/m1/watch.html?mute', 'docs/lessons/foundations/f1-1/index.html?mute']) part(async () => {
  const { page, ctx, errors } = await open(url);
  const n = await page.evaluate(() => window.__lesson.B.length);
  for (let i = 1; i < n; i++) {
    await page.click('#next'); if ((await step(page)) === i) await page.click('#next');   // a question warns once, then skips
    await page.waitForTimeout(120);
  }
  ok(`i: ${url} reaches its last step`, (await step(page)) === n, `${await step(page)} / ${n}`);
  await page.waitForTimeout(900);
  ok(`i: ${url} no page or console errors`, errors.length === 0, errors.slice(0, 3).join(' | '));
  await ctx.close();
});

await Promise.all(Array.from({ length: SIDE }, async () => { for (let p; (p = parts.shift());) await p.run().catch(e => { fail++; console.log(`FAIL (the test threw) ${String(e.message).split('\n')[0]} (the part at line ${p.line})`); }); }));
} catch (e) { fail++; console.log('FAIL (the test threw) ' + String(e.message).split('\n')[0]); }
await browser.close(); srv.close();
console.log(`cues: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
