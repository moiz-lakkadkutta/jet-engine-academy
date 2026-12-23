// c3 frames for review: every Watch step and the unit page's Do at 390 and 1280 px, light and dark, plus the answered
// questions, reduced motion and the no-voice fallback. Writes PNGs to test/frames/ (a reviewer looks at them) and, with
// --sheet, contact sheets. The four sizes run side by side. Exits 1 on a page error.
//   node modules/03-cycle-and-performance/lessons/c3/test/frames.mjs [--steps 1,5] [--only 390-dark,1280-dark] [--sheet]
import fs from 'node:fs';
import { serve, open, chromium, UNIT } from './serve.mjs';
const OUT = new URL('./frames/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1].split(',') : null; };
const steps = arg('--steps')?.map(Number), only = arg('--only');
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, browser = await chromium.launch({ headless: true }), errs = [], shots = {};
const take = async (tag, name, page, o = {}) => { const p = `${OUT}${name}-${tag}.png`; await (o.el ? page.locator(o.el) : page).screenshot({ path: p, fullPage: !!o.full }); (shots[tag] ||= []).push([name, p]); };
const sizes = [[390, 844], [1280, 800]].flatMap(([w, h]) => [false, true].map(dark => ({ w, h, dark, tag: `${w}-${dark ? 'dark' : 'light'}` }))).filter(s => !only || only.includes(s.tag));
await Promise.all(sizes.map(async ({ w, h, dark, tag }) => {
  const { page, ctx, errors } = await open(browser, BASE, UNIT + 'watch.html?mute', { width: w, height: h, dark }); await page.waitForFunction(() => window.__lesson);
  const B = await page.evaluate(() => window.__lesson.B.map(b => b.ask ? { ans: b.ask.ans, num: b.ask.num, expr: b.ask.expr } : null));
  for (let i = 1; i <= B.length; i++) { if (steps && !steps.includes(i)) continue;
    await page.evaluate(i => window.__lesson.go(i - 1), i); await page.waitForTimeout(1300); await take(tag, `watch-s${String(i).padStart(2, '0')}`, page);
    const a = B[i - 1]; if (a && dark) { if (a.ans !== undefined) await page.click(`.ask .choices button[data-j="${a.ans}"]`); else { await page.fill('.ask input', a.expr || String(+a.num.toPrecision(4))); await page.keyboard.press('Enter'); } await page.waitForTimeout(1100); await page.evaluate(() => scrollTo(0, 0)); await take(tag, `watch-s${String(i).padStart(2, '0')}b`, page); } }
  errs.push(...errors); await ctx.close();
  if (steps) return;
  const u = await open(browser, BASE, UNIT + 'index.html', { width: w, height: h, dark }); await u.page.waitForTimeout(400); await take(tag, 'unit-home', u.page, { full: true });
  await u.page.click('#do .mount button'); await u.page.fill('#dpred', '300'); await u.page.keyboard.press('Enter'); await u.page.waitForTimeout(200); await take(tag, 'unit-do-hand', u.page, { el: '#do' }); for (const [i, v] of [[0, await u.page.evaluate(() => C3.fanOf(300).m)], [1, await u.page.evaluate(() => C3.VjGoal)], [2, await u.page.evaluate(() => C3.mGoal)]]) { await u.page.fill('#dhand' + i, String(+v.toPrecision(4))); await u.page.keyboard.press('Enter'); } await u.page.click('.hand .judge button[data-k="0"]'); await u.page.waitForTimeout(200); await take(tag, 'unit-do-size', u.page, { el: '#do' }); await u.page.fill('#dhand4', '311'); await u.page.keyboard.press('Enter'); await u.page.waitForTimeout(300); await take(tag, 'unit-do-start', u.page, { el: '#do' });
  await u.page.fill('#dans', '311'); await u.page.keyboard.press('Enter'); await u.page.click('.whyq button[data-k="1"]'); await u.page.waitForTimeout(300); await take(tag, 'unit-do-passed', u.page, { el: '#do' });
  await u.page.click('#practise .mount button'); await u.page.waitForTimeout(500); await take(tag, 'unit-practise', u.page, { el: '#practise' }); await u.page.click('#deep .mount button'); await u.page.waitForTimeout(500); await take(tag, 'unit-deep', u.page, { el: '#deep' });
  errs.push(...u.errors); await u.ctx.close();
}));
if (!steps && !only) await Promise.all([
  (async () => { const { page, ctx, errors } = await open(browser, BASE, UNIT + 'watch.html?mute#step=3', { reduce: true, dark: true, height: 800 }); await page.waitForFunction(() => window.__lesson); await page.click('#play'); await page.waitForFunction(() => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')) === 2, null, { timeout: 25000 }); await take('extra', 'reduced-motion-s03', page); errs.push(...errors); await ctx.close(); })(),
  (async () => { const { page, ctx, errors } = await open(browser, BASE, UNIT + 'watch.html?mute#step=5', { width: 390, height: 844, dark: true }); await page.waitForFunction(() => window.__lesson); await page.evaluate(() => { const v = document.getElementById('voice'); if (v && v.checked) v.click(); }); await page.waitForTimeout(900); await take('extra', 'no-voice-s05', page); errs.push(...errors); await ctx.close(); })()]);
if (process.argv.includes('--sheet')) for (const [tag, list] of Object.entries(shots)) { const wide = tag.startsWith('1280'), cols = wide ? 3 : 7, pw = wide ? 620 : 280, page = await browser.newPage({ viewport: { width: cols * (pw + 8) + 8, height: 600 } });
  await page.setContent(`<body style="margin:8px;background:#888;display:grid;grid-template-columns:repeat(${cols},${pw}px);gap:8px;font:14px sans-serif">${list.filter(([n]) => n.startsWith('watch') || tag === 'extra').map(([n, p]) => `<div>${n}<br><img style="width:100%" src="data:image/png;base64,${fs.readFileSync(p).toString('base64')}"></div>`).join('')}`); await page.waitForTimeout(300); await page.screenshot({ path: `${OUT}sheet-${tag}.png`, fullPage: true }); await page.close(); }
await browser.close(); srv.close();
console.log(errs.length ? 'page errors: ' + [...new Set(errs)].join('; ') : `frames written to ${OUT}`); process.exit(errs.length ? 1 : 0);
