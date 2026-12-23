// Keyboard-only completion of m2: the Watch from step 1 to the end (every question answered by keys), then the unit page's
// design task. Only Tab, Enter, Space, typing and the slider's keys; no mouse, no script focus.
//   node modules/05-turbomachinery/lessons/m2/test/keyboard.mjs [--width 390] [--built]
//   --built: the page learners get, units/m2.html (node tools/build-units.mjs m2), in place of the authored pages
import { serve, open, chromium, UNIT } from './serve.mjs';
const wi = process.argv.indexOf('--width'), W = wi > 0 ? +process.argv[wi + 1] : 1280;
const BUILT = process.argv.includes('--built'), PAGE = 'modules/05-turbomachinery/units/m2.html', WATCH = BUILT ? PAGE + '?mute=1#watch' : UNIT + 'watch.html?mute', HOME = BUILT ? PAGE + '?mute=1&do#do' : UNIT + 'index.html';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`;
let fails = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ headless: true });
const tabTo = async (page, test, arg, max = 80) => { for (let i = 0; i <= max; i++) { if (await page.evaluate(test, arg)) return true; await page.keyboard.press('Tab'); } return false; };
const on = (page, sel) => page.evaluate(s => document.activeElement.matches(s), sel);
try {
  const { page, errors } = await open(browser, BASE, WATCH, { width: W, height: W < 1024 ? 844 : 800 }); await page.waitForFunction(() => window.__lesson);
  const B = await page.evaluate(() => window.__lesson.B.map(b => b.ask ? { ans: b.ask.ans, num: b.ask.num, expr: b.ask.expr } : null));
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
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('jet-course-skills') || '{}').done?.['m2.watch'] === true), 'Watch finished by keys: m2.watch recorded');
  ok(!errors.length, 'no Watch page errors ' + errors.join('; '));

  await page.goto(BASE + HOME); await page.waitForTimeout(400);
  ok(await tabTo(page, () => document.activeElement && document.activeElement.closest('#do') && document.activeElement.matches('button')), 'Tab reaches "Open the design task"');
  await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await on(page, '#dpn'), 'focus lands in the first prediction box');
  await page.keyboard.type('2'); await page.keyboard.press('Tab'); ok(await on(page, '#dpr'), 'Tab goes to the radius');
  await page.keyboard.type('395'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  for (const [k, v] of await page.evaluate(() => M2.hand.map(h => [h.k, String(+h.v.toPrecision(4))]))) { ok(await on(page, `#dh-${k}`), `focus is in the hand work's box ${k}`); await page.keyboard.type(v); await page.keyboard.press('Enter'); await page.waitForTimeout(80); }
  await page.waitForTimeout(120); ok(await on(page, '#do .stg button[data-n="2"]'), 'focus moves to the stage count, at the predicted 2');
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Space'); ok(await page.evaluate(() => document.querySelector('#do .stg button[data-n="1"]').getAttribute('aria-pressed') === 'true'), 'Space chooses 1 stage'); await page.keyboard.press('Tab'); await page.keyboard.press('Space');
  ok(await page.evaluate(() => document.querySelector('#do .stg button[data-n="2"]').getAttribute('aria-pressed') === 'true'), 'Space chooses 2 stages');
  ok(await tabTo(page, () => document.activeElement.matches('#dsl'), null, 6), 'Tab reaches the slider');
  const target = await page.evaluate(() => M2.bestR), val = () => page.evaluate(() => +document.querySelector('#dsl').value), v0 = await val();
  await page.keyboard.press('PageDown'); ok(await val() === v0 - 10, 'Page Down moves 10 mm');
  for (let k = await val(); k !== target; k += Math.sign(target - k)) await page.keyboard.press(target > k ? 'ArrowRight' : 'ArrowLeft');
  ok(await val() === target, `arrow keys move the slider to ${target} mm`);
  ok(/2 stages, 383 mm: .*enough/.test(await page.getAttribute('#dsl', 'aria-valuetext')), 'the slider says the stages, the radius and the verdict');
  ok(await tabTo(page, () => document.activeElement.matches('#dan')), 'Tab reaches the answer boxes');
  await page.keyboard.type('2'); await page.keyboard.press('Tab'); await page.keyboard.type(String(target)); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await on(page, '#do .whyq button'), 'focus moves to the explain question');
  await page.keyboard.press('Enter'); await page.waitForTimeout(150); ok(await on(page, '#do .whyq button[data-k="1"]'), 'a wrong reason: focus moves to the next choice left (panel round 2, #18)');
  await page.keyboard.press('Tab'); ok(await on(page, '#do .whyq button[data-k="2"]'), 'Tab goes on to the last choice'); await page.keyboard.press('Shift+Tab'); ok(await on(page, '#do .whyq button[data-k="1"]'), 'and back');
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => JetPractice.state().done['m2.design'] === true), 'design task passed by keys');
  ok(await on(page, '#do .fbw'), 'focus moves to the explanation (design review round 2, N4)'); ok(await tabTo(page, () => document.activeElement.matches('#do .endcard a'), null, 4), 'Tab goes on from it to the way on');
  ok(!errors.length, 'no page errors ' + errors.join('; '));
} finally { await browser.close(); srv.close(); }
console.log(fails ? `m2 keyboard (${W}${BUILT ? ', built' : ''}): ${fails} of ${n} failed` : `m2 keyboard (${W}${BUILT ? ', built' : ''}): all ${n} passed`); process.exit(fails ? 1 : 0);
