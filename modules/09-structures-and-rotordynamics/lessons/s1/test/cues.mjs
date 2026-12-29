// s1 Watch in a browser (the m1 cue and layout checks of kit/lesson/test/cues.mjs, adapted to s1's steps):
//   node modules/09-structures-and-rotordynamics/lessons/s1/test/cues.mjs
// (a) every data-at part of every step's own picture is hidden before its sentence and shown at it (?mute paces the captions);
// (l) every question step at 1280×800 shows the picture, board and question above the bar, and at 390 the question heading;
// (m) every picture text is at least 14 px at 390 px; (p) Tab from the question reaches the answer; no page errors.
// (b) step 1: the airliner is not there until the guess is given. Last, a fault is planted for each of a, b (two), l, m and p; each must be seen.
import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, W = UNIT + 'watch.html?mute';
let pass = 0, fail = 0, only = '', plant = null, bad = []; const ok = (n, c, info = '') => { if (plant) { if (!c) bad.push(n); } else if (c) pass++; else { fail++; console.log(`FAIL ${n}${info ? ': ' + info : ''}`); } }, on = k => !only || only === k;
const browser = await chromium.launch({ headless: true });
const sentence = (page, n) => page.waitForFunction(n => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')) === n, n, { timeout: 20000 });
/* on to step n; an unanswered question keeps Next on itself, so after a question the step is opened by the player */
const fwd = (page, n) => asked.has(n - 1) ? page.evaluate(i => window.__lesson.go(i), n - 1) : page.click('#next'); const asked = new Set();
const run = async () => { asked.clear();
  /* (a) per step whose picture is new: play, and at each sentence the parts cued up to it are in, the later ones out */
  if (on('a')) { const { page, ctx } = await open(browser, BASE, W, { plant }); await page.waitForFunction(() => window.__lesson);
    const B = await page.evaluate(() => window.__lesson.B.map((b, i, a) => ({ n: window.LP.sentences(b.say).length, fresh: !!b.pic && !(i > 0 && a[i - 1].pic === b.pic), cues: [...(b.pic || '').matchAll(/data-at="(\d+)"/g)].map(m => +m[1]) })));
    await ctx.close();
    await Promise.all(B.map(async (b, i) => {   // each step on its own page, side by side: the captions are paced in real time
      if (!b.fresh || !b.cues.length) return;
      const { page, ctx, errors } = await open(browser, BASE, W, { plant }); await page.waitForFunction(() => window.__lesson);
      await page.evaluate(i => window.__lesson.go(i), i); await page.waitForTimeout(900);
      const tap = await page.evaluate(i => LESSON.steps[i].find ? LESSON.steps[i].ask.ans : -1, i); if (tap >= 0) await page.click(`.ask .choices button[data-j="${tap}"]`); else await page.click('#play');   // a line that answers a tap is said after the tap
      for (let s = 0; s < B[i].n; s++) {
        await sentence(page, s);
        const st = await page.$$eval('.pic svg [data-at]', els => els.map(e => [+e.dataset.at, e.classList.contains('at')]));
        const wrong = st.filter(([at, on]) => (at <= s) !== on);
        ok(`a: step ${i + 1} sentence ${s}: parts cued up to it shown, later ones hidden`, !wrong.length, JSON.stringify(wrong));
      }
      await page.click('#play');   // pause
      ok(`a: step ${i + 1} paused: every part shows`, await page.$$eval('.pic [data-at]', a => a.every(e => e.classList.contains('at'))));
      ok(`a: step ${i + 1}: no page errors`, !errors.length, errors.join('; ')); await ctx.close();
    })); }

  /* (b) step 1: the hanging mass is a question mark until the guess is given, then an airliner. (c4's check here was of its tanks, which s1 does not have) */
  if (on('b')) { const { page, ctx } = await open(browser, BASE, W, { plant }); await page.waitForFunction(() => window.__lesson); await page.evaluate(() => window.__lesson.go(0)); await page.waitForTimeout(900); const at = () => page.evaluate(() => [/^\?$/, /about 80 t/].map(says => [...document.querySelectorAll('.pic svg text')].some(e => { if (!says.test(e.textContent.trim())) return false; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || +c.opacity <= .5) return false; }   /* by its words, not its class; and checkVisibility() calls an SVG group with display: none visible */
      return getComputedStyle(e).visibility === 'visible'; })));
    const t0 = await at(); await page.click('.ask .choices button[data-j="0"]'); await page.waitForTimeout(1600); const t1 = await at(); ok('b: step 1: a question mark before the guess', t0[0] && !t0[1], JSON.stringify(t0)); ok('b: step 1: the airliner after it', !t1[0] && t1[1], JSON.stringify(t1)); await ctx.close(); }

  /* (l) question steps */
  const asks = await (async () => { const { page, ctx } = await open(browser, BASE, W, { plant }); await page.waitForFunction(() => window.__lesson); const a = await page.evaluate(() => window.__lesson.B.map((b, i) => b.ask ? i + 1 : 0).filter(Boolean)); await ctx.close(); a.forEach(n => asked.add(n)); return a; })();
  const onScreen = page => page.evaluate(() => {
    const bar = document.querySelector('.controls').getBoundingClientRect().top, bad = [];
    const box = (sel, name) => { const e = document.querySelector(sel); if (!e || e.closest('[hidden], .off')) return; const r = e.getBoundingClientRect();
      if (r.top < -0.5 || r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom > bar + 0.5) bad.push(`${name} ${[r.left, r.top, r.right, r.bottom].map(Math.round)} (bar ${Math.round(bar)})`); };
    box('.pic svg', 'picture'); box('#eq', 'board'); box('.ask', 'question'); return bad; });
  if (on('l')) await Promise.all(asks.map(async n => {
    for (const how of ['next', 'open']) {
      const { page, ctx } = await open(browser, BASE, W.replace('?mute', `?mute#step=${how === 'next' ? n - 1 : n}`), { height: 800, plant }); await page.waitForFunction(() => window.__lesson);
      if (how === 'next') await fwd(page, n);
      await page.waitForTimeout(1200);
      const bad = await onScreen(page);
      ok(`l: step ${n} at 1280×800 (${how}): picture, board and question on screen`, bad.length === 0, bad.join('; '));
      await ctx.close();
      const ph = await open(browser, BASE, W.replace('?mute', `?mute#step=${how === 'next' ? n - 1 : n}`), { width: 390, height: 844, plant }); await ph.page.waitForFunction(() => window.__lesson);
      if (how === 'next') await fwd(ph.page, n);
      await ph.page.waitForTimeout(1200);
      const q = await ph.page.evaluate(() => { const r = document.querySelector('.ask h2').getBoundingClientRect(), bar = document.querySelector('.controls').getBoundingClientRect().top; return r.top >= 0 && r.bottom <= bar ? '' : `heading ${Math.round(r.top)}-${Math.round(r.bottom)}, bar ${Math.round(bar)}`; });
      ok(`l: step ${n} at 390 (${how}): the question heading on screen`, !q, q);
      const seen = await ph.page.evaluate(() => { const r = document.querySelector('.pic svg').getBoundingClientRect(), bar = document.querySelector('.controls').getBoundingClientRect().top; return (Math.min(r.bottom, bar) - Math.max(r.top, 0)) / r.height; });
      if (how === 'open') ok(`l: step ${n} at 390 (open): the whole picture on screen above the question`, seen > 0.99, seen.toFixed(2));
      else console.log(`REPORT l: step ${n} at 390 (next): ${Math.round(seen * 100)} % of the picture on screen`);
      await ph.ctx.close();
    }
  }));

  /* (m) picture text at 390 px */
  if (on('m')) { const { page, ctx } = await open(browser, BASE, W, { width: 390, height: 844, plant }); await page.waitForFunction(() => window.__lesson);
    const n = await page.evaluate(() => window.__lesson.B.length), small = [];
    for (let i = 1; i <= n; i++) {
      await page.evaluate(i => window.__lesson.go(i - 1), i); await page.waitForTimeout(1100);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 1) small.push(`step ${i}: the page is ${wide} px wider than the screen`);
      small.push(...(await page.$$eval('.pic svg text', (ts, i) => ts.filter(t => t.textContent.trim() && t.getBBox().width > 0).map(t => { const m = t.getScreenCTM(), px = parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b); return px < 14 ? `step ${i} "${t.textContent.trim().slice(0, 24)}" ${px.toFixed(1)} px` : null; }).filter(Boolean), i)));
    }
    ok('m: every s1 picture text is at least 14 px at 390 px, and no step is wider than the screen', !small.length, small.join('; '));
    await ctx.close(); }

  /* (p) keyboard: Tab from the question reaches the answer (the guess, the questions with choices, the formula and a number step) */
  if (on('p')) for (const [n, w] of [[1, 390], [3, 390], [5, 1280], [6, 390], [8, 390], [12, 1280]]) {
    const { page, ctx } = await open(browser, BASE, W.replace('?mute', `?mute#step=${Math.max(1, n - 1)}`), { width: w, height: w < 1024 ? 844 : 800, plant }); await page.waitForFunction(() => window.__lesson);
    if (n > 1) await fwd(page, n); await page.waitForTimeout(1200); await page.focus('#askq');
    const seq = [];
    for (let i = 0; i < 2; i++) { await page.keyboard.press('Tab'); seq.push(await page.evaluate(() => { const e = document.activeElement; return e.id === 'numIn' ? 'input' : e.matches('.ask form button[type=submit]') ? 'check' : e.matches('.ask .choices button') ? 'choice' + e.dataset.j : e.matches('.ask input') ? 'input' : e.id || e.tagName; })); }
    ok(`p: step ${n} at ${w}: Tab from the question reaches the answer`, [1, 5, 8].includes(n) ? seq.join() === 'choice0,choice1' : seq[0] === 'input', seq.join());
    await ctx.close(); }
};
try { await run();
  const P = [['a', 'every part comes one sentence early', { file: 'kit/lesson/player.js', a: '!(now || +el.dataset.at <= on)', z: '!(now || +el.dataset.at <= on + 1)' }, /^a: step/], ['b', 'the airliner is there before the guess', { file: 'pics/common.js', a: 'q1 = h => `<g class="q1">${h}</g>`', z: 'q1 = h => `<g class="q9">${h}</g>`' }, /^b: .*question mark before/], ['b', 'the question mark stays after the guess', { file: 'kit/lesson/pics.js', a: '${DONE} .${ASKED}{display:none}', z: '' }, /^b: .*airliner after it/], ['l', 'a picture twice as high', { file: 'pics/common.js', a: 'viewBox="0 0 ${w} ${h}" role="img"', z: 'style="min-height:900px" viewBox="0 0 ${w} ${h}" role="img"' }, /^l:/], ['m', 'small words in the pictures', { file: 'pics/common.js', a: 'svg.s1.s1 text{font:22px', z: 'svg.s1.s1 text{font:13px' }, /^m:/], ['p', 'the choices cannot be reached by Tab', { file: 'kit/lesson/player.js', a: "const first = st.done && st.fb ? go", z: "askEl.querySelectorAll('.choices button').forEach(x => { x.tabIndex = -1; }); const first = st.done && st.fb ? go" }, /^p:/]];
  for (const [part, what, f, says] of P) { only = part; plant = f; bad = []; await run().catch(e => bad.push(`${part}: ${e.message.split('\n')[0]}`)); plant = null; const s = bad.some(m => says.test(m)); if (s) pass++; else fail++; console.log(`${s ? 'ok  ' : 'FAIL'} planted (${part}): ${what}: ${s ? 'seen' : 'not seen'}${bad[0] ? ` (${bad[0]})` : ''}`); }
} finally { await browser.close(); srv.close(); }
console.log(`s1 cues: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
