// The m3 unit page: the checks every unit page passes, then m3's own (the check's m1 questions, the results line, the design task).
//   node modules/05-turbomachinery/lessons/m3/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit m3)
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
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
const s = await pg.evaluate(() => JetPractice.skill('m3.count'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');
const num = (t, re) => +t.match(re)[1].replace(/,/g, '');
ok(await pg.locator('#outcomes ol > li').count() === 7 && await pg.locator('#outcomes table').count() === 2, '7 outcomes, and the chapter and notation tables');
ok(/\d/.test(await pg.textContent('#lede')) && !/undefined|NaN/.test(await pg.textContent('#lede')), 'the hook line carries computed numbers');
ok(/not facts about ESN 011/.test(await pg.textContent('#srcd')) && /11 stages/.test(await pg.textContent('#srcd')) && /0\.55/.test(await pg.textContent('#srcd')), 'the page says the stages, the radius, φ and the reaction are the lesson’s design');
ok(!/Placeholder/i.test(await pg.innerHTML('main')), 'no Placeholder left on the page');
// the worked example, right: an answer, not in the clean share
{ const t = await pg.innerText('#practise .mount'), w = num(t, /must do ([\d.,]+) kJ/), U = num(t, /move at ([\d.,]+) m\/s/), p = num(t, /loading above ([\d.]+\d)/);
  await pg.locator('#practise .mount input').last().fill(String(Math.ceil(w * 1000 / (p * U * U)))); await pg.locator('#practise button:has-text("Check")').last().click();
  const z = await pg.evaluate(() => JetPractice.skill('m3.count'));
  ok(z.tries === 1 && z.right === 1 && !z.counted, `worked example: 1 answer, right, not in the clean share ${JSON.stringify(z)}`);
  ok(/^Your results: 1 answer, 1 right in the end\.$/.test((await pg.innerText('#gate .res')).trim()), 'the results line shows after it'); }

// the check asks m1's questions, and a miss links to the lesson
ok(await pg.evaluate(() => ['m1.dh', 'm1.pr', 'm1.cont'].every(id => JetSkills[id] && JetSkills[id].back)), 'the check’s three skills are loaded, each with a link back to its lesson');
await pg.click('#check .mount button');
ok((await pg.innerText('#check .mount')).includes('Check 1 of 3'), 'the check starts');

// a de Haller problem on the learner's own: the sketch shows, the verdict question follows the number, a wrong answer's reply is on the screen
{ await pg.evaluate(() => { document.querySelector('#check .mount').innerHTML = ''; const g = JetSkills['m3.limit'].gen; let first; JetSkills['m3.limit'].gen = (r, o) => window.__p = first || (first = g(r, o)); JetPractice.check(document.querySelector('#practise .mount'), ['m3.limit']); });
  ok(await pg.locator('#practise .mount .pic svg.m3').count() === 1, 'the triangle sketch is drawn beside the problem');
  const q = await pg.evaluate(() => ({ ans: window.__p.ans, trap: window.__p.traps[0], j: window.__p.judge.ans }));
  const box = pg.locator('#practise .mount form.final input'); await box.fill(q.trap[0].toPrecision(4)); await box.press('Enter'); await pg.waitForTimeout(250);
  const seen = await pg.evaluate(m => { const f = [...document.querySelectorAll('#practise .fb, #practise .fbw')].filter(e => e.innerText.includes(m))[0]; if (!f) return 'no reply'; const r = f.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 ? '' : `${Math.round(r.top)} to ${Math.round(r.bottom)} of ${innerHeight}`; }, q.trap[1]);
  ok(!seen, `a wrong answer gets its reply, on the screen ${seen}`);
  await box.fill(q.ans.toPrecision(3)); await box.press('Enter'); await pg.waitForTimeout(200);
  ok(await pg.locator('#practise .judge button').count() >= 2, 'the right number, to 3 figures, opens the verdict question');
  await pg.reload(); }

// the design task: predict, work the lesson's design by hand, test every setting, answer, explain
const seen = sel => pg.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1; }, sel);
await pg.click('#do .mount button'); await pg.waitForTimeout(150);
{ await pg.evaluate(() => document.querySelector('#do').scrollIntoView()); const y = await pg.evaluate(() => document.querySelector('#do form.predict button').getBoundingClientRect().bottom); ok(y <= VP.height, `the first button is on the screen when the task opens (${Math.round(y)} of ${VP.height} px)`); }
ok(/610 kJ\/kg/.test(await pg.innerText('#do .item > .ctx')) && /invented the 10 %/.test(await pg.innerText('#do .more')) && /not a fact about ESN 011/.test(await pg.innerText('#do .more')), 'the task gives the new work and says that the growth is invented');
const model = () => pg.locator('#do .model').isVisible(), predict = async n => { await pg.fill('#dpn', n); await pg.click('#do form.predict button[type=submit]'); await pg.waitForTimeout(80); };
await predict('9.5'); ok((await pg.innerText('#do .fbp')).includes('whole number'), 'half a stage is named, not saved');
await predict('11'); ok(!await model() && await pg.locator('#dh-dh').isVisible(), 'after the prediction the first hand step opens, and the model stays closed');
const H = await pg.evaluate(() => M3.hand.filter(h => h.v).map(h => ({ k: h.k, v: h.v, traps: h.traps.map(t => [t[0], t[1]]) })));
const send = async (k, v) => { await pg.fill(`#dh-${k}`, String(v)); await pg.press(`#dh-${k}`, 'Enter'); await pg.waitForTimeout(60); return pg.innerText(`#dh-${k}-f`); };
{ await send('dh', ''); await send('dh', '55'); ok(/Not counted as wrong/.test(await pg.innerText('#dh-dh-f')) && !await pg.locator('#do .hand .show').count(), 'an empty box and a number with 2 figures are not misses');
  const miss = []; let shows = 0; for (const [i, h] of H.entries()) {
    for (const [t, m] of h.traps) if (!(await send(h.k, +t.toPrecision(4))).includes(m)) miss.push(`${h.k} ${t}`);
    if (await pg.getAttribute(`#dh-${h.k}`, 'aria-invalid') !== 'true' || !await seen(`#dh-${h.k}-f`)) miss.push(`${h.k}: the box is not marked, or its message is off the screen`);
    await pg.click(`#dh-${h.k}-f .show`); shows += /Worked:/.test(await pg.innerText(`#dh-${h.k}-f`));
    if (await model() || await pg.locator('#do .hand form').count() !== i + 1) miss.push(`${h.k}: something opened too early`);
    await send(h.k, +h.v.toPrecision(3));
    if (i === 1) { await pg.reload(); await pg.click('#do .mount button'); await pg.waitForTimeout(200); if (await pg.inputValue('#dpn') !== '11' || await pg.inputValue('#dh-psi') !== String(+h.v.toPrecision(3)) || !await pg.locator('#dh-dh').isDisabled() || !await pg.locator('#dh-w1').isEnabled() || await model()) miss.push('after a reload the finished steps are not back'); } }
  ok(!miss.length && shows === H.length, `hand steps: every named mistake gets its own reply, each step can be shown, a break keeps the work (${miss.join('; ')})`); }
await pg.click('#do .hand .choices button[data-k="0"]'); ok(!await model() && /Not that one/.test(await pg.innerText('#dh-ok-f')), 'the wrong verdict is refused, and the model stays closed');
await pg.click('#do .hand .choices button[data-k="1"]'); await pg.waitForTimeout(150); ok(await model() && await pg.innerText('#do output') === '0.55' && await pg.getAttribute('#do .stg button[data-n="11"]', 'aria-pressed') === 'true', 'the last step opens the model, on the design worked by hand'); ok(/likely to break away/.test(await pg.innerText('#do .concl')) && await seen('#do .concl') && await seen('#dsl'), 'the conclusion and the slider are on the screen');
{ await pg.click('#do .tool[data-t="calc"]'); const v = await pg.locator('#do .panel.calc input').count(); await pg.click('#do .tool[data-t="calc"]'); ok(v > 0, 'the calculator opens in the task'); }
{ const b = await pg.evaluate(() => [...document.querySelectorAll('#do .slider [data-d]')].map(e => { const r = e.getBoundingClientRect(); return { d: +e.dataset.d, x: r.left, y: r.top, w: r.width }; }));
  const row = [...b].sort((p, q) => p.x - q.x), wide = Math.max(...b.map(e => e.w)), thin = Math.min(...b.map(e => e.w));
  ok(row.map(e => e.d).join() === '-5,-1,1,5' && wide < 2 * thin, `the slider's buttons stand in order, about the same width (${row.map(e => `${e.d}: ${Math.round(e.w)} px`).join(', ')})`); }
const scan = await pg.evaluate(() => { const out = [], rng = document.querySelector('#dsl');
  for (let n = M3.NMIN; n <= M3.NMAX; n++) { document.querySelector(`#do .stg button[data-n="${n}"]`).click(); for (let v = +rng.min; v <= +rng.max; v++) { rng.value = v; rng.dispatchEvent(new Event('input', { bubbles: true }));
    const rd = [...document.querySelectorAll('#do .dread .rd')], g = k => rd.find(r => r.textContent.startsWith(k)), s = M3.task(n, v / 100);
    out.push({ n, v, s, psi: +g('Loading').querySelector('strong').textContent, d: +g('W₂/W₁').querySelector('strong').textContent, dok: g('W₂/W₁').classList.contains('ok'), M: +g('Mach').querySelector('strong').textContent, mok: g('Mach').classList.contains('ok'), live: document.querySelector('#do .slider .live').textContent, line: document.querySelector('#do .sum').textContent, ask: document.querySelector('#do form.final label').textContent }); } }
  return out; });
const { bestN, best, win } = await pg.evaluate(() => ({ bestN: M3.bestN, best: M3.best, win: M3.win }));
ok(scan.length === 5 * 31, `the model was read at all ${scan.length} settings`);
ok(scan.every(s => s.mok === (s.M <= 0.9) && s.dok === (s.d >= 0.72) && s.dok === (s.s.d >= 0.72) && Math.abs(s.psi - s.s.psi) < 6e-4), 'every ✓ and ✗ agrees with the number beside it');
ok(scan.every(s => s.live.includes('✓') === (s.dok && s.mok) && s.line.startsWith(`${s.n} stages, φ ${(s.v / 100).toFixed(2)}: `) && s.ask.includes(`Lowest φ for my design of ${s.n} stages`)), 'the verdict line, the summary and the question agree with the read-out');
{ const pass = scan.filter(s => s.live.includes('✓')), at = pass.filter(s => s.n === bestN).map(s => s.v); ok(Math.min(...pass.map(s => s.n)) === bestN && at.join() === win.join() && at[0] === best, `${bestN} stages is the fewest that pass, at φ ${at.join(', ')} hundredths`); }
{ await pg.focus('#dsl'); await pg.keyboard.press('ArrowLeft'); const a = await pg.evaluate(() => [document.querySelector('#dsl').value, document.querySelector('#do .sum').textContent, document.querySelector('#do .say').textContent]); await pg.waitForTimeout(800); const say = await pg.innerText('#do .say');
  ok(a[1].includes((a[0] / 100).toFixed(2)) && say === a[2], 'with focus on the slider the summary follows it, and only the slider’s own value is spoken'); }
const answer = async (n, r) => { await pg.click(`#do .stg button[data-n="${n}"]`); await pg.fill('#dap', String(r)); await pg.click('#do form.final button[type=submit]'); await pg.waitForTimeout(80); return (await pg.innerText('#dfb')).replace(/\s+/g, ' '); };
for (const [n, r, re, m] of [[11, 0.58, /With 11 stages at φ = 0\.58, the Mach number is 0\.908, over 0\.9.*Does any φ work with 11 stages\? If not, what else can you change/, 'eleven stages'], [11, 0.5, /^(?!.*0\.58)(?!.*0\.908).*With 11 stages at φ = 0\.50, W₂\/W₁ is/, 'eleven stages at a low φ: the limit that fails, and nothing about the φ that nearly works'], [10, 0.6, /Does any φ work with 10 stages\? If not, what else can you change/, 'ten stages'], [13, 0.52, /fewer/, 'thirteen stages'], [bestN, 0.53, /slows too much/, 'φ too low'], [bestN, 0.62, /too fast/, 'φ too high'], [bestN, 0.56, /lower φ also works/, 'not the lowest φ'], [bestN, 0.545, /steps of 0\.01/, 'φ between two steps'], [bestN, 5.5, /outside this model/, 'φ far outside'], [bestN, 53, /We read 53 as φ = 0\.53.*slows too much/, 'φ in hundredths']]) {
  const t = await answer(n, r); ok(re.test(t), `answer, ${m}: its own feedback${re.test(t) ? '' : ` (${t})`}`); const mk = await pg.evaluate(() => [document.activeElement.id, document.querySelector('#dap').getAttribute('aria-invalid')].join()); ok(mk === 'dap,true' && await seen('#dfb'), `answer, ${m}: the box is marked and focused, and the feedback is on the screen (${mk})`); }
{ const z = await pg.evaluate(() => [document.querySelector('#do output').textContent, document.querySelector('#do .slider .live').textContent, document.querySelector('#do .dpic svg').textContent.includes('φ 0.53')]);
  ok(z[0] === '0.53' && z[1].includes('✗') && z[2], `after a miss the picture and the slider show the φ that was typed, with ✗ (${z})`); }
ok((await answer(bestN, 0.54)).startsWith(`Right: ${bestN} stages, with φ = 0.54`) && await pg.locator('#do .whyq').isVisible(), `${bestN} stages at φ = 0.54 is right, and the closing question opens`); await pg.waitForTimeout(150); ok(await seen('#dfb'), 'the whole reply to the right answer is on the screen');
await pg.reload(); await pg.click('#do .mount button'); await pg.waitForTimeout(200); ok(await pg.locator('#do .whyq').isVisible() && await pg.inputValue('#dap') === '0.54', 'after a reload the design that passed is back');
await pg.click('#do .whyq button[data-k="0"]'); ok((await pg.innerText('#do .fbw')).includes('Not that one'), 'explain: a wrong reason is named');
await pg.click('#do .whyq button[data-k="2"]'); ok(await pg.evaluate(() => JetPractice.state().done['m3.design'] === true), 'the design task is recorded as passed');
await pg.waitForTimeout(200); ok(await pg.evaluate(() => { const r = document.querySelector('#do .fbw').getBoundingClientRect(); return r.top >= -1 && r.top < 60 || r.bottom <= innerHeight && r.top >= -1; }), 'the closing explanation is read from its start');
{ const go = pg.locator('#do .endcard a.btn'), to = await go.getAttribute('href'); ok(await pg.evaluate(() => document.activeElement.matches('#do .fbw')), 'the explanation has the focus, before the way on'); await go.click(); await pg.waitForTimeout(300); const z = await pg.evaluate(() => { const r = document.querySelector('#practise').getBoundingClientRect(); return [location.hash, Math.round(r.top), Math.round(r.bottom), innerHeight]; });
  ok(to === '#practise' && z[0] === to && z[1] < z[3] && z[2] > 0, `the end button leads to Practise, and Practise is on the screen (${to}; ${z})`); }
ok((await pg.innerText('#parts')).includes('passed'), 'the parts list shows Do passed');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/m3-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
