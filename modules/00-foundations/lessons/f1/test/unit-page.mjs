// The f1 unit page and Watch, in a browser: outcomes and results, Practise counting, and keyboard-only completion of
// the Watch (every question answered), a Practise problem and the Do. Adapted from m1's test/unit-page.mjs.
//   node modules/00-foundations/lessons/f1/test/unit-page.mjs
// Loads the unit by file URL (no server); needs Playwright in tools/qa/node_modules.
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const U = new URL('../', import.meta.url).href;
// the lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const b = await chromium.launch(), errs = [];
const fresh = async () => { const ctx = await b.newContext({ viewport: VP }); await ctx.route(u => /fonts\.(googleapis|gstatic)/.test(u.href), r => r.fulfill({ status: 200, contentType: 'text/css', body: '' })); const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); return pg; };
/* Tab until the focused element matches sel (keyboard only); false if it never does */
const tabTo = async (pg, sel, max = 60) => { for (let i = 0; i < max; i++) { if (await pg.evaluate(s => !!document.activeElement && document.activeElement.matches(s), sel)) return true; await pg.keyboard.press('Tab'); } return false; };

/* ---------- the unit home ---------- */
let pg = await fresh();
await pg.goto(U + 'index.html');
ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.locator('#outcomes ol > li').count() === 5, '5 learning outcomes');
ok(await pg.locator('#outcomes table').count() === 2, 'textbook and notation tables');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
ok((await pg.textContent('#go')).startsWith('Start the unit'), 'one primary action: Start the unit');
ok(await pg.locator('main .btn.primary:visible').count() === 1, 'exactly one primary button on the unit home');
ok((await pg.getAttribute('a[aria-label^="Back to Foundations"]', 'href')).endsWith('modules/00-foundations/index.html#f1'), 'Back goes to the owning concept, module 00 #f1');

/* ---------- Practise: a worked example, then a guided problem, right ---------- */
const answerCurrent = async () => {
  const p = await pg.evaluate(() => { const x = window.__practice.P; return { stage: window.__practice.stage, expr: x.expr, ans: x.ans, steps: (x.steps || []).map(s => s.v) }; });
  const box = () => pg.locator('#practise .mount input:not(:disabled)').first(), check = () => pg.locator('#practise .mount button:has-text("Check"):not(:disabled)').first();
  if (p.expr) { await box().fill(p.expr); await check().click(); return; }
  const vals = p.stage === 0 ? [p.ans] : p.steps;   // worked: the last line only; guided: every line, in order (the next box opens when one is right)
  for (const v of vals) { if (!await pg.locator('#practise .mount input:not(:disabled)').count()) break; await box().fill(String(+v.toPrecision(5))); await check().click(); await pg.waitForTimeout(80); }
};
await pg.click('#practise .mount button');
await answerCurrent();
let s = await pg.evaluate(() => JetPractice.skill('f1.factor'));
ok(s.tries === 1 && !s.counted, `worked example: 1 answer, not counted (${JSON.stringify({ tries: s.tries, counted: s.counted })})`);
ok(/^Your results: 1 answer, 1 right in the end\.$/.test((await pg.innerText('#gate .res')).trim()), 'results line after the worked example');
await pg.click('#practise button:has-text("Next")');
await answerCurrent();
s = await pg.evaluate(() => JetPractice.skill('f1.factor'));
ok(s.counted === 1 && s.clean === 1, `guided answer counted clean: ${JSON.stringify({ tries: s.tries, counted: s.counted, clean: s.clean })}`);
ok((await pg.innerText('#gate .skills li:first-child')).includes('1 of 1 clean'), 'the factor row shows 1 of 1 clean');

/* ---------- Do, keyboard only ---------- */
const G = await pg.evaluate(() => F1.Q);
await pg.evaluate(() => { location.hash = '#do'; });
await pg.waitForTimeout(150);
ok(await tabTo(pg, '#do .mount button'), 'keyboard: reach "Open the design task"');
await pg.keyboard.press('Enter');
ok(await pg.evaluate(() => document.activeElement.id === 'dpred'), 'focus lands in the prediction box');
await pg.keyboard.type('20000'); await pg.keyboard.press('Enter');
ok(await pg.evaluate(() => document.activeElement.id === 'dsl'), 'focus lands on the slider after the prediction');
for (let i = 0; i < 3; i++) await pg.keyboard.press('ArrowRight');
ok((await pg.textContent('#do output')).includes('L'), 'the slider moves by keyboard: ' + await pg.textContent('#do output'));
ok(await tabTo(pg, '#dans'), 'keyboard: reach the answer box');
await pg.keyboard.type(String(G.addFirst - 100)); await pg.keyboard.press('Enter');
ok((await pg.innerText('#dfb')).includes('short of the plan'), 'too little: named as short of the plan');
await pg.keyboard.press('ControlOrMeta+A'); await pg.keyboard.type(String(G.addFirst)); await pg.keyboard.press('Enter');
ok((await pg.innerText('#dfb')).startsWith('✓ Right.'), 'the least uplift is accepted: ' + G.addFirst);
/* the prediction was 20,000 L, not close: a second aircraft comes first, without the model */
ok(await pg.evaluate(() => document.activeElement.id === 'dans2') && !await pg.locator('.whyq').isVisible(), 'a prediction that was not close leads to a second aircraft, focus in its box');
const G2 = await pg.evaluate(() => F1.Q2); await pg.keyboard.type(String(Math.round(G2.addL))); await pg.keyboard.press('Enter');
ok((await pg.innerText('#dfb2')).startsWith('✓ Right'), 'the second aircraft, by hand: ' + Math.round(G2.addL));
ok(await tabTo(pg, '.whyq button[data-k="1"]'), 'keyboard: reach the right explanation');
await pg.keyboard.press('Enter');
ok(await pg.evaluate(() => JetPractice.state().done['f1.design'] === true), 'design task passed, by keyboard alone');
await pg.waitForTimeout(200);
ok(await pg.evaluate(() => document.activeElement.closest('.endcard') !== null), 'focus moves to the way on');

/* ---------- Watch, keyboard only: every step, every question ---------- */
pg = await fresh();
await pg.goto(U + 'watch.html?mute');
await pg.evaluate(() => { const v = document.getElementById('voice'); if (v) v.checked = false; });
const L = await pg.evaluate(() => LESSON.steps.map(s => s.ask ? { choices: !!s.ask.choices, ans: s.ask.ans, num: s.ask.num, expr: s.ask.expr } : null));
let answered = 0;
for (let i = 0; i < L.length; i++) {
  const a = L[i];
  if (a) {
    if (a.choices) { ok(await tabTo(pg, `.ask .choices button:nth-child(${a.ans + 1})`), `step ${i + 1}: keyboard reaches the choice`); await pg.keyboard.press('Enter'); }
    else { ok(await tabTo(pg, '.ask input'), `step ${i + 1}: keyboard reaches the answer box`); await pg.keyboard.type(a.expr || String(+a.num.toPrecision(5))); await pg.keyboard.press('Enter'); }
    await pg.waitForTimeout(200);
    const done = await pg.evaluate(() => !!document.querySelector('.ask .go:not([hidden])'));
    ok(done, `step ${i + 1}: answered, Continue shows`); if (done) answered++;
  }
  if (i < L.length - 1) { await pg.evaluate(() => document.activeElement && document.activeElement.blur()); await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(150); }
}
ok(answered === L.filter(Boolean).length, `every Watch question answered by keyboard (${answered} of ${L.filter(Boolean).length})`);
ok(await pg.evaluate(() => /step=14/.test(location.hash)), 'the Watch reaches its last step: ' + await pg.evaluate(() => location.hash));

ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/f1-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
