// The c4 unit page. The checks every unit page passes, then c4's own: the design task's graded hand checks and its messages.
//   node modules/03-cycle-and-performance/lessons/c4/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit c4)
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
import { routes } from './routes.mjs';
import { marking } from './marking.mjs';
const page = new URL('../index.html', import.meta.url).href;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
// the lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const b = await chromium.launch(), pg = await b.newPage({ viewport: VP }), errs = [];
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(page);

// the page's frame: parts, outcomes (closed), the key, no results before any answer
ok(await pg.locator('#parts li').count() >= 3, 'the parts list is drawn');
ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.locator('#key dl dt').count() > 0, 'the key lists symbols');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
ok(await pg.getAttribute('#watch a.btn', 'href') === 'watch.html', 'the Watch button opens watch.html');

// Practise starts on the first skill, as a worked example with a box to answer in
await pg.click('#practise .mount button');
ok(await pg.locator('#practise .mount input').count() > 0, 'Practise shows an answer box');
const s = await pg.evaluate(() => JetPractice.skill('c4.tsfc'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');

// the design task opens and shows its brief
await pg.click('#do .mount button');
ok((await pg.innerText('#do .mount')).length > 40, 'the design task opens');

// a prediction outside the model is refused in words; a wrong hand check names the mistake; the model waits for the right ones
const say = async (sel, v) => { await pg.fill(sel, String(v)); await pg.press(sel, 'Enter'); await pg.waitForTimeout(80); };
await pg.click('#do .tool[data-t="calc"]'); ok(await pg.isVisible('#do .panel.calc'), 'the design task has a calculator'); await pg.click('#do .tool[data-t="calc"]');
ok(!/84|3\.10/.test(await pg.innerText('#do .mount')), 'the brief does not give the answer away');
await say('#dpred', '20'); ok(/starts at 40/.test(await pg.innerText('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction below the model is not saved');
await say('#dpred', '300'); ok(/stops at 160/.test(await pg.innerText('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction above the model is not saved');
await say('#dpred', '95');
const pic = () => pg.evaluate(() => document.querySelector('#do .dpic svg').getAttribute('aria-label'));
ok(/for you to work out/.test(await pic()), 'before the first hand check the picture gives no number away');
const T = await pg.evaluate(() => ({ w: 1000 * C4.F / 95, c: C4.cLim, p: 100 * C4.pLim, x: C4.xLim, th: C4.A.ETA_TH, V: C4.V0 }));
await say('#dhand0', (T.w / 1000).toFixed(3)); ok(/newtons/.test(await pg.innerText('#dhand0f')), 'hand check 1: kilonewtons are named');
await say('#dhand0', '500'); ok(await pg.isVisible('#dhand0f .show'), 'after two misses a worked step is offered'); await pg.click('#dhand0f .show'); ok(/Worked:/.test(await pg.innerText('#dhand0f')), 'the worked step shows');
await say('#dhand0', T.w.toFixed(1)); ok(await pg.isVisible('#dhand1') && !(await pg.isVisible('#do .model')), 'hand check 1 right: the TSFC is asked for, the model still waits'); ok(/still a question/.test(await pic()), 'the picture shows the fan, and the fuel is still a question');
await say('#dhand1', (2 * T.c).toFixed(2)); ok(/one engine/.test(await pg.innerText('#dhand1f')), 'hand check 2: one engine is named');
await say('#dhand1', (T.c * 3600).toFixed(0)); ok(/hours into seconds/.test(await pg.innerText('#dhand1f')), 'hand check 2: hours are named');
await say('#dhand1', '14.7'); ok(await pg.isVisible('#dhand2'), 'hand check 2: right to 3 figures is accepted');
await say('#dhand2', (T.p * T.th).toFixed(1)); ok(/overall efficiency/.test(await pg.innerText('#dhand2f')), 'hand check 3: the overall efficiency is named');
await say('#dhand2', (100 * T.V / (14.7 * 43.1) / T.th).toFixed(2)); ok(await pg.isVisible('#dhand3'), 'hand check 3: the value from 14.7 is accepted');
await say('#dhand3', (2 / (T.p / 100) - 2).toFixed(4)); ok(/ratio/.test(await pg.innerText('#dhand3f')), 'hand check 4: the ratio is named');
await say('#dhand3', '83.1'); ok(await pg.isVisible('#do .model'), 'the model opens after the hand checks, also from 3-figure values');
ok(await pg.evaluate(() => { const h = document.querySelector('#do .model .dh').getBoundingClientRect().top, p = document.querySelector('#do .dpic').getBoundingClientRect().top; return h >= -1 && h < innerHeight / 2 && p < innerHeight; }), 'the slider and the picture show together when the model opens');
await say('#dans', '85'); ok(/34\.03 tonnes: over the limit/.test(await pg.innerText('#dfb')), '85 is over, and does not read as 34');
await say('#dans', '70'); ok(/Go higher/.test(await pg.innerText('#dfb')), '70 is told to go higher');
await say('#dans', '84.5'); ok(/round down/.test(await pg.innerText('#dfb')), 'the exact value is told to round down');
await say('#dans', '84'); ok(await pg.locator('.whyq button').count() === 3, '84 opens the explain question');
await pg.click('.whyq button[data-k="0"]'); ok(!(await pg.evaluate(() => JetPractice.state().done['c4.design'])), 'a wrong reason does not pass');
await pg.click('.whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['c4.design'] === true), 'the right reason passes the design task');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');
ok(await pg.evaluate(() => { for (let s = C4.A.S_LO; s <= C4.A.S_HI; s++) { const o = C4.one(s), t = LP.f(o.t, 2); if ((+t <= C4.A.LIMIT) !== (o.t <= C4.A.LIMIT)) return false; } return true; }), 'no slider value reads as within the limit when it is over');
// a prediction that is the exact value already skips the target steps
await pg.reload(); await pg.click('#do .mount button'); await say('#dpred', '84.5'); await say('#dhand0', (await pg.evaluate(() => 1000 * C4.F / 84.5)).toFixed(1)); ok(await pg.isVisible('#do .model') && await pg.locator('.hand form').count() === 1, '84.5 goes straight to the model');

// every formula: its own answer is right, no trap is (400 draws); the skill opens with two plain rearrangements
const fs = await pg.evaluate(() => { const S = JetSkills['c4.derive'], seen = {}, bad = [], open = new Set(); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const p = S.gen(r, { solo: true }); if (seen[p.expr]) continue; seen[p.expr] = p.m; if (!LP.formulaMatch(p.expr, p.expr, p.vars)) bad.push(p.expr); p.traps.forEach(([t]) => { let m = false; try { m = LP.formulaMatch(t, p.expr, p.vars); } catch (e) { bad.push('unreadable ' + t); } if (m) bad.push(p.expr + ' = trap ' + t); }); }
  for (let i = 0; i < 60; i++) open.add(S.gen(r, { first: false, solo: false, proof: false }).m); return { n: Object.keys(seen).length, bad, open: [...open].join() }; });
ok(fs.n === 12 && !fs.bad.length, `12 formulas, each right answer accepted and every trap told apart (${fs.n}${fs.bad.length ? ': ' + fs.bad.join('; ') : ''})`); ok(fs.open === 'solve', 'the formula skill opens with plain rearrangements');
const eq = await pg.evaluate(() => [['V₀/(η × H)', 'V0/(n*H)'], ['v0/(n h)', 'V0/(n*H)'], ['(2V₀ + S)/(2 k H)', '(V0 + S/2)/(k*H)'], ['2V₀(1 − p)/p', 'V0*(2/p - 2)']].map(([a, b]) => { const v = { V0: [100, 600], n: [.2, .45], H: [40, 50], S: [80, 700], k: [.3, .45], p: [.3, .45] }; Object.keys(v).forEach(k => { if (!b.includes(k)) delete v[k]; }); try { return LP.formulaMatch(a, b, v) ? '' : a; } catch (e) { return a + ': ' + e.message; } }).filter(Boolean));
console.log('     other ways to write it, not read: ' + (eq.join('; ') || 'none'));
// every taught route is accepted and every trap refused, in every variant (test/routes.mjs)
const rt = await pg.evaluate(routes, 2000); console.log(`     ${rt.problems} problems in ${rt.variants} variants: ${rt.routes} routes typed (${rt.three} from 3-figure values, ${rt.told} of them told to keep 4, ${rt.held} not told because that would take a free note away; ${rt.close} boxes get the free close note), ${rt.steps} guided boxes, ${rt.traps} traps, ${rt.raw} problems as generated`);
ok(rt.variants === 51, 'every variant was drawn (' + rt.variants + ')'); ok(!rt.bad.length, 'every taught route is accepted and every trap refused' + (rt.bad.length ? ` (${rt.bad.length}): ` + rt.bad.join('; ') : ''));
// the keep-4 message only replaces a miss: judged by the page's own marking, with and without it (test/marking.mjs)
{ const m = marking(100); ok(Object.keys(m.variants).length === 51 && !m.lost && !m.blamed, `the keep-4 message takes no free note away: ${m.lost} of ${m.typed} typed values, ${m.problems} problems, want 0; 3-figure working told of a slip it did not make: ${m.blamed}, want 0`); }
// the verdict questions: the fair comparison picks the lower TSFC, the other speed is never better or worse
const jd = await pg.evaluate(() => { let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, n = { fair: 0, other: 0, bad: 0 };
  for (let i = 0; i < 900; i++) { const p = JetSkills['c4.tsfc'].gen(r, { solo: true }); if (p.m !== 'pair') continue; const two = +p.judge.q.match(/reads ([\d.]+)/)[1]; if (/runway/.test(p.judge.q)) { n.other++; if (!/flight speed is different/.test(p.judge.choices[p.judge.ans])) n.bad++; } else { n.fair++; if ((two < p.ans) !== (p.judge.ans === 1) || Math.abs(two / p.ans - 1) < 0.03) n.bad++; } } return n; });
ok(jd.fair > 20 && jd.other > 20 && !jd.bad, `comparison questions: ${jd.fair} fair, ${jd.other} at another speed, ${jd.bad} wrong`);
// each number skill shows its own figure, symbols only
ok(await pg.evaluate(() => ['tsfc', 'specific', 'trip', 'link'].every(k => { const p = JetSkills['c4.' + k].gen(Math.random, { solo: true }), h = JetSkills['c4.' + k].pic(p); return p.tri && /<svg/.test(h) && !/<text[^>]*>[^<]*\d{2}/.test(h); })), 'each number skill has its figure, without values');
await pg.evaluate(() => { document.querySelector('#reset').click(); }); await pg.focus('#reset'); await pg.locator('#reset').blur(); ok(/^Reset/.test(await pg.innerText('#reset')), 'leaving the reset button disarms it');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/c4-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
