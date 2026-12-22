// The c2 unit page. The checks every unit page passes, then c2's own: the design task's graded hand checks and its messages.
//   node modules/03-cycle-and-performance/lessons/c2/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit c2)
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
await say('#dhand0', T.T3.toFixed(1)); ok(await pg.isVisible('#dhand1') && !(await pg.isVisible('#do .model')), 'hand check 1 right: the target check opens, the model still waits');
await say('#dhand1', (T.T2 / 0.6).toFixed(0)); ok(/1 − η/.test(await pg.innerText('#dhand1f')), 'hand check 2: η used for 1 − η is named');
await say('#dhand1', T.goal.toFixed(0)); await say('#dhand2', '2.5'); ok(/temperature ratio/.test(await pg.innerText('#dhand2f')), 'hand check 3: the temperature ratio is named');
await say('#dhand2', T.r.toFixed(1)); ok(await pg.isVisible('#do .model'), 'the model opens after the hand checks');
await say('#dans', '24'); ok(/Squeeze harder/.test(await pg.innerText('#dfb')), '24 is told to squeeze harder');
await say('#dans', '40'); ok(/Go lower/.test(await pg.innerText('#dfb')), '40 is told to go lower');
await say('#dans', '24.7'); ok(/round up/.test(await pg.innerText('#dfb')), 'the exact ratio is told to round up');
await say('#dans', '25'); ok(await pg.locator('.whyq button').count() === 3, '25 opens the explain question');
await pg.click('.whyq button[data-k="0"]'); ok(!(await pg.evaluate(() => JetPractice.state().done['c2.design'])), 'a wrong reason does not pass');
await pg.click('.whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['c2.design'] === true), 'the right reason passes the design task');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');

// a predicted ratio that falls just short is never called enough (24.2 gives 59.8 %)
await pg.reload(); await pg.click('#do .mount button'); await say('#dpred', '24.2'); await say('#dhand0', (await pg.evaluate(() => C2.loop(24.2).T3)).toFixed(1));
ok(/short of 60 %/.test(await pg.innerText('#dhand0f')), '24.2 is called short of the target');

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
