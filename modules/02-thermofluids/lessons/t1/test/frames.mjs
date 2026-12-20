// t1 gate frames: node modules/02-thermofluids/lessons/t1/test/frames.mjs  → test/frames/*.png
// The unit page and Watch steps at 390 and 1280 px, light and dark; a step under reduced motion (the build held at its
// sentence); the voice fallback (no voice: captions carry the lesson); the design task passed.
import { mkdirSync } from 'node:fs';
import { chromium, serve, open, UNIT } from './serve.mjs';
const OUT = new URL('./frames/', import.meta.url).pathname; mkdirSync(OUT, { recursive: true });
const { srv, BASE } = await serve(), b = await chromium.launch();
const shot = async (name, url, o, act) => { const { page, ctx, errors } = await open(b, BASE, url, o); await page.waitForTimeout(800); if (act) await act(page); await page.waitForTimeout(o.wait || 600);
  await page.screenshot({ path: OUT + name + '.png', fullPage: !!o.full }); if (errors.length) console.log('errors on', name, errors.slice(0, 2)); await ctx.close(); console.log('shot', name); };
for (const [w, h] of [[390, 844], [1280, 800]]) for (const dark of [false, true]) {
  const tag = `${w}-${dark ? 'dark' : 'light'}`;
  await shot(`home-${tag}`, UNIT + 'index.html', { width: w, height: h, dark });
  for (const n of [1, 2, 6, 8, 9, 11, 13]) await shot(`watch-s${n}-${tag}`, UNIT + `watch.html?mute#step=${n}`, { width: w, height: h, dark, wait: 3500 }, async p => { await p.waitForFunction(() => window.__lesson); });
}
await shot('watch-s11-answered-1280-dark', UNIT + 'watch.html?mute#step=11', { width: 1280, height: 800, dark: true }, async p => { await p.waitForFunction(() => window.__lesson); await p.fill('.ask input', '614.2'); await p.keyboard.press('Enter'); });
await shot('watch-s2-reduced-motion-1280', UNIT + 'watch.html?mute#step=2', { width: 1280, height: 800, reduce: true, wait: 200 }, async p => { await p.waitForFunction(() => window.__lesson); await p.click('#play'); await p.waitForFunction(() => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')) === 2, null, { timeout: 15000 }); });
await shot('watch-voice-fallback-390', UNIT + 'watch.html?mute#step=4', { width: 390, height: 844 }, async p => { await p.waitForFunction(() => window.__lesson); await p.evaluate(() => { const v = document.getElementById('voice'); if (v && v.checked) v.click(); }); });
await shot('do-passed-1280-light', UNIT + 'index.html#do', { width: 1280, height: 800, full: true }, async p => {
  await p.click('#do .mount button'); await p.fill('#dpred', '680'); await p.keyboard.press('Enter'); await p.fill('#dsc', String(Math.round(await p.evaluate(() => T1.hotC + 680 * 1000 / T1.cp)))); await p.keyboard.press('Enter'); await p.fill('#dpred', '670'); await p.keyboard.press('Enter'); await p.fill('#dsc', String(Math.round(await p.evaluate(() => T1.hotC + 670 * 1000 / T1.cp)))); await p.keyboard.press('Enter'); await p.fill('#dans', String(await p.evaluate(() => T1.wBest)));
  await p.keyboard.press('Enter'); await p.click('.whyq button[data-k="1"]'); });
await shot('do-model-390-dark', UNIT + 'index.html#do', { width: 390, height: 844, dark: true }, async p => { await p.click('#do .mount button'); await p.fill('#dpred', '680'); await p.keyboard.press('Enter'); await p.fill('#dsc', String(Math.round(await p.evaluate(() => T1.hotC + 680 * 1000 / T1.cp)))); await p.keyboard.press('Enter'); await p.fill('#dpred', '670'); await p.keyboard.press('Enter'); await p.fill('#dsc', String(Math.round(await p.evaluate(() => T1.hotC + 670 * 1000 / T1.cp)))); await p.keyboard.press('Enter'); await p.$eval('#do .model', e => e.scrollIntoView()); });
await b.close(); srv.close();
