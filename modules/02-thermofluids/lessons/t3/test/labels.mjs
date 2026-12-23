#!/usr/bin/env node
/* t3's picture labels as rendered: at least 14 px, none overlapping another, none outside the picture, and the board on
   screen, before and after the answer, at 390 and 1280:   node modules/02-thermofluids/lessons/t3/test/labels.mjs */
import { chromium, serve, open, UNIT } from './serve.mjs';
const { srv, BASE } = await serve(), b = await chromium.launch(); let fails = 0, n = 0;
const ANSWERS = { 7: 'p/(R*T)', 9: '0.380', 13: '1.667', 15: '649' };
for (const [width, height] of [[390, 844], [1280, 800]]) for (let s = 1; s <= 16; s++) {
  const { page, ctx } = await open(b, BASE, UNIT + `watch.html?mute#step=${s}`, { width, height, reduce: true });
  await page.waitForFunction(() => window.__lesson); await page.waitForTimeout(900);
  const look = async when => { n++; const bad = await page.evaluate(() => { const svg = document.querySelector('.pic svg'), out = [], R = svg.getBoundingClientRect(), k = R.width / svg.viewBox.baseVal.width;
    const ts = [...svg.querySelectorAll('text')].filter(t => t.getClientRects().length && getComputedStyle(t).display !== 'none' && getComputedStyle(t).opacity !== '0' && t.getBoundingClientRect().width).map(t => ({ t: t.textContent, px: parseFloat(getComputedStyle(t).fontSize) * k, r: t.getBoundingClientRect(), a: parseFloat(getComputedStyle(t).fontSize) * k }));
    for (const x of ts) { if (x.px < 13.95) out.push(`"${x.t}" ${x.px.toFixed(1)} px`); if (x.r.left < R.left - 1.5 || x.r.right > R.right + 1.5 || x.r.bottom > R.bottom + 3) out.push(`"${x.t}" outside the picture`); }
    ts.forEach((x, i) => ts.slice(i + 1).forEach(y => { const w = Math.min(x.r.right, y.r.right) - Math.max(x.r.left, y.r.left), h = Math.min(x.r.bottom, y.r.bottom) - Math.max(x.r.top, y.r.top); if (w > 1 && h > 0.25 * Math.min(x.px, y.px)) out.push(`"${x.t}" over "${y.t}"`); }));
    const e = document.querySelector('#eq'); if (e && e.firstElementChild) { const q = [...e.children].map(c => c.getBoundingClientRect()); const l = Math.min(...q.map(r => r.left)), r = Math.max(...q.map(r => r.right)), ask = document.querySelector('.ask:not([hidden])'), lim = innerWidth > 900 && ask ? ask.getBoundingClientRect().left : innerWidth; if (l < 8 || r > lim - 8) out.push(`board ${l.toFixed(0)} to ${r.toFixed(0)} of ${lim.toFixed(0)}`); }
    return out; }); for (const m of bad) { fails++; console.log(`FAIL step ${s} at ${width} (${when}): ${m}`); } };
  await look('open');
  if (await page.locator('.ask button').count()) { if (ANSWERS[s]) { await page.fill('.ask input', ANSWERS[s]); await page.keyboard.press('Enter'); } else await page.locator('.ask .choices button, .ask button').first().click(); await page.waitForTimeout(500); if (await page.isVisible('.ask .go')) await look('answered'); }
  await ctx.close(); }
await b.close(); srv.close(); console.log(fails ? `t3 labels: ${fails} failed` : `t3 labels: all ${n} views passed`); process.exit(fails ? 1 : 0);
