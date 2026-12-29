// t4 Watch in a browser (the m1 cue and layout checks of kit/lesson/test/cues.mjs, adapted to t4's steps):
//   node modules/02-thermofluids/lessons/t4/test/cues.mjs
// (a) every data-at part of every step's own picture is hidden before its sentence and shown at it (?mute paces the captions);
// (l) every question step at 1280×800 shows the picture, board and question above the bar, and at 390 the question heading;
// (m) every picture text is at least 14 px at 390 px; (p) Tab from the question reaches the answer; no page errors.
import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, W = UNIT + 'watch.html?mute';
let pass = 0, fail = 0; const ok = (n, c, info = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${n}${info ? ': ' + info : ''}`); } };
const browser = await chromium.launch({ headless: true });
const sentence = (page, n) => page.waitForFunction(n => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')) === n, n, { timeout: 20000 });
/* on to step n; an unanswered question keeps Next on itself, so after a question the step is opened by the player */
const fwd = (page, n) => asked.has(n - 1) ? page.evaluate(i => window.__lesson.go(i), n - 1) : page.click('#next'); const asked = new Set();
try {
  /* (a) per step whose picture is new: play, and at each sentence the parts cued up to it are in, the later ones out */
  { const { page, ctx } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson);
    const B = await page.evaluate(() => window.__lesson.B.map((b, i, a) => ({ n: window.LP.sentences(b.say).length, fresh: !!b.pic && !(i > 0 && a[i - 1].pic === b.pic), cues: [...(b.pic || '').matchAll(/data-at="(\d+)"/g)].map(m => +m[1]) })));
    await ctx.close();
    await Promise.all(B.map(async (b, i) => {   // each step on its own page, side by side: the captions are paced in real time
      if (!b.fresh || !b.cues.length) return;
      const { page, ctx, errors } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson);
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

  /* (b) step 6: the sum is one length. The two bars of each place, pressure and ½ρV², are equally long together, in the tall and the short drawing, and the fast place has less pressure */
  for (const [w, h] of [[1280, 800], [375, 667]]) { const { page, ctx } = await open(browser, BASE, W, { width: w, height: h }); await page.waitForFunction(() => window.__lesson); await page.evaluate(() => window.__lesson.go(5)); await page.waitForTimeout(500);
    const r = await page.evaluate(() => { const b = q => [...document.querySelectorAll('.pic svg rect.' + q)].filter(e => e.getClientRects().length).map(e => e.getBBox()).map(b => Math.max(b.width, b.height) === b.height && b.height > 13 || b.width === 52 ? b.height : b.width); return [b('bar'), b('bar2')]; });
    ok(`b: step 6 at ${w}: two places, each with pressure and ½ρV²`, r[0].length === 2 && r[1].length === 2, JSON.stringify(r)); ok(`b: step 6 at ${w}: the same sum, less pressure where it is fast`, Math.abs(r[0][0] + r[1][0] - r[0][1] - r[1][1]) < .5 && r[0][1] < r[0][0], JSON.stringify(r)); await ctx.close(); }
  /* (c) step 11: the arrow is as long as the difference of the two bars */
  { const { page, ctx } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson); await page.evaluate(() => window.__lesson.go(10)); await page.waitForTimeout(500); const b = await page.$$eval('.pic svg rect.bar', a => a.map(e => +e.getAttribute('height'))); const y = await page.$$eval('.pic svg rect.bar', a => a.map(e => +e.getAttribute('y')));
    ok('c: step 11: two bars on one base, the fall is their difference', b.length === 2 && y[0] + b[0] === y[1] + b[1] && y[1] - y[0] === b[0] - b[1] && b[0] > b[1], JSON.stringify([y, b])); await ctx.close(); }

  /* (l) question steps */
  const asks = await (async () => { const { page, ctx } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson); const a = await page.evaluate(() => window.__lesson.B.map((b, i) => b.ask ? i + 1 : 0).filter(Boolean)); await ctx.close(); a.forEach(n => asked.add(n)); return a; })();
  const onScreen = page => page.evaluate(() => {
    const bar = document.querySelector('.controls').getBoundingClientRect().top, bad = [];
    const box = (sel, name) => { const e = document.querySelector(sel); if (!e || e.closest('[hidden], .off')) return; const r = e.getBoundingClientRect();
      if (r.top < -0.5 || r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom > bar + 0.5) bad.push(`${name} ${[r.left, r.top, r.right, r.bottom].map(Math.round)} (bar ${Math.round(bar)})`); };
    box('.pic svg', 'picture'); box('#eq', 'board'); box('.ask', 'question'); return bad; });
  await Promise.all(asks.map(async n => {
    for (const how of ['next', 'open']) {
      const { page, ctx } = await open(browser, BASE, W.replace('?mute', `?mute#step=${how === 'next' ? n - 1 : n}`), { height: 800 }); await page.waitForFunction(() => window.__lesson);
      if (how === 'next') await fwd(page, n);
      await page.waitForTimeout(1200);
      const bad = await onScreen(page);
      ok(`l: step ${n} at 1280×800 (${how}): picture, board and question on screen`, bad.length === 0, bad.join('; '));
      await ctx.close();
      const ph = await open(browser, BASE, W.replace('?mute', `?mute#step=${how === 'next' ? n - 1 : n}`), { width: 390, height: 844 }); await ph.page.waitForFunction(() => window.__lesson);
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
  { const { page, ctx } = await open(browser, BASE, W, { width: 390, height: 844 }); await page.waitForFunction(() => window.__lesson);
    const n = await page.evaluate(() => window.__lesson.B.length), small = [];
    for (let i = 1; i <= n; i++) {
      await page.evaluate(i => window.__lesson.go(i - 1), i); await page.waitForTimeout(1100);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 1) small.push(`step ${i}: the page is ${wide} px wider than the screen`);
      small.push(...(await page.$$eval('.pic svg text', (ts, i) => ts.filter(t => t.textContent.trim() && t.getBBox().width > 0).map(t => { const m = t.getScreenCTM(), px = parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b); return px < 14 ? `step ${i} "${t.textContent.trim().slice(0, 24)}" ${px.toFixed(1)} px` : null; }).filter(Boolean), i)));
    }
    ok('m: every t4 picture text is at least 14 px at 390 px, and no step is wider than the screen', !small.length, small.join('; '));
    await ctx.close(); }

  /* (p) keyboard: Tab from the question reaches the answer (the guess, a number and the formula) */
  for (const [n, w] of [[2, 390], [5, 390], [7, 1280], [8, 390], [11, 1280]]) {
    const { page, ctx } = await open(browser, BASE, W.replace('?mute', `?mute#step=${n - 1}`), { width: w, height: w < 1024 ? 844 : 800 }); await page.waitForFunction(() => window.__lesson);
    await fwd(page, n); await page.waitForTimeout(1200); await page.focus('#askq');
    const seq = [];
    for (let i = 0; i < 2; i++) { await page.keyboard.press('Tab'); seq.push(await page.evaluate(() => { const e = document.activeElement; return e.id === 'numIn' ? 'input' : e.matches('.ask form button[type=submit]') ? 'check' : e.matches('.ask .choices button') ? 'choice' + e.dataset.j : e.matches('.ask input') ? 'input' : e.id || e.tagName; })); }
    ok(`p: step ${n} at ${w}: Tab from the question reaches the answer`, n === 2 ? seq.join() === 'choice0,choice1' : seq[0] === 'input', seq.join());
    await ctx.close(); }
} finally { await browser.close(); srv.close(); }
console.log(`t4 cues: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
