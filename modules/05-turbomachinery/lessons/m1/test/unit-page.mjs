// The m1 unit page: learning outcomes, textbook chapters, notation crosswalk, and the learner's results (panel P11, P12).
//   node modules/05-turbomachinery/lessons/m1/test/unit-page.mjs
// Answers a worked example and a guided problem in Practise, then checks the counts the unit page shows.
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const page = new URL('../index.html', import.meta.url).href;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
{ const { spawnSync } = await import('node:child_process'), t = spawnSync(process.execPath, [new URL('skills.mjs', import.meta.url).pathname], { encoding: 'utf8' }); if (t.status) console.log(t.stdout + t.stderr); ok(t.status === 0, 'marking is fair (test/skills.mjs): ' + t.stdout.trim().split('\n').pop()); }
// the lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const b = await chromium.launch(), pg = await b.newPage({ viewport: VP }), errs = [];
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(page);

// outcomes and sources: present, closed, and the de Haller limit comes from the model, not typed in
ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.textContent('#outcomes .dhmin') === await pg.evaluate(() => LP.f(M1.A.DH_MIN, 2)), 'de Haller limit in the outcomes is bound to M1.A.DH_MIN');
ok(await pg.locator('#outcomes ol > li').count() === 7, '7 learning outcomes');
ok(await pg.locator('#outcomes table').count() === 2, 'textbook chapters and notation tables');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');

// a worked example, right: counted as an answer, not in the clean share
await pg.click('#practise .mount button');
let t = await pg.innerText('#practise .mount');
const U0 = +t.match(/s\/min\s*=\s*([\d.,]+) m\/s/)[1].replace(/,/g, ''), V0 = +t.match(/× ([\d.]+) m\/s ÷ 1,000/)[1];
await pg.fill('#practise input', (U0 * V0 / 1000).toPrecision(4));
await pg.click('#practise button:has-text("Check")');
let s = await pg.evaluate(() => JetPractice.skill('m1.euler'));
ok(s.tries === 1 && !s.counted, 'worked example: 1 answer, not counted in the clean share');
ok(/^Your results: 1 answer, 1 right in the end\.$/.test((await pg.innerText('#gate .res')).trim()), 'results line after the worked example');

// a guided problem, right on the first try: clean
await pg.click('#practise button:has-text("Next")');
t = await pg.innerText('#practise .mount');
const D = +t.match(/tip diameter ([\d.]+) m,/)[1], N = +t.match(/([\d,]+) rpm\./)[1].replace(/,/g, ''), V = +t.match(/with ([\d.]+) m\/s of swirl/)[1];
const U = Math.PI * D * N / 60, ins = pg.locator('#practise .mount input'), checks = pg.locator('#practise .mount button:has-text("Check")');
await ins.first().fill(U.toPrecision(4)); await checks.first().click();   // a right box is replaced by its value, so the next box is first
await ins.first().fill((U * V / 1000).toPrecision(4)); await checks.first().click();
s = await pg.evaluate(() => JetPractice.skill('m1.euler'));
ok(s.tries === 2 && s.counted === 1 && s.clean === 1, `guided clean answer counted: ${JSON.stringify({ tries: s.tries, counted: s.counted, clean: s.clean })}`);
ok((await pg.innerText('#gate .res')).includes('2 answers, 2 right in the end. Outside the worked examples, 1 of 1 clean'), 'results line: 1 of 1 clean, 100 %');
ok((await pg.innerText('#gate .skills li:first-child')).includes('1 of 1 clean'), 'Euler row shows 1 of 1 clean');

// progress saved before the count began: no clean figure on its row, no error
await pg.evaluate(() => { localStorage.clear(); localStorage.setItem('jet-lessons-practice',   /* a learner who has only this: the course store merges, so what the test did above is cleared first */ JSON.stringify({ skills: { 'm1.tri': { stage: 2, streak: 1, mastered: false, box: -1, due: 0, right: 4, tries: 5 } }, done: {} })); });
await pg.reload();
ok((await pg.innerText('#gate .res')).trim() === 'Your results: 5 answers, 4 right in the end.', 'old progress: answers shown, no clean share');
ok(!(await pg.innerText('#gate .skills li:nth-child(2)')).includes('clean ·') && !(await pg.innerText('#gate .skills li:nth-child(2)')).match(/\d+ of \d+ clean/), 'old progress: no clean figure on the row');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/m1-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
