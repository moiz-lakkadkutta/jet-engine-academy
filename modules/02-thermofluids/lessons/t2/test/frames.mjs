// t2 gate frames: node modules/02-thermofluids/lessons/t2/test/frames.mjs [folder]   (default: a new temporary folder; the kept ones in ../frames/ are of the built page, from stage.mjs)
// The unit page and Watch steps at 390 and 1280 px, light and dark; a step under reduced motion (the build held at its
// sentence); answered questions; the design task's hand steps, model and pass.
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { chromium, serve, open, UNIT } from './serve.mjs';
const OUT = (process.argv[2] || mkdtempSync(tmpdir() + "/t2-frames-")).replace(/\/$/, "") + "/"; mkdirSync(OUT, { recursive: true }); console.log("frames in " + OUT);
const { srv, BASE } = await serve(), b = await chromium.launch();
const shot = async (name, url, o, act) => { const { page, ctx, errors } = await open(b, BASE, url, o); await page.waitForTimeout(800); if (act) await act(page); await page.waitForTimeout(o.wait || 600);
  await page.screenshot({ path: OUT + name + '.png', fullPage: !!o.full }); if (errors.length) console.log('errors on', name, errors.slice(0, 2)); await ctx.close(); console.log('shot', name); };
for (const [w, h] of [[390, 844], [1280, 800]]) for (const dark of [false, true]) {
  const tag = `${w}-${dark ? 'dark' : 'light'}`;
  await shot(`home-${tag}`, UNIT + 'index.html', { width: w, height: h, dark });
  for (const n of Array.from({ length: 15 }, (_, i) => i + 1)) await shot(`watch-s${n}-${tag}`, UNIT + `watch.html?mute#step=${n}`, { width: w, height: h, dark, wait: 3500 }, async p => { await p.waitForFunction(() => window.__lesson); });
}
const doTo = async (p, stop) => { await p.click('#do .mount button'); await p.fill('#dpred', '600'); await p.keyboard.press('Enter'); await p.fill('#dheat', (await p.evaluate(() => T2.caught(600))).toFixed(1)); await p.keyboard.press('Enter');
  if (stop === 'hand') return; await p.fill('#dwork', (await p.evaluate(() => T2.won(600))).toFixed(1)); await p.keyboard.press('Enter'); if (stop === 'model') { await p.$eval('#do .model', e => e.scrollIntoView()); return; }
  await p.fill('#dans', '480'); await p.keyboard.press('Enter'); await p.click('.whyq button[data-k="2"]'); };
for (const [n, a] of [[5, null], [7, '1 - Tc/Th'], [8, '3.87'], [12, '11.7'], [13, null]]) for (const [w, h] of [[390, 844], [1280, 800]]) await shot(`watch-s${n}-answered-${w}-dark`, UNIT + `watch.html?mute#step=${n}`, { width: w, height: h, dark: true, wait: 1500 }, async p => { await p.waitForFunction(() => window.__lesson); if (a) { await p.fill('.ask input', a); await p.keyboard.press('Enter'); } else await p.click('.ask .choices button, .ask button'); });
await shot('watch-s6-reduced-motion-1280', UNIT + 'watch.html?mute#step=6', { width: 1280, height: 800, reduce: true, wait: 200 }, async p => { await p.waitForFunction(() => window.__lesson); await p.click('#play'); await p.waitForFunction(() => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')) === 2, null, { timeout: 15000 }); });
for (const [w, h] of [[390, 844], [1280, 800]]) for (const dark of [false, true]) { const tag = `${w}-${dark ? 'dark' : 'light'}`;
  await shot(`do-model-${tag}`, UNIT + 'index.html#do', { width: w, height: h, dark }, p => doTo(p, 'model')); await shot(`do-passed-${tag}`, UNIT + 'index.html#do', { width: w, height: h, dark, full: true }, p => doTo(p)); }
await shot('do-hand-390-light', UNIT + 'index.html#do', { width: 390, height: 844 }, p => doTo(p, 'hand'));
await shot('practise-390-light', UNIT + 'index.html#practise', { width: 390, height: 844 });
await b.close(); srv.close();
