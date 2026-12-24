// Keyboard-only completion of f3: the Watch from step 1 to the end (every question answered by keys), then the unit
// page: Review, one Practise problem and the design task. Only Tab, Shift+Tab, Enter, typing and the slider's arrow keys; no mouse, no script focus.
//   node modules/00-foundations/lessons/f3/test/keyboard.mjs [--width 390] [--built]
// --built: the same run on the page tools/build-units.mjs makes (built in memory), the one a learner opens
import { steps } from './do.mjs';
import { serve, open, chromium, UNIT } from './serve.mjs';
const wi = process.argv.indexOf('--width'), W = wi > 0 ? +process.argv[wi + 1] : 1280;
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ headless: true }), BUILT = process.argv.includes('--built');
let html = ''; if (BUILT) { const u = (await import('../../../../../tools/build-units.mjs')).buildUnit(UNIT.replace(/\/$/, '')); html = u.html || u; }
const PAGE = 'modules/00-foundations/units/f3.html', WATCH = BUILT ? PAGE + '?mute=1#watch' : UNIT + 'watch.html?mute', home = part => BASE + (BUILT ? `${PAGE}?mute=1#${part}` : UNIT + 'index.html');
if (BUILT) { const nc = browser.newContext.bind(browser); browser.newContext = async (...a) => { const c = await nc(...a); await c.route(u => u.pathname.endsWith(PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); return c; }; }
const goTo = async (page, part) => { await page.goto(home(part)); if (BUILT) await page.reload(); await page.waitForTimeout(600); };
const tabTo = async (page, test, arg, max = 80) => { for (let i = 0; i <= max; i++) { if (await page.evaluate(test, arg)) return true; await page.keyboard.press('Tab'); } return false; };
try {
  const { page, errors } = await open(browser, BASE, WATCH, { width: W, height: W < 1024 ? 844 : 800 }); await page.waitForFunction(() => window.__lesson);
  const B = await page.evaluate(() => window.__lesson.B.map(b => b.ask ? { guess: !!b.ask.guess, ans: b.ask.ans, num: b.ask.num, expr: b.ask.expr } : null));
  for (let i = 0; i < B.length; i++) {
    const a = B[i];
    if (a) {
      if (a.expr || a.num !== undefined) {
        ok(await tabTo(page, () => document.activeElement && document.activeElement.matches('.ask input')), `step ${i + 1}: Tab reaches the answer box`);
        await page.keyboard.type(a.expr ? a.expr : String(+a.num.toPrecision(4))); await page.keyboard.press('Enter');
      } else {
        ok(await tabTo(page, a => document.activeElement && document.activeElement.matches(`.ask .choices button[data-j="${a}"]`), a.ans), `step ${i + 1}: Tab reaches choice ${a.ans}`);
        await page.keyboard.press('Enter');
      }
      await page.waitForTimeout(300);
      ok(await page.evaluate(() => !!document.querySelector('.ask .go:not([hidden])')), `step ${i + 1}: answered by keys (Continue shows)`);
    }
    ok(await tabTo(page, () => document.activeElement && (document.activeElement.id === 'next' || document.activeElement.matches('.ask .go:not([hidden])'))), `step ${i + 1}: Tab reaches the way on`);
    await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  }
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('jet-course-skills') || '{}').done?.['f3.watch'] === true), 'Watch finished by keys: f3.watch recorded');
  ok(!errors.length, 'no Watch page errors ' + errors.join('; '));

  // Review, then the first Practise problem, by keys. The page names the problem on screen in window.__practice. The built page opens a part by itself.
  await goTo(page, 'check');
  const answer = async () => { const t = await page.evaluate(() => { const p = window.__practice.P; return p.expr || String(+(+p.ans).toPrecision(5)); }); await page.keyboard.type(t); await page.keyboard.press('Enter'); await page.waitForTimeout(250); };
  if (!BUILT) { ok(await tabTo(page, () => document.activeElement.matches('#check .mount button')), 'Tab reaches "Start the check"'); await page.keyboard.press('Enter'); await page.waitForTimeout(250); }
  for (let i = 0; i < 3; i++) { ok(await tabTo(page, () => document.activeElement.matches('#check .mount input:not(:disabled)')), `Review ${i + 1}: Tab reaches the answer box`); await answer();
    ok(await tabTo(page, () => document.activeElement.matches('#check .mount .go:not([hidden])')), `Review ${i + 1}: right, and Tab reaches the way on`); await page.keyboard.press('Enter'); await page.waitForTimeout(250); }
  ok(await page.evaluate(() => JetPractice.state().done['f3.check'] === true), 'Review done by keys');
  if (BUILT) await goTo(page, 'practise'); else { ok(await tabTo(page, () => document.activeElement.matches('#practise .mount button')), 'Tab reaches "Start practising"'); await page.keyboard.press('Enter'); await page.waitForTimeout(250); }
  ok(await tabTo(page, () => document.activeElement.matches('#practise .mount input:not(:disabled)')), 'Practise: Tab reaches the answer box'); await answer();
  ok(await page.evaluate(() => JetPractice.skill('f3.add').right === 1), 'Practise: the worked example answered by keys');

  // the design task, by keys
  await goTo(page, 'do');
  if (!await page.locator('#dpred').count()) { ok(await tabTo(page, () => document.activeElement && document.activeElement.closest('#do') && document.activeElement.matches('button')), 'Tab reaches "Open the design task"');
    await page.keyboard.press('Enter'); await page.waitForTimeout(200); } else ok(await tabTo(page, () => document.activeElement.matches('#dpred')), 'Tab reaches the prediction box');
  ok(await page.evaluate(() => document.activeElement.matches('#do form.predict input')), 'focus lands in the prediction box');
  await page.keyboard.type('90'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  for (const [i, h] of (await steps(page)).entries()) { ok(await page.evaluate(i => !!document.activeElement.closest('.hv')?.querySelector(`#dhf${i}`), i), `focus moves to step ${i + 1} by hand`); if (i === 5) { await page.keyboard.type('0.3'); await page.keyboard.press('Enter'); await page.waitForTimeout(100); ok(await page.evaluate(() => getSelection().toString() === '0.3' || document.activeElement.selectionEnd === 3 && document.activeElement.selectionStart === 0), 'after a try, the old text is selected: typing replaces it'); } await page.keyboard.type(String(+h.v.toPrecision(4))); await page.keyboard.press('Enter'); await page.waitForTimeout(200); }
  ok(await page.evaluate(() => document.activeElement.matches('#do input[type=range]')), 'focus moves to the slider');
  const target = await page.evaluate(() => F3.Q.ANS), cur = await page.evaluate(() => +document.querySelector('#do input[type=range]').value);
  for (let k = 0; k < Math.abs(target - cur); k++) await page.keyboard.press(target > cur ? 'ArrowRight' : 'ArrowLeft');
  ok(await page.evaluate(t => +document.querySelector('#do input[type=range]').value === t, target), `arrow keys move the slider to ${target}°`);
  ok(await tabTo(page, () => document.activeElement.matches('#do form.final input')), 'Tab reaches the answer box');
  await page.keyboard.type(String(target)); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.activeElement.matches('#do .whyq button')), 'focus moves to the explain question');
  ok(await tabTo(page, () => document.activeElement.matches('#do .whyq button[data-k="1"]'), null, 6), 'the right reason is reachable by keys');
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => JetPractice.state().done['f3.design'] === true), 'design task passed by keys');
  ok(await page.evaluate(() => { const e = document.activeElement, b = e.getBoundingClientRect(); return e.matches('#do .whyq .fbw') && b.top >= 0 && b.bottom <= innerHeight; }), 'focus moves to the reply, on screen');
  await page.keyboard.press('Tab'); ok(await page.evaluate(() => document.activeElement.matches('#do .endcard a')), 'one Tab from the reply reaches the way on');
} finally { await browser.close(); srv.close(); }
console.log(fails ? `keyboard: ${fails} failed` : 'keyboard: all passed'); process.exit(fails ? 1 : 0);
