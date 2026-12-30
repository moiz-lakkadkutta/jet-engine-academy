// b1 frames for review: every Watch step and the unit page's Do at 390 and 1280 px, light and dark, plus the answered
// questions, reduced motion and the no-voice fallback. Writes PNGs to test/frames/ (or --out <folder>; a reviewer looks at them) and, with
// --sheet, contact sheets. The four sizes run side by side. Exits 1 on a page error, or when a picture that was due is missing.
//   node modules/06-combustion-fuels-emissions/lessons/b1/test/frames.mjs [--steps 1,5] [--only 390-dark,1280-dark] [--sheet] [--out folder]
import fs from 'node:fs'; import { serve, open, UNIT } from './serve.mjs'; import { launch } from './built.mjs';
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1].split(',') : null; };
const OUT = (arg('--out')?.[0] || new URL('./frames', import.meta.url).pathname) + '/'; fs.mkdirSync(OUT, { recursive: true });
const steps = arg('--steps')?.map(Number), only = arg('--only');
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, browser = await launch(), errs = [], shots = {};
const take = async (tag, name, page, o = {}) => { const p = `${OUT}${name}-${tag}.png`; await (o.el ? page.locator(o.el) : page).screenshot({ path: p, fullPage: !!o.full }); (shots[tag] ||= []).push([name, p]); };
const sizes = [[390, 844], [1280, 800]].flatMap(([w, h]) => [false, true].map(dark => ({ w, h, dark, tag: `${w}-${dark ? 'dark' : 'light'}` }))).filter(s => !only || only.includes(s.tag));
await Promise.all(sizes.map(async ({ w, h, dark, tag }) => {
  const { page, ctx, errors } = await open(browser, BASE, UNIT + 'watch.html?mute', { width: w, height: h, dark }); await page.waitForFunction(() => window.__lesson);
  const B = await page.evaluate(() => window.__lesson.B.map(b => b.ask ? { ans: b.ask.ans, num: b.ask.num, expr: b.ask.expr } : null));
  for (let i = 1; i <= B.length; i++) { if (steps && !steps.includes(i)) continue;
    await page.evaluate(i => window.__lesson.go(i - 1), i); await page.waitForTimeout(1300); await take(tag, `watch-s${String(i).padStart(2, '0')}`, page);
    const a = B[i - 1]; if (a && dark) { if (a.ans !== undefined) await page.click(`.ask .choices button[data-j="${a.ans}"]`); else { await page.fill('.ask input', a.expr || String(+a.num.toPrecision(4))); await page.keyboard.press('Enter'); } await page.waitForTimeout(1100); await page.evaluate(i => { if (LESSON.steps[i].find) document.querySelector('#play').click(); scrollTo(0, 0); }, i - 1); await page.waitForTimeout(200); await take(tag, `watch-s${String(i).padStart(2, '0')}b`, page); } }
  errs.push(...errors); await ctx.close();
  if (steps) return;
  const u = await open(browser, BASE, UNIT + 'index.html', { width: w, height: h, dark }), p = u.page, put = async (sel, v) => { await p.fill(sel, String(v)); await p.press(sel, 'Enter'); }; await p.waitForTimeout(400); await take(tag, 'unit-home', p, { full: true });
  const T = await p.evaluate(() => [B1.TO.need, B1.TO.phi, B1.front(B1.A.FRONT0), B1.ANS]); await p.click('#do .mount button'); await put('#dpred', 50); await put('#dhand0', T[0].toPrecision(3)); await take(tag, 'unit-do-hand', p, { el: '#do' }); await put('#dhand1', T[1].toPrecision(3)); await put('#dhand2', T[2].toPrecision(3)); await p.waitForTimeout(300); await take(tag, 'unit-do-start', p, { el: '#do' });
  await put('#dans', T[3]); await p.fill('#dwrite', 'It must light again, high up.'); await p.click('.whyq button'); await p.click('.whyq button[data-k="2"]'); await p.waitForTimeout(300); await take(tag, 'unit-do-passed', p, { el: '#do' });
  errs.push(...u.errors); await u.ctx.close();
}));
if (!steps && !only) await Promise.all([
  (async () => { const { page, ctx, errors } = await open(browser, BASE, UNIT + 'watch.html?mute#step=5', { reduce: true, dark: true, height: 800 }); await page.waitForFunction(() => window.__lesson); await page.click('#play'); await page.waitForFunction(() => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')) === 2, null, { timeout: 25000 }); await take('extra', 'reduced-motion-s05', page); errs.push(...errors); await ctx.close(); })(),
  (async () => { const { page, ctx, errors } = await open(browser, BASE, UNIT + 'watch.html?mute#step=9', { width: 390, height: 844, dark: true }); await page.waitForFunction(() => window.__lesson); await page.evaluate(() => { const v = document.getElementById('voice'); if (v && v.checked) v.click(); }); await page.waitForTimeout(900); await take('extra', 'no-voice-s09', page); errs.push(...errors); await ctx.close(); })()]);
if (process.argv.includes('--sheet')) for (const [tag, list] of Object.entries(shots)) { const wide = tag.startsWith('1280'), cols = wide ? 3 : 7, pw = wide ? 620 : 280, page = await browser.newPage({ viewport: { width: cols * (pw + 8) + 8, height: 600 } });
  await page.setContent(`<body style="margin:8px;background:#888;display:grid;grid-template-columns:repeat(${cols},${pw}px);gap:8px;font:14px sans-serif">${list.filter(([n]) => n.startsWith('watch') || tag === 'extra').map(([n, p]) => `<div>${n}<br><img style="width:100%" src="data:image/png;base64,${fs.readFileSync(p).toString('base64')}"></div>`).join('')}`); await page.waitForTimeout(300); await page.screenshot({ path: `${OUT}sheet-${tag}.png`, fullPage: true }); await page.close(); }
await browser.close(); srv.close(); const n = Object.values(shots).flat().filter(([, p]) => fs.existsSync(p) && fs.statSync(p).size > 2000).length, due = Object.values(shots).flat().length; if (n !== due || !n) errs.push(`${n} of ${due} pictures written`);
console.log(errs.length ? 'page errors: ' + [...new Set(errs)].join('; ') : `${n} frames written to ${OUT}`); process.exit(errs.length ? 1 : 0);
