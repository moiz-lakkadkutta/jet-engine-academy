#!/usr/bin/env node
/* t3's design task, in the browser, with the keyboard:   node modules/02-thermofluids/lessons/t3/test/do.mjs   (QA_VIEWPORT=390 or 1280 for one)
   (a) calc: for every row the check can ask for, no named mistake fits inside the right value, typed in full or to 3 figures;
   (b) every possible prediction, 0 to 8: the task can be passed; the check never uses 0 rows or the best row, and says why it moved;
   (c) before the hand check no density is anywhere: not in the text, the picture's label or the slider's value;
   (d) the story view opens the densities, still covers the row to be checked, and does not pass the task;
   (e) after each step the focus is on something, the message is on screen, and nothing scrolls sideways; (f) no errors. */
import { chromium, serve, open, UNIT } from './serve.mjs';
const { srv, BASE } = await serve(), b = await chromium.launch(); let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const sizes = [[390, 844], [1280, 800]].filter(([w]) => !process.env.QA_VIEWPORT || +process.env.QA_VIEWPORT === w), URL = UNIT + 'index.html';
const seen = (p, sel) => p.$eval(sel, e => { const r = e.getBoundingClientRect(); return r.height > 0 && r.top < innerHeight && r.bottom > 0; });
const leak = (p, open = []) => p.evaluate(open => { const el = document.querySelector('#do'), t = el.innerText + ' ' + [...el.querySelectorAll('[aria-label],[aria-valuetext]')].map(e => (e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('aria-valuetext') || '')).join(' '); return T3.rows.filter(r => r && !open.includes(r) && t.includes(T3.rho(r).toFixed(3))); }, open);
for (const [w, h] of sizes) for (let v = 0; v <= 8; v++) { const { page: p, ctx, errors } = await open(b, BASE, URL, { width: w, height: h, reduce: true }), id = `${w} px, prediction ${v}`;
  if (!v) { const bad = await p.evaluate(() => { const r3 = x => +x.toPrecision(3), out = []; for (const k of new Set(T3.rows.map(T3.handAt))) { const H = T3.hand(k); for (const q of [H.rho, H.ratio]) { for (const [m, x] of Object.entries(q.wrong)) if (Math.min(Math.abs(x - q.v), Math.abs(r3(x) - q.v)) <= q.tol) out.push(`${k} rows: ${m}`); if (Math.abs(r3(q.v) - q.v) > q.tol) out.push(`${k} rows: 3 figures refused`); } } return out; }); ok(!bad.length, 'a: ' + bad); }
  await p.focus('#do .mount button'); await p.keyboard.press('Enter'); ok(await p.evaluate(() => document.activeElement.id === 'dpred'), id + ': focus in the prediction box');
  await p.keyboard.type(String(v)); await p.keyboard.press('Enter');
  const k = await p.evaluate(v => T3.handAt(v), v), best = await p.evaluate(() => T3.best); ok(k !== 0 && k !== best, id + `: the check uses ${k} rows`);
  const why = await p.$eval('.hand .ctx', e => e.textContent); ok(k === v ? /your own cooler/.test(why) : /instead|one fewer/.test(why), id + ': says why the check moved'); ok(!/best/.test(why), id + ': the reason gives the best away');
  ok(await seen(p, '#dsl'), id + ': the slider is on screen'); ok(!(await leak(p)).length, id + ': a density shows before the hand check: ' + await leak(p));
  for (let i = 0; i < 9; i++) await p.keyboard.press('ArrowLeft'); for (let i = 0; i < 9; i++) { ok(!(await leak(p)).length, id + ': a density leaks from the slider'); await p.keyboard.press('ArrowRight'); }
  if (v === 5) { await p.click('#dpeek'); await p.$eval('#dsl', (e, k) => { e.value = k; e.oninput(); }, k); ok(/covered/.test(await p.$eval('.live', e => e.textContent)), id + ': the story view shows the row to be checked'); await p.$eval('#dsl', e => { e.value = 1; e.oninput(); }); ok(/2\.374/.test(await p.$eval('.dread', e => e.textContent)), id + ': the story view opens the others'); ok(!await p.evaluate(() => JetPractice.state().done['t3.design']), id + ': the story view passes the task'); }
  const H = await p.evaluate(k => { const H = T3.hand(k); return [H.rho.v, H.rho.wrong.kpa, H.ratio.v]; }, k);
  await p.fill('#dens', H[1].toPrecision(4)); await p.keyboard.press('Enter'); await p.waitForTimeout(80); ok(/kPa/.test(await p.$eval('#densfb', e => e.textContent)) && await seen(p, '#densfb'), id + ': the kPa slip is named, on screen');
  ok(!await p.isVisible('.hand .show') && /bad/.test(await p.$eval('#densfb', e => e.className)), id + ': one miss: the boxed message, no worked step yet'); await p.fill('#dens', '9'); await p.keyboard.press('Enter'); await p.waitForTimeout(80); ok(await p.isVisible('.hand .show') && await seen(p, '.hand .show'), id + ': two misses offer the worked step, on screen');
  if (v % 3 === 0) { await p.click('.hand .show'); const t = (await p.$eval('#densfb', e => e.textContent)).match(/= ([\d.]+) kg/); ok(t && +t[1] === +H[0].toFixed(3), id + ': the worked step ends in the density'); }
  await p.fill('#dens', H[0].toPrecision(v % 2 ? 3 : 4)); await p.keyboard.press('Enter'); ok(await p.evaluate(() => document.activeElement.id === 'dratio'), id + ': focus on the second box'); ok(await seen(p, '#dratio'), id + ': the second box on screen');
  await p.fill('#dratio', H[2].toPrecision(3)); await p.keyboard.press('Enter'); ok(await p.evaluate(() => document.activeElement.id === 'dratiofb'), id + ': focus on the message'); ok(/Right/.test(await p.$eval('#dratiofb', e => e.textContent)), id + ': the ratio is accepted');
  for (const [t, re] of [['2', /One more row/], ['5', /One row fewer/], ['3', /Right/]]) { await p.fill('#dans', t); await p.keyboard.press('Enter'); ok(re.test(await p.$eval('#dfb', e => e.textContent)), `${id}: answer ${t}`); }
  ok(await p.evaluate(() => document.activeElement.closest('.whyq') !== null), id + ': focus on the question'); await p.click('.whyq button[data-k="0"]'); ok(/Not that one/.test(await p.$eval('.fbw', e => e.textContent)), id + ': the wrong reason is answered'); await p.click('.whyq button[data-k="1"]');
  ok(await p.evaluate(() => JetPractice.state().done['t3.design'] === true || !!JetPractice.state().done['t3.design']), id + ': passed'); ok(await p.isVisible('.endcard'), id + ': the end card');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id + ': scrolls sideways'); ok(!errors.length, id + ': ' + errors.slice(0, 2)); await ctx.close(); }
await b.close(); srv.close(); console.log(fails ? `t3 do: ${fails} failed of ${n}` : `t3 do: all ${n} passed`); process.exit(fails ? 1 : 0);
