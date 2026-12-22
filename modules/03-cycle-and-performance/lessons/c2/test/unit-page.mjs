// The c2 unit page. The checks every unit page passes, then c2's own: the design task's graded hand checks and its messages.
//   node modules/03-cycle-and-performance/lessons/c2/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit c2)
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
const s = await pg.evaluate(() => JetPractice.skill('c2.squeeze'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');

// the design task opens and shows its brief
await pg.click('#do .mount button');
ok((await pg.innerText('#do .mount')).length > 40, 'the design task opens');

// a prediction outside the model is refused in words; a wrong hand check names the mistake; the model waits for the right ones
const say = async (sel, v) => { await pg.fill(sel, String(v)); await pg.press(sel, 'Enter'); await pg.waitForTimeout(80); };
await pg.click('#do .tool[data-t="calc"]'); ok(await pg.isVisible('#do .panel.calc'), 'the design task has a calculator'); await pg.click('#do .tool[data-t="calc"]');
await say('#dpred', '0.5'); ok(/no squeeze/.test(await pg.innerText('#dfbp')) && await pg.isEnabled('#dpred'), 'a ratio below 1 is not saved');
await say('#dpred', '10');
const T = await pg.evaluate(() => ({ T3: C2.loop(10).T3, goal: C2.T3goal, r: C2.rGoal, T2: C2.T2 }));
await say('#dhand0', (T.T3 - 273.15).toFixed(0)); ok(/°C/.test(await pg.innerText('#dhand0f')), 'hand check 1: a °C answer is named');
await say('#dhand0', (T.T2 * 10).toFixed(0)); ok(/power/.test(await pg.innerText('#dhand0f')), 'hand check 1: the pressure ratio used as the temperature ratio is named');
ok(await pg.isVisible('#dhand0f .show'), 'after two misses a worked step is offered'); await pg.click('#dhand0f .show'); ok(/Worked:/.test(await pg.innerText('#dhand0f')), 'the worked step shows');
await say('#dhand0', T.T3.toFixed(1)); ok(await pg.isVisible('#dhand1') && !(await pg.isVisible('#do .model')), 'hand check 1 right: the share is asked for, the model still waits');
ok(!/48\.2/.test(await pg.innerText('#do .hand')), 'the page does not give the share away');
await say('#dhand1', '51.8'); ok(/thrown away/.test(await pg.innerText('#dhand1f')), 'hand check 2: the share thrown away is named');
await say('#dhand1', '48.2'); ok(await pg.isVisible('#dhand2'), 'hand check 2 right: the verdict is asked for');
await pg.click('.hand .judge button[data-k="1"]'); ok(/Not that one/.test(await pg.innerText('#dhand2f')) && !(await pg.isVisible('#dhand3')), 'a wrong verdict is explained and does not go on');
await pg.click('.hand .judge button[data-k="0"]'); ok(/short of 60 %/.test(await pg.innerText('#dhand2f')) && await pg.isVisible('#dhand3'), 'the right verdict opens the target check');
await say('#dhand3', (T.T2 / 0.6).toFixed(0)); ok(/1 − η/.test(await pg.innerText('#dhand3f')), 'hand check 4: η used for 1 − η is named');
await say('#dhand3', T.goal.toFixed(0)); await say('#dhand4', '2.5'); ok(/temperature ratio/.test(await pg.innerText('#dhand4f')), 'hand check 5: the temperature ratio is named');
await say('#dhand4', T.r.toFixed(1)); ok(await pg.isVisible('#do .model'), 'the model opens after the hand checks');
ok(await pg.evaluate(() => { const h = document.querySelector('#do .model .dh').getBoundingClientRect().top, p = document.querySelector('#do .dpic').getBoundingClientRect().top; return h >= -1 && h < innerHeight / 2 && p < innerHeight; }), 'the slider and the picture show together when the model opens');
await say('#dans', '24'); ok(/Squeeze harder/.test(await pg.innerText('#dfb')), '24 is told to squeeze harder');
await say('#dans', '40'); ok(/Go lower/.test(await pg.innerText('#dfb')), '40 is told to go lower');
await say('#dans', '24.7'); ok(/round up/.test(await pg.innerText('#dfb')), 'the exact ratio is told to round up');
await say('#dans', '25'); ok(await pg.locator('.whyq button').count() === 3, '25 opens the explain question');
await pg.click('.whyq button[data-k="0"]'); ok(!(await pg.evaluate(() => JetPractice.state().done['c2.design'])), 'a wrong reason does not pass');
await pg.click('.whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['c2.design'] === true), 'the right reason passes the design task');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');

// a predicted ratio that falls just short is never called enough (24.2 gives 59.8 %)
await pg.reload(); await pg.click('#do .mount button'); await say('#dpred', '24.2'); await say('#dhand0', (await pg.evaluate(() => C2.loop(24.2).T3)).toFixed(1));
await say('#dhand1', '59.8'); await pg.click('.hand .judge button[data-k="0"]'); ok(/short of 60 %/.test(await pg.innerText('#dhand2f')), '24.2 is called short of the target');
// a prediction that is the exact ratio already skips the target steps; 25 is told it is just enough
await pg.reload(); await pg.click('#do .mount button'); await say('#dpred', '24.7'); await say('#dhand0', '720.3'); await say('#dhand1', '60'); ok(await pg.isVisible('#do .model') && await pg.locator('.hand .judge').count() === 0, '24.7 goes straight to the model');
await pg.reload(); await pg.click('#do .mount button'); await say('#dpred', '25'); await say('#dhand0', '722.8'); await say('#dhand1', '60.1'); await pg.click('.hand .judge button[data-k="1"]'); ok(/just enough/.test(await pg.innerText('#dhand2f')), '25 is just enough');

// every formula: its own answer is right, no trap is (400 draws); the skill opens with two plain rearrangements
const fs = await pg.evaluate(() => { const S = JetSkills['c2.derive'], seen = {}, bad = [], open = new Set(); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const p = S.gen(r, { solo: true }); if (seen[p.expr]) continue; seen[p.expr] = p.m; if (!LP.formulaMatch(p.expr, p.expr, p.vars)) bad.push(p.expr); p.traps.forEach(([t]) => { let m = false; try { m = LP.formulaMatch(t, p.expr, p.vars); } catch (e) { bad.push('unreadable ' + t); } if (m) bad.push(p.expr + ' = trap ' + t); }); }
  for (let i = 0; i < 60; i++) open.add(S.gen(r, { first: false, solo: false, proof: false }).m); return { n: Object.keys(seen).length, bad, open: [...open].join() }; });
ok(fs.n === 14 && !fs.bad.length, `14 formulas, each right answer accepted and every trap told apart (${fs.n}${fs.bad.length ? ': ' + fs.bad.join('; ') : ''})`); ok(fs.open === 'solve', 'the formula skill opens with plain rearrangements');
const cy = await pg.evaluate(() => { const S = JetSkills['c2.books']; let s = 11, n = 0, bad = 0; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 600; i++) { const p = S.gen(r, { solo: true }); if (p.m !== 'cycle') continue; n++; const g = Object.fromEntries(p.givens.map(x => [x[0].split(' ')[0], x[1]])), t = Math.pow(p.givens[1][1], 0.4 / 1.4), w = g.cp * (g['T₄'] * (1 - 1 / t) - g['T₂'] * (t - 1)); if (Math.abs(w * p.givens[5][1] / 1000 / p.ans - 1) > 0.001) bad++; } return { n, bad }; });
ok(cy.n > 50 && !cy.bad, `whole-loop problems: ${cy.n} checked as expansion work minus squeezing work, ${cy.bad} wrong`);
// every taught route is accepted and every trap refused, in every variant (test/routes.mjs)
const rt = await pg.evaluate(routes, 2000); console.log(`     ${rt.problems} problems in ${rt.variants} variants: ${rt.routes} routes typed (${rt.three} from 3-figure values, ${rt.told} of them told to keep 4, ${rt.held} not told because that would take a free note away; ${rt.close} boxes get the free close note), ${rt.steps} guided boxes, ${rt.traps} traps, ${rt.raw} problems as generated`);
ok(rt.variants === 36, 'every variant was drawn'); ok(!rt.bad.length, 'every taught route is accepted and every trap refused' + (rt.bad.length ? ` (${rt.bad.length}): ` + rt.bad.join('; ') : ''));
// the keep-4 message only replaces a miss: judged by the page's own marking, with and without it (test/marking.mjs)
{ const m = marking(100); ok(Object.keys(m.variants).length === 36 && !m.lost && !m.blamed, `the keep-4 message takes no free note away: ${m.lost} of ${m.typed} typed values, ${m.problems} problems, want 0; 3-figure working told of a slip it did not make: ${m.blamed}, want 0`); }

// the panel's slips are named, and the hotter-flame question has its right answer wherever it sits
const sl = await pg.evaluate(() => { let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, n = { he: 0, heT: 0, air: 0, airT: 0, j: 0, jBad: 0, t4: 0, t4T: 0 };
  for (const id of ['c2.squeeze', 'c2.eff', 'c2.peak']) for (let i = 0; i < 300; i++) { const p = JetSkills[id].gen(r, { solo: true }), T = p.traps.map(t => t[1]).join(' '); if (/helium/i.test(p.ctx)) { if (/r\^|xponent|γ/.test(p.ctx)) { n.he++; if (/exponent for air/.test(T)) n.heT++; } } else if (/xponent/.test(p.ctx) && !/turbocharger/.test(p.ctx)) { n.air++; if (/not 0.29/.test(T)) n.airT++; }
    if (p.judge && /hotter/.test(p.judge.q)) { n.j++; if (p.judge.choices[p.judge.ans] !== 'It stays the same') n.jBad++; } if (p.judge && /Why/.test(p.judge.q) && !/T₃ \+ T₉/.test(p.judge.choices[p.judge.ans])) n.jBad++; if (/flame takes it to/.test(p.ctx) && id === 'c2.eff') { n.t4++; if (/T₄ cancels|T₄ is not needed/.test(T)) n.t4T++; } } return n; });
console.log('     slips: ' + JSON.stringify(sl)); ok(sl.he > 20 && sl.he === sl.heT, 'air’s exponent used on helium is named every time'); ok(sl.airT > 0.6 * sl.air, 'an exponent cut to 0.29 is named wherever it misses the answer'); ok(sl.j > 20 && !sl.jBad, 'the verdict questions keep their right answer in any order'); ok(sl.t4 > 10 && sl.t4 === sl.t4T, 'an unneeded flame temperature has its trap');
ok(await pg.locator('#fam svg').count() === 1, 'the curves for three flame temperatures are drawn');
await pg.evaluate(() => { document.querySelector('#reset').click(); }); await pg.focus('#reset'); await pg.locator('#reset').blur(); ok(/^Reset/.test(await pg.innerText('#reset')), 'leaving the reset button disarms it');

// the formula box: the question's own symbols, small letters read, true short forms answered as true
const fm = await pg.evaluate(() => ({ keys: LP.formulaHelp({ T2: [1, 2], T9: [1, 2] }).match(/data-sym="[^"]+"/g).join(), low: LP.formulaMatch('1 - (t9 - t₂)/(t4 - T3)', '1 - (T9 - T2)/(T4 - T3)', { T2: [220, 310], T3: [500, 950], T4: [1300, 2000], T9: [400, 900] }), other: LP.formulaMatch('t/T2', 't/T2', { t: [1, 2], T2: [3, 4] }) }));
ok(/"T₂".*"T₉"/.test(fm.keys) && !/ω/.test(fm.keys), 'the symbol keys are the question’s own'); ok(!!fm.low && !!fm.other, 'a small t2 is read as T₂, and t stays t');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/c2-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
