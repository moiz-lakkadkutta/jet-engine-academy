// Keyboard-only completion of c4: the Watch from step 1 to the end (every question answered by keys), then the unit
// page's design task. Only Tab, Shift+Tab, Enter, typing and the slider's arrow keys; no mouse, no script focus.
//   node modules/03-cycle-and-performance/lessons/c4/test/keyboard.mjs [--width 390]
import { serve, open, chromium, UNIT } from './serve.mjs';
const wi = process.argv.indexOf('--width'), W = wi > 0 ? +process.argv[wi + 1] : 1280;
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ headless: true });
const tabTo = async (page, test, arg, max = 80) => { for (let i = 0; i <= max; i++) { if (await page.evaluate(test, arg)) return true; await page.keyboard.press('Tab'); } return false; };
try {
  const { page, errors } = await open(browser, BASE, UNIT + 'watch.html?mute', { width: W, height: W < 1024 ? 844 : 800 }); await page.waitForFunction(() => window.__lesson);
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
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('jet-course-skills') || '{}').done?.['c4.watch'] === true), 'Watch finished by keys: c4.watch recorded');
  ok(!errors.length, 'no Watch page errors ' + errors.join('; '));

  // the design task, by keys
  await page.goto(BASE + UNIT + 'index.html'); await page.waitForTimeout(400);
  ok(await tabTo(page, () => document.activeElement && document.activeElement.closest('#do') && document.activeElement.matches('button')), 'Tab reaches "Open the design task"');
  await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => document.activeElement.matches('#do form.predict input')), 'focus lands in the prediction box');
  await page.keyboard.type('95'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  const hand = await page.evaluate(() => [1000 * C4.F / 95, C4.cLim, 100 * C4.pLim, C4.xLim]);
  for (let i = 0; i < 4; i++) { ok(await page.evaluate(i => document.activeElement.id === 'dhand' + i, i), `focus lands in hand check ${i + 1}`); await page.keyboard.type(String(i === 1 ? Math.floor(hand[i] * 100) / 100 : i === 2 ? Math.ceil(hand[i] * 100) / 100 : +hand[i].toPrecision(4))); await page.keyboard.press('Enter'); await page.waitForTimeout(200); }
  ok(await page.evaluate(() => document.activeElement.matches('#do input[type=range]')), 'focus moves to the slider');
  const target = await page.evaluate(() => C4.ANS), cur = await page.evaluate(() => +document.querySelector('#do input[type=range]').value);
  for (let k = 0; k < Math.abs(target - cur); k++) await page.keyboard.press(target > cur ? 'ArrowRight' : 'ArrowLeft');
  ok(await page.evaluate(t => +document.querySelector('#do input[type=range]').value === t, target), `arrow keys move the slider to ${target} `);
  ok(await tabTo(page, () => document.activeElement.matches('#do form.final input')), 'Tab reaches the answer box');
  await page.keyboard.type(String(target)); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.activeElement.matches('#do .whyq textarea')), 'focus moves to the box for the learner’s own words'); await page.keyboard.type('A bigger fan.'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => document.activeElement.matches('#do .whyq button')), 'focus moves to the explain question');
  ok(await tabTo(page, () => document.activeElement.matches('#do .whyq button[data-k="1"]'), null, 6), 'the right reason is reachable by keys');
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => JetPractice.state().done['c4.design'] === true), 'design task passed by keys');
  ok(await page.evaluate(() => document.activeElement.matches('#do .endcard a')), 'focus moves to the way on');
} finally { await browser.close(); srv.close(); }
console.log(fails ? `keyboard: ${fails} failed` : 'keyboard: all passed'); process.exit(fails ? 1 : 0);
