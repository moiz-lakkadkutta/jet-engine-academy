#!/usr/bin/env node
// t3 frames from the source pages:  node modules/02-thermofluids/lessons/t3/test/frames.mjs <folder> [watch|do|all]
// Every Watch step at 390 and 1280, light and dark, answered questions, and the design task's states.
import { mkdirSync } from 'node:fs';
import { chromium, serve, open, UNIT } from './serve.mjs';
const OUT = process.argv[2].replace(/\/$/, '') + '/', what = process.argv[3] || 'all'; mkdirSync(OUT, { recursive: true });
const { srv, BASE } = await serve(), b = await chromium.launch(), ANS = { 7: 'p/(R*T)', 9: '0.380', 13: '1.667', 15: '649' };
const shot = async (name, url, o, act) => { const { page, ctx, errors } = await open(b, BASE, url, o); await page.waitForTimeout(700); if (act) await act(page); await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + name + '.png', fullPage: !!o.full }); if (errors.length) console.log('errors on', name, errors.slice(0, 2)); await ctx.close(); };
const modes = [[390, 844, false], [1280, 800, true], ...(what === 'all' ? [[390, 844, true], [1280, 800, false]] : [])];
for (const [width, height, dark] of modes) { const tag = `${width}-${dark ? 'dark' : 'light'}`, o = { width, height, dark, reduce: true };
  if (what !== 'do') for (let n = 1; n <= 16; n++) { await shot(`s${String(n).padStart(2, '0')}-${tag}`, UNIT + `watch.html?mute#step=${n}`, o, p => p.waitForFunction(() => window.__lesson));
    if ([7, 8, 9, 13, 15].includes(n)) await shot(`s${String(n).padStart(2, '0')}a-${tag}`, UNIT + `watch.html?mute#step=${n}`, o, async p => { await p.waitForFunction(() => window.__lesson); if (ANS[n]) { await p.fill('.ask input', ANS[n]); await p.keyboard.press('Enter'); } else await p.click('.ask .choices button >> nth=1'); }); }
  if (what !== 'watch') { await shot(`home-${tag}`, UNIT + 'index.html', { ...o, full: true });
    const go = async (p, v) => { await p.click('#do .mount button'); await p.fill('#dpred', v); await p.keyboard.press('Enter'); };
    await shot(`do-open-${tag}`, UNIT + 'index.html', { ...o, full: true }, p => go(p, '5'));
    await shot(`do-pass-${tag}`, UNIT + 'index.html', { ...o, full: true }, async p => { await go(p, '5'); const h = await p.evaluate(() => { const H = T3.hand(T3.handAt(5)); return [H.rho.v.toPrecision(4), H.ratio.v.toPrecision(3)]; }); await p.fill('#dens', h[0]); await p.keyboard.press('Enter'); await p.fill('#dratio', h[1]); await p.keyboard.press('Enter'); await p.fill('#dans', '3'); await p.keyboard.press('Enter'); await p.click('.whyq button[data-k="1"]'); }); } }
await b.close(); srv.close(); console.log('frames in ' + OUT);
