// Frames of the f1 Watch and unit page, for the gate and the design review:
//   node modules/00-foundations/lessons/f1/test/frames.mjs [base URL, default http://127.0.0.1:8791/]
// Writes test/frames/<name>.png: every Watch step at 390 and 1280 px in light and dark, the reduced-motion and
// no-voice states, and the unit page. Needs a static server on the repo root.
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const BASE = process.argv[2] || 'http://127.0.0.1:8791/', U = BASE + 'modules/00-foundations/lessons/f1/';
const out = new URL('./frames/', import.meta.url).pathname, only = process.argv[3];
const b = await chromium.launch(), errs = [];
const shot = async (name, url, { w = 1280, h = 860, dark = false, reduce = false, act } = {}) => {
  if (only && !name.includes(only)) return;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light', reducedMotion: reduce ? 'reduce' : 'no-preference' });
  await ctx.route(u => /fonts\.(googleapis|gstatic)/.test(u.href), r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(name + ': ' + e.message));
  if (dark) await pg.addInitScript(() => { try { localStorage.setItem('jet-theme', 'dark'); } catch (e) {} });
  await pg.goto(url); await pg.waitForTimeout(700); if (act) await act(pg);
  await pg.screenshot({ path: out + name + '.png', fullPage: !!(act && act.full) }); await ctx.close();
};
const N = 14;
for (const [w, tag] of [[390, 'phone'], [1280, 'desk']]) for (const dark of [false, true]) for (let i = 1; i <= N; i++)
  await shot(`watch-${tag}-${dark ? 'dark' : 'light'}-${String(i).padStart(2, '0')}`, `${U}watch.html?mute#step=${i}`, { w, h: w < 500 ? 844 : 860, dark });
await shot('watch-desk-reduced-05', `${U}watch.html?mute#step=5`, { reduce: true });
await shot('watch-desk-novoice-01', `${U}watch.html#step=1`, {});
const full = async pg => {}; full.full = true;
for (const [w, tag] of [[390, 'phone'], [1280, 'desk']]) for (const dark of [false, true]) await shot(`unit-${tag}-${dark ? 'dark' : 'light'}`, U + 'index.html', { w, h: w < 500 ? 844 : 860, dark, act: full });
await b.close();
console.log(errs.length ? 'page errors:\n' + errs.join('\n') : 'frames: no page errors');
