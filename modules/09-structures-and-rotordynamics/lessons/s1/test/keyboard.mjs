// Keyboard-only completion of s1: the Watch from step 1 to the end (every question answered by keys), then the unit
// page's design task. Only Tab, Shift+Tab, Enter, typing and the slider's arrow keys; no mouse, no script focus.
// Last, three faults are planted, each in the part it belongs to, and the walk must stop at each.
//   node modules/09-structures-and-rotordynamics/lessons/s1/test/keyboard.mjs [--width 390]
import { serve, open, chromium, UNIT } from './serve.mjs';
const wi = process.argv.indexOf('--width'), W = wi > 0 ? +process.argv[wi + 1] : 1280;
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`;
let fails = 0, passes = 0, bad = null; const ok = (c, m) => { if (bad) { if (!c) bad.push(m); return; } console.log((c ? 'ok   ' : 'FAIL ') + m); c ? passes++ : fails++; };
const browser = await chromium.launch({ headless: true });
const tabTo = async (page, test, arg, max = 80) => { for (let i = 0; i <= max; i++) { if (await page.evaluate(test, arg)) return true; await page.keyboard.press('Tab'); } return false; };
const size = { width: W, height: W < 1024 ? 844 : 800 };
const watch = async (plant, upTo = 99) => { const { page, errors, ctx } = await open(browser, BASE, UNIT + 'watch.html?mute', { ...size, plant }); await page.waitForFunction(() => window.__lesson);
  const B = await page.evaluate(() => window.__lesson.B.map(b => b.ask ? { guess: !!b.ask.guess, ans: b.ask.ans, num: b.ask.num, expr: b.ask.expr } : null));
  for (let i = 0; i < Math.min(B.length, upTo); i++) {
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
  if (upTo > B.length) ok(await page.evaluate(() => JSON.parse(localStorage.getItem('jet-course-skills') || '{}').done?.['s1.watch'] === true), 'Watch finished by keys: s1.watch recorded');
  ok(!errors.length, 'no Watch page errors ' + errors.join('; '));
 await ctx.close(); };

/* the design task, by keys */
const design = async plant => { const { page, errors, ctx } = await open(browser, BASE, UNIT + 'index.html', { ...size, plant }); await page.waitForTimeout(600); const here = (q, arg) => page.evaluate(([q, a]) => !!document.activeElement && document.activeElement.matches(q), [q, arg]);
  ok(await tabTo(page, () => document.activeElement && document.activeElement.closest('#do') && document.activeElement.matches('button')), 'Tab reaches "Open the design task"');
  await page.keyboard.press('Enter'); await page.waitForTimeout(200); ok(await here('#do form.predict input'), 'focus lands in the prediction box');
  await page.keyboard.type('60'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  const V = await page.evaluate(() => { const o = S1.task(S1.ANS); return { hand: [S1.ti, S1.A.LIMIT / (2 * S1.ti)], proof: [o.F / 1000, o.s2, S1.N * o.F / 1000 / (2 * Math.PI)], ans: S1.ANS }; });
  for (let i = 0; i < 2; i++) { ok(await here('#dhand' + i), `focus lands in hand check ${i + 1}`); await page.keyboard.type(String(+V.hand[i].toPrecision(4))); await page.keyboard.press('Enter'); await page.waitForTimeout(200); }
  ok(await here('#do input[type=range]'), 'focus moves to the slider'); const cur = await page.evaluate(() => +document.querySelector('#do input[type=range]').value); ok(cur === 60, `the slider starts at the prediction (${cur})`);
  for (let k = 0; k < Math.abs(V.ans - cur); k++) await page.keyboard.press(V.ans > cur ? 'ArrowRight' : 'ArrowLeft');
  ok(await page.evaluate(t => +document.querySelector('#do input[type=range]').value === t, V.ans), `arrow keys move the slider to ${V.ans}`);
  ok(await tabTo(page, () => document.activeElement.matches('#do form.final input')), 'Tab reaches the answer box'); await page.keyboard.type(String(V.ans)); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  for (let i = 0; i < 3; i++) { ok(await here('#dproof' + i), `focus lands in proof step ${i + 1}`); await page.keyboard.type(i === 1 ? V.proof[1].toFixed(1) : Math.round(V.proof[i]).toLocaleString('en-GB')); await page.keyboard.press('Enter'); await page.waitForTimeout(300); }
  ok(await here('#do .whyq textarea'), 'focus moves to the box for the learner’s own words'); await page.keyboard.type('Less mass far out.'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await here('#do .whyq button'), 'focus moves to the explain question'); ok(await tabTo(page, () => document.activeElement.matches('#do .whyq button[data-k="1"]'), null, 6), 'the right reason is reachable by keys');
  await page.keyboard.press('Enter'); await page.waitForTimeout(300); ok(await page.evaluate(() => JetPractice.state().done['s1.design'] === true), 'design task passed by keys'); ok(await here('#do .endcard a'), 'focus moves to the way on'); ok(!errors.length, 'no unit page errors ' + errors.join('; ')); await ctx.close(); };
let seen = 0; const P = [['a question’s choices cannot be reached by Tab', p => watch(p, 1), { file: 'kit/lesson/player.js', a: "const first = st.done && st.fb ? go", z: "askEl.querySelectorAll('.choices button').forEach(x => { x.tabIndex = -1; }); const first = st.done && st.fb ? go" }, /Tab reaches choice/], ['the focus stays behind at the proof', design, { file: 's1/do.js', a: "const inp = fm.querySelector('input');", z: "const inp = fm.querySelector('input'); if (proof) inp.focus = () => {};" }, /proof step 1/], ['1,194 is read as 1.194', design, { file: 's1/do.js', a: 'v = read(raw, s.ans);', z: 'v = read(raw);' }, /proof step 2/]];
try { await watch(); await design(); for (const [what, go, plant, says] of P) { bad = []; await go(plant).catch(e => bad.push(e.message.split('\n')[0])); const s = bad.some(m => says.test(m)); if (s) seen++; const b0 = bad[0]; bad = null; console.log(`${s ? 'ok  ' : 'FAIL'} planted: ${what}: ${s ? 'seen' : `not seen (${b0 || 'nothing said'})`}`); }
} finally { await browser.close(); srv.close(); }
console.log(`s1 keyboard at ${W}: ${passes} passed, ${fails} failed; ${seen} of ${P.length} planted faults seen`); process.exit(fails || seen < P.length ? 1 : 0);
