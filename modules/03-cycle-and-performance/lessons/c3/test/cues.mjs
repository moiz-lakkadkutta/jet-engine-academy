// c3 Watch in a browser (the m1 cue and layout checks of kit/lesson/test/cues.mjs, adapted to c3's steps):
//   node modules/03-cycle-and-performance/lessons/c3/test/cues.mjs
// (a) every data-at part of every step's own picture is hidden before its sentence and shown at it (?mute paces the captions);
// (l) every question step at 1280×800 shows the picture, board and question above the bar, and at 390 the question heading;
// (m) every picture text is at least 14 px at 390 px; (p) Tab from the question reaches the answer; no page errors.
import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, W = UNIT + 'watch.html?mute';
let pass = 0, fail = 0; const ok = (n, c, info = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${n}${info ? ': ' + info : ''}`); } };
const browser = await chromium.launch({ headless: true });
/* to step n from the step before it, as a learner goes: a question not answered yet asks for a second press,
   and the step that asks before it tells (find: in lesson.js) is answered first */
const onTo = async (page, n) => { const tap = await page.evaluate(i => LESSON.steps[i].find ? LESSON.steps[i].ask.ans : -1, n - 2); if (tap >= 0) { await page.click(`.ask .choices button[data-j="${tap}"]`); await page.waitForTimeout(400); } for (let k = 0; k < 2; k++) { await page.click('#next'); await page.waitForTimeout(250); if (await page.evaluate(n => { const a = window.__lesson.B[n - 1].ask, q = document.querySelector('#askq'), d = document.createElement('i'); d.innerHTML = a ? a.q : ''; return !!q && q.textContent === d.textContent; }, n)) return; } };
try {
  /* (a) per step whose picture is new: play, and at each sentence the parts cued up to it are in, the later ones out */
  { const { page, ctx } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson);
    const B = await page.evaluate(() => window.__lesson.B.map((b, i, a) => ({ n: window.LP.sentences(b.say).length, fresh: !!b.pic && !(i > 0 && a[i - 1].pic === b.pic), cues: [...(b.pic || '').matchAll(/data-at="(\d+)"/g)].map(m => +m[1]) })));
    await ctx.close();
    await Promise.all(B.map(async (b, i) => {   // each step on its own page, side by side: the captions are paced in real time
      if (!b.fresh || !b.cues.length) return;
      const { page, ctx, errors } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson);
      await page.evaluate(i => window.__lesson.go(i), i); await page.waitForTimeout(900);
      /* the page keeps the list itself, so a busy computer cannot look late or miss a sentence: which parts show while each sentence stands. It presses pause as the last one comes */
      await page.evaluate(([i, n]) => { window.__cues = {}; new MutationObserver(() => { const S = [...document.querySelectorAll('#cap .s')], s = S.findIndex(e => e.classList.contains('on')); if (s < 0 || S.length !== n || __lesson.idx() !== i || window.__cues.end) return;
        __cues[s] = [...document.querySelectorAll('.pic svg [data-at]')].map(e => [+e.dataset.at, e.classList.contains('at')]); if (s === n - 1) { __cues.end = true; document.querySelector('#play').click(); } }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); }, [i, b.n]);
      const tap = await page.evaluate(i => LESSON.steps[i].find ? LESSON.steps[i].ask.ans : -1, i); if (tap >= 0) await page.click(`.ask .choices button[data-j="${tap}"]`); else await page.click('#play');   // a line that answers a tap is said after the tap
      await page.waitForFunction(() => window.__cues.end, null, { timeout: 120000 }).catch(() => {});
      const log = await page.evaluate(() => window.__cues);
      for (let s = 0; s < b.n; s++) { const wrong = log[s] && log[s].filter(([at, on]) => (at <= s) !== on);
        ok(`a: step ${i + 1} sentence ${s}: parts cued up to it shown, later ones hidden`, !!wrong && !!log[s].length && !wrong.length, wrong ? JSON.stringify(wrong) : 'the sentence never came'); }
      ok(`a: step ${i + 1} paused: every part shows`, await page.$$eval('.pic [data-at]', a => a.every(e => e.classList.contains('at'))));
      ok(`a: step ${i + 1}: no page errors`, !errors.length, errors.join('; ')); await ctx.close();
    })); }

  /* (l) question steps */
  const asks = await (async () => { const { page, ctx } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson); const a = await page.evaluate(() => window.__lesson.B.map((b, i) => b.ask ? i + 1 : 0).filter(Boolean)); await ctx.close(); return a; })();
  const onScreen = page => page.evaluate(() => {
    const bar = document.querySelector('.controls').getBoundingClientRect().top, bad = [];
    const box = (sel, name) => { const e = document.querySelector(sel); if (!e || e.closest('[hidden], .off')) return; const r = e.getBoundingClientRect();
      if (r.top < -0.5 || r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom > bar + 0.5) bad.push(`${name} ${[r.left, r.top, r.right, r.bottom].map(Math.round)} (bar ${Math.round(bar)})`); };
    box('.pic svg', 'picture'); box('#eq', 'board'); box('.ask', 'question'); return bad; });
  await Promise.all(asks.map(async n => {
    for (const how of ['next', 'open']) {
      const { page, ctx } = await open(browser, BASE, W.replace('?mute', `?mute#step=${how === 'next' ? n - 1 : n}`), { height: 800 }); await page.waitForFunction(() => window.__lesson);
      if (how === 'next') await onTo(page, n);
      await page.waitForTimeout(1200);
      const bad = await onScreen(page);
      ok(`l: step ${n} at 1280×800 (${how}): picture, board and question on screen`, bad.length === 0, bad.join('; '));
      await ctx.close();
      const ph = await open(browser, BASE, W.replace('?mute', `?mute#step=${how === 'next' ? n - 1 : n}`), { width: 390, height: 844 }); await ph.page.waitForFunction(() => window.__lesson);
      if (how === 'next') await onTo(ph.page, n);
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
  /* an unanswered answer is not in Chrome's own accessibility tree either (display:none alone leaves SVG text in it), on a fresh load of each question */
  for (const n of asks) {
    const { page, ctx } = await open(browser, BASE, W.replace('?mute', `?mute#step=${n}`)); await page.waitForFunction(() => window.__lesson); await page.waitForTimeout(900);
    const hid = await page.evaluate(() => [...document.querySelectorAll('svg.c3 .q1 text, svg.c3 text.q1')].map(t => t.textContent.trim()).filter(Boolean));
    const cdp = await ctx.newCDPSession(page), { nodes } = await cdp.send('Accessibility.getFullAXTree'), names = nodes.filter(x => !x.ignored).map(x => (x.name && x.name.value || '').trim());
    const told = hid.filter(t => names.includes(t));
    ok(`o: step ${n}: none of the ${hid.length} hidden answer texts is in the accessibility tree before the answer`, names.length > 10 && !told.length, told.join('; '));
    await ctx.close();
  }
  { const { page, ctx } = await open(browser, BASE, W, { width: 390, height: 844 }); await page.waitForFunction(() => window.__lesson);
    const n = await page.evaluate(() => window.__lesson.B.length), small = [];
    for (let i = 1; i <= n; i++) {
      await page.evaluate(i => window.__lesson.go(i - 1), i); await page.waitForTimeout(1100);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 1) small.push(`step ${i}: the page is ${wide} px wider than the screen`);
      small.push(...(await page.$$eval('.pic svg text', (ts, i) => ts.filter(t => t.textContent.trim() && t.getBBox().width > 0).map(t => { const m = t.getScreenCTM(), px = parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b); return px < 14 ? `step ${i} "${t.textContent.trim().slice(0, 24)}" ${px.toFixed(1)} px` : null; }).filter(Boolean), i)));
    }
    /* the boards that show only while a sentence is spoken fit a phone too */
    const boards = await page.evaluate(() => window.__lesson.B.map(b => Object.values(b.eqAt || {})));
    for (let i = 0; i < boards.length; i++) for (const e of boards[i]) { await page.evaluate(([i, e]) => { const b = window.__lesson.B[i]; b.eq = e; b.eqAt = null; window.__lesson.go(i ? 0 : 1); window.__lesson.go(i); }, [i, e]); await page.waitForTimeout(600); const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 1) small.push(`step ${i + 1}: a board is ${w} px too wide: ${e.map(x => x[1]).join(' ')}`); }
    ok('m: every c3 picture text is at least 14 px at 390 px, and no step is wider than the screen', !small.length, small.join('; '));
    await ctx.close(); }

  /* (p) keyboard: Tab from the question reaches the answer (the guess, the formula and a number step) */
  for (const [n, w] of [[2, 390], [4, 390], [5, 390], [6, 1280], [9, 390], [10, 1280], [11, 390], [11, 1280], [12, 390], [4, 1280]]) {
    const { page, ctx } = await open(browser, BASE, W.replace('?mute', `?mute#step=${n - 1}`), { width: w, height: w < 1024 ? 844 : 800 }); await page.waitForFunction(() => window.__lesson);
    await onTo(page, n); await page.waitForTimeout(1200); { const at = await page.evaluate(() => __lesson.idx()) + 1; ok(`p: Next reaches step ${n} at ${w}`, at === n, `step ${at}`); } await page.focus('#askq');
    const seq = [];
    for (let i = 0; i < 2; i++) { await page.keyboard.press('Tab'); seq.push(await page.evaluate(() => { const e = document.activeElement; return e.id === 'numIn' ? 'input' : e.matches('.ask form button[type=submit]') ? 'check' : e.matches('.ask .choices button') ? 'choice' + e.dataset.j : e.matches('.ask input') ? 'input' : e.id || e.tagName; })); }
    ok(`p: step ${n} at ${w}: Tab from the question reaches the answer`, [2, 6, 9, 11].includes(n) ? seq.join() === 'choice0,choice1' : seq[0] === 'input', seq.join());
    await ctx.close(); }
} finally { await browser.close(); srv.close(); }
console.log(`c3 cues: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
