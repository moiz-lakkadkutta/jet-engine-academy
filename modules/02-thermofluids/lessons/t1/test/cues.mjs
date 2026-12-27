#!/usr/bin/env node
/* t1's Watch against the picture cue contract (player.js, above cuePic), adapted from kit/lesson/test/cues.mjs:
     node modules/02-thermofluids/lessons/t1/test/cues.mjs
   (a) every step that first shows a picture builds it with the voice: a part with data-at="n" is drawn from sentence n,
       not before (muted: the caption timer paces the sentences); (b) reduced motion builds per sentence too;
   (c) every question step has its picture, board and question on screen at 1280×800, and its heading on screen at 390;
   (d) an answered number question shows its answer in the picture; (e) the Watch steps to its end with no errors. */
import { chromium, serve, open as open0, UNIT } from './serve.mjs';
const { srv, BASE } = await serve(), W = UNIT + 'watch.html?mute';
let pass = 0, fail = 0;
const ok = (name, cond, info = '') => { if (cond) pass++; else { fail++; console.log(`FAIL ${name}${info ? ': ' + info : ''}`); } };
const browser = await chromium.launch({ headless: true });
const open = async (url, o) => { const r = await open0(browser, BASE, url, o); await r.page.waitForFunction(() => window.__lesson); return r; };
const sentence = (page, n) => page.waitForFunction(n => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')) === n, n, { timeout: 15000 });
const step = page => page.$eval('#count', e => +e.textContent.split('/')[0]);
try {
  const { page: p0, ctx: c0 } = await open(W);
  const plan = await p0.evaluate(() => window.__lesson.B.map((b, i, B) => ({ i, n: window.LP.sentences(b.say).length, first: !!b.pic && !(i > 0 && B[i - 1].pic === b.pic), cues: b.pic ? [...b.pic.matchAll(/data-at="(\d+)"/g)].map(m => +m[1]) : [], ask: !!b.ask, num: b.ask && b.ask.num !== undefined ? b.ask.num : null })));
  await c0.close();
  /* (a) and (b) */
  for (const reduce of [false, true]) for (const s of plan.filter(s => s.first && s.cues.length && (!reduce || s.i === 3))) {
    const { page, ctx } = await open(W.replace('?mute', `?mute#step=${s.i + 1}`), { reduce });
    const tap = await page.evaluate(i => LESSON.steps[i].find ? LESSON.steps[i].ask.ans : -1, s.i); if (tap >= 0) await page.click(`.ask .choices button[data-j="${tap}"]`); else await page.click('#play');   // a line that answers a tap is said after the tap (step 4)
    let bad = [];
    for (let n = 0; n < s.n; n++) {
      await sentence(page, n);
      const st = await page.$$eval('.pic svg [data-at]', (els) => els.map(e => [+e.dataset.at, e.classList.contains('at')]));
      for (const [at, on] of st) if ((at <= n) !== on) bad.push(`sentence ${n}: part data-at=${at} ${on ? 'drawn early' : 'missing'}`);
    }
    ok(`a${reduce ? ' (reduced motion)' : ''}: step ${s.i + 1} builds with the voice`, !bad.length, bad.slice(0, 3).join('; '));
    await ctx.close();
  }
  /* (c) */
  for (const s of plan.filter(s => s.ask)) {
    for (const [w, h] of [[1280, 800], [390, 844]]) {
      const { page, ctx } = await open(W.replace('?mute', `?mute#step=${s.i}`), { width: w, height: h });
      await page.click('#next'); if ((await step(page)) === s.i) await page.click('#next'); await page.waitForTimeout(1200);
      const bad = await page.evaluate(wide => { const bar = document.querySelector('.controls').getBoundingClientRect().top, out = [];
        const box = (sel, name) => { const e = document.querySelector(sel); if (!e) return; const r = e.getBoundingClientRect(); if (r.top < -0.5 || r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom > bar + 0.5) out.push(`${name} ${[r.left, r.top, r.right, r.bottom].map(Math.round)} (bar ${Math.round(bar)})`); };
        if (wide) { box('.pic svg', 'picture'); box('#eq', 'board'); box('.ask', 'question'); } else box('.ask h2', 'question heading');
        return out; }, w > 600);
      ok(`c: step ${s.i + 1} at ${w}×${h}: ${w > 600 ? 'picture, board and question' : 'question heading'} on screen`, (await step(page)) === s.i + 1 && !bad.length, bad.join('; '));
      await ctx.close();
    }
  }
  /* (d) */
  for (const s of plan.filter(s => s.num !== null)) {
    const { page, ctx } = await open(W.replace('?mute', `?mute#step=${s.i + 1}`));
    const hidden = await page.$eval('.pic svg .ans', e => getComputedStyle(e).display === 'none');
    await page.fill('.ask input', String(+s.num.toPrecision(4))); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
    const shown = await page.$eval('.pic svg .ans', e => getComputedStyle(e).display !== 'none');
    ok(`d: step ${s.i + 1}: the picture keeps its answer hidden, then shows it once answered`, hidden && shown);
    await ctx.close();
  }
  /* (e) */
  { const { page, ctx, errors } = await open(W);
    for (let i = 1; i < plan.length; i++) { await page.click('#next'); if ((await step(page)) === i) await page.click('#next'); await page.waitForTimeout(120); }
    ok('e: the Watch reaches its last step', (await step(page)) === plan.length, `${await step(page)} / ${plan.length}`);
    await page.waitForTimeout(900);
    ok('e: no page or console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    await ctx.close(); }
} catch (e) { fail++; console.log('FAIL (the test threw) ' + String(e.message).split('\n')[0]); }
await browser.close(); srv.close();
console.log(`t1 cues: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
