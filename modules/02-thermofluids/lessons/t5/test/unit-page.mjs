// The t5 unit page. The checks every unit page passes, then t5's own: the design task's graded hand checks and its messages, every formula, every route, the page's own marking.
//   node modules/02-thermofluids/lessons/t5/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit t5)
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
import { routes } from './routes.mjs';
import { marking } from './marking.mjs';
import { doView } from './do-view.mjs';
const page = new URL('../index.html', import.meta.url).href;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
// the lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const b = await chromium.launch(), pg = await b.newPage({ viewport: VP }), errs = [];
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(page);

// the page's frame: parts, outcomes (closed), the key, no results before any answer
ok(await pg.locator('#parts li').count() === 4, 'the parts list is drawn: check, watch, practise, do');
ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.locator('#key dl dt').count() > 0, 'the key lists symbols');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
ok(await pg.getAttribute('#watch a.btn', 'href') === 'watch.html', 'the Watch button opens watch.html');

// Practise starts on the first skill, as a worked example with a box to answer in
await pg.click('#practise .mount button');
ok(await pg.locator('#practise .mount input').count() > 0, 'Practise shows an answer box');
const s = await pg.evaluate(() => JetPractice.skill('t5.mass'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');

// the design task opens and shows its brief
await pg.click('#do .mount button');
ok((await pg.innerText('#do .mount')).length > 40, 'the design task opens');

// a prediction outside the model is refused in words; a wrong hand check names the mistake; the model waits for the right ones
const say = async (sel, v) => { await pg.fill(sel, String(v)); await pg.press(sel, 'Enter'); await pg.waitForTimeout(80); }, text = q => pg.innerText(q), pic = () => pg.evaluate(() => { const s = document.querySelector('#do .dpic svg'); return s.getAttribute('aria-label') + ' ' + [...s.querySelectorAll('text')].map(e => e.textContent).join(' '); });
const GIVE = /12[12]|136\.5|0\.52|90\.1|90\.0/;   // the answer, the exact angle and the two values on the way
ok(!GIVE.test(await text('#do .mount')) && !GIVE.test(await pic()), 'neither the brief nor the picture gives the answer away');
await pg.click('#do .tool[data-t="calc"]'); ok(await pg.isVisible('#do .panel.calc'), 'the design task has a calculator'); await pg.click('#do .tool[data-t="calc"]');
for (const v of ['-5', '200']) { await say('#dpred', v); ok(/between 0° .*and 180°/.test(await text('#dfbp')) && await pg.isEnabled('#dpred'), `a prediction of ${v} is not saved`); }
await say('#dpred', '110'); ok(!GIVE.test(await pic()), 'after the prediction the picture still gives no number away');
for (const [i, v, re, m] of [[0, '90', /core jet still pushes forwards/, 'the core jet left out'], [0, '43.5', /does not help/, 'the core jet as a help'], [0, '136500', /Give it in kN/, 'newtons']]) { await say('#dhand' + i, v); ok(re.test(await text(`#dhand${i}f`)), `hand check 1 names ${m}`); }
ok(await pg.isVisible('#dhand0f .show'), 'after two misses a worked step is offered'); await pg.click('#dhand0f .show'); ok(/136\.5/.test(await text('#dhand0f')), 'the worked step shows');
await say('#dhand0', '136.5'); ok(await pg.isVisible('#dhand1') && !(await pg.isVisible('#do .model')), 'hand check 1 right: the cosine is asked for, the model still waits');
for (const [v, re, m] of [['0.525', /Which sign/, 'the sign'], ['-0.53', /Keep 3 figures/, 'two figures'], ['-0.52', /Keep 3 figures/, 'two figures, cut'], ['-1.906', /Turned over/, 'the fraction turned over'], ['-0.346', /leaves out the core jet/, 'the core jet left out'], ['0.475', /starts at rest/, 'the 1 of a jet that arrives']]) { await say('#dhand1', v); ok(re.test(await text('#dhand1f')) && !(await pg.locator('#dhand2').count()), `hand check 2 names ${m}`); }
// leaving the page keeps the work so far
await pg.reload(); await pg.click('#do .mount button'); ok(await pg.isVisible('#dhand1') && !(await pg.locator('#dhand0').count()) && /saved prediction: 110/.test(await text('#dfbp')), 'a reload keeps the prediction and the steps already done');
await pg.fill('#dhand1', '0.525'); await pg.click('form:has(#dhand1) .pm'); ok(await pg.inputValue('#dhand1') === '-0.525', 'the ± button puts the minus in, for number pads without one'); await pg.press('#dhand1', 'Enter'); ok(await pg.isVisible('#dhand2'), 'hand check 2: 3 figures are right');
for (const [v, re, m] of [['58.3', /without the minus/, 'the angle without the minus'], ['31.7', /from sideways|to the side/, 'the angle counted from the side'], ['122', /1 decimal/, 'a whole number too early']]) { await say('#dhand2', v); ok(re.test(await text('#dhand2f')) && !(await pg.isVisible('#do .model')), `hand check 3 names ${m}`); }
await say('#dhand2', '121.7'); ok(await pg.isVisible('#do .model'), 'the model opens after the hand checks');
ok(await pg.evaluate(() => { const h = document.querySelector('#do .model .dh').getBoundingClientRect().top, p = document.querySelector('#do .dpic').getBoundingClientRect().top; return h >= -1 && h < innerHeight / 2 && p < innerHeight; }), 'the slider and the picture show together when the model opens');
for (const [v, re, m] of [['121', /87\.\d kN.*not enough.*further/s, '121 falls short'], ['123', /smaller turn is too.*2 figures/s, '123 is enough, but not the smallest'], ['150', /Go lower/, '150 is told to go lower'], ['121.7', /rounded up/, 'the exact value is told to round up'], ['100', /not enough/, '100 is not enough'], ['60', /still pushes forwards/, '60 still pushes forwards']]) { await say('#dans', v); ok(re.test(await text('#dfb')), m + ` (${(await text('#dfb')).slice(0, 90)})`); }
await say('#dans', '122'); ok(await pg.isVisible('#dwrite'), '122 asks for an explanation in the learner’s own words first'); await pg.click('.whyq button'); ok(await pg.isVisible('#dwrite') && /few words/.test(await text('#dwritef')), 'an empty explanation is asked for again, with the reason'); await pg.fill('#dwrite', 'It goes <b>to the side</b>.'); await pg.click('.whyq button'); ok(await pg.locator('.whyq button').count() === 3, 'then the choice of reasons');
for (const k of [0, 2]) { await pg.click(`.whyq button[data-k="${k}"]`); ok(!(await pg.evaluate(() => JetPractice.state().done['t5.design'])), `wrong reason ${k} does not pass`); }
await pg.click('.whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['t5.design'] === true), 'the right reason passes the design task'); ok(/You wrote: It goes <b>to the side/.test(await text('.whyq .fbw')), 'the learner’s own words are shown beside the full answer');
ok(/NASA/.test(await text('#do .endcard')) && /0\.31/.test(await text('#do .endcard')) && /A real reverser loses some speed in the turn/.test(await text('#do .endcard')), 'the end card sets the result beside NASA’s measured one, and says what the model leaves out');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');
ok(await pg.evaluate(() => { for (let d = 0; d <= 180; d++) { const v = T5.pull(d); if ((+LP.f(v, 1) >= T5.A.NEED) !== (v >= T5.A.NEED)) return false; } return true; }), 'no slider value reads as enough when it is not');
// after every reply in the design task its first line is in view
await pg.reload(); await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await pg.reload(); await pg.click('#do .mount button');
{ const r = await doView(pg), f = r.filter(x => x.bad); ok(!f.length && r.length === 26, `design task: the first line of every reply is in view (${r.length} replies)${f.length ? '; not: ' + f.map(x => `${x.name}: ${x.bad}`).join('; ') : ''}`); await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await pg.reload(); }

// every formula: its own answer is right, no trap is; the skill opens with a plain rearrangement
const fs = await pg.evaluate(() => { const S = JetSkills['t5.derive'], seen = {}, bad = [], open = new Set(); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const p = S.gen(r, { solo: true }); if (seen[p.expr]) continue; seen[p.expr] = p.m; if (!LP.formulaMatch(p.expr, p.expr, p.vars)) bad.push(p.expr); p.traps.forEach(([t]) => { let m = false; try { m = LP.formulaMatch(t, p.expr, p.vars); } catch (e) { bad.push('unreadable ' + t); } if (m) bad.push(p.expr + ' = trap ' + t); }); }
  for (let i = 0; i < 60; i++) open.add(S.gen(r, { first: false, solo: false, proof: false }).m); return { n: Object.keys(seen).length, bad, open: [...open].join() }; });
ok(fs.n === 10 && !fs.bad.length, `10 formulas, each right answer accepted and every trap told apart (${fs.n}${fs.bad.length ? ': ' + fs.bad.join('; ') : ''})`); ok(fs.open === 'solve', `the formula skill opens with plain rearrangements (${fs.open})`);
// every taught route is accepted and every trap refused; the page's own marking
{ const r = routes(1500); ok(r.types === 18 && !r.bad.length, `every taught route is accepted and every trap refused: ${r.routes} routes, ${r.traps} traps, ${r.types} types${r.bad.length ? ': ' + r.bad.join('; ') : ''}`); }
{ const m = marking(40); ok(Object.keys(m.variants).length === 18 && !m.bad, `the page's own marking: ${m.right} right values typed, ${m.slips} named mistakes typed, ${m.bad} judged wrongly (want 0)`); }
await pg.evaluate(() => { document.querySelector('#reset').click(); }); await pg.focus('#reset'); await pg.locator('#reset').blur(); ok(/^Reset/.test(await text('#reset')), 'leaving the reset button disarms it');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/t5-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
