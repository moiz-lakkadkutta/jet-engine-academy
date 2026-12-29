// b1 Watch in a browser (the m1 cue and layout checks of kit/lesson/test/cues.mjs, adapted to b1's steps):
//   node modules/06-combustion-fuels-emissions/lessons/b1/test/cues.mjs [--own] [--part b]   (one part alone, without the planted faults)
// (a) every data-at part of every step's own picture is hidden before its sentence and shown at it (?mute paces the captions);
//     and at the first word something is drawn already;
// (b) step 10 asks first: nothing of its answer is said or drawn before the tap, and the tap starts the line and draws a part of the answer at once, at 1280x800, 390x844 and 390x664;
// (l) every question step at 1280×800 shows the picture, board and question above the bar, and at 390 the question heading;
// (m) every picture text is at least 14 px at 390 px, the letters in the atoms too; (p) Tab from the question reaches the answer; no page errors.
// Then a fault is planted for each letter and must be seen (--own leaves them out).
import { serve, UNIT } from './serve.mjs'; import { launch, openPage, planted, PAGE } from './built.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, W = UNIT + 'watch.html?mute';
let pass = 0, fail = 0, FAULT = null, FOUND = []; const ok = (n, c, info = '') => { const t = `${n}${info ? ': ' + info : ''}`; if (FAULT) { if (!c) FOUND.push(t); } else if (c) pass++; else { fail++; console.log('FAIL ' + t); } }, okAll = ok;
const browser = await launch(), open = (b, base, url, o = {}) => openPage(b, base, url, { ...o, fault: FAULT });
const sentence = (page, n) => page.waitForFunction(n => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')) === n, n, { timeout: 20000 });
/* a part fades in from nothing at its sentence: look again until it is there, but only while sentence n is still the one being said */
const soon = async (page, n, look) => { let v = 0; do { const on = () => page.evaluate(() => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on'))); v = await look(); if (await on() !== n) return 0; if (v) return v; await page.waitForTimeout(80); } while (true); };
/* on to step n; an unanswered question keeps Next on itself, so after a question the step is opened by the player */
const fwd = (page, n) => asked.has(n - 1) ? page.evaluate(i => window.__lesson.go(i), n - 1) : page.click('#next'); const asked = new Set();
/* shapes and words of the picture that can be seen now; every picture also has a frame without a colour (svg() in pics/common.js), which is nothing to see */
const drawn = page => page.evaluate(() => [...document.querySelectorAll('.pic svg :is(path, rect, circle, text):not([fill="none"][stroke="none"])')].filter(e => e.getClientRects().length && e.checkVisibility({ visibilityProperty: true, opacityProperty: true })).length);
const parts = {
  /* (a) per step whose picture is new: play, and at each sentence the parts cued up to it are in, the later ones out */
  async a(only) { const { page, ctx } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson);
    const B = await page.evaluate(() => window.__lesson.B.map((b, i, a) => ({ n: window.LP.sentences(b.say).length, fresh: !!b.pic && !(i > 0 && a[i - 1].pic === b.pic), cues: [...(b.pic || '').matchAll(/data-at="(\d+)"/g)].map(m => +m[1]) })));
    await ctx.close();
    await Promise.all(B.map(async (b, i) => {   // each step on its own page, side by side: the captions are paced in real time
      if (!b.fresh || !b.cues.length || only && only !== i + 1) return;
      const { page, ctx, errors } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson);
      await page.evaluate(i => window.__lesson.go(i), i); await page.waitForTimeout(900);
      const tap = await page.evaluate(i => LESSON.steps[i].find ? LESSON.steps[i].ask.ans : -1, i); if (tap >= 0) await page.click(`.ask .choices button[data-j="${tap}"]`); else await page.click('#play');   // a line that answers a tap is said after the tap
      for (let s = 0; s < B[i].n; s++) {
        await sentence(page, s);
        const st = await page.$$eval('.pic svg [data-at]', els => els.map(e => [+e.dataset.at, e.classList.contains('at')]));
        const wrong = st.filter(([at, on]) => (at <= s) !== on);
        if (s === 0) ok(`a: step ${i + 1}: something is drawn from the first word`, await soon(page, 0, () => drawn(page)) > 0);
        ok(`a: step ${i + 1} sentence ${s}: parts cued up to it shown, later ones hidden`, !wrong.length, JSON.stringify(wrong));
      }
      await page.click('#play');   // pause
      ok(`a: step ${i + 1} paused: every part shows`, await page.$$eval('.pic [data-at]', a => a.every(e => e.classList.contains('at'))));
      ok(`a: step ${i + 1}: no page errors`, !errors.length, errors.join('; ')); await ctx.close();
    })); },

  /* (b) step 10: its answer waits for the tap, and then the picture is never empty; in watch.html at 1280, and on the unit page on a tall phone and on a low one, which has its own drawing (P.richShort) */
  async b() { await Promise.all([[1280, 800], [390, 844], [390, 664]].map(([w, h]) => parts.tap(w, h))); },
  async tap(w, h) { const { page, ctx } = await open(browser, BASE, w > 600 ? W : PAGE + '?mute=1#watch', { width: w, height: h }), ok = (n, c, info) => okAll(n.replace(/^b: /, `b: ${w}x${h}: `), c, info); await page.waitForFunction(() => window.__lesson); const n = await page.evaluate(() => LESSON.steps.findIndex(s => s.find)); ok('b: the step that asks first is step 10', n === 9, String(n + 1));
    const now = () => page.evaluate(() => ({ cap: document.querySelector('#cap').textContent, on: [...document.querySelectorAll('#cap .s')].some(s => s.classList.contains('on')), seen: [...document.querySelectorAll('.pic svg text')].filter(t => t.getClientRects().length && t.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map(t => t.textContent).join(' | ') }));   // no rects: inside a drawing part with display:none, which checkVisibility does not see in an SVG
    await page.evaluate(i => window.__lesson.go(i), n); await page.waitForTimeout(400); await page.click('#play'); await page.waitForTimeout(3500); const t0 = await now(), say = await page.evaluate(i => LESSON.steps[i].find, n);
    ok('b: before the tap only the prompt is said', !/heat goes down|carbon monoxide|soot/i.test(t0.cap) && t0.cap.includes(say.split(/(?<=[.!?]) /)[0].replace(/[.!?:]$/, '').slice(0, 20)), t0.cap); ok('b: and the picture asks', /heat: \?/.test(t0.seen) && !/one oxygen|soot|less/.test(t0.seen), t0.seen);
    await page.click(`.ask:not(#u-mirror) .choices button[data-j="${await page.evaluate(i => LESSON.steps[i].ask.ans, n)}"]`); await sentence(page, 0).catch(() => {}); 
    /* right after the tap: a shape or word of the answer drawing (q1) that is laid out, not hidden, at full opacity through all its groups, and inside the picture */
    const part = () => { const S = [...document.querySelectorAll('.pic svg')].find(e => e.getClientRects().length), P = S.getBoundingClientRect(); return [...S.querySelectorAll('.q1 :is(text,rect,path,circle)')].filter(e => { const r = e.getBoundingClientRect(); let o = 1; for (let x = e; x && x !== S.parentElement; x = x.parentElement) o *= +getComputedStyle(x).opacity; return e.getClientRects().length && r.width > 1 && r.height > 1 && getComputedStyle(e).visibility === 'visible' && o > .9 && r.left >= P.left - 1 && r.right <= P.right + 1 && r.top >= P.top - 1 && r.bottom <= P.bottom + 1; }).length; };
    await page.waitForFunction(part, null, { timeout: 1500 }).catch(() => {}); const drawn = await page.evaluate(part), t1 = await now(), early = await page.evaluate(() => [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on'))); ok('b: right after the tap a part of the answer is drawn', drawn > 0 && early >= 0 && early < 3, `${drawn} parts seen at sentence ${early}: ${t1.seen}`);
    ok('b: the tap starts the line', /heat goes down/i.test(t1.cap) && t1.on, t1.cap); ok('b: and the picture has not run ahead of it', !/one oxygen|soot/.test(t1.seen), t1.seen); await sentence(page, 3).catch(() => {}); await soon(page, 3, async () => /one oxygen/.test((await now()).seen)); const t2 = await now(); ok('b: at its sentence comes the carbon monoxide, not yet the soot', /one oxygen/.test(t2.seen) && !/soot|heat: \?/.test(t2.seen), t2.seen); await ctx.close(); },

  /* (l) question steps */
  async l(only) {
  const asks = await (async () => { const { page, ctx } = await open(browser, BASE, W); await page.waitForFunction(() => window.__lesson); const a = await page.evaluate(() => window.__lesson.B.map((b, i) => b.ask ? i + 1 : 0).filter(Boolean)); await ctx.close(); a.forEach(n => asked.add(n)); return a; })();
  const onScreen = page => page.evaluate(() => {
    const bar = document.querySelector('.controls').getBoundingClientRect().top, bad = [];
    const box = (sel, name) => { const e = document.querySelector(sel); if (!e || e.closest('[hidden], .off')) return; const r = e.getBoundingClientRect();
      if (r.top < -0.5 || r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom > bar + 0.5) bad.push(`${name} ${[r.left, r.top, r.right, r.bottom].map(Math.round)} (bar ${Math.round(bar)})`); };
    box('.pic svg', 'picture'); box('#eq', 'board'); box('.ask', 'question'); return bad; });
  await Promise.all(asks.filter(n => !only || n === only).map(async n => {
    for (const how of n === 1 ? ['open'] : ['next', 'open']) {   // nothing comes before step 1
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
      else if (!FAULT) console.log(`REPORT l: step ${n} at 390 (next): ${Math.round(seen * 100)} % of the picture on screen`);
      await ph.ctx.close();
    }
  })); },

  /* (m) picture text at 390 px */
  async m(only) { const { page, ctx } = await open(browser, BASE, W, { width: 390, height: 844 }); await page.waitForFunction(() => window.__lesson);
    const n = await page.evaluate(() => window.__lesson.B.length), small = [];
    for (let i = 1; i <= n; i++) { if (only && i !== only) continue;
      await page.evaluate(i => window.__lesson.go(i - 1), i); await page.waitForTimeout(1100);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 1) small.push(`step ${i}: the page is ${wide} px wider than the screen`);
      small.push(...(await page.$$eval('.pic svg text', (ts, i) => ts.filter(t => t.textContent.trim() && t.getBBox().width > 0).map(t => { const m = t.getScreenCTM(), px = parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b); return px < 14 ? `step ${i} "${t.textContent.trim().slice(0, 24)}" ${px.toFixed(1)} px` : null; }).filter(Boolean), i)));
    }
    ok('m: every b1 picture text is at least 14 px at 390 px, and no step is wider than the screen', !small.length, `${small.length}: ${[...new Set(small)].slice(0, 40).join('; ')}`);
    await ctx.close(); },

  /* (p) keyboard: Tab from the question reaches the answer (the guess, the formula and a number step) */
  async p(only) { for (const [n, w] of [[1, 390], [3, 390], [6, 1280], [7, 390], [10, 390], [11, 1280]]) { if (only && n !== only) continue;
    const { page, ctx } = await open(browser, BASE, W.replace('?mute', `?mute#step=${Math.max(1, n - 1)}`), { width: w, height: w < 1024 ? 844 : 800 }); await page.waitForFunction(() => window.__lesson);
    if (n > 1) await fwd(page, n); await page.waitForTimeout(1200); await page.focus('#askq');
    const seq = [];
    for (let i = 0; i < 2; i++) { await page.keyboard.press('Tab'); seq.push(await page.evaluate(() => { const e = document.activeElement; return e.id === 'numIn' ? 'input' : e.matches('.ask form button[type=submit]') ? 'check' : e.matches('.ask .choices button') ? 'choice' + e.dataset.j : e.matches('.ask input') ? 'input' : e.id || e.tagName; })); }
    ok(`p: step ${n} at ${w}: Tab from the question reaches the answer`, [1, 10, 11].includes(n) ? seq.join() === 'choice0,choice1' : seq[0] === 'input', seq.join());
    await ctx.close(); } }
};
const FILE = f => UNIT + f, STYLE = [FILE('pics/common.js'), "${J.revealCss('svg.b1.b1', 'b1swell')}`;"], FAULTS = [
  ['every part a sentence early', ['kit/lesson/player.js', '|| !(now || +el.dataset.at <= on)', '|| !(now || +el.dataset.at <= on + 1)'], /^a: step 5 sentence/, 'a', 5],
  ['an empty picture at the start', [FILE('pics/atoms.js'), "P.methane = svg(480, 214, L.methane, `${cue(0,", "P.methane = svg(480, 214, L.methane, `${cue(1,"], /^a: step 2: something is drawn/, 'a', 2],
  ['the soot drawn before its sentence', [FILE('pics/fire.js'), '${cue(6, `${[[34, 172]', '${cue(3, `${[[34, 172]'], /^b: 1280x800: at its sentence comes the carbon monoxide/, 'b'],
  ['the picture empty after the tap', [FILE('pics/fire.js'), "${cue(0, `${txt(8, 106, 'heat', 'k')}", "${cue(4, `${txt(8, 106, 'heat', 'k')}"], /^b: 1280x800: right after the tap/, 'b'],
  ['the same on a phone', [FILE('pics/fire.js'), "${cue(0, `${txt(0, 40, 'heat', 'k')}", "${cue(4, `${txt(0, 40, 'heat', 'k')}"], /^b: 390x664: right after the tap/, 'b'],
  ['the answer said before the tap', [FILE('lesson.js'), 'Your turn first: what happens to the heat? Then', 'The heat goes down! Then'], /^b: 1280x800: before the tap/, 'b'],
  ['a question pushed off the screen', [...STYLE, "${J.revealCss('svg.b1.b1', 'b1swell')}.ask{margin-top:700px!important}`;"], /^l: step 3 at 1280/, 'l', 3],
  ['small words in the pictures', [FILE('pics/common.js'), 'text{font:22px var(--f-ui)', 'text{font:13px var(--f-ui)'], /^m: .*step 5 "fuel 1"/, 'm', 5],
  ['an answer box that Tab passes by', ['kit/lesson/player.js', '<input id="numIn" inputmode="decimal"', '<input id="numIn" tabindex="-1" inputmode="decimal"'], /^p: step 6/, 'p', 6]
];
const ONE = process.argv.includes('--part') ? process.argv[process.argv.indexOf('--part') + 1] : '';
try { for (const k of Object.keys(parts)) if (k !== 'tap' && (!ONE || k === ONE)) await parts[k]();
  if (!ONE && !process.argv.includes('--own')) { const n = await planted(FAULTS, async (f, part, step) => { FAULT = f; FOUND = []; try { await parts[part](step); } finally { FAULT = null; } return FOUND; }); fail += n; pass += FAULTS.length - n; }
} finally { await browser.close(); srv.close(); }
console.log(`b1 cues: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
