// The c1 unit page: learning outcomes, textbook chapters, notation crosswalk, the learner's results and the design task
// (m1's test/unit-page.mjs, adapted).   node modules/03-cycle-and-performance/lessons/c1/test/unit-page.mjs
// Loads the page by file URL (no server). The lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes
// QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS.
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const page = new URL('../index.html', import.meta.url).href;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
{ const { spawnSync } = await import('node:child_process'), t = spawnSync(process.execPath, [new URL('skills.mjs', import.meta.url).pathname], { encoding: 'utf8' }); if (t.status) console.log(t.stdout + t.stderr); ok(t.status === 0, 'marking is fair (test/skills.mjs): ' + t.stdout.trim().split('\n').pop()); }
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: VP });
// web fonts stubbed, any other network request refused: the page must stand on its own files
await ctx.route(u => !u.href.startsWith('file:'), r => /fonts\.(googleapis|gstatic)/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/css', body: '' }) : r.abort());
const pg = await ctx.newPage(), errs = [];
pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await pg.goto(page);
const num = (t, re) => +t.match(re)[1].replace(/,/g, '');

ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.locator('#outcomes ol > li').count() === 6, '6 learning outcomes');
ok(await pg.locator('#outcomes table').count() === 2, 'textbook chapters and notation tables');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
ok(/\d/.test(await pg.textContent('#lede')) && !/undefined|NaN/.test(await pg.textContent('#lede')), 'the hook line carries computed numbers');

// a worked example, right: counted as an answer, not in the clean share
await pg.click('#practise .mount button');
let t = await pg.innerText('#practise .mount');
let m = num(t, /swallows ([\d.,]+) kg\/s/), V0 = num(t, /flying at ([\d.,]+) m\/s/), Vj = num(t, /out at ([\d.,]+) m\/s/);
await pg.locator('#practise .mount input').last().fill((m * (Vj - V0) / 1000).toPrecision(4));
await pg.locator('#practise button:has-text("Check")').last().click();
let s = await pg.evaluate(() => JetPractice.skill('c1.net'));
ok(s.tries === 1 && !s.counted, `worked example: 1 answer, not counted in the clean share ${JSON.stringify(s)}`);
ok(/^Your results: 1 answer, 1 right in the end\.$/.test((await pg.innerText('#gate .res')).trim()), 'results line after the worked example');

// a guided problem, every box right on the first try: clean
await pg.click('#practise button:has-text("Next")');
t = await pg.innerText('#practise .mount');
m = num(t, /swallows ([\d.,]+) kg\/s/); V0 = num(t, /flying at ([\d.,]+) m\/s/); Vj = num(t, /out at ([\d.,]+) m\/s/);
const vals = [m * Vj / 1000, m * V0 / 1000, m * (Vj - V0) / 1000], ins = pg.locator('#practise .mount input'), checks = pg.locator('#practise .mount button:has-text("Check")');
const nBox = await ins.count();
for (const v of vals.slice(vals.length - nBox)) { await ins.first().fill(v.toPrecision(4)); await checks.first().click(); }
s = await pg.evaluate(() => JetPractice.skill('c1.net'));
ok(s.tries === 2 && s.counted === 1 && s.clean === 1, `guided clean answer counted: ${JSON.stringify({ tries: s.tries, counted: s.counted, clean: s.clean, boxes: nBox })}`);
ok((await pg.innerText('#gate .res')).includes('2 answers, 2 right in the end. Outside the worked examples, 1 of 1 clean'), 'results line: 1 of 1 clean');

// the design task: predict, find the slowest jet, explain; the unit records it
await pg.click('#do .mount button');
await pg.fill('#do form.predict input', '330'); await pg.click('#do form.predict button');
ok(!(await pg.locator('#do .model').getAttribute('hidden') !== null), 'the live model opens after the prediction');
const ans = await pg.evaluate(() => C1.Vfirst);
// owner 2026-12-21 "c1 40.1": the net thrust is shown at one decimal everywhere, and the slider's ✓/✗ agrees with the
// numbers shown: every whole speed on the slider, the read-out and the picture, against the needed value
const scan = await pg.evaluate(() => {
  const rng = document.querySelector('#dsl'), out = [];
  for (let v = +rng.min; v <= +rng.max; v += +rng.step) {
    rng.value = v; rng.dispatchEvent(new Event('input', { bubbles: true }));
    const rd = [...document.querySelectorAll('#do .dread .rd')], net = rd.find(r => r.textContent.startsWith('Net thrust')), need = rd.find(r => /needed/.test(r.textContent));
    out.push({ v, F: net.querySelector('strong').textContent, ok: net.classList.contains('ok'), need: need.querySelector('strong').textContent,
      live: document.querySelector('#do .live').textContent, pic: document.querySelector('#do .dpic svg').getAttribute('aria-label') + ' ' + document.querySelector('#do .dpic svg').textContent });
  }
  rng.value = 303; rng.dispatchEvent(new Event('input', { bubbles: true }));
  return out;
});
const n1 = s => +s.replace(/,/g, ''), NEED = await pg.evaluate(() => LP.f(C1.FnRef / 1000, 1));
ok(NEED === '40.1', `the needed net thrust reads 40.1 kN (owner decision), got ${NEED}`);
ok(scan.length === 361 && scan.every(r => r.need === NEED && /^\d+\.\d$/.test(r.F)), `Do: net thrust and the needed ${NEED} kN shown at one decimal at all ${scan.length} slider speeds`);
ok(scan.every(r => r.ok === (n1(r.F) >= n1(r.need))), 'Do: ✓ exactly when the net thrust shown is at least the needed value shown (never ✗ at "40.1", never ✓ below it)');
ok(scan.every(r => r.live.startsWith(`net ${r.F} kN: ${r.ok ? '✓' : '✗'}`) && r.pic.includes(`Net thrust ${r.F} kN against the ${NEED} kN needed: ${r.ok ? 'enough' : 'not enough'}`) && r.pic.includes(`needed ${NEED} kN`)), 'Do: the live line and the picture show the same net thrust and verdict as the read-out');
ok(scan.find(r => r.ok).v === ans, `Do: the first speed the slider marks enough is the answer, ${ans} m/s`);
ok(!/40\.05/.test(await pg.innerText('#do')), 'Do: no 40.05 kN left in the task');
await pg.fill('#do form.final input', String(ans - 3)); await pg.click('#do form.final button');
ok((await pg.innerText('#do .fb')).startsWith('Not yet.'), 'too slow a jet: Not yet');
await pg.fill('#do form.final input', String(ans)); await pg.click('#do form.final button');
ok((await pg.innerText('#do .fb')).startsWith('Right.'), `the slowest whole speed, ${ans} m/s, is right`);
await pg.click('#do .whyq button[data-k="1"]');
ok((await pg.innerText('#do .fbw')).includes('Not that one'), 'explain: the ram-drag choice is named as wrong');
await pg.click('#do .whyq button[data-k="0"]');
ok(await pg.evaluate(() => JetPractice.state().done['c1.design'] === true), 'design task recorded as passed');
{ const why = await pg.innerText('#do');
  ok(why.includes(`${NEED} kN × 1,000 N/kN ÷`) && !/40,0\d\d/.test(why), `Do: the worked answer gives the thrust as ${NEED} kN, as everywhere else`); }
ok((await pg.innerText('#parts')).includes('passed'), 'the parts list shows Do passed');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/c1-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await browser.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
