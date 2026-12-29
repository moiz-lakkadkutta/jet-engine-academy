// c5 Watch in a browser (the m1 cue and layout checks of kit/lesson/test/cues.mjs, adapted to c5's steps):
//   node modules/03-cycle-and-performance/lessons/c5/test/cues.mjs
// (a) every data-at part of every step's own picture is hidden before its sentence and shown at it (?mute paces the captions);
// (b) the order of the answers: no step shows, says or writes on its board a result that a later question asks for;
// (c) a board that changes while the line is said (eqAt in lesson.js) is right at every sentence;
// (l) every question step at 1280×800 shows the picture, board and question above the bar, and at 390 the question heading;
// (m) every picture text is at least 14 px at 390 px; (p) Tab from the question reaches the answer; no page errors.
import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, W = UNIT + 'watch.html?mute';
let pass = 0, fail = 0, boards = 0; const ok = (n, c, info = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${n}${info ? ': ' + info : ''}`); } };
const browser = await chromium.launch({ headless: true });
const sentence = (page, n) => page.waitForFunction(n => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')) === n, n, { timeout: 20000 });
/* on to step n; an unanswered question keeps Next on itself, so after a question the step is opened by the player */
const fwd = (page, n) => asked.has(n - 1) ? page.evaluate(i => window.__lesson.go(i), n - 1) : page.click('#next'); const asked = new Set();
try {
  /* (a) per step whose picture is new: play, and at each sentence the parts cued up to it are in, the later ones out */
  { const { page, ctx } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson);
    const B = await page.evaluate(() => window.__lesson.B.map((b, i, a) => ({ n: window.LP.sentences(b.say).length, eq: !!b.eqAt, fresh: !!b.pic && !(i > 0 && a[i - 1].pic === b.pic), cues: [...(b.pic || '').matchAll(/data-at="(\d+)"/g)].map(m => +m[1]) })));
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
        if (b.eq) { const [is, due] = await page.evaluate(([i, s]) => { const flat = t => t.replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).replace(/[\s^]/g, ''), E = LESSON.steps[i].eqAt, k = Math.max(...Object.keys(E).map(Number).filter(n => n <= s)); return [flat(document.querySelector('#eq').innerText), flat(E[k].flat().map(t => t.split('|')[1]).join(''))]; }, [i, s]); boards++; ok(`c: step ${i + 1} sentence ${s}: the board`, is === due, `${is}, not ${due}`); }
        ok(`a: step ${i + 1} sentence ${s}: parts cued up to it shown, later ones hidden`, !wrong.length, JSON.stringify(wrong));
      }
      await page.click('#play');   // pause
      ok(`a: step ${i + 1} paused: every part shows`, await page.$$eval('.pic [data-at]', a => a.every(e => e.classList.contains('at'))));
      ok(`a: step ${i + 1}: no page errors`, !errors.length, errors.join('; ')); await ctx.close();
    })); ok('c: boards that change were read', boards >= 8, boards + ' read'); }

  /* (b) the order of the answers. Each result with the first step that may have it: opened, before its question is answered, all parts shown. The caption, the board,
     the question, the picture and its label for a screen reader are read; a step that comes before must not have it. Two are planted to prove that the check sees them */
  { const { page, ctx } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson); const told = {};
    const K = await page.evaluate(() => { const { EX: X, E } = C5, f = LP.f; return [['the real exit of the first step', f(X.T2, 1), 5], ['the rise of the second step', f(X.rise2, 1), 6], ['the whole of two steps', f(100 * X.whole, 1), 7], ['where the whole settles', f(100 * X.limit, 1), 8], ['the real exit of ESN 011', f(E.T2, 1), 10], ['its extra heat', f(E.extra, 1), 10], ['the whole of ESN 011', f(100 * E.whole, 1), 11], ['the whole of a gentle squeeze', f(100 * E.four, 1), 11]]; });
    const whys = await page.evaluate(() => LESSON.steps.map(s => s.ask ? s.ask.why : '')), n = whys.length; for (let i = 1; i <= n; i++) { await page.evaluate(i => window.__lesson.go(i - 1), i); await page.waitForTimeout(500);
      told[i] = await page.evaluate(i => { const s = document.querySelector('.pic svg'), on = e => e.checkVisibility({ visibilityProperty: true }), b = LESSON.steps[i - 1]; return [b.find || b.say, document.querySelector('#eq').innerText, b.ask ? document.querySelector('.ask').innerText : '', s.getAttribute('aria-label'), ...[...s.querySelectorAll('text')].filter(e => on(e) || e.closest('[data-at]') && !e.closest('.q1')).map(e => e.textContent)].join(' | '); }, i); }
    const has = (t, v) => new RegExp(`(?<![\\d.])${v.replace('.', '\\.')}(?![\\d])`).test(t), early = (T, [, v, at]) => Object.keys(T).filter(i => i < at && has(T[i], v)); for (const k of K) { const e = early(told, k); ok(`b: ${k[0]}, ${k[1]}, is not there before step ${k[2]}`, !e.length, 'step ' + e); ok(`b: ${k[1]} is a number of this lesson: in the reply of the step before, or on show from step ${k[2]} on`, has(whys[k[2] - 2], k[1]) || Object.keys(told).some(i => i >= k[2] && has(told[i], k[1]))); }
    let seen = 0; for (const [i, k] of [[1, K[4]], [6, K[2]]]) if (early({ ...told, [i]: told[i] + ` | ${k[1]} K` }, k).join() === String(i)) seen++; ok('b: planted: two results told too early are seen', seen === 2, `${seen} of 2`); await ctx.close(); }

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
    ok('m: every c5 picture text is at least 14 px at 390 px, and no step is wider than the screen', !small.length, small.join('; '));
    await ctx.close(); }

  /* (p) keyboard: Tab from the question reaches the answer (the guess, the formula and a number step) */
  for (const [n, w] of [[2, 390], [4, 390], [6, 1280], [8, 390], [9, 1280]]) {
    const { page, ctx } = await open(browser, BASE, W.replace('?mute', `?mute#step=${n - 1}`), { width: w, height: w < 1024 ? 844 : 800 }); await page.waitForFunction(() => window.__lesson);
    await fwd(page, n); await page.waitForTimeout(1200); await page.focus('#askq');
    const seq = [];
    for (let i = 0; i < 2; i++) { await page.keyboard.press('Tab'); seq.push(await page.evaluate(() => { const e = document.activeElement; return e.id === 'numIn' ? 'input' : e.matches('.ask form button[type=submit]') ? 'check' : e.matches('.ask .choices button') ? 'choice' + e.dataset.j : e.matches('.ask input') ? 'input' : e.id || e.tagName; })); }
    ok(`p: step ${n} at ${w}: Tab from the question reaches the answer`, n === 2 ? seq.join() === 'choice0,choice1' : seq[0] === 'input', seq.join());
    await ctx.close(); }
} finally { await browser.close(); srv.close(); }
console.log(`c5 cues: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
