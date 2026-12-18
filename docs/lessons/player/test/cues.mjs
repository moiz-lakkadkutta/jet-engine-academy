#!/usr/bin/env node
/* Browser test of the picture cue contract (player.js, the comment above cuePic): node docs/lessons/player/test/cues.mjs
   Serves the repo, opens fixture/watch.html (and m1, f1-1) in headless Chromium with ?mute, so the silent caption timer
   paces the sentences (at least 1.4 s each); the test waits on the caption's current sentence (#cap .s.on).
   Exits non-zero on any failure and prints "cues: N passed, M failed". */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../../../tools/qa/node_modules/playwright/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = await new Promise(res => { const s = http.createServer((req, rsp) => {
  let f = path.join(ROOT, decodeURIComponent(req.url.split(/[?#]/)[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
  rsp.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(rsp);
}).listen(0, '127.0.0.1', () => res(s)); });
const BASE = `http://127.0.0.1:${srv.address().port}/`;
const FIX = 'docs/lessons/player/test/fixture/watch.html?mute';

let pass = 0, fail = 0;
const ok = (name, cond, info = '') => { if (cond) pass++; else { fail++; console.log(`FAIL ${name}${info ? ': ' + info : ''}`); } };
const browser = await chromium.launch({ headless: true });
try {

async function open(url, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: opts.width || 1280, height: 860 }, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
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
{ const { page, ctx } = await open(FIX);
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
  await ctx.close(); }
{ const { page, ctx } = await open(FIX);
  ok('b: unplayed step shows every part', await page.$$eval('.pic [data-at]', a => a.length > 0 && a.every(e => e.classList.contains('at'))));
  await ctx.close(); }

/* (c) Next from i to i+1 on the same stage morphs; (h) the clock runs after the step change */
{ const { page, ctx } = await open(FIX);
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
  await ctx.close(); }

/* (d) a jump of 2 (a step chip, then #step=) does not morph and renders the end state */
{ const { page, ctx } = await open(FIX);
  await page.click('.track button:nth-child(3)');
  ok('d: chip jump lands on step 3', (await step(page)) === 3);
  ok('d: chip jump does not morph', (await hasMorph(page)) === 0);
  ok('d: chip jump renders the end state', await page.$eval('.pic svg [data-k="arm"]', l => l.x2.animVal.value === 340));
  ok('d: chip jump keeps no ghost', await page.$$eval('.pic .onlyA', a => a.length === 0));
  await ctx.close(); }
{ const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=3'));
  ok('d: #step=3 renders the end state', (await step(page)) === 3 && (await hasMorph(page)) === 0 && await page.$eval('.pic svg [data-k="arm"]', l => l.x2.animVal.value === 340));
  await page.click('.track button:nth-child(1)');   // back by 2: a cut
  ok('d: back by 2 does not morph', (await hasMorph(page)) === 0 && await page.$eval('.pic svg [data-k="arm"]', l => l.x2.animVal.value === 120));
  await ctx.close(); }

/* (e) morphed parts keep .at through sentence 0 of the new step; new cued parts still build */
{ const { page, ctx } = await open(FIX);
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
  await ctx.close(); }

/* (f) reduced motion: every part shown, no running animations, the board at step.eq, no morph */
{ const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=2'), { reduce: true });
  await page.click('#play'); await sentence(page, 0);
  ok('f: every part shown while playing', await page.$$eval('.pic [data-at]', a => a.every(e => e.classList.contains('at'))));
  await page.click('#next'); await sentence(page, 0);
  ok('f: no morph', (await hasMorph(page)) === 0 && await page.$eval('.pic svg [data-k="arm"]', l => l.x2.animVal.value === 340));
  ok('f: no running animations in .pic', await page.$eval('.pic', p => p.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length === 0));
  ok('f: every part shown at sentence 0', await page.$$eval('.pic [data-at]', a => a.every(e => e.classList.contains('at'))));
  ok('f: the board is step.eq while playing', (await ariaEq(page)) === 'P = T × ω', await ariaEq(page));
  ok('f: SMIL stays paused', await page.$eval('.pic svg', s => s.animationsPaused()));
  await ctx.close(); }

/* (g) eqAt: sentence 0 shows eqAt[0], sentence 2 eqAt[2]; not playing shows step.eq */
{ const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=3'));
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
  await ctx.close(); }

/* (h) after a step change the loops run again (same picture: the svg is kept, its clock was paused) */
{ const { page, ctx } = await open(FIX.replace('?mute', '?mute#step=5'));
  await page.$eval('.pic svg', s => { s.pauseAnimations(); s.querySelector('.spin').style.animationPlayState = 'paused'; });
  ok('h: (setup) paused', await page.$eval('.pic svg', s => s.animationsPaused()));
  await page.click('#next');
  ok('h: step 6 keeps the same picture', (await step(page)) === 6);
  ok('h: SMIL clock unpaused on the step', await page.$eval('.pic svg', s => !s.animationsPaused()));
  ok('h: CSS loop running on the step', await page.$eval('.pic svg .spin', e => e.getAnimations().some(a => a.playState === 'running')));
  await ctx.close(); }

/* (i) real lessons load clean and step through every step */
for (const url of ['docs/lessons/turbo/m1/watch.html?mute', 'docs/lessons/foundations/f1-1/index.html?mute']) {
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
}

} catch (e) { fail++; console.log('FAIL (the test threw) ' + String(e.message).split('\n')[0]); }
await browser.close(); srv.close();
console.log(`cues: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
