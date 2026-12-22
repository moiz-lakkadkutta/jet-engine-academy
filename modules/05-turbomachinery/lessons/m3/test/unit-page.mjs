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

// the design task: predict, test every setting, answer, work by hand, explain
await pg.click('#do .mount button'); await pg.waitForTimeout(150);
{ await pg.evaluate(() => document.querySelector('#do').scrollIntoView()); const y = await pg.evaluate(() => document.querySelector('#do form.predict button').getBoundingClientRect().bottom); ok(y <= VP.height, `the first button is on the screen when the task opens (${Math.round(y)} of ${VP.height} px)`); }
ok(await pg.locator('#do .model').isHidden() && await pg.locator('#do .dpic svg').count() === 1, 'the model is hidden before the prediction');
const predict = async n => { await pg.fill('#dpn', n); await pg.click('#do form.predict button[type=submit]'); };
await predict('9.5'); ok((await pg.innerText('#do .fbp')).includes('whole number'), 'half a stage is named, not saved');
await predict('10'); ok(await pg.locator('#do .model').isVisible(), 'the live model opens after the prediction');
{ const b = await pg.evaluate(() => [...document.querySelectorAll('#do .slider [data-d]')].map(e => { const r = e.getBoundingClientRect(); return { d: +e.dataset.d, x: r.left, y: r.top, w: r.width }; }));
  const row = [...b].sort((p, q) => p.x - q.x), wide = Math.max(...b.map(e => e.w)), thin = Math.min(...b.map(e => e.w));
  ok(row.map(e => e.d).join() === '-5,-1,1,5' && wide < 2 * thin, `the slider's buttons stand in order, about the same width (${row.map(e => `${e.d}: ${Math.round(e.w)} px`).join(', ')})`); }
const scan = await pg.evaluate(() => { const out = [], rng = document.querySelector('#dsl');
  for (let n = M3.NMIN; n <= M3.NMAX; n++) { document.querySelector(`#do .stg button[data-n="${n}"]`).click(); for (let v = +rng.min; v <= +rng.max; v++) { rng.value = v; rng.dispatchEvent(new Event('input', { bubbles: true }));
    const rd = [...document.querySelectorAll('#do .dread .rd')], g = k => rd.find(r => r.textContent.startsWith(k)), s = M3.stage(n, v / 100);
    out.push({ n, v, s, keys: rd.length, d: g('W₂/W₁').textContent, dok: g('W₂/W₁').classList.contains('ok'), M: +g('Mach').querySelector('strong').textContent, mok: g('Mach').classList.contains('ok'), live: document.querySelector('#do .slider .live').textContent, line: document.querySelector('#do .sum').textContent, alt: document.querySelector('#do .dpic svg').getAttribute('aria-label') + rng.getAttribute('aria-valuetext'), pic: document.querySelector('#do .dpic svg').textContent.replace(/svg[\s\S]*?\}(?=[^}]*$)/, '') }); } }
  return out; });
const { bestN, win } = await pg.evaluate(() => ({ bestN: M3.bestN, win: M3.win }));
ok(scan.length === 6 * 31, `the model was read at all ${scan.length} settings`);
ok(scan.every(s => s.mok === (s.M <= 0.9) && s.dok === (s.s.d >= 0.72)), 'every ✓ and ✗ agrees with the number behind it');
ok(scan.every(s => s.live.includes('✓') === (s.dok && s.mok) && s.line.startsWith(`${s.n} stages, φ ${(s.v / 100).toFixed(2)}: `)), 'the verdict line and the summary agree with the read-out');
ok(!scan.some(s => s.keys !== 2 || /0\.\d{3}/.test(s.d) || /loading \d|ratio 0|ratio is 0/.test(s.alt + s.line)), 'before the hand calculation, no setting gives away ψ or W₂/W₁, on screen or to a screen reader');
{ const pass = scan.filter(s => s.live.includes('✓')), at = pass.filter(s => s.n === bestN).map(s => s.v); ok(Math.min(...pass.map(s => s.n)) === bestN && at.join() === win.join(), `${bestN} stages is the fewest that pass, at φ ${at.join(', ')} hundredths`); }
{ await pg.focus('#dsl'); await pg.keyboard.press('ArrowLeft'); const a = await pg.evaluate(() => [document.querySelector('#dsl').value, document.querySelector('#do .sum').textContent, document.querySelector('#do .say').textContent]); await pg.waitForTimeout(800); const say = await pg.innerText('#do .say');
  ok(a[1].includes((a[0] / 100).toFixed(2)) && say === a[2], 'with focus on the slider the summary follows it, and only the slider’s own value is spoken'); }
const answer = async (n, r) => { await pg.fill('#dan', String(n)); await pg.fill('#dap', String(r)); await pg.click('#do form.final button[type=submit]'); await pg.waitForTimeout(60); return pg.innerText('#dfb'); };
for (const [n, r, re, box, m] of [[10, 0.58, /only from φ = 0\.58 up.*0\.908/, 'dan', 'ten stages'], [5, 0.6, /no φ in this model/, 'dan', 'five stages'], [12, 0.55, /fewer/, 'dan', 'twelve stages'], [bestN, 0.5, /slows too much/, 'dap', 'φ too low'], [bestN, 0.62, /too fast/, 'dap', 'φ too high'], [bestN, 55, /outside this model/, 'dap', 'φ in hundredths']]) {
  ok(re.test((await answer(n, r)).replace(/\s+/g, ' ')), `answer, ${m}: its own feedback`); const mk = await pg.evaluate(() => [document.activeElement.id, ...[...document.querySelectorAll('#do form.final [aria-invalid="true"]')].map(x => x.id)].join()); ok(mk === `${box},${box}`, `answer, ${m}: the box to change is marked and focused (${mk})`);
  const vis = await pg.evaluate(() => { const r = document.querySelector('#dfb').getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1; }); ok(vis, `answer, ${m}: the feedback is on the screen`); }
// what the shared stage check's D8 and end-button checks look at, with φ typed as a learner types it (m3-KCR-6)
{ await answer(bestN, 0.5); const z = await pg.evaluate(() => [document.querySelector('#do output').textContent, document.querySelector('#do .slider .live').textContent, document.querySelector('#do .dpic svg').textContent.includes('φ 0.50')]);
  ok(z[0] === '0.50' && z[1].includes('✗') && z[2], `after a miss the picture and the slider show the φ that was typed, with ✗ (${z})`); }
ok((await answer(bestN, 0.56)).startsWith(`Right: ${bestN} stages, with φ = 0.56`), `${bestN} stages at φ = 0.56 is right`);
ok(await pg.locator('#do .whyq').isHidden() && await pg.evaluate(() => document.activeElement.id === 'dh-psi'), 'the closing question waits for the hand calculation, and focus moves to its first number');
{ const H = await pg.evaluate(() => M3.hand(56).map(h => ({ k: h.k, v: h.v, traps: h.traps }))), put = async o => { for (const [k, v] of Object.entries(o)) if (await pg.locator(`#dh-${k}`).isEnabled()) await pg.fill(`#dh-${k}`, String(v)); await pg.click('#do form.hand button[type=submit]'); await pg.waitForTimeout(40); return pg.innerText('#dfh'); };
  const miss = []; for (let i = 0; i < Math.max(...H.map(h => h.traps.length)); i++) { const o = Object.fromEntries(H.map(h => [h.k, +(h.traps[i] || h.traps[0])[0].toPrecision(4)])), t = await put(o); H.forEach(h => { if (!t.includes((h.traps[i] || h.traps[0])[1])) miss.push(`${h.k} ${o[h.k]}`); }); }
  ok(!miss.length, `hand calculation: every named mistake gets its own reply ${miss.join('; ')}`);
  await put({ psi: +H[0].v.toPrecision(3) }); ok(await pg.locator('#dh-psi').isDisabled() && await pg.locator('#dh-d').isEnabled() && await pg.locator('#do .whyq').isHidden(), 'a right number is kept, the rest stay open');
  await pg.reload(); await pg.click('#do .mount button'); await pg.waitForTimeout(150);
  ok(await pg.inputValue('#dpn') === '10' && await pg.inputValue('#dap') === '0.56' && await pg.locator('#do form.hand').isVisible(), 'after a reload the prediction and the design that passed are back');
  await put(Object.fromEntries(H.map(h => [h.k, +h.v.toPrecision(3)]))); const rd = await pg.innerText('#do .dread');
  ok(await pg.locator('#do .whyq').isVisible() && /Loading/.test(rd) && /0\.7\d\d/.test(rd), 'all four right to 3 figures: the read-out shows ψ and W₂/W₁, and the closing question opens'); }
await pg.click('#do .whyq button[data-k="0"]'); ok((await pg.innerText('#do .fbw')).includes('Not that one'), 'explain: a wrong reason is named');
await pg.click('#do .whyq button[data-k="2"]'); ok(await pg.evaluate(() => JetPractice.state().done['m3.design'] === true), 'the design task is recorded as passed');
{ const go = pg.locator('#do .endcard a.btn'), to = await go.getAttribute('href'); await pg.waitForFunction(() => document.activeElement.matches('#do .endcard a.btn')); /* it takes the focus as it appears */ await go.click(); await pg.waitForTimeout(300); const z = await pg.evaluate(() => { const r = document.querySelector('#practise').getBoundingClientRect(); return [location.hash, Math.round(r.top), Math.round(r.bottom), innerHeight]; });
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
