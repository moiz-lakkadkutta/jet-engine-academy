// m2's Do on the built page: what the page says is on the screen, whole, with the box it is about (design review round 2, N1 to N4).
//   QA_VIEWPORT=390|1280 node modules/05-turbomachinery/lessons/m2/test/do-view.mjs      (build units/m2.html first)
import { chromium } from './serve.mjs';
const W = +(process.env.QA_VIEWPORT || 390), SIZES = W < 600 ? [[390, 844], [390, 664], [360, 640]] : [[W, 800]], PAGE = new URL('../../../units/m2.html', import.meta.url).href + '?mute=1';
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAIL', t); } };
const b = await chromium.launch();
/* the small phones: the sheet rises for a box and its reply (index.html, bring) and falls when a control is moved. Before that, 16 of these checks failed at 360x640 and 8 at 390x664 */
await Promise.all(SIZES.map(async ([w, H]) => { const small = H < 700, n0 = ok, name = `${w}x${H}: `; { const ok = (c, t) => n0(c, name + t);
const pg = await (await b.newContext({ viewport: { width: w, height: H }, hasTouch: W < 600 })).newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto(PAGE + '#do'); await pg.waitForTimeout(700); { const o = pg.locator('#do .mount > button:visible'); if (await o.count()) await o.first().click(); } await pg.waitForSelector('#dpn');
/* where a part is, after the shell's own smooth scroll has ended; `in`: whole, between the part tabs and the bottom edge */
const at = async sel => { await pg.waitForTimeout(700); return pg.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), t = document.querySelector('#u-seg').getBoundingClientRect().bottom; return { top: Math.round(r.top), bottom: Math.round(r.bottom), tabs: Math.round(t), in: r.height > 0 && r.top >= t - 1 && r.bottom <= innerHeight + 1 }; }, sel); };
const say = (t, r) => `${t} (${r.top} to ${r.bottom}; the tabs end at ${r.tabs}, the window at ${H})`, see = async (sel, t) => { const r = await at(sel); ok(r.in, say(t, r)); return r; };
await pg.fill('#dpn', '1'); await pg.fill('#dpr', '430'); await pg.press('#dpr', 'Enter'); await see('#dh-one', 'the first box is on the screen after the prediction');
const hand = await pg.evaluate(() => M2.hand.map(h => ({ k: h.k, v: h.v.toPrecision(4), t: h.traps.map(t => t[0]).sort((a, b) => M2.judge(h, String(+b.toPrecision(4))).length - M2.judge(h, String(+a.toPrecision(4))).length)[0] })));
for (const h of hand) { const id = `#dh-${h.k}`, put = async v => { await pg.fill(id, String(v)); await pg.press(id, 'Enter'); };
  await put(+h.t.toPrecision(4)); await see(`${id}f`, `${h.k}: the reply to its longest named mistake`); await see(id, `${h.k}: the wrong box, with that reply`);
  await put(7.77); await see(`${id}f`, `${h.k}: the second reply, with its button`); await see(id, `${h.k}: the box, with the second reply`);
  await pg.click(`${id}f .show`); await see(`${id}f`, `${h.k}: the worked step`);
  await put(h.v); await see(`${id}f`, `${h.k}: "Right" and what it means`); const nx = hand[hand.indexOf(h) + 1]; if (nx) await see(`#dh-${nx.k}`, `${h.k}: the next box, after "Right"`);
  if (W < 600 && !small) { const t = await pg.evaluate(() => document.querySelector('#u-sheet').getBoundingClientRect().top); ok(t > 200, `${h.k}: after "Right" a tall phone keeps the chart in view (the sheet starts at ${Math.round(t)})`); } }
if (W >= 600) await see('#dsl', 'the slider is on the screen when the model opens'); if (small) { const x = await see(`#dh-${hand.at(-1).k}f`, 'the last reply is whole when the model opens'), y = await pg.evaluate(() => { const e = document.querySelector('#do .model h3').getBoundingClientRect(), s = document.querySelector('.u-stage svg, #u-stage svg').getBoundingClientRect(), t = document.querySelector('#u-sheet').getBoundingClientRect(); return { h: e.bottom, sheet: t.top, pic: s.bottom }; }); ok(y.h <= H && y.sheet > 200, `the model's heading stands under it, and the chart is free again (${JSON.stringify(y)})`); }
else await see('#do .stg', 'the stage buttons are on the screen when the model opens');
const best = await pg.evaluate(() => [M2.bestN, M2.bestR]), fin = async (a, r) => { await pg.fill('#dan', String(a)); await pg.fill('#dar', String(r)); await pg.press('#dar', 'Enter'); };
await fin(1, 430); await see('#dfb', 'the reply to one stage'); await see('#dan', 'the stage box, with that reply');
if (small) { await pg.click('#do .slider [data-d="1"]'); await see('#do .slider', 'a control moved: the slider'); const t = await pg.evaluate(() => document.querySelector('#u-sheet').getBoundingClientRect().top); ok(t > 200, `a control moved: the chart is free again (the sheet starts at ${Math.round(t)})`); }
await fin(best[0], best[1] + 9); await see('#dfb', 'the reply to a radius that is too large'); await see('#dar', 'the radius box, with that reply');
await fin(...best); await see('#dfb', 'the right design: the whole "Right" message'); if (small) await see('#whyq', 'the question that follows, below that message'); else await see('#do .whyq button', 'the first reason, below that message');
{ const live = () => pg.evaluate(() => document.querySelector('#u-stagecap').getAttribute('aria-live')); await pg.focus('#dsl'); await pg.waitForTimeout(60); const a = await live(); await pg.focus('#do .whyq button'); await pg.waitForTimeout(60); const s = await pg.evaluate(() => document.querySelector('#do .say').textContent); ok(a === 'off' && await live() === 'polite' && !s, `one live region for the result, silent on the slider (${a}, ${await live()}, "${s}")`); }
await pg.click('#do .whyq button[data-k="0"]'); await see('#do .fbw', 'the reply to a wrong reason'); await see('#do .whyq button[data-k="1"]', 'the next choice, with that reply');
await pg.click('#do .whyq button[data-k="1"]'); { const r = await at('#do .fbw'), f = await pg.evaluate(() => document.activeElement.matches('#do .fbw')); ok(r.top >= r.tabs - 1 && (r.in || r.top <= r.tabs + 40), say('"Yes." comes first: whole on the screen, or from just under the tabs', r)); ok(f, 'the focus is on that explanation, not on the link after it'); }
ok(!errs.length, `no page errors ${errs.join('; ')}`); } })); await b.close();
console.log(`m2 Do on the screen (${W}, built): ${bad ? `${bad} of ${n} failed` : `all ${n} passed`}`); process.exit(bad ? 1 : 0);
