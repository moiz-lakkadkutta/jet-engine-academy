// The t4 unit page. The checks every unit page passes, then t4's own: every problem and every formula, the design task's graded hand checks and its messages.
//   node modules/02-thermofluids/lessons/t4/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit t4)
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
import { spawnSync } from 'node:child_process';
import { marking } from './marking.mjs';
import { doView } from './do-view.mjs';
const page = new URL('../index.html', import.meta.url).href;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
// the lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const b = await chromium.launch({ args: ['--mute-audio'] }), pg = await b.newPage({ viewport: VP }), errs = [];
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
const s = await pg.evaluate(() => JetPractice.skill('t4.depth'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');

// the design task opens and shows its brief
await pg.click('#do .mount button');
ok((await pg.innerText('#do .mount')).length > 40, 'the design task opens');

// the picture gives nothing away; a prediction outside the model is refused in words; a wrong hand check names the mistake; the model waits for the right ones
const say = async (sel, v) => { await pg.fill(sel, String(v)); await pg.press(sel, 'Enter'); await pg.waitForTimeout(80); }, txt = sel => pg.innerText(sel), pic = () => pg.evaluate(() => { const s = document.querySelector('#do .dpic svg'); return s.getAttribute('aria-label') + ' ' + [...s.querySelectorAll('text')].map(e => e.textContent).join(' | '); });
ok(!/\d+(\.\d+)? ?(Pa|mm|m²)\b/.test(await pic()), `before the prediction the picture gives no result: ${await pic()}`); ok(!/\b3\.4\b/.test(await txt('#do .mount')), 'the brief does not give the answer away');
await pg.click('#do .tool[data-t="calc"]'); ok(await pg.isVisible('#do .panel.calc'), 'the design task has a calculator'); await pg.click('#do .tool[data-t="calc"]');
await say('#dpred', '2.5'); ok(/starts at 2\.8/.test(await txt('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction below the model is not saved'); await say('#dpred', '5'); ok(/stops at 4\.6/.test(await txt('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction above the model is not saved');
await say('#dpred', '4'); const T = await pg.evaluate(() => { const o = T4.duct(4); return { A: o.A, v: o.v, P: o.dp, mm: o.mm }; });
await say('#dhand0', (4 * T.A).toFixed(2)); ok(/diameter as the radius/.test(await txt('#dhand0f')), 'step 1: the diameter as the radius is named'); await say('#dhand0', '99'); ok(await pg.isVisible('#dhand0f .show'), 'after two misses a worked step is offered'); await pg.click('#dhand0f .show'); ok(/Worked:.*12\.57/.test(await txt('#dhand0f')), 'the worked step shows');
await say('#dhand0', '13'); ok(/3 figures/.test(await txt('#dhand0f')) && !(await pg.locator('#dhand1').count()) || /not yet/i.test(await txt('#dhand0f')), 'step 1: 13 is not enough'); await say('#dhand0', '12.6'); ok(await pg.isVisible('#dhand1') && !(await pg.isVisible('#do .model')), 'step 1 right: the speed is asked for, the model still waits');
await say('#dhand1', (T.v * 1.225).toFixed(1)); ok(/left out the density/.test(await txt('#dhand1f')), 'step 2: the missing density is named'); await pg.click('form:has(#dhand1) .hint'); ok(/Hint:/.test(await txt('#dhand1f')), 'step 2 has a hint'); await say('#dhand1', T.v.toFixed(1)); ok(await pg.isVisible('#dhand2'), 'step 2: right');
// leaving the page keeps the work so far
await pg.reload(); await pg.click('#do .mount button'); ok(await pg.isVisible('#dhand2') && !(await pg.locator('#dhand1').count()) && /saved prediction: 4\.0 m/.test(await txt('#dfbp')), 'a reload keeps the prediction and the steps already done');
await say('#dhand2', (2 * T.P).toFixed(0)); ok(/Mind the ½/.test(await txt('#dhand2f')), 'step 3: the missing ½ is named'); await say('#dhand2', (T.P / 1000).toFixed(3)); ok(/in kPa/.test(await txt('#dhand2f')), 'step 3: kilopascals are named'); await say('#dhand2', Math.round(T.P).toLocaleString('en-US')); ok(await pg.isVisible('#dhand3'), `step 3: ${Math.round(T.P).toLocaleString('en-US')}, with its comma, is right`);
await say('#dhand3', (T.mm / 1000).toFixed(3)); ok(/in metres/.test(await txt('#dhand3f')), 'step 4: metres are named'); await say('#dhand3', (T.mm / 2).toFixed(0)); ok(/whole step/.test(await txt('#dhand3f')), 'step 4: half the step is named'); await say('#dhand3', T.mm.toFixed(0)); ok(await pg.isVisible('#do .model'), 'the model opens after the hand checks');
ok(await pg.evaluate(() => { const h = document.querySelector('#do .model .dh').getBoundingClientRect().top, p = document.querySelector('#do .dpic').getBoundingClientRect().top; return h >= -1 && h < innerHeight / 2 && p < innerHeight; }), 'the slider and the picture show together when the model opens');
await say('#dans', '3.3'); ok(/over 100\. Go wider/.test(await txt('#dfb')), '3.3 is over, and told to go wider'); await say('#dans', '3.6'); ok(/Go narrower/.test(await txt('#dfb')), '3.6 is allowed, and told to go narrower'); await say('#dans', '3.35'); ok(/steps of 0\.1 m/.test(await txt('#dfb')), '3.35 is told about the steps');
await say('#dans', '3.4'); ok(await pg.isVisible('#dwrite') && /was 0\.6 m too wide/.test(await txt('#dfb')), '3.4 is right, set beside the prediction, and asks for the learner’s own words first'); await pg.click('.whyq button'); ok(await pg.isVisible('#dwrite') && /Write a sentence/.test(await txt('#dwritef')) && await txt('.whyq button') === 'Continue without writing', 'an empty explanation is asked for again, then the button goes on without it'); await pg.fill('#dwrite', 'It reads <b>very</b> little.'); await pg.click('.whyq button'); ok(await pg.locator('.whyq button').count() === 3, 'then the choice of reasons');
await pg.click('.whyq button[data-k="0"]'); ok(!(await pg.evaluate(() => JetPractice.state().done['t4.design'])) && /still go through/.test(await txt('.whyq .fbw')), 'a wrong reason does not pass'); await pg.click('.whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['t4.design'] === true), 'the right reason passes the design task'); ok(/You wrote: It reads <b>very/.test(await txt('.whyq .fbw')) && /speed squared/.test(await txt('.whyq .fbw')) && /full gas law/.test(await txt('.whyq .fbw')), 'the learner’s own words stand beside the full answer, with a list to check them and what the full gas law says');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');
ok(await pg.evaluate(() => { for (let k = 28; k <= 46; k++) { const o = T4.duct(k / 10); if ((+LP.f(o.v, 1) <= T4.A.VMAX) !== o.ok || o.ok !== (k >= 34)) return false; } return true; }), 'no slider value reads as within the limit when it is over');
// a prediction that is the answer practises on another size, so the hand steps never give the answer away
for (const [p, size] of [['3.4', '3.8'], ['3.3', '3.8'], ['3.5', '3.5'], ['2.8', '2.8']]) { await pg.evaluate(() => sessionStorage.clear()); await pg.reload(); await pg.click('#do .mount button'); await say('#dpred', p); ok((await txt('.hand .dh')).includes(`${size} m`), `a prediction of ${p} m: the sums are for ${size} m`); }
// what a learner works out from the figures shown at each step is right, to 3, 4 and 5 figures, at every size
{ await pg.evaluate(() => sessionStorage.clear()); await pg.reload(); const r = await pg.evaluate(() => { let cfg; const D = window.T4Do, forget = D.forget; window.T4Do = (m, c) => { cfg = c; }; window.T4Do.forget = forget; document.querySelector('#do .mount button').click(); window.T4Do = D; const bad = []; let n = 0; const num = t => +String(t).replace(/,/g, '').match(/[\d.]+/)[0], sf = (v, k) => +v.toPrecision(k), acc = (s, v) => Math.abs(v - s.ans) <= s.tol;
  for (let k = 28; k <= 46; k++) { const S = cfg.hand(k / 10), g = i => S[i].given.map(x => num(x[1])), see = (i, v) => { for (const j of [3, 4, 5]) { n++; const x = sf(v, j); if (!acc(S[i], x)) bad.push(`${k / 10} m, step ${i + 1}: ${x} refused`); const w = S[i].traps.find(([t]) => Math.abs(x - t) <= Math.max(S[i].tol, Math.abs(t) * .006)); if (w) bad.push(`${k / 10} m, step ${i + 1}: ${x} is also “${w[1]}”`); } };
    const [d] = g(0); see(0, Math.PI * d * d / 4); see(0, 3.14 * d * d / 4); const [W, rho, a] = g(1); see(1, W / (rho * a)); see(1, sf(W / rho, 3) / a); const [v, r2] = g(2); see(2, r2 * v * v / 2); const [P, w, G] = g(3); see(3, P / (w * G) * 1000); for (const s of S) { const x = num(s.work.match(/= ([\d,.]+) (m²|m\/s|Pa|mm)\.$/)?.[1] || s.work.match(/that is ([\d,.]+) mm/)[1]); n++; if (!acc(s, x)) bad.push(`${k / 10} m: the worked step's own ${x} is refused`); } } return { n, bad }; });
  ok(!r.bad.length, `hand steps from the values shown: ${r.n} results typed at 19 sizes, all right${r.bad.length ? '; not: ' + r.bad.slice(0, 8).join('; ') : ''}`); }
// after every reply in the design task its first line is in view
await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await pg.reload(); await pg.click('#do .mount button');
{ const r = await doView(pg), f = r.filter(x => x.bad); ok(!f.length && r.length >= 26, `design task: the first line of every reply is in view (${r.length} replies)${f.length ? '; not: ' + f.map(x => `${x.name}: ${x.bad}`).join('; ') : ''}`); await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); }

// every formula: its own answer is right, no trap is (400 draws); other ways to write it are read; the skill opens with the plain ones
await pg.reload(); const fs = await pg.evaluate(() => { const S = JetSkills['t4.derive'], seen = {}, bad = [], open = new Set(); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const p = S.gen(r, { solo: true }); if (seen[p.expr]) continue; seen[p.expr] = p.m; if (!LP.formulaMatch(p.expr, p.expr, p.vars)) bad.push(p.expr); p.traps.forEach(([t]) => { let m = false; try { m = LP.formulaMatch(t, p.expr, p.vars); } catch (e) { bad.push('unreadable ' + t); } if (m) bad.push(p.expr + ' = trap ' + t); }); }
  for (let i = 0; i < 60; i++) open.add(S.gen(r, { first: false, solo: false, proof: false }).m); return { n: Object.keys(seen).length, bad, open: [...open].join() }; });
ok(fs.n === 10 && !fs.bad.length, `10 formulas, each right answer accepted and every trap told apart (${fs.n}${fs.bad.length ? ': ' + fs.bad.join('; ') : ''})`); ok(fs.open === 'depth', `the formula skill opens with plain rearrangements (${fs.open})`);
// every problem: the numbers and the messages (routes.mjs), then typed as a learner types them (marking.mjs)
{ const r = spawnSync(process.execPath, [new URL('./routes.mjs', import.meta.url).pathname, '2000'], { encoding: 'utf8' }); ok(r.status === 0 && / 0 kinds of fault/.test(r.stdout), `Practise, 2,000 draws of each skill: ${r.stdout.trim().split('\n').slice(-3).join(' / ').slice(0, 300)}`); }
{ const m = marking(100); ok(Object.keys(m.variants).length === 19 && !m.bad, `Practise, typed: ${m.right} right values, ${m.slips} named mistakes, ${m.problems} problems of ${Object.keys(m.variants).length} kinds, ${m.bad} judged wrongly`); }

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/t4-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
