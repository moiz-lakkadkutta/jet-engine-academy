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
{ const t = await pg.innerText('#practise .mount'), D = num(t, /is ([\d.,]+) m across/), N = num(t, /turns at ([\d.,]+) rpm/), Cx = num(t, /axial speed of ([\d.,]+) m\/s/);
  await pg.locator('#practise .mount input').last().fill((Cx / (Math.PI * D * N / 60)).toPrecision(4)); await pg.locator('#practise button:has-text("Check")').last().click();
  const z = await pg.evaluate(() => JetPractice.skill('m2.phi'));
  ok(z.tries === 1 && z.right === 1 && !z.counted, `worked example: 1 answer, right, not in the clean share ${JSON.stringify(z)}`);
  ok(/^Your results: 1 answer, 1 right in the end\.$/.test((await pg.innerText('#gate .res')).trim()), 'the results line shows after it'); }

// the check asks m1's and f1's questions, and a miss links to the lesson
ok(await pg.evaluate(() => ['m1.euler', 'm1.tri', 'f1.tip'].every(id => JetSkills[id] && JetSkills[id].back)), 'the check’s three skills are loaded, each with a link back to its lesson');
await pg.click('#check .mount button');
ok((await pg.innerText('#check .mount')).includes('Check 1 of 3'), 'the check starts');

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
await predict('1', '430'); ok(await pg.locator('#do .model').isVisible(), 'the live model opens after the prediction');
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
ok(!scan.some(s => /Loading|Flow coefficient/.test(s.keys) || /\d/.test(s.rtext) || /φ|ψ|loading \d|flow coefficient|reaction [\d−]/.test(s.alt)), 'before the hand calculation, no setting gives away φ, ψ or R, on screen or to a screen reader');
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
/* the numbers worked by hand */
ok(!/ 1 mm at a time/.test(await pg.innerText('#do')) && await pg.locator('#do .whyq').isHidden(), 'the closing question waits for the hand calculation');
await pg.waitForTimeout(60); ok(await pg.evaluate(() => document.activeElement.id === 'dh-phi'), 'focus moves to the first number to work out');
{ const H = await pg.evaluate(() => M2.hand.map(h => ({ k: h.k, v: h.v, traps: h.traps }))), put = async o => { for (const [k, v] of Object.entries(o)) if (await pg.locator(`#dh-${k}`).isEnabled()) await pg.fill(`#dh-${k}`, String(v)); await pg.click('#do form.hand button[type=submit]'); await pg.waitForTimeout(40); return pg.innerText('#dfh'); };
  let miss = []; for (let i = 0; i < Math.max(...H.map(h => h.traps.length)); i++) { const o = Object.fromEntries(H.map(h => [h.k, +(h.traps[i] || h.traps[0])[0].toPrecision(4)])), t = await put(o); H.forEach(h => { if (!t.includes((h.traps[i] || h.traps[0])[1])) miss.push(`${h.k} ${o[h.k]}`); }); }
  ok(!miss.length, `hand calculation: every named slip gets its own reply ${miss.join('; ')}`);
  const inv = await pg.evaluate(() => [document.activeElement.id, document.querySelectorAll('#do form.hand [aria-invalid="true"]').length]); ok(inv.join() === `dh-phi,${H.length}`, `the wrong boxes are marked, the first has focus (${inv})`);
  { const out = await put(Object.fromEntries(H.map(h => [h.k, +h.v.toPrecision(h.v < 1 ? 1 : 2)]))), marked = await pg.locator('#do form.hand [aria-invalid="true"]').count(), open5 = await pg.locator('#do form.hand input:enabled').count();
    ok((out.match(/gives only [12] significant figure|rounded to [12] significant/g) || []).length === H.length && !marked && open5 === H.length, `too few figures: a free reminder in each of the ${H.length} boxes, none marked wrong (${marked} marked, ${open5} open) ${out.slice(0, 200)}`); }
  await put({ phi: +H[0].v.toPrecision(3) }); ok(await pg.locator('#dh-phi').isDisabled() && await pg.locator('#dh-psi').isEnabled() && await pg.locator('#do .whyq').isHidden(), 'a right number is kept, the rest stay open');
  await pg.reload(); await pg.click('#do .mount button'); await pg.waitForTimeout(150);
  ok(await pg.inputValue('#dpr') === '430' && await pg.inputValue('#dar') === String(bestR) && await pg.locator('#do form.hand').isVisible(), 'after a reload the prediction and the design that passed are back');
  await put(Object.fromEntries(H.map(h => [h.k, +h.v.toPrecision(3)]))); const rd = await pg.innerText('#do .dread');
  ok(await pg.locator('#do .whyq').isVisible() && /Loading/.test(rd) && /Flow coefficient/.test(rd), 'all five right to 3 figures: the read-out shows φ, ψ and R, and the closing question opens'); }
await pg.click('#do .whyq button[data-k="0"]'); ok((await pg.innerText('#do .fbw')).includes('Not that one'), 'explain: a wrong reason is named');
await pg.click('#do .whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['m2.design'] === true), 'the design task is recorded as passed');
ok((await pg.innerText('#parts')).includes('passed'), 'the parts list shows Do passed');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/m2-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
