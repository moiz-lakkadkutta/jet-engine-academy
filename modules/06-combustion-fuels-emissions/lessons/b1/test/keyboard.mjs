// Keyboard-only completion of b1: the Watch from step 1 to the end (every question answered by keys), then the unit
// page's design task. Only Tab, Shift+Tab, Enter, typing and the slider's arrow keys; no mouse, no script focus.
// Then two faults are planted, one in each half, and must be seen (--own leaves them out).
//   node modules/06-combustion-fuels-emissions/lessons/b1/test/keyboard.mjs [--width 390] [--own]
import { serve, UNIT } from './serve.mjs'; import { launch, openPage, planted } from './built.mjs';
const wi = process.argv.indexOf('--width'), W = wi > 0 ? +process.argv[wi + 1] : 1280;
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, browser = await launch();
const tabTo = async (page, test, arg, max = 80) => { for (let i = 0; i <= max; i++) { if (await page.evaluate(test, arg)) return true; await page.keyboard.press('Tab'); } return false; };
const watch = async (ok, fault, steps = 99) => {
  const { page, ctx, errors } = await openPage(browser, BASE, UNIT + 'watch.html?mute', { width: W, height: W < 1024 ? 844 : 800, fault }); await page.waitForFunction(() => window.__lesson);
  const B = await page.evaluate(() => window.__lesson.B.map(b => b.ask ? { ans: b.ask.ans, num: b.ask.num, expr: b.ask.expr } : null));
  for (let i = 0; i < Math.min(B.length, steps); i++) {
    const a = B[i];
    if (a) {
      if (a.expr || a.num !== undefined) {
        /* on a wide screen the page puts the focus in the box itself, so one that Tab passes by would not be seen: go on with Tab, come back with Shift+Tab */
        const inBox = () => document.activeElement && document.activeElement.matches('.ask input'), there = await tabTo(page, inBox); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); ok(there && await page.evaluate(inBox), `step ${i + 1}: Tab reaches the answer box`);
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
  if (steps > 90) ok(await page.evaluate(() => JSON.parse(localStorage.getItem('jet-course-skills') || '{}').done?.['b1.watch'] === true), 'Watch finished by keys: b1.watch recorded');
  ok(!errors.length, 'no Watch page errors ' + errors.join('; ')); await ctx.close(); };
const task = async (ok, fault) => {   // the design task, by keys
  const { page, ctx, errors } = await openPage(browser, BASE, UNIT + 'index.html', { width: W, height: W < 1024 ? 844 : 800, fault }); await page.waitForTimeout(400);
  ok(await tabTo(page, () => document.activeElement && document.activeElement.closest('#do') && document.activeElement.matches('button')), 'Tab reaches "Open the design task"');
  await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => document.activeElement.matches('#do form.predict input')), 'focus lands in the prediction box');
  await page.keyboard.type('50'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  const hand = await page.evaluate(() => [B1.TO.need, B1.TO.phi, B1.front(B1.A.FRONT0)]);
  for (let i = 0; i < hand.length; i++) { ok(await page.evaluate(i => document.activeElement.id === 'dhand' + i, i), `focus lands in hand check ${i + 1}`); await page.keyboard.type(String(+hand[i].toPrecision(3))); await page.keyboard.press('Enter'); await page.waitForTimeout(200); }
  ok(await page.evaluate(() => document.activeElement.matches('#do input[type=range]')), 'focus moves to the slider');
  const target = await page.evaluate(() => B1.ANS), cur = await page.evaluate(() => +document.querySelector('#do input[type=range]').value); ok(cur === 50, 'the slider stands on the prediction: ' + cur);
  for (let k = 0; k < Math.abs(target - cur); k++) await page.keyboard.press(target > cur ? 'ArrowRight' : 'ArrowLeft');
  ok(await page.evaluate(t => +document.querySelector('#do input[type=range]').value === t && /✓ no smoke/.test(document.querySelector('#do .live').textContent), target), `arrow keys move the slider to ${target}, and the smoke is gone`);
  ok(await tabTo(page, () => document.activeElement.matches('#do form.final input')), 'Tab reaches the answer box');
  await page.keyboard.type(String(target)); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.activeElement.matches('#do .whyq textarea')), 'focus moves to the box for the learner’s own words'); await page.keyboard.type('It must light again.'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => document.activeElement.matches('#do .whyq button')), 'focus moves to the explain question');
  ok(await tabTo(page, () => document.activeElement.matches('#do .whyq button[data-k="2"]'), null, 6), 'the right reason is reachable by keys');
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => JetPractice.state().done['b1.design'] === true), 'design task passed by keys');
  ok(await page.evaluate(() => document.activeElement.matches('#do .endcard a')), 'focus moves to the way on'); ok(!errors.length, 'no page errors ' + errors.join('; ')); await ctx.close(); };
let fails = 0; const say = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
try { await watch(say); await task(say);
  if (!process.argv.includes('--own')) fails += await planted([['an answer box that Tab passes by', ['kit/lesson/player.js', '<input id="numIn" inputmode="decimal"', '<input id="numIn" tabindex="-1" inputmode="decimal"'], /Tab reaches the answer box/, watch], ['the focus left behind when the model opens', [UNIT + 'do.js', 'set(Math.round(pred)); rng.focus({ preventScroll: true });', 'set(Math.round(pred));'], /focus moves to the slider/, task]], async (f, part) => { const bad = []; await part((c, m) => { if (!c) bad.push(m); }, f, 2); return bad; });
} finally { await browser.close(); srv.close(); }
console.log(fails ? `keyboard: ${fails} failed` : 'keyboard: all passed'); process.exit(fails ? 1 : 0);
