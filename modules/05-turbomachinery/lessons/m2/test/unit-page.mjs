// The m2 unit page: the checks every unit page passes, then m2's own (the check's m1 questions, the results line, the design task).
//   node modules/05-turbomachinery/lessons/m2/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit m2)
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
const s = await pg.evaluate(() => JetPractice.skill('m2.phi'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');

const num = (t, re) => +t.match(re)[1].replace(/,/g, '');
ok(await pg.locator('#outcomes ol > li').count() === 7 && await pg.locator('#outcomes table').count() === 2, '7 outcomes, and the chapter and notation tables');
ok(/\d/.test(await pg.textContent('#lede')) && !/undefined|NaN/.test(await pg.textContent('#lede')), 'the hook line carries computed numbers');
ok(!/Placeholder/i.test(await pg.innerHTML('main')), 'no Placeholder left on the page');
// the worked example, right: an answer, not in the clean share
{ const t = await pg.innerText('#practise .mount'), D = num(t, /is ([\d.,]+) m in diameter/), N = num(t, /turns at ([\d.,]+) rpm/), Cx = num(t, /axial speed of ([\d.,]+) m\/s/);
  await pg.locator('#practise .mount input').last().fill((Cx / (Math.PI * D * N / 60)).toPrecision(4)); await pg.locator('#practise button:has-text("Check")').last().click();
  const z = await pg.evaluate(() => JetPractice.skill('m2.phi'));
  ok(z.tries === 1 && z.right === 1 && !z.counted, `worked example: 1 answer, right, not in the clean share ${JSON.stringify(z)}`);
  ok(/^Your results: 1 answer, 1 right in the end\.$/.test((await pg.innerText('#gate .res')).trim()), 'the results line shows after it'); }

// the check asks m1's and f1's questions, and a miss links to the lesson
ok(await pg.evaluate(() => ['f1.tip', 'm1.tri', 'm1.euler'].every(id => JetSkills[id] && JetSkills[id].back)), 'the check’s three skills are loaded, each with a link back to its lesson');
await pg.click('#check .mount button');
ok(/Check 1 of 3/.test(await pg.innerText('#check .mount')) && await pg.evaluate(() => window.__practice.id === 'f1.tip'), 'the check starts, with the blade tip’s speed (the easiest first)');

// a slip that comes out negative gets its named message, signed as the calculator shows it
{ const r = await pg.evaluate(() => { let a = 7; const rng = () => (a = (a * 16807) % 2147483647) / 2147483647, bad = []; let n = 0;
    const has = (p, v) => p.traps.some(([t]) => Math.abs(t - v) < 1e-9), G = (p, k) => p.givens.find(g => g[0].includes(k))[1];
    for (const id of ['m2.react', 'm2.angles']) for (let i = 0; i < 400; i++) { const p = JetSkills[id].gen(rng); let v;
      if (id === 'm2.react') { if (p.m === 'impulse') continue; v = p.m === 'loading' ? 1 - G(p, 'ψ') : 1 - (G(p, 'Vθ₁') + G(p, 'Vθ₂')) / G(p, 'blade speed'); }
      else { if (p.m !== 'vane') continue; v = Math.atan((1 - G(p, 'reaction') - G(p, 'ψ') / 2) / G(p, 'φ')) * 180 / Math.PI; }
      if (v < 0) { n++; if (!has(p, v) || !has(p, -v)) bad.push([p.variant, v]); } } return { n, bad: bad.slice(0, 3) }; });
  ok(r.n > 100 && !r.bad.length, `${r.n} negative slips drawn: each is a named mistake, with and without its sign ${JSON.stringify(r.bad)}`); }

// the design task: predict, test every setting, answer, explain
await pg.click('#do .mount button');
ok(await pg.locator('#do .model').isHidden() && await pg.locator('#do .dpic svg').count() === 1, 'the model is hidden before the prediction (its chart is drawn for a unit page’s stage)');
const predict = async (n, r) => { await pg.fill('#dpn', n); await pg.fill('#dpr', r); await pg.click('#do form.predict button[type=submit]'); };
await predict('2', '0.4'); ok((await pg.innerText('#do .fbp')).includes('millimetres'), 'a radius typed in metres is named, not saved');
ok(await pg.evaluate(() => { const r = document.querySelector('#do .fbp').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), 'that note is on the screen');
await predict('1.5', '400'); ok((await pg.innerText('#do .fbp')).includes('whole number'), 'half a stage is named, not saved');
await predict('1', '430'); ok(await pg.locator('#do .model').isHidden(), 'after the prediction the model stays closed: the hand work comes first');
/* the hand work: seven numbers, one after another */
const H = await pg.evaluate(() => M2.hand.map(h => ({ k: h.k, v: h.v, unit: h.unit, count: h.count, soft: h.soft, traps: h.traps, work: h.work }))), put = async (h, v) => { await pg.fill(`#dh-${h.k}`, String(v)); await pg.press(`#dh-${h.k}`, 'Enter'); await pg.waitForTimeout(40); return pg.innerText(`#dh-${h.k}f`); }, r4 = v => +v.toPrecision(4);
ok(H.length === 7 && await pg.evaluate(() => document.activeElement.id === 'dh-one'), 'focus moves to the first of seven numbers');
{ const miss = [], marks = [], few = [], work = []; let said = '';
  for (const [i, h] of H.entries()) { ok(await pg.locator('#do .hand form').count() === i + 1, `number ${i + 1} (${h.k}) opens after the one before it`);
    if (h.k === 'n') {   // nothing the learner can see, hear or find in the page gives the count before it is asked
      const leak = await pg.evaluate(async () => { const re = /\b(two|2)\b[^.;:]{0,12}\bstages?\b|\bboth\b[^.;:]{0,10}\bstages\b|two-stage|\b(three|3) stages\b/gi, L = document.querySelector('#do'), t = [L.textContent, ...[...L.querySelectorAll('*')].flatMap(e => [...e.attributes].map(a => a.value))].join(' ; '); return [...t.matchAll(re)].map(m => m[0]); });
      ok(!leak.length, `before the learner answers, the Do does not give the stage count ${leak.join('; ')}`);
      const s = await put(h, r4(h.soft[0])); ok(s.includes('round up') && s.includes('Not counted as wrong') && await pg.evaluate(() => document.querySelector('#dh-n').getAttribute('aria-invalid') !== 'true'), 'the count before rounding is a reminder, not a miss'); ok((await put(h, '5 stages')).includes('fewer stages'), '“5 stages” is read as 5'); }
    if (h.k === 'R') for (const v of ['15.5', '15.5 %', '15.5%', '16']) { const s = await put(h, v); ok(/percent/.test(s) && s.includes('Not counted as wrong') && await pg.evaluate(() => document.querySelector('#dh-R').getAttribute('aria-invalid') !== 'true'), `R typed as ${v}: named as percent, not a miss`); }
    { const c = await pg.evaluate(() => { const s = document.querySelector('#do .dpic svg'); return { hollow: s.querySelectorAll('.pt.no').length, full: s.querySelectorAll('.pt:not(.no)').length, t: s.textContent + s.getAttribute('aria-label') }; }), want = [[/your prediction/], [/one stage: ψ 2\.60/], [/one stage: ψ 2\.60/], [/your stages: ψ 1\.69/], [/full dot: your design/], [/full dot: your design/], [/full dot: your design/]][i];
      ok(c.hollow === 1 && c.full === (i > 3 ? 1 : 0) && want.every(r => r.test(c.t)) && (i > 2 || !/1\.69/.test(c.t)) && (i > 3 || !/0\.57/.test(c.t)), `before number ${i + 1} the chart shows the prediction and only what is found: ${c.t.slice(-90)}`); }
    for (const [t, m] of h.traps) if (!(await put(h, r4(t))).includes(m)) miss.push(`${h.k} ${r4(t)}: ${await pg.innerText(`#dh-${h.k}f`)}`);
    marks.push(await pg.evaluate(k => document.activeElement.id === `dh-${k}` && document.querySelector(`#dh-${k}`).getAttribute('aria-invalid') === 'true', h.k));
    if (!h.count) { const o = await put(h, +h.v.toPrecision(h.v < 1 ? 1 : 2)); few.push(/gives only [12] significant figure|rounded to [12] significant/.test(o) && await pg.evaluate(k => document.querySelector(`#dh-${k}`).getAttribute('aria-invalid') !== 'true', h.k)); }
    await put(h, 7.77); await pg.click(`#dh-${h.k}f .show`); const w = await pg.innerText(`#dh-${h.k}f`), last = +w.replace(/Type the result.*$/s, '').replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(\.\d+)?/g).pop(); if (Math.abs(last - h.v) > Math.abs(h.v) * 6e-4) work.push(`${h.k}: ${last}, not ${h.v}`);
    said += await pg.innerText('#do .hand');
    if (i === 3) { await pg.reload(); ok((await pg.innerText('#parts')).includes('in progress'), 'a Do left half-way is shown as in progress'); await pg.click('#do .mount button'); await pg.waitForTimeout(150); ok(await pg.locator('#do .hand form').count() === 4 && await pg.inputValue('#dpr') === '430' && await pg.locator('#dh-U').isDisabled() && await pg.evaluate(() => document.activeElement.id === 'dh-phi'), 'after a reload half-way, the prediction and the numbers already found are back, and the next one is open'); }
    const right = await put(h, h.v.toPrecision(3)); ok(/Right\./.test(right) && await pg.locator(`#dh-${h.k}`).isDisabled(), `number ${i + 1}: the right value to 3 figures is accepted`); }
  ok(!miss.length, `hand work: every named slip gets its own reply ${miss.join('; ')}`); ok(marks.every(Boolean), 'a miss marks its box and keeps the focus there'); ok(few.every(Boolean), 'too few figures: a free reminder, not marked wrong'); ok(!work.length, `after two misses "Show me this step" ends in the right number ${work.join('; ')}`);
  ok(!said.includes(String(await pg.evaluate(() => M2.bestR))), 'the hand work never prints the final radius'); }
ok(await pg.locator('#do .model').isVisible() && await pg.evaluate(() => document.activeElement.matches('#do .stg button[aria-pressed="true"]')) && await pg.inputValue('#dsl') === '430', 'the live model opens after the last number, at the learner’s prediction, with the focus on the stage count');
const scan = await pg.evaluate(() => { const out = [], rng = document.querySelector('#dsl');
  for (const n of [1, 2, 3]) { document.querySelector(`#do .stg button[data-n="${n}"]`).click(); for (let v = +rng.min; v <= +rng.max; v++) { rng.value = v; rng.dispatchEvent(new Event('input', { bubbles: true }));
    const rd = [...document.querySelectorAll('#do .dread .rd')], g = k => rd.find(r => r.textContent.startsWith(k)), val = k => +g(k).querySelector('strong').textContent.replace('−', '-');
    out.push({ n, v, keys: rd.map(r => r.querySelector('span').textContent).join(), rtext: g('Reaction').textContent, alt: document.querySelector('#do .dpic svg').getAttribute('aria-label') + document.querySelector('#dsl').getAttribute('aria-valuetext') + document.querySelector('#do .sum').textContent, line: document.querySelector('#do .sum').textContent, e: val('Efficiency'), eok: g('Efficiency').classList.contains('ok'), u: val('Blade speed'), uok: g('Blade speed').classList.contains('ok'), r: M2.stage(n, v / 1000).R, rok: g('Reaction').classList.contains('ok'), out: document.querySelector('#do .slider .live').textContent, pic: document.querySelector('#do .dpic svg').textContent }); } }
  return out; });
const { bestN, bestR, maxR } = await pg.evaluate(() => ({ bestN: M2.bestN, bestR: M2.bestR, maxR: M2.maxR }));
ok((await pg.innerText('#do .item.design')).includes('leaves each stage without swirl'), 'the brief states that the gas leaves without swirl');
{ await pg.click('#do .stg button[data-n="1"]'); const one = await pg.innerText('#do .dread'); await pg.click('#do .stg button[data-n="2"]'); const two2 = await pg.innerText('#do .dread');
  ok(/negative reaction: the pressure would rise/.test(one) && !/negative reaction/.test(two2), 'a loading above 2: the reason shows beside the read-out, and only then'); }
ok(scan.length === 3 * 111, `the model was read at all ${scan.length} settings`);
ok(scan.every(s => s.eok === (s.e >= 90) && s.uok === (s.u <= 480) && s.rok === (s.r >= 0)), 'every ✓ and ✗ agrees with the number shown beside it');
ok(scan.every(s => s.out.includes('✓') === (s.eok && s.uok && s.rok) && s.pic.includes(`${s.v} mm`)), 'the verdict line and the picture agree with the read-out');
ok(scan.every(s => s.line.startsWith(`${s.n} stage${s.n > 1 ? 's' : ''}, ${s.v} mm: `) && s.line.includes(`efficiency ${s.e.toFixed(1)} percent`)), 'the summary under the chart follows every setting at once');
ok(scan.every(s => /Loading/.test(s.keys) && /Flow coefficient/.test(s.keys) && /\d/.test(s.rtext)), 'the read-out shows φ, ψ and R at every setting');
{ await pg.focus('#dsl'); await pg.keyboard.press('ArrowRight'); const a = await pg.evaluate(() => [document.querySelector('#dsl').value, document.querySelector('#do .sum').textContent, document.querySelector('#do .say').textContent]); await pg.waitForTimeout(800); const say = await pg.innerText('#do .say');
  ok(a[1].includes(`${a[0]} mm`) && say === a[2], `with focus on the slider the summary follows it (${a[0]} mm), and only the slider's own value is spoken`); }
ok(!scan.some(s => s.n === 1 && s.out.includes('✓')), 'one stage never passes');
const two = scan.filter(s => s.n === 2 && s.out.includes('✓')).map(s => s.v);
ok(two[0] === bestR && two[two.length - 1] === maxR && two.length === maxR - bestR + 1 && two.includes(410), `two stages pass from ${bestR} to ${maxR} mm, with ESN 011's 410 mm inside`);
const answer = async (n, r) => { await pg.fill('#dan', String(n)); await pg.fill('#dar', String(r)); await pg.click('#do form.final button[type=submit]'); return pg.innerText('#dfb'); };
for (const [n, r, re, m] of [[1, 430, /One stage cannot/, 'one stage'], [3, 400, /fewer/, 'three stages'], [bestN, bestR - 1, /89\.9 %, below/, '1 mm too small'], [bestN, bestR + 1, /smaller radius does too/, '1 mm too large'], [bestN, maxR + 1, /over the 480/, 'too fast'], [bestN, 0.383, /millimetres/, 'metres']]) { ok(re.test(await answer(n, r)), `answer ${m}: its own feedback`);
  { const g = await pg.evaluate(() => { const y = s => document.querySelector('#do .slider ' + s).getBoundingClientRect(); return [y('.live').bottom, y('input').top, y('.live').top, y('label').bottom]; }); ok(g[0] <= g[1] + 1 && g[2] >= g[3] - 1, `answer ${m}: the verdict sits under the radius and above the slider`); }
  await pg.waitForTimeout(40); const box = n === bestN ? 'dar' : 'dan', mk = await pg.evaluate(() => [document.activeElement.id, ...[...document.querySelectorAll('#do form.final [aria-invalid="true"]')].map(x => x.id)].join());
  ok(mk === `${box},${box}`, `answer ${m}: the box to change is marked and focused (${mk})`);
  const want = n < bestN ? maxR : r, got = await pg.evaluate(() => [document.querySelector('#do output').textContent, document.querySelector('#do .dpic svg').textContent]);
  if (want >= 1) ok(got.every(t => t.includes(`${want} mm`)), `answer ${m}: the read-out and the picture go to ${want} mm, the number in the feedback`); }
ok((await answer(bestN, bestR)).startsWith(`Right: ${bestN} stages at ${bestR} mm`), `${bestN} stages at ${bestR} mm is right`);
ok(await pg.locator('#do .whyq').isVisible(), 'the closing question opens after the right design');
await pg.reload(); await pg.click('#do .mount button'); await pg.waitForTimeout(150);
ok(await pg.inputValue('#dar') === String(bestR) && await pg.locator('#do .whyq').isVisible(), 'after a reload the design that passed is back, with the closing question');
await pg.click('#do .whyq button[data-k="0"]'); ok((await pg.innerText('#do .fbw')).includes('Not that one'), 'explain: a wrong reason is named');
ok(await pg.evaluate(() => document.activeElement.matches('#do .whyq button[data-k="1"]')), 'after a wrong reason the focus is on the next choice left, and the reply is in a live region');
ok((await pg.innerText('#parts')).includes('one question left'), 'the parts list says that one question of the Do is left');
{ const c = await pg.evaluate(() => [...document.querySelectorAll('#do .whyq button')].map(b => b.textContent.length)); ok(Math.max(...c) - Math.min(...c) <= 8, `the three reasons are of like length (${c})`); }
await pg.click('#do .whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['m2.design'] === true), 'the design task is recorded as passed');
ok(/One warning: your reaction, 0\.155, is low/.test(await pg.evaluate(() => { const e = document.querySelector('#do .fbw').cloneNode(true); e.querySelectorAll('details').forEach(d => d.remove()); return e.textContent; })), 'the warning about the low reaction stands in the visible reply');
ok((await pg.innerText('#parts')).includes('passed'), 'the parts list shows Do passed');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');

// a prediction outside the controls is said, not silently moved; off the chart is said too
for (const [n, mm, re, off] of [[2, 500, /2 stages at 500 mm, is outside these controls: they go from 370 to 480 mm/, false], [2, 350, /350 mm, is outside/, false], [4, 400, /up to 3 stages\./, false], [7, 400, /up to 3 stages\./, true], [2, 400, /starts at your prediction/, false]]) {
  await pg.evaluate(() => { localStorage.setItem('jet-m2-do', JSON.stringify({})); const s = JSON.parse(localStorage.getItem('jet-m2-do')); return s; }); await pg.evaluate(([n, mm]) => localStorage.setItem('jet-m2-do', JSON.stringify({ pred: { n, r: mm }, hand: M2.hand.map(h => h.v.toPrecision(4)) })), [n, mm]); await pg.reload(); await pg.click('#do .mount button'); await pg.waitForTimeout(150);
  ok(re.test(await pg.innerText('#do .model .from')), `prediction ${n} × ${mm} mm: ${await pg.innerText('#do .model .from')}`);
  const c = await pg.evaluate(([n, r]) => M2P.doWork({ pred: { n, r } }), [n, mm]); ok(c.includes('off the chart') === off, `prediction ${n} × ${mm} mm is ${off ? 'off' : 'on'} the chart`); }

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/m2-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
