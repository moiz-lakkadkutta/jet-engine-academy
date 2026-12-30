// The m4 unit page: the checks every unit page passes, then m4's own (the check's questions, the results line, the design task).
//   node modules/05-turbomachinery/lessons/m4/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit m4)
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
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
const s = await pg.evaluate(() => JetPractice.skill('m4.corr'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');
const num = (t, re) => +t.match(re)[1].replace(/,/g, '');
ok(await pg.locator('#outcomes ol > li').count() === 7 && await pg.locator('#outcomes table').count() === 1 && await pg.locator('#outcomes tbody tr').count() === 3 && /Books differ in how they define the surge margin/.test(await pg.locator('#outcomes').textContent()), '7 outcomes, the chapter table, and the note on what books write differently');
ok((await pg.textContent('#lede')).includes(`${await pg.evaluate(() => 100 * M4.A.LO.share)} % of its thrust`) && !/undefined|NaN/.test(await pg.textContent('#lede')), 'the hook line carries the thrust of the lesson’s numbers');
{ const t = await pg.textContent('#srcd'), n = await pg.evaluate(() => [M4.A.SM_LO, M4.A.SM_TO, M4.A.END, M4.A.WEAR].map(v => +(100 * v).toFixed(1))); ok(/not measured and not a fact about ESN 011/.test(t) && t.includes(`${n[0]} % at 30 % thrust and ${n[1]} % at take-off`) && t.includes(`end at ${n[2]} % of`) && t.includes(`surge line ${n[3]} % lower, is invented too`), `the page says that the map and the wear are the lesson’s own, with their numbers (${n})`); }
ok(!/Placeholder/i.test(await pg.innerHTML('main')), 'no Placeholder left on the page');
// the worked example, right: an answer, not in the clean share
{ const t = await pg.innerText('#practise .mount'), w = num(t, /measure ([\d.,]+) kg\/s/), T = num(t, /kg\/s of air at ([\d.,]+) K/), p = num(t, /K and ([\d.,]+) kPa\./);
  await pg.locator('#practise .mount input').last().fill((w * Math.sqrt(T / 288.15) / (p / 101.325)).toPrecision(5)); await pg.locator('#practise button:has-text("Check")').last().click();
  const z = await pg.evaluate(() => JetPractice.skill('m4.corr'));
  ok(z.tries === 1 && z.right === 1 && !z.counted, `worked example: 1 answer, right, not in the clean share ${JSON.stringify(z)}`);
  ok(/^Your results: 1 answer, 1 right in the end\.$/.test((await pg.innerText('#gate .res')).trim()), 'the results line shows after it'); }

// the check asks one question each of m1, t1 and m3, and a miss links to the lesson
ok(await pg.evaluate(() => ['m1.pr', 't1.power', 'm3.stage'].every(id => JetSkills[id] && JetSkills[id].back)), 'the check’s three skills are loaded, each with a link back to its lesson');
await pg.click('#check .mount button');
ok((await pg.innerText('#check .mount')).includes('Check 1 of 3'), 'the check starts');

// a surge temperature on the learner's own: the sketch shows, a wrong answer's reply is on the screen, and the right number, to 3 figures, ends the problem and brings its sense check
{ await pg.evaluate(() => { document.querySelector('#check .mount').innerHTML = ''; const g = JetSkills['m4.fuel'].gen; let first; JetSkills['m4.fuel'].gen = (r, o) => { for (let i = 0; i < 99 && (!first || +first.ans.toPrecision(3) % 100 === 0); i++) first = g(r, o); return window.__p = first; };   /* not 1,500: that reads as 2 figures */ JetPractice.check(document.querySelector('#practise .mount'), ['m4.fuel']); });
  ok(await pg.locator('#practise .mount .pic svg.m4').count() === 1, 'the sketch of the speed line is drawn beside the problem');
  const q = await pg.evaluate(() => ({ ans: window.__p.ans, trap: window.__p.traps[0], sense: window.__p.sense }));
  const box = pg.locator('#practise .mount form.final input'); await box.fill(q.trap[0].toPrecision(4)); await box.press('Enter'); await pg.waitForTimeout(250);
  const seen = await pg.evaluate(m => { const f = [...document.querySelectorAll('#practise .fb, #practise .fbw')].filter(e => e.innerText.includes(m))[0]; if (!f) return 'no reply'; const r = f.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 ? '' : `${Math.round(r.top)} to ${Math.round(r.bottom)} of ${innerHeight}`; }, q.trap[1]);
  ok(!seen, `a wrong answer gets its reply, on the screen ${seen}`);
  await box.fill(String(+q.ans.toPrecision(3))); await box.press('Enter'); await pg.waitForTimeout(200);
  { const z = await pg.evaluate(() => { const f = [...document.querySelectorAll('#practise .fb')].find(e => e.offsetParent && /^Right/.test(e.innerText.trim())); if (!f) return 'no reply that says so: ' + [...document.querySelectorAll('#practise .fb')].map(e => e.innerText).join(' | ').slice(0, 200); const r = f.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 ? '' : `${Math.round(r.top)} to ${Math.round(r.bottom)} of ${innerHeight}`; }), sense = await pg.locator('#practise .mount .sense').allInnerTexts();
    ok(!z && await box.isDisabled() && sense.some(t => t.includes(q.sense)), `the right number, to 3 figures, is right, said on the screen, and its sense check follows (${z || sense.length})`); }
  await pg.reload(); }

// the design task: predict, find three numbers by hand, test every setting, answer, explain
const seen = sel => pg.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1; }, sel);
await pg.click('#do .mount button'); await pg.waitForTimeout(150);
{ await pg.evaluate(() => document.querySelector('#do').scrollIntoView()); const y = await pg.evaluate(() => document.querySelector('#do [data-p]').getBoundingClientRect().bottom); ok(y <= VP.height, `the first button is on the screen when the task opens (${Math.round(y)} of ${VP.height} px)`); }
ok(/3\.5 % lower/.test(await pg.innerText('#do .item > .ctx')) && /4 % of surge margin must stay/.test(await pg.innerText('#do .item > .ctx')) && (await pg.innerText('#do .item > .ctx')).includes(`at most ${await pg.evaluate(() => M4.T_LIM.toLocaleString('en-GB'))} K`) && /We invented the wear/.test(await pg.innerText('#do .more')) && /not a fact about ESN 011/.test(await pg.innerText('#do .more')), 'the task gives the wear and both limits, and says that the wear is invented');
const model = () => pg.locator('#do .model').isVisible();
ok(!await model() && !await pg.locator('#do .hand form').count(), 'before a prediction there is no hand step and no model');
await pg.click('#do [data-p="2"]'); await pg.waitForTimeout(80); ok(!await model() && await pg.locator('#dh-sm').isVisible() && /Prediction saved: as far open as it goes/.test(await pg.innerText('#dfbp')), 'after the prediction the first hand step opens, and the model stays closed');
await pg.evaluate(() => document.querySelector('#do [data-p="0"]').click()); ok(await pg.evaluate(() => [...document.querySelectorAll('#do [data-p]')].map(e => e.getAttribute('aria-pressed')).join()) === 'false,false,true' && /as far open/.test(await pg.innerText('#dfbp')) && await pg.locator('#do .hand form').count() === 1, 'a second choice does not change the saved prediction');
const H = await pg.evaluate(() => M4.hand.filter(h => h.v).map(h => ({ k: h.k, v: h.v, traps: h.traps.map(t => [t[0], t[1]]) })));
const send = async (k, v) => { await pg.fill(`#dh-${k}`, String(v)); await pg.press(`#dh-${k}`, 'Enter'); await pg.waitForTimeout(60); return pg.innerText(`#dh-${k}-f`); };
{ for (const v of ['', '10 parts']) ok(/Not counted as wrong/.test(await send('sm', v)) && !await pg.locator('#do .hand .show').count(), `${v ? 'a unit that cannot be read' : 'an empty box'} is not a miss`);
  const miss = []; let shows = 0; for (const [i, h] of H.entries()) {
    if (h.k === 'shut') { for (const v of [1500, 1500]) if (!/only holds?.*Not counted as wrong/.test(await send(h.k, v)) || await pg.locator('#dh-shut-f .show').count()) miss.push('shut: a number with 2 figures counts as a miss'); }
    for (const [t, m] of h.traps) if (!(await send(h.k, +t.toPrecision(4))).includes(m)) miss.push(`${h.k} ${t}`);
    // the page marks the box and scrolls on its next frame: up to 78 ms on a busy Mac (108 of 108 right in the end), so wait for it, a second at most
    const told = await pg.waitForFunction(k => { const r = document.querySelector(`#dh-${k}-f`).getBoundingClientRect(); return document.querySelector(`#dh-${k}`).getAttribute('aria-invalid') === 'true' && r.top >= -1 && r.bottom <= innerHeight + 1; }, h.k, { timeout: 1000 }).then(() => true, () => false);
    if (!told) miss.push(`${h.k}: the box is not marked, or its message is off the screen`);
    await pg.click(`#dh-${h.k}-f .show`); shows += /Worked:/.test(await pg.innerText(`#dh-${h.k}-f`));
    if (await model() || await pg.locator('#do .hand form').count() !== i + 1) miss.push(`${h.k}: something opened too early`);
    await send(h.k, +h.v.toPrecision(3));
    if (i === 1) { await pg.reload(); await pg.click('#do .mount button'); await pg.waitForTimeout(200); if (await pg.getAttribute('#do [data-p="2"]', 'aria-pressed') !== 'true' || await pg.inputValue('#dh-shut') !== String(+h.v.toPrecision(3)) || !await pg.locator('#dh-sm').isDisabled() || !await pg.locator('#dh-open').isEnabled() || await model()) miss.push('after a reload the finished steps are not back'); } }
  ok(!miss.length && shows === H.length, `hand steps: every named mistake gets its own reply, each step can be shown, a break keeps the work (${miss.join('; ')})`); }
await pg.click('#do .hand .choices button[data-k="0"]'); ok(!await model() && /Not that one/.test(await pg.innerText('#dh-ok-f')), 'the wrong answer to the question is refused, and the model stays closed');
await pg.click('#do .hand .choices button[data-k="1"]'); await pg.waitForTimeout(150); ok(await model() && await pg.innerText('#do output[for=dsl]') === '1,320 K' && await pg.innerText('#do output[for=dsb]') === '0 %', 'the last step opens the model, with cool gas and the valve shut'); ok(/8 % bleed isn’t enough/.test(await pg.innerText('#do .concl')) && await seen('#do .concl') && await seen('#dsl'), 'the conclusion and the gas slider are on the screen');
{ await pg.click('#do .tool[data-t="calc"]'); const v = await pg.locator('#do .panel.calc input').count(); await pg.click('#do .tool[data-t="calc"]'); ok(v > 0, 'the calculator opens in the task'); }
for (const [id, order] of [['dsl', '-50,-10,10,50'], ['dsb', '-5,-1,1,5']]) { const b = await pg.evaluate(id => [...document.querySelectorAll(`#do .slider [data-s="${id}"]`)].map(e => { const r = e.getBoundingClientRect(); return { d: +e.dataset.d, x: r.left, y: r.top, w: r.width }; }), id);
  const row = [...b].sort((p, q) => p.x - q.x), wide = Math.max(...b.map(e => e.w)), thin = Math.min(...b.map(e => e.w));
  ok(row.map(e => e.d).join() === order && wide < 2 * thin, `${id}: the slider's buttons stand in order, about the same width (${row.map(e => `${e.d}: ${Math.round(e.w)} px`).join(', ')})`); }
const scan = await pg.evaluate(() => { const out = [], rT = document.querySelector('#dsl'), rb = document.querySelector('#dsb'), set = (r, v) => { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, n = e => +e.querySelector('strong').textContent.replace(/[^\d.−-]/g, '').replace('−', '-');
  for (let b = +rb.min; b <= +rb.max; b++) { set(rb, b); for (let T = +rT.min; T <= +rT.max; T += +rT.step) { set(rT, T);
    const rd = [...document.querySelectorAll('#do .dread .rd')], g = k => rd.find(r => r.textContent.startsWith(k)), s = M4.task(T, b), m = g('Margin left'), t = g('Gas'), w = g('Spare power');
    out.push({ T, b, s, m: n(m), mok: m.classList.contains('ok') && m.textContent.includes('✓') && !m.textContent.includes('✗'), t: n(t), tok: t.classList.contains('ok') && t.textContent.includes('✓') && !t.textContent.includes('✗'), w: s.surge ? w.querySelector('strong').textContent : n(w), live: document.querySelector('#do .slider .live').textContent, line: document.querySelector('#do .sum').textContent, ask: document.querySelector('#do form.final label').textContent.replace(/\s+/g, ' ') }); } }
  return out; });
const { best, LIM, RES, temps } = await pg.evaluate(() => ({ best: { T: M4.best.T, b: M4.best.b }, LIM: M4.T_LIM, RES: 100 * M4.A.RESERVE, temps: M4.temps.length })), comma = T => T.toLocaleString('en-GB');
ok(scan.length === 21 * temps && temps > 50, `the model was read at all ${scan.length} settings`);
ok(scan.every(s => s.mok === (s.m >= RES) && s.tok === (s.t <= LIM) && s.t === s.T && s.mok === !!s.s.okS && (s.s.surge ? s.m === 0 && s.w === 'none' : Math.abs(s.m - 100 * s.s.SM) < 0.11 && Math.abs(s.w - 100 * s.s.spare) < 0.051)), 'every ✓ and ✗ agrees with the number beside it, and the numbers are the model’s');
ok(scan.every(s => s.live.includes('✓') === (s.mok && s.tok) && s.line.startsWith(`Gas ${comma(s.T)} K, bleed ${s.b} %: `) && s.line.includes('surges') === !!s.s.surge && s.ask.includes(`Best gas, with ${s.b} % bleed`)), 'the verdict line, the summary and the question agree with the read-out');
{ const pass = scan.filter(s => s.live.includes('✓')).sort((p, q) => q.s.spare - p.s.spare), top = pass[0]; ok(top.T === best.T && top.b === best.b && best.T === 1870 && best.b === 12 && pass[1].s.spare < top.s.spare && pass.every(s => s === top || s.w < top.w || s.s.spare < top.s.spare), `${best.b} % bleed and ${best.T} K give the most spare power of all ${pass.length} settings that pass (${top.w} %, then ${pass[1].w} %)`); }
{ await pg.focus('#dsl'); await pg.keyboard.press('ArrowLeft'); const a = await pg.evaluate(() => [document.querySelector('#dsl').value, document.querySelector('#do .sum').textContent, document.querySelector('#do .say').textContent]); await pg.waitForTimeout(800); const say = await pg.innerText('#do .say');
  ok(a[1].includes(`Gas ${comma(+a[0])} K`) && say === a[2], 'with focus on the slider the summary follows it, and only the slider’s own value is spoken'); }
const answer = async (b, v) => { await pg.evaluate(b => { const r = document.querySelector('#dsb'); r.value = b; r.dispatchEvent(new Event('input', { bubbles: true })); }, b); await pg.fill('#dap', String(v)); await pg.click('#do form.final button[type=submit]'); await pg.waitForTimeout(80); return (await pg.innerText('#dfb')).replace(/\s+/g, ' '); };
for (const [b, v, re, m] of [[0, '1,700', /With 0 % bleed and gas at 1,700 K, the compressor surges\. What makes room for hot gas\?/, 'surge'], [4, '1,600', /With 4 % bleed and gas at 1,600 K, only [0-3]\.\d % of margin is left\. 4 % must stay/, 'too little margin'], [12, '1,880', new RegExp(`^(?!.*surge).*at most ${comma(LIM)} K, and 1,880 K is more than that`), 'gas too hot: the limit that fails, and nothing about the other'], [0, '1,900', new RegExp(`^(?!.*surge).*at most ${comma(LIM)} K, and 1,900 K is more than that`), 'too hot and surging: the gas limit first'], [12, '1,700', /keeps to both limits.*with this bleed, the gas may be hotter/, 'hotter is possible'], [8, String(await pg.evaluate(() => M4.rows[8].T)), /hottest gas for 8 % bleed.*a little more bleed/, 'less bleed than the best'], [16, '1870', /keeps to both limits.*is all that bleed needed/, 'more bleed than the best'], [12, '1,865', /steps of 10 K/, 'gas between two steps'], [12, '2,500', /outside this model\. Give the gas temperature between 1,320 and 1,900 K/, 'gas far outside'], [12, '1.6', /outside this model/, 'gas in thousands'], [12, '', /Type a gas temperature first/, 'an empty box'], [12, '1597 °C', /in °C, but the answer is in K/, 'another unit'], [4, '1,600', /only [0-3]\.\d % of margin/, 'too little margin again']]) {
  const t = await answer(b, v); ok(re.test(t), `answer, ${m}: its own feedback${re.test(t) ? '' : ` (${t})`}`); const mk = await pg.evaluate(() => [document.activeElement.id, document.querySelector('#dap').getAttribute('aria-invalid')].join()); ok(mk === 'dap,true' && await seen('#dfb'), `answer, ${m}: the box is marked and focused, and the feedback is on the screen (${mk})`); }
{ const z = await pg.evaluate(() => [document.querySelector('#do output[for=dsl]').textContent, document.querySelector('#do .slider .live').textContent, /Gas at 1,600 K with 4 percent bleed/.test(document.querySelector('#do .dpic svg').getAttribute('aria-label'))]);
  ok(z[0] === '1,600 K' && z[1].includes('✗') && z[2], `after a miss the picture and the slider show the gas that was typed, with ✗ (${z})`); }
ok(/^Right: 12 % bleed and gas at 1,870 K\. You predicted a valve as far open as it goes\./.test(await answer(12, '1,870')) && await pg.locator('#do .whyq').isVisible(), '12 % bleed and 1,870 K are right, the reply speaks of the prediction, and the closing question opens'); await pg.waitForTimeout(150); ok(await seen('#dfb'), 'the whole reply to the right answer is on the screen');
await pg.reload(); await pg.click('#do .mount button'); await pg.waitForTimeout(200); ok(await pg.locator('#do .whyq').isVisible() && await pg.inputValue('#dap') === '1,870' && await pg.inputValue('#dsb') === '12', 'after a reload the design that passed is back');
await pg.click('#do .whyq button[data-k="0"]'); ok((await pg.innerText('#do .fbw')).includes('Not that one'), 'explain: a wrong reason is named');
await pg.click('#do .whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['m4.design'] === true), 'the design task is recorded as passed');
await pg.waitForTimeout(200); ok(await pg.evaluate(() => { const r = document.querySelector('#do .fbw').getBoundingClientRect(); return r.top >= -1 && r.top < 60 || r.bottom <= innerHeight && r.top >= -1; }), 'the closing explanation is read from its start');
{ const go = pg.locator('#do .endcard a.btn'), to = await go.getAttribute('href'); ok(await pg.evaluate(() => document.activeElement.matches('#do .fbw')), 'the explanation has the focus, before the way on'); await go.click(); await pg.waitForTimeout(300); const z = await pg.evaluate(() => { const r = document.querySelector('#practise').getBoundingClientRect(); return [location.hash, Math.round(r.top), Math.round(r.bottom), innerHeight]; });
  ok(to === '#practise' && z[0] === to && z[1] < z[3] && z[2] > 0, `the end button leads to Practise, and Practise is on the screen (${to}; ${z})`); }
ok((await pg.innerText('#parts')).includes('passed'), 'the parts list shows Do passed');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/m4-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
