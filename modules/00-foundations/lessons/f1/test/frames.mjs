// Frames of the f1 Watch and unit page, for the gate and the design review:
//   node modules/00-foundations/lessons/f1/test/frames.mjs [base URL, default http://127.0.0.1:8791/]
// Writes test/frames/<name>.png: every Watch step at 390 and 1280 px in light and dark, the reduced-motion and
// no-voice states, and the unit page. Needs a static server on the repo root.
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const BASE = process.argv[2] || 'http://127.0.0.1:8791/', U = BASE + 'modules/00-foundations/lessons/f1/';
const out = new URL('./frames/', import.meta.url).pathname, only = process.argv[3];
const b = await chromium.launch(), errs = [];
const shot = async (name, url, { w = 1280, h = 860, dark = false, reduce = false, act, init } = {}) => {
  if (only && !name.includes(only)) return;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light', reducedMotion: reduce ? 'reduce' : 'no-preference' });
  if (process.env.F1_NOFONTS) await ctx.route(u => /fonts\.(googleapis|gstatic)/.test(u.href), r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));   // real fonts by default: the design review judges type
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(name + ': ' + e.message));
  if (dark) await pg.addInitScript(() => { try { localStorage.setItem('jet-theme', 'dark'); } catch (e) {} });
  if (init) await pg.addInitScript(init);
  await pg.goto(url); await pg.waitForTimeout(700); if (act) await act(pg);
  await pg.screenshot({ path: out + name + '.png', fullPage: !!(act && act.full) }); await ctx.close();
};
const N = 14;
for (const [w, tag] of [[390, 'phone'], [1280, 'desk']]) for (const dark of [false, true]) for (let i = 1; i <= N; i++)
  await shot(`watch-${tag}-${dark ? 'dark' : 'light'}-${String(i).padStart(2, '0')}`, `${U}watch.html?mute#step=${i}`, { w, h: w < 500 ? 844 : 860, dark });
await shot('watch-desk-reduced-05', `${U}watch.html?mute#step=5`, { reduce: true });
/* reduced motion while the voice is on sentence 2: parts arrive without movement, the current one ringed */
const playTo = k => async pg => { await pg.locator('button', { hasText: /^(▶|↺)/ }).first().click(); await pg.waitForFunction(k => { const s = document.querySelectorAll('#cap .s'); return s[k] && s[k].classList.contains('on'); }, k, { timeout: 20000 }); await pg.waitForTimeout(300); };
await shot('watch-desk-reduced-05-playing', `${U}watch.html?mute#step=5`, { reduce: true, act: playTo(2) });
await shot('watch-desk-playing-06', `${U}watch.html?mute#step=6`, { act: playTo(3) });
await shot('watch-desk-novoice-01', `${U}watch.html#step=1`, { init: () => { try { delete window.speechSynthesis; Object.defineProperty(window, 'speechSynthesis', { value: undefined }); } catch (e) {} } });
const full = async pg => {}; full.full = true;
for (const [w, tag] of [[390, 'phone'], [1280, 'desk']]) for (const dark of [false, true]) await shot(`unit-${tag}-${dark ? 'dark' : 'light'}`, U + 'index.html', { w, h: w < 500 ? 844 : 860, dark, act: full });
/* unit page states: in progress (Watch done), the Do passed, and storage blocked */
const seed = fn => { const a = async pg => { await pg.evaluate(fn); await pg.reload(); await pg.waitForTimeout(500); }; a.full = true; return a; };
await shot('unit-desk-state-inprogress', U + 'index.html', { act: seed(() => JetPractice.mark('f1.watch')) });
await shot('unit-desk-state-dopassed', U + 'index.html', { act: seed(() => { JetPractice.mark('f1.watch'); JetPractice.mark('f1.design'); }) });
await shot('unit-phone-state-nostorage', U + 'index.html', { w: 390, h: 844, act: full, init: () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); } });
await b.close();
console.log(errs.length ? 'page errors:\n' + errs.join('\n') : 'frames: no page errors');
