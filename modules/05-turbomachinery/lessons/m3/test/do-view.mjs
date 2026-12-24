// m3's Do on the built page: what the page says is on the screen, whole, with the box it is about (after m2's test of the same name).
//   QA_VIEWPORT=390|1280 node modules/05-turbomachinery/lessons/m3/test/do-view.mjs      (build units/m3.html first)
import { chromium } from './serve.mjs';
const W = +(process.env.QA_VIEWPORT || 390), H = W < 600 ? 844 : 800, PAGE = new URL('../../../units/m3.html', import.meta.url).href + '?mute=1';
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAIL', t); } };
const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 600 })).newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto(PAGE + '#do'); await pg.waitForTimeout(700); { const o = pg.locator('#do .mount > button:visible'); if (await o.count()) await o.first().click(); } await pg.waitForSelector('#dpn');
/* where a part is, after the shell's own smooth scroll has ended; `in`: whole, between the part tabs and the bottom edge */
const at = async sel => { await pg.waitForTimeout(700); return pg.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), t = document.querySelector('#u-seg').getBoundingClientRect().bottom; return { top: Math.round(r.top), bottom: Math.round(r.bottom), tabs: Math.round(t), in: r.height > 0 && r.top >= t - 1 && r.bottom <= innerHeight + 1 }; }, sel); };
const say = (t, r) => `${t} (${r.top} to ${r.bottom}; the tabs end at ${r.tabs}, the window at ${H})`, see = async (sel, t) => { const r = await at(sel); ok(r.in, say(t, r)); return r; };
await pg.fill('#dpn', '11'); await pg.press('#dpn', 'Enter'); await see('#dh-dh', 'the first box is on the screen after the prediction');
const hand = await pg.evaluate(() => M3.hand.filter(h => h.v).map(h => ({ k: h.k, v: h.v.toPrecision(4), t: h.traps.map(t => t[0]).sort((a, b) => M3.judge(h, String(+b.toPrecision(4))).msg.length - M3.judge(h, String(+a.toPrecision(4))).msg.length)[0] })));
for (const h of hand) { const id = `#dh-${h.k}`, put = async v => { await pg.fill(id, String(v)); await pg.press(id, 'Enter'); };
  await put(+h.t.toPrecision(4)); await see(`${id}-f`, `${h.k}: the reply to its longest named mistake`); await see(id, `${h.k}: the wrong box, with that reply`);
  await put(7.777); await see(`${id}-f`, `${h.k}: the second reply, with its button`); await see(id, `${h.k}: the box, with the second reply`);
  await pg.click(`${id}-f .show`); await see(`${id}-f`, `${h.k}: the worked step`);
  await put(h.v); await see(`${id}-f`, `${h.k}: "Right" and what it means`); const nx = hand[hand.indexOf(h) + 1]; await see(nx ? `#dh-${nx.k}` : '#do .hand .choices', `${h.k}: the next box or question, after "Right"`); }
await pg.click('#do .hand .choices button[data-k="0"]'); await see('#dh-ok-f', 'the reply to the wrong verdict');
await pg.click('#do .hand .choices button[data-k="1"]'); await see('#do .concl', 'the conclusion is on the screen when the model opens'); await see('#dsl', 'the slider, when the model opens'); await see('#do .stg', 'the stage buttons, when the model opens'); { const r = await pg.evaluate(() => { const b = [...document.querySelectorAll('#do .model button')].filter(b => /^[+−-]0\.0/.test(b.textContent.trim())), r = b.map(e => e.getBoundingClientRect()); return { n: b.length, top: Math.round(Math.min(...r.map(x => x.top))), bottom: Math.round(Math.max(...r.map(x => x.bottom))), tabs: 0 }; }); ok(r.n === 4 && r.bottom <= H, say('the four buttons that move φ, whole, when the model opens', r)); }
const [BN, best] = await pg.evaluate(() => [M3.bestN, M3.best]), fin = async (a, p) => { await pg.click(`#do .stg button[data-n="${a}"]`); await pg.fill('#dap', (p / 100).toFixed(2)); await pg.press('#dap', 'Enter'); };
for (const [a, p, t] of [[11, 58, 'eleven stages'], [10, 60, 'ten stages'], [BN, best - 1, 'φ too low'], [BN, 62, 'φ too high'], [BN, 56, 'not the lowest φ'], [13, 53, 'one stage too many']]) { await fin(a, p); await see('#dfb', `the reply to: ${t}`); await see('#dap', `the φ box, with the reply to: ${t}`); }
await fin(BN, best); await see('#dfb', 'the right design: the whole "Right" message'); await see('#do .whyq button', 'the first reason, below that message');
for (const k of [0, 1]) { await pg.click(`#do .whyq button[data-k="${k}"]`); await see('#do .fbw', `the reply to wrong reason ${k + 1}`); }
await pg.click('#do .whyq button[data-k="2"]'); { const r = await at('#do .fbw'), f = await pg.evaluate(() => document.activeElement.matches('#do .fbw')); ok(r.top >= r.tabs - 1 && (r.in || r.top <= r.tabs + 40), say('"Yes." comes first: whole on the screen, or from just under the tabs', r)); ok(f, 'the focus is on that explanation, not on the link after it');
  await see('#do .fbw p', 'the first paragraph of the explanation, whole'); await pg.keyboard.press('Tab'); ok(await pg.evaluate(() => document.activeElement.matches('#do .endcard a')), 'the next Tab reaches the way back to Practise'); }
ok(!errs.length, `no page errors ${errs.join('; ')}`); await b.close();
console.log(`m3 Do on the screen (${W}, built): ${bad ? `${bad} of ${n} failed` : `all ${n} passed`}`); process.exit(bad ? 1 : 0);
