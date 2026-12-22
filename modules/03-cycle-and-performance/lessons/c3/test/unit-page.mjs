// The c3 unit page. The checks every unit page passes, then c3's own: the design task's graded hand checks and its messages.
//   node modules/03-cycle-and-performance/lessons/c3/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit c3)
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
const s = await pg.evaluate(() => JetPractice.skill('c3.thermal'));
await pg.waitForTimeout(400); ok(await pg.evaluate(() => { const t = [...document.querySelectorAll('#practise svg.c3 text')]; return t.length > 5 && t.every(e => { for (let x = e; x && x.id !== 'practise'; x = x.parentElement) if (getComputedStyle(x).opacity === '0' || getComputedStyle(x).display === 'none') return false; return true; }); }), 'Practise shows the jet’s figure, every part of it');
ok(s && s.stage === 0, 'the first skill starts as a worked example');

// the design task opens and shows its brief
await pg.click('#do .mount button');
ok((await pg.innerText('#do .mount')).length > 40, 'the design task opens');

// a prediction outside the model is refused in words; a wrong hand check names the mistake; the model waits for the right ones
const say = async (sel, v) => { await pg.fill(sel, String(v)); await pg.press(sel, 'Enter'); await pg.waitForTimeout(80); };
await pg.click('#do .tool[data-t="calc"]'); ok(await pg.isVisible('#do .panel.calc'), 'the design task has a calculator'); await pg.click('#do .tool[data-t="calc"]');
await say('#dpred', '3.1'); ok(/metres/.test(await pg.innerText('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction in metres is asked for in centimetres');
await say('#dpred', '900'); ok(/stops at 400/.test(await pg.innerText('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction past the slider is not saved');
await say('#dpred', '300');
const T = await pg.evaluate(() => ({ m: C3.fanOf(300).m, W2: C3.W2, V: C3.VjGoal, g: C3.mGoal, F: C3.F, V0: C3.V0 }));
const pic = () => pg.innerHTML('#do .dpic'); ok(/300 cm/.test(await pic()) && />\? kg\/s/.test(await pic()) && !/✗|✓/.test(await pic()), 'the picture shows the predicted fan, and none of its numbers yet');
await pg.click('.hand .hint'); ok(/diameter squared/.test(await pg.innerText('#dhand0f')) && /Hint:/.test(await pg.innerText('#dhand0f')), 'each hand step has a hint within reach, before any miss');
await say('#dhand0', (T.W2 * 300 / 282).toFixed(0)); ok(/diameter squared/.test(await pg.innerText('#dhand0f')), 'hand check 1: flow scaled with the diameter is named');
await say('#dhand0', '1.13'); ok(/how many times/.test(await pg.innerText('#dhand0f')), 'hand check 1: the bare ratio is named');
ok(await pg.isVisible('#dhand0f .show'), 'after two misses a worked step is offered'); await pg.click('#dhand0f .show'); ok(/Worked:/.test(await pg.innerText('#dhand0f')), 'the worked step shows');
await say('#dhand0', T.m.toFixed(0)); ok(await pg.isVisible('#dhand1') && !(await pg.isVisible('#do .model')), 'hand check 1 right: the jet speed is asked for, the model still waits');
ok(/447 kg\/s/.test(await pic()) && /jet: \?/.test(await pic()), 'the picture fills in the air flow and nothing more');
ok(!/321/.test(await pg.innerText('#do .hand')), 'the page does not give the jet speed away');
await say('#dhand1', (T.V - T.V0).toFixed(1)); ok(/speed gained/.test(await pg.innerText('#dhand1f')), 'hand check 2: the speed gained is named');
ok(/exactly 85 %/.test(await pg.innerText('.hand')) && !/How fast may/.test(await pg.innerText('.hand')), 'hand check 2 asks for the exact speed, not for a limit'); await say('#dhand1', '329'); ok(await pg.isEnabled('#dhand1'), 'a far value is not let through'); await say('#dhand1', '321'); await say('#dhand2', (T.F / T.V).toFixed(1)); ok(/Vj − V₀/.test(await pg.innerText('#dhand2f')), 'hand check 3: dividing by the whole jet speed is named');
await say('#dhand2', '478'); ok(await pg.isVisible('#dhand3'), 'hand check 3 right: the verdict is asked for');
await pg.click('.hand .judge button[data-k="1"]'); ok(/Not that one/.test(await pg.innerText('#dhand3f')) && await pg.evaluate(() => document.activeElement.dataset.k === '1') && !(await pg.isVisible('#do .model')), 'a wrong verdict is explained and does not go on');
await pg.click('.hand .judge button[data-k="0"]'); ok(await pg.isVisible('#do .model'), 'the model opens after the hand checks');
ok(await pg.evaluate(() => { const h = document.querySelector('#do .model .dh').getBoundingClientRect().top, p = document.querySelector('#do .dpic').getBoundingClientRect().top; return h >= -1 && h < innerHeight / 2 && p < innerHeight; }), 'the slider and the picture show together when the model opens');
await say('#dans', '310'); ok(/84\.98 %/.test(await pg.innerText('#dfb')) && /wider/.test(await pg.innerText('#dfb')), '310 is told to go wider, and its miss does not read as 85');
await say('#dans', '330'); ok(/smaller one does too/.test(await pg.innerText('#dfb')), '330 is told a smaller one does too');
await say('#dans', '310.3'); ok(/round up/.test(await pg.innerText('#dfb')), 'the exact size is told to round up');
await say('#dans', '311'); ok(await pg.locator('.whyq button').count() === 3, '311 opens the explain question');
await pg.click('.whyq button[data-k="0"]'); ok(!(await pg.evaluate(() => JetPractice.state().done['c3.design'])), 'a wrong reason does not pass');
await pg.click('.whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['c3.design'] === true), 'the right reason passes the design task');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');

// every whole-centimetre prediction gets the right verdict, and no step of it calls a right answer a mistake
const pr = await pg.evaluate(() => { const bad = []; for (let d = 200; d <= 400; d++) { const q = C3.fanOf(d); if ((q.m >= C3.mGoal) !== (q.eta >= C3.A.GOAL) || (q.eta >= C3.A.GOAL) !== (d >= C3.ANS)) bad.push(d); } return bad; });
ok(!pr.length, 'flow, share and answer agree for every fan from 200 to 400 cm' + (pr.length ? ': ' + pr.join() : ''));
await pg.reload(); await pg.click('#do .mount button'); await say('#dpred', '311'); await say('#dhand0', '480.5'); await say('#dhand1', '320.9'); await say('#dhand2', '478.5'); await pg.click('.hand .judge button[data-k="1"]'); ok(/is enough/.test(await pg.innerText('#dhand3f')), '311 is called enough');
await pg.reload(); await pg.click('#do .mount button'); ok(!(await pg.isEnabled('#dpred')) && await pg.isVisible('#do .model') && /480\.5|481|480/.test(await pg.innerText('#do .hand')), 'after leaving the page the prediction and the finished steps are still there');
await pg.click('#do .again'); ok(await pg.isEnabled('#dpred') && !(await pg.isVisible('#do .model')), '“Start again” clears them'); await say('#dpred', '282'); await say('#dhand0', '395'); ok(await pg.isVisible('#dhand1'), 'ESN 011’s own size is a fair prediction, and its air flow is right');

// part 5, exam depth: opens on a worked example; at the exam stage only the asked results are boxes, marked together; it is not needed for mastery
await pg.click('#deep .mount button'); ok(await pg.locator('#deep .chain li.done').count() >= 3 && await pg.locator('#deep .chain li.blank').count() === 1, 'exam depth starts as a worked example'); ok(/not needed to master/i.test(await pg.innerText('#deep')), 'exam depth says it is optional');
await pg.evaluate(() => { const k = JetPractice.skill('c3.exam'); k.stage = 2; const m = document.querySelector('#deep .mount'); m.innerHTML = ''; JetPractice.ladder(m, ['c3.exam'], { name: 'exam depth' }); });
{ const n = await pg.evaluate(() => { const { P, stage } = window.__practice; return { stage, keys: P.steps.filter(x => x.key).map(x => +x.v.toPrecision(3)), all: P.steps.length }; }); ok(n.stage >= 2 && await pg.locator('#deep .chain li').count() === n.keys.length && n.keys.length < n.all, `the exam stage shows only the ${n.keys.length} asked results of ${n.all}`);
  const bx = pg.locator('#deep .chain li.blank input'); for (let i = 0; i < n.keys.length; i++) await bx.nth(i).fill(String(n.keys[i])); await pg.click('#deep .markall'); await pg.waitForTimeout(150); ok(await pg.locator('#deep .chain li.blank').count() === 0, 'the results to 3 figures are marked right together'); }
await pg.evaluate(() => JetPractice.reset()); await pg.reload();

// every formula: its own answer is right, no trap is (400 draws); the skill opens with two plain rearrangements
const fs = await pg.evaluate(() => { const S = JetSkills['c3.derive'], seen = {}, bad = [], open = new Set(); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const p = S.gen(r, { solo: true }); if (seen[p.expr]) continue; seen[p.expr] = p.m; if (!LP.formulaMatch(p.expr, p.expr, p.vars)) bad.push(p.expr); p.traps.forEach(([t]) => { let m = false; try { m = LP.formulaMatch(t, p.expr, p.vars); } catch (e) { bad.push('unreadable ' + t); } if (m) bad.push(p.expr + ' = trap ' + t); }); }
  for (let i = 0; i < 60; i++) open.add(S.gen(r, { first: false, solo: false, proof: false }).m); for (let i = 0; i < 60; i++) { const p = S.gen(r, { solo: true }); if (Object.keys(p.vars).some(v => /^(n|W|m|k)$/.test(v)) && !Object.keys(p.vars).filter(v => /^(n|W|m|k)$/.test(v)).every(v => p.ctx.includes(`${v} for `))) bad.push('no key beside ' + p.expr); } return { n: Object.keys(seen).length, bad, open: [...open].join() }; });
ok(fs.n === 12 && !fs.bad.length, `12 formulas, each right answer accepted and every trap told apart (${fs.n}${fs.bad.length ? ': ' + fs.bad.join('; ') : ''})`); ok(fs.open === 'solve', 'the formula skill opens with plain rearrangements');
// every taught route is accepted and every trap refused, in every variant (test/routes.mjs)
const rt = await pg.evaluate(routes, 2000); console.log(`     ${rt.problems} problems in ${rt.variants} variants: ${rt.routes} routes typed (${rt.three} from 3-figure values, ${rt.told} of them told to keep 4, ${rt.held} not told, want few: a free note comes first; ${rt.close} boxes get the free close note), ${rt.steps} guided boxes, ${rt.traps} traps, ${rt.raw} problems as generated`);
ok(rt.variants === 38 && rt.exam === 2000, 'every variant was drawn'); ok(!rt.bad.length, 'every taught route is accepted and every trap refused' + (rt.bad.length ? ` (${rt.bad.length}): ` + rt.bad.join('; ') : ''));
// the keep-4 message only takes the place of a plain miss: judged by the page's own marking, with and without it (test/marking.mjs)
{ const m = marking(100); ok(Object.keys(m.variants).length === 38 && m.became > 1000 && !m.other && !m.lost && !m.blamed && !m.boxBad, `the keep-4 message: ${m.typed} typed values in ${m.problems} problems, ${m.became} plain misses became the message, ${m.other} other changes, want 0; 3-figure working told of a slip it did not make: ${m.blamed}, want 0; guided-box misses not told why: ${m.boxBad} of ${m.boxes}, want 0`); }

// two-jet problems, worked again as the sum of the two wakes; the verdict keeps its right answer in any order; unneeded numbers are there
const tw = await pg.evaluate(() => { const S = JetSkills['c3.propulsive']; let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, n = { two: 0, bad: 0, j: 0, jBad: 0, extra: 0 };
  for (let i = 0; i < 900; i++) { const p = S.gen(r, { solo: true }), g = p.givens.map(x => x[1]); if (p.m === 'two') { n.two++; const [v, mc, jc, mb, jb] = g, T = (mc * (jc - v) + mb * (jb - v)) * v, W = (mc * (jc - v) ** 2 + mb * (jb - v) ** 2) / 2; if (Math.abs(100 * T / (T + W) / p.ans - 1) > 1e-6) n.bad++; }
    if (p.judge) { n.j++; if (p.judge.choices[p.judge.ans] !== 'It falls') n.jBad++; } if (p.m === 'eta' && g.length === 3) n.extra++; } return n; });
ok(tw.two > 50 && !tw.bad, `two-jet problems: ${tw.two} checked against the wakes, ${tw.bad} wrong`); ok(tw.j > 50 && !tw.jBad, 'the verdict question keeps its right answer in any order'); ok(tw.extra > 100, 'most one-jet problems carry a flow nobody needs');
await pg.evaluate(() => { document.querySelector('#reset').click(); }); await pg.focus('#reset'); await pg.locator('#reset').blur(); ok(/^Reset/.test(await pg.innerText('#reset')), 'leaving the reset button disarms it');

// every formula types with the keys on the shared box (letters come from the keyboard): V0 is read as V₀
const fm = await pg.evaluate(() => ({ sub: LP.formulaMatch('2*V₀/(Vj + V₀)', '2*V0/(Vj+V0)', { V0: [200, 260], Vj: [300, 650] }), small: LP.formulaMatch('2 × v0 ÷ (vj + v0)', '2*V0/(Vj+V0)', { V0: [200, 260], Vj: [300, 650] }), other: LP.formulaMatch('2/(1 + Vj/V0)', '2*V0/(Vj+V0)', { V0: [200, 260], Vj: [300, 650] }) }));
ok(!!fm.sub && !!fm.small && !!fm.other, 'V₀, v0 and the textbook form are all accepted');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/c3-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
