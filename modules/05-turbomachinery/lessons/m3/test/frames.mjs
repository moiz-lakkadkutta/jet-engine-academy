// m3 frames for review: the Watch's steps (questions also answered) and the unit page at 390 and 1280 px, light and dark,
// plus reduced motion and the browser-voice notice. Writes PNGs to test/frames/, or to --out (not a pass/fail test).
//   node modules/05-turbomachinery/lessons/m3/test/frames.mjs [--steps 1,5,11] [--out dir]
import fs from 'node:fs';
import { serve, open, chromium, UNIT } from './serve.mjs';
const opt = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const OUT = opt('--out') ? opt('--out').replace(/\/?$/, '/') : new URL('./frames/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const only = opt('--steps')?.split(',').map(Number);
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`;
const browser = await chromium.launch({ headless: true }); const errs = [];
const answer = async (page, i) => { const a = await page.evaluate(i => { const a = window.__lesson.B[i - 1].ask; return a && { ans: a.ans, num: a.num, expr: a.expr }; }, i); if (!a) return false;
  if (a.expr || a.num !== undefined) { await page.fill('.ask form input', a.expr || String(+a.num.toPrecision(4))); await page.click('.ask form button[type=submit]'); } else await page.click(`.ask .choices button[data-j="${a.ans}"]`);
  await page.waitForTimeout(1200); return true; };   // no scrolling: the frame shows what the player shows after an answer
try {
  for (const [w, h] of [[390, 844], [1280, 800]]) for (const dark of [false, true]) {
    const tag = `${w}-${dark ? 'dark' : 'light'}`;
    const { page, ctx, errors } = await open(browser, BASE, UNIT + 'watch.html?mute', { width: w, height: h, dark }); await page.waitForFunction(() => window.__lesson);
    const n = await page.evaluate(() => window.__lesson.B.length);
    for (let i = 1; i <= n; i++) { if (only && !only.includes(i)) continue; const nm = `${OUT}watch-${tag}-step${String(i).padStart(2, '0')}`;
      await page.evaluate(i => window.__lesson.go(i - 1), i); await page.waitForTimeout(1800); await page.screenshot({ path: nm + '.png' });
      if (await answer(page, i)) { await page.screenshot({ path: nm + '-answered.png' }); await page.locator('.pic').screenshot({ path: nm + '-answered-pic.png' }); } }
    if (!only || only.includes(1)) {   // the opening picture's loop: six moments of the loop, set on the clock
      await page.evaluate(() => window.__lesson.go(0)); await page.waitForTimeout(900);
      for (let k = 0; k < 6; k++) { await page.evaluate(k => { const L = document.querySelector('.pic svg').getAnimations({ subtree: true }).filter(a => a.effect.getTiming().iterations === Infinity), T = Math.max(...L.map(a => a.effect.getTiming().duration)); L.forEach(a => { a.pause(); a.currentTime = T * k / 6; }); }, k);
        await page.locator('.pic').screenshot({ path: `${OUT}loop-${tag}-${k}.png` }); } }
    errs.push(...errors); await ctx.close();
    if (only) continue;
    const u = await open(browser, BASE, UNIT + 'index.html', { width: w, height: h, dark }); await u.page.waitForTimeout(500);
    await u.page.screenshot({ path: `${OUT}unit-${tag}-home.png`, fullPage: true });
    await u.page.click('#do .mount button'); await u.page.locator('#do').screenshot({ path: `${OUT}unit-${tag}-do-predict.png` });
    const pg = u.page, shot = n => pg.locator('#do').screenshot({ path: `${OUT}unit-${tag}-do-${n}.png` }), hand = async (k, v) => { await pg.fill(`#dh-${k}`, v); await pg.press(`#dh-${k}`, 'Enter'); await pg.waitForTimeout(120); };
    await pg.fill('#dpn', '11'); await pg.click('#do form.predict button[type=submit]'); await pg.waitForTimeout(200); await hand('dh', '50.37'); await hand('dh', '554.1'); await shot('hand1');
    for (const [k, v] of await pg.evaluate(() => M3.hand.filter(h => h.v).map(h => [h.k, String(+h.v.toPrecision(4))]))) await hand(k, v); await shot('hand2'); await pg.click('#do .hand .choices button[data-k="1"]'); await pg.waitForTimeout(400); await shot('model');
    await pg.fill('#dap', '0.58'); await pg.click('#do form.final button[type=submit]'); await pg.waitForTimeout(300); await shot('wrong');
    await pg.click('#do .stg button[data-n="12"]'); await pg.fill('#dap', '0.54'); await pg.click('#do form.final button[type=submit]'); await pg.waitForTimeout(300);
    await u.page.click('#do .whyq button[data-k="2"]'); await u.page.waitForTimeout(400); await u.page.locator('#do').screenshot({ path: `${OUT}unit-${tag}-do-passed.png` });
    await u.page.click('#practise .mount button'); await u.page.waitForTimeout(300); await u.page.locator('#practise').screenshot({ path: `${OUT}unit-${tag}-practise.png` });
    await u.page.click('#check .mount button'); await u.page.waitForTimeout(300); await u.page.locator('#check').screenshot({ path: `${OUT}unit-${tag}-check.png` });
    errs.push(...u.errors); await u.ctx.close();
  }
  for (const [w, h] of [[390, 844], [1280, 800]]) for (const s of [1, 3, 11]) {
    const { page, ctx, errors } = await open(browser, BASE, UNIT + `watch.html?mute#step=${s}`, { reduce: true, width: w, height: h }); await page.waitForFunction(() => window.__lesson);
    await page.click('#play'); await page.waitForTimeout(6000); await page.screenshot({ path: `${OUT}watch-${w}-reduced-motion-step${String(s).padStart(2, '0')}.png` }); errs.push(...errors); await ctx.close(); }
} finally { await browser.close(); srv.close(); }
console.log(errs.length ? 'page errors: ' + errs.join('; ') : `frames written to ${OUT}, no page errors`); process.exit(errs.length ? 1 : 0);
