// Keyboard-only completion of m4: the Watch from step 1 to the end (every question answered by keys), then the unit page's
// design task. Only Tab, Enter, Space, typing and the sliders' keys; no mouse, no script focus.
//   node modules/05-turbomachinery/lessons/m4/test/keyboard.mjs [--width 390] [--built]
//   --built: the page learners get, units/m4.html (node tools/build-units.mjs m4), in place of the authored pages
import { serve, open, chromium, UNIT } from './serve.mjs';
const wi = process.argv.indexOf('--width'), W = wi > 0 ? +process.argv[wi + 1] : 1280;
const BUILT = process.argv.includes('--built'), PAGE = 'modules/05-turbomachinery/units/m4.html', WATCH = BUILT ? PAGE + '?mute=1#watch' : UNIT + 'watch.html?mute', HOME = BUILT ? PAGE + '?mute=1&do#do' : UNIT + 'index.html';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`;
let fails = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const browser = await chromium.launch({ headless: true, args: ['--mute-audio'] });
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
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('jet-course-skills') || '{}').done?.['m4.watch'] === true), 'Watch finished by keys: m4.watch recorded');
  ok(!errors.length, 'no Watch page errors ' + errors.join('; '));

  await page.goto(BASE + HOME); await page.waitForTimeout(400);
  ok(await tabTo(page, () => document.activeElement && document.activeElement.closest('#do') && document.activeElement.matches('button')), 'Tab reaches the first button of the design task');
  /* the unit page opens the task by itself, with the focus on its heading; the authored page has a button for it */
  if (await on(page, '#do .mount > button')) { await page.keyboard.press('Enter'); await page.waitForTimeout(200); } else ok(BUILT, 'the task is open without its button only on the unit page');
  ok(await on(page, '#do [data-p="0"]') && await page.getAttribute('#do [data-p="0"]', 'aria-disabled') === null, 'the task is open, the focus is on the first prediction, and nothing is chosen yet');
  await page.keyboard.press('Tab'); ok(await on(page, '#do [data-p="1"]'), 'Tab reaches the second prediction'); await page.keyboard.press('Space'); await page.waitForTimeout(200);
  for (const [k, v] of await page.evaluate(() => M4.hand.filter(h => h.v).map(h => [h.k, String(+h.v.toPrecision(4))]))) { ok(await on(page, `#dh-${k}`), `focus moves to the hand step ${k}`); await page.keyboard.type('0.0123'); await page.keyboard.press('Enter'); await page.waitForTimeout(120); ok(await on(page, `#dh-${k}`), 'after a miss the box keeps the focus, its text selected'); await page.keyboard.type(v); await page.keyboard.press('Enter'); await page.waitForTimeout(200); }
  ok(await on(page, '#do .hand .choices button[data-k="0"]'), 'focus moves to the question after the numbers'); await page.keyboard.press('Enter'); await page.waitForTimeout(120); ok(await on(page, '#do .hand .choices button[data-k="1"]'), 'after the wrong answer the other one has the focus'); await page.keyboard.press('Enter'); await page.waitForTimeout(250);
  ok(await on(page, '#dsl'), 'the model opens, and focus moves to its gas slider');
  const val = id => page.evaluate(id => +document.querySelector(id).value, id), v0 = await val('#dsl');
  await page.keyboard.press('PageUp'); ok(await val('#dsl') === v0 + 50, 'Page Up moves the gas by 50 K');
  await page.keyboard.press('PageDown'); await page.keyboard.press('ArrowRight'); ok(await val('#dsl') === v0 + 10, 'Page Down moves it back, and an arrow key moves 10 K');
  ok(await tabTo(page, () => document.activeElement.matches('#do button[data-s="dsl"][data-d="10"]'), null, 8), 'Tab reaches the button that adds 10 K'); await page.keyboard.press('Space'); ok(await val('#dsl') === v0 + 20, 'Space on it adds 10 K');
  /* the slider stands before its four buttons (tester round 1, finding 58): −50, −10, +10, so three steps back, and not one more */
  for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+Tab'); ok(await on(page, '#dsl'), 'Shift+Tab goes back past −10 and −50 to the gas slider');
  for (let k = await val('#dsl'); k < 1870; k += 10) await page.keyboard.press('ArrowRight');
  ok(await val('#dsl') === 1870 && /^1,870 kelvin: the compressor surges\./.test(await page.getAttribute('#dsl', 'aria-valuetext')), 'arrow keys move the gas slider to 1,870 K, and it says that the compressor surges');
  ok(await tabTo(page, () => document.activeElement.matches('#dsb'), null, 8), 'Tab reaches the bleed slider');
  await page.keyboard.press('PageUp'); ok(await val('#dsb') === 5, 'Page Up moves the bleed by 5 %');
  for (let k = await val('#dsb'); k < 12; k++) await page.keyboard.press('ArrowRight');
  ok(await val('#dsb') === 12 && /^12 percent: margin left [\d.]+ percent, enough; gas within its limit; spare power [\d.]+ percent\.$/.test(await page.getAttribute('#dsb', 'aria-valuetext')), 'arrow keys move the bleed to 12 %, and it says the bleed, both verdicts and the spare power');
  ok(await tabTo(page, () => document.activeElement.matches('#dap')), 'Tab reaches the answer box');
  await page.keyboard.type('1,870'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await on(page, '#do .whyq button'), 'focus moves to the explain question');
  await page.keyboard.press('Enter'); await page.waitForTimeout(150); ok(await on(page, '#do .fbw'), 'a wrong reason: focus moves to its feedback');
  await page.keyboard.press('Shift+Tab'); ok(await tabTo(page, () => document.activeElement.matches('#do .whyq button[data-k="1"]'), null, 60), 'the right reason is reachable by keys');
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => JetPractice.state().done['m4.design'] === true), 'design task passed by keys');
  ok(await on(page, '#do .fbw'), 'focus moves to the explanation'); await page.keyboard.press('Tab'); ok(await on(page, '#do .endcard a'), 'the next Tab reaches the way on');
  ok(!errors.length, 'no page errors ' + errors.join('; '));
} finally { await browser.close(); srv.close(); }
console.log(fails ? `m4 keyboard (${W}${BUILT ? ', built' : ''}): ${fails} of ${n} failed` : `m4 keyboard (${W}${BUILT ? ', built' : ''}): all ${n} passed`); process.exit(fails ? 1 : 0);
