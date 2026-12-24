// f3 frames for review: the Watch's steps and the unit page at 390 and 1280 px, light and dark, plus reduced motion and the
// browser-voice fallback notice. Writes PNGs to $FRAMES (or test/frames/) (not a pass/fail test; a reviewer looks at them).
//   node modules/00-foundations/lessons/f3/test/frames.mjs [--steps 1,5,11]
import { byHand } from './do.mjs';
import fs from 'node:fs';
import { serve, open, chromium, UNIT } from './serve.mjs';
const OUT = process.env.FRAMES || new URL('./frames/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const arg = process.argv.indexOf('--steps'), only = arg > 0 ? process.argv[arg + 1].split(',').map(Number) : null;
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`;
const browser = await chromium.launch({ headless: true }); const errs = [];
try {
  for (const [w, h] of [[390, 844], [1280, 800]]) for (const dark of [false, true]) {
    const tag = `${w}-${dark ? 'dark' : 'light'}`;
    const { page, ctx, errors } = await open(browser, BASE, UNIT + 'watch.html?mute', { width: w, height: h, dark }); await page.waitForFunction(() => window.__lesson);
    const n = await page.evaluate(() => window.__lesson.B.length);
    for (let i = 1; i <= n; i++) { if (only && !only.includes(i)) continue; await page.evaluate(i => window.__lesson.go(i - 1), i); await page.waitForTimeout(3000); await page.screenshot({ path: `${OUT}watch-${tag}-step${String(i).padStart(2, '0')}.png` }); }
    errs.push(...errors); await ctx.close();
    const u = await open(browser, BASE, UNIT + 'index.html', { width: w, height: h, dark }); await u.page.waitForTimeout(500);
    await u.page.screenshot({ path: `${OUT}unit-${tag}-home.png`, fullPage: true });
    await u.page.click('#do .mount button'); await u.page.fill('#do form.predict input', '90'); await u.page.waitForTimeout(200); await u.page.locator('#do').screenshot({ path: `${OUT}unit-${tag}-do-before.png` }); await u.page.click('#do form.predict button'); await u.page.fill('#dh0', '10'); await u.page.press('#dh0', 'Enter'); await u.page.waitForTimeout(200); await u.page.locator('#do').screenshot({ path: `${OUT}unit-${tag}-do-hand.png` }); await byHand(u.page, 2); for (const x of ['0.3', '0.7']) { await u.page.fill('#dh2', x); await u.page.press('#dh2', 'Enter'); } await u.page.waitForTimeout(200); await u.page.locator('#do').screenshot({ path: `${OUT}unit-${tag}-do-search.png` }); await byHand(u.page);
    await u.page.waitForTimeout(400); await u.page.locator('#do').screenshot({ path: `${OUT}unit-${tag}-do.png` });
    errs.push(...u.errors); await u.ctx.close();
  }
  { const { page, ctx, errors } = await open(browser, BASE, UNIT + 'watch.html?mute#step=1', { reduce: true }); await page.waitForFunction(() => window.__lesson);
    await page.click('#play'); await page.waitForTimeout(2500); await page.screenshot({ path: `${OUT}watch-1280-reduced-motion-step01.png` }); errs.push(...errors); await ctx.close(); }
  { // the browser-voice fallback: no recorded clips for f3 (voice is generated after copy freeze), so the player reads with the browser voice
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
    await ctx.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); });
    const page = await ctx.newPage(); await page.goto(BASE + UNIT + 'watch.html'); await page.waitForFunction(() => window.__lesson);
    await page.click('#play').catch(() => {}); await page.waitForTimeout(1500); await page.screenshot({ path: `${OUT}watch-1280-voice-fallback-step01.png` }); await ctx.close(); }
} finally { await browser.close(); srv.close(); }
console.log(errs.length ? 'page errors: ' + errs.join('; ') : `frames written to ${OUT}`);
