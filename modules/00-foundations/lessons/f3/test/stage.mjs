#!/usr/bin/env node
/* f3 on the built look: the page tools/build-units.mjs makes, built here in memory (nothing is written to the repo), at
   390×844 and 1280×800, captions on. The picture rules from #67's design review:
     node modules/00-foundations/lessons/f3/test/stage.mjs [folder for frames]
   1  a question's answer is not on the board or in the picture before it is given; afterwards no "?" is left and it shows;
   2  no label is hidden by the page for want of room, is under 14 px, or prints over another label or on the drawing;
   3  in the Do the verdict stands beside the slider, and the picture shows the push the feedback is about;
   4  the labels keep one size while a picture changes into the next, and from step to step (the end card apart);
   5  the opening picture's loop runs without a seam, and stands still and whole under reduced motion;
   6  reached by clicks from the home, every arrowhead is drawn; an answer is not in Chrome's accessibility tree before it is
      given; the message after a wrong answer is on the screen, in the Watch and in the Do;
   7  under reduced motion every cued sentence has a drawn part that gets the ring. */
import { mkdirSync } from 'node:fs';
import { chromium, serve, pool, UNIT } from './serve.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
const OUT = process.argv[2] ? process.argv[2].replace(/\/$/, '') + '/' : ''; if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, n = 0; const said = new Set(), ok = (c, m) => { n++; if (!c) { fails++; if (!said.has(m)) { said.add(m); console.log('FAIL ' + m); } } };
const PAGE = 'modules/00-foundations/units/f3.html', built = buildUnit(UNIT.replace(/\/$/, '')), html = built.html || built;
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
/* step: [the answer given, what must show afterwards, what must not show before] */
const ASK = { 2: [1, /one strut is softer/, /softer/], 5: ['304.3', /304\.3 m\/s/, /304/], 9: ['52', /\b52\b/, /\b52\b/], 11: ['a + b', /a \+ b/, /a \+ b/] };
const read = p => p.evaluate(() => { const svg = document.querySelector('.pic:not([hidden]) svg'), eq = document.querySelector('#eq');
  const vis = e => { for (let q = e; q && q !== document.body; q = q.parentElement) { const c = getComputedStyle(q); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .3) return false; } return e.getClientRects().length > 0; };
  const T = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && !t.closest('defs')), out = [];
  T.filter(t => t.classList.contains('u-off')).forEach(t => out.push(`"${t.textContent}" hidden for want of room`));
  const cx = document.createElement('canvas').getContext('2d');   /* the ink of the words, not the line box: a line through one letter counts */
  const L = T.filter(vis).map(t => { const r = t.getBoundingClientRect(), m = t.getScreenCTM(), cs = getComputedStyle(t); cx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const k = cx.measureText(t.textContent), q = t.getStartPositionOfChar(0), o = new DOMPoint(q.x, q.y).matrixTransform(m); return { t: t.textContent, qm: t.classList.contains('qm'), px: parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b), l: r.left, r: r.right, a: o.y - k.actualBoundingBoxAscent * m.d, b: o.y + k.actualBoundingBoxDescent * m.d }; });
  L.forEach((x, i) => { if (x.px < 13.95) out.push(`"${x.t}" is ${x.px.toFixed(1)} px`); if (x.l < 0 || x.r > innerWidth) out.push(`"${x.t}" runs off the screen`); L.slice(i + 1).forEach(y => { if (Math.min(x.r, y.r) > Math.max(x.l, y.l) && Math.min(x.b, y.b) > Math.max(x.a, y.a)) out.push(`"${x.t}" on "${y.t}"`); }); });
  for (const e of svg.querySelectorAll('line,path,rect,circle')) { if (e.closest('defs,marker,clipPath') || !vis(e)) continue; const c = getComputedStyle(e); if (c.stroke === 'none') continue;
    const m = e.getScreenCTM(), len = e.getTotalLength(), k = Math.ceil(len / 1.5), hit = new Set(), h = parseFloat(c.strokeWidth) * Math.hypot(m.a, m.b) / 2 + .5; for (let i = 0; i <= k; i++) { const q = e.getPointAtLength(len * i / k), s = new DOMPoint(q.x, q.y).matrixTransform(m); for (const x of L) if (s.x > x.l - h && s.x < x.r + h && s.y > x.a - h && s.y < x.b + h) hit.add(x.t); }
    hit.forEach(t => out.push(`"${t}" on a ${e.tagName} (${e.getAttribute('class') || ''})`)); }
  return { board: eq.closest('.off') ? '' : eq.innerText.replace(/\s+/g, ' '), pic: L.map(x => x.t).join(' | '), alt: `${svg.getAttribute('aria-label')} ${eq.getAttribute('aria-label') || ''}`, out: [...new Set(out)], n: L.length, px: Math.min(...L.filter(x => !x.qm).map(x => x.px)) }; });
for (const [width, height] of [[390, 844], [1280, 800]].filter(([w]) => !process.env.QA_VIEWPORT || +process.env.QA_VIEWPORT === w)) {
  const make = async reducedMotion => { const ctx = await b.newContext({ viewport: { width, height }, reducedMotion }); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort()); await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); return ctx; };
  const ctx = await make('no-preference'), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  const snap = async (t, p = page) => { if (OUT) await p.screenshot({ path: `${OUT}${width}-${t}.png` }); };
  /* 5: the loop, on the unit home (the page plays it: it must be running by itself, then the test steps it) */
  await page.goto(BASE + PAGE + '?mute=1'); await page.waitForTimeout(1500);
  const loops = await page.evaluate(() => { const A = document.querySelector('.u-fig svg, #u-stage svg').getAnimations({ subtree: true }).filter(a => a.effect.getTiming().iterations === Infinity); window.__A = A; const running = A.filter(a => a.playState === 'running').length;
    return A.map(a => { const d = a.effect.getTiming().duration, s = getComputedStyle(a.effect.target), v = t => { a.currentTime = t; const m = new DOMMatrix(s.transform === 'none' ? '' : s.transform); return [m.a, m.b, m.e, m.f, +s.opacity]; }, x = v(0), y = v(d - .001); a.pause(); return { name: a.animationName, seam: Math.max(...x.map((q, i) => Math.abs(q - y[i]))), running }; }); });
  ok(loops.length >= 11 && loops[0].running === loops.length, `5: at ${width} the opening picture loops on the unit home by itself: ${loops.length} parts, ${loops[0] && loops[0].running} running`);
  ok(loops.length && loops.every(l => l.seam < .01), `5: at ${width} the loop has a seam: ${JSON.stringify(loops.filter(l => l.seam >= .01))}`);
  for (const t of [0, 1400, 3500, 5600]) { await page.evaluate(t => __A.forEach(a => { a.currentTime = t; }), t); await page.waitForTimeout(80); await snap(`loop-${String(t).padStart(5, '0')}`); }
  /* the Watch: every step whole, each question before and after its answer */
  await page.goto(BASE + PAGE + '?mute=1'); await page.waitForTimeout(700); await page.click('.u-prow[href="#watch"]'); await page.waitForFunction(() => window.__lesson); await page.waitForTimeout(900);
  const cdp = await ctx.newCDPSession(page), spoken = async () => (await cdp.send('Accessibility.getFullAXTree')).nodes.filter(n => !n.ignored && n.name && n.name.value).map(n => n.name.value);
  /* arrowheads: url(#id) takes the first such id in the page, and one inside a hidden picture draws nothing */
  const heads = async w => { const h = await page.evaluate(() => { const svg = [...document.querySelectorAll('#u-stage svg')].filter(s => s.getClientRects().length), all = svg.flatMap(s => [...s.querySelectorAll('*')]).map(e => /#([^")]+)/.exec(getComputedStyle(e).markerEnd)).filter(Boolean).map(m => m[1]); return { n: all.length, lost: all.filter(i => { const t = document.getElementById(i); return !t || !t.ownerSVGElement.getClientRects().length; }) }; }); ok(h.n > 0 && !h.lost.length, `6: ${w} at ${width}: arrowheads are drawn: ${JSON.stringify(h)}`); };
  const seen = async (q, w) => { const m = await page.evaluate(q => { const S = document.querySelector('#u-scroll').getBoundingClientRect(), lo = S.top + document.querySelector('#u-seg').offsetHeight, f = [...document.querySelectorAll(q)].find(e => e.offsetParent && e.textContent.trim()); if (!f) return null; const r = f.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + 14); return { above: Math.round(r.top - lo), below: Math.round(Math.min(S.bottom, innerHeight) - r.bottom), hit: !!hit && f.contains(hit) }; }, q); ok(m && m.above >= -1 && m.below >= -1 && m.hit, `6: ${w} at ${width}: the message is on the screen: ${JSON.stringify(m)}`); };
  ok(await page.getAttribute('#u-cc', 'aria-pressed').catch(() => null) === 'true', `captions are on at ${width}`);
  const sizes = [], check = async (s, when) => { await page.waitForTimeout(2600); const r = await read(page); r.out.forEach(m => ok(false, `2: step ${s} at ${width}, ${when}: ${m}`)); sizes.push([s, r.px]); console.log(`     ${width} step ${s} ${when}: ${r.n} labels, ${r.px.toFixed(1)} px: ${r.board} / ${r.pic}`); await snap(`s${String(s).padStart(2, '0')}${when === 'whole' ? '' : '-' + when}`); return r; };
  for (let s = 1; s <= 14; s++) { await page.evaluate(i => __lesson.go(i), s - 1); const a = ASK[s]; if ([3, 5, 10, 13].includes(s)) { await page.waitForTimeout(300); await heads(`step ${s}`); }
    if (!a) { const r = await check(s, 'whole'); ok(s === 1 || !/\?/.test(r.board + r.pic), `1: step ${s} at ${width} asks nothing but shows a "?": ${r.board} / ${r.pic}`); continue; }
    const q = await check(s, 'before'); ok(!a[2].test(`${q.board} ${q.pic} ${q.alt}`), `1: step ${s} at ${width}: the answer shows before it is given: ${q.board} / ${q.pic}`);
    { const h = await page.evaluate(() => { const svg = document.querySelector('.pic:not([hidden]) svg'), q = [...svg.querySelectorAll('.q1')]; return { n: q.length, open: q.filter(e => e.checkVisibility({ visibilityProperty: true })).length, words: q.flatMap(e => e.matches('text') ? [e] : [...e.querySelectorAll('text')]).map(t => t.textContent.trim()).filter(t => t && ![...svg.querySelectorAll('text')].some(e => !e.closest('.q1') && e.textContent.trim() === t)) }; }), tree = await spoken(), told = h.words.filter(w => tree.some(x => x.includes(w)));
      ok(h.n && !h.open && h.words.length && tree.length > 10 && !told.length, `6: step ${s} at ${width}: the answer is hidden from a screen reader until it is given: ${JSON.stringify({ ...h, told, nodes: tree.length })}`); }
    if (typeof a[0] === 'string') { await page.fill('.u-lesson .ask input', /[a-z]/.test(a[0]) ? 'a + 7*t' : '123456'); await page.keyboard.press('Enter'); await page.waitForTimeout(600); await seen('.u-lesson .ask .fb', `step ${s}, a wrong answer`); if (s === 5 || s === 11) await snap(`s${String(s).padStart(2, '0')}-wrong`); }
    if (typeof a[0] === 'string') { await page.fill('.u-lesson .ask input', a[0]); await page.keyboard.press('Enter'); } else await page.locator('.u-lesson .ask .choices button').nth(a[0]).click();
    const d = await check(s, 'after'); ok(!/\?/.test(d.board + d.pic) && !/=\s*$/.test(d.board), `1: step ${s} at ${width}: a "?" is left: ${d.board} / ${d.pic}`); ok(a[1].test(d.pic), `1: step ${s} at ${width}: the answer is not in the picture: ${d.pic}`); }
  { const v = sizes.filter(([s]) => s < 14).map(x => x[1]);   /* step 14 is the end card: a cut, not a morph, and a small picture that must stay readable beside its card */
    ok(Math.max(...v) / Math.min(...v) <= 1.15, `4: label size differs between steps at ${width}: ${sizes.map(([s, p]) => `${s}: ${p.toFixed(1)}`).join(', ')}`); }
  /* 2, while the line is spoken: labels come and go with it. A fault counts when it is still there a second later */
  await pool([3, 4, 5, 6, 7, 8, 10, 12, 13].map(s => async () => { const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message)); await page.goto(BASE + PAGE + '?mute=1#watch'); await page.waitForFunction(() => window.__lesson); await page.waitForTimeout(700); await page.evaluate(i => { __lesson.go(i ? 0 : 1); __lesson.go(i); }, s - 1); await page.waitForTimeout(500); await page.click('#play'); let last = [], pics = new Set(), k = 0;
    for (let i = 0; i < 45; i++) { await page.waitForTimeout(900); const r = await read(page); r.out.filter(m => last.includes(m)).forEach(m => ok(false, `2: step ${s} at ${width}, playing: ${m}`)); last = r.out; if (!pics.has(r.pic)) { pics.add(r.pic); await snap(`p${String(s).padStart(2, '0')}-${++k}`, page); }
      if (!/Pause/.test(await page.innerText('#play'))) break; }
    ok(pics.size > 1, `2: step ${s} at ${width} builds with the voice (${pics.size} states)`); await page.close(); }), 5);
  /* 3: the Do */
  await page.goto(BASE + PAGE + '?mute=1'); await page.waitForTimeout(700); await page.click('.u-prow[href="#watch"]'); await page.waitForTimeout(500); await page.goBack(); await page.waitForTimeout(400); await page.click('.u-prow[href="#do"]'); await page.waitForTimeout(900); if (!await page.locator('#dpred').count()) await page.locator('#do .mount button').click();
  await page.fill('#dpred', '90'); await page.keyboard.press('Enter'); await page.waitForTimeout(700);
  const state = () => page.evaluate(() => ({ live: document.querySelector('#do .live').innerText, gap: document.querySelector('#do .live').getBoundingClientRect().top - document.querySelector('#dsl').getBoundingClientRect().bottom, out: document.querySelector('#do output').innerText, fb: document.querySelector('#dfb').innerText, pic: [...document.querySelectorAll('.u-fig svg')].filter(s => s.getClientRects().length).map(s => s.getAttribute('aria-label')).join(' ') }));
  { const r = await state(); ok(/^✗/.test(r.live) && r.gap >= 0 && r.gap < 90, `3: at ${width} the verdict stands by the slider: ${JSON.stringify(r)}`); await snap('do-start'); await heads('the Do'); }
  for (const [typed, shown, mark, says] of [['90', 90, '✗', /At 90°.*away from the push/], ['117', 117, '✗', /stiffest/], ['63', 63, '✗', /measure from straight down/i], ['30', 30, '✗', /So close/], ['27', 27, '✓', /Right: 27°/]]) {
    await page.fill('#dans', typed); await page.press('#dans', 'Enter'); await page.waitForTimeout(700); const r = await state();
    ok(r.live.startsWith(mark) && r.out === `${shown}°` && r.pic.includes(`points ${shown} degrees`) && says.test(r.fb), `3: at ${width}, answer ${typed}: slider, verdict, picture and feedback must agree on ${shown}°: ${JSON.stringify(r)}`);
    if (mark === '✗') await seen('#dfb', `the Do, ${typed}`); if (['117', '27'].includes(typed)) await snap(`do-${typed}`); }
  ok(!errors.length, `page errors at ${width}: ${errors.join('; ')}`); await ctx.close();
  { const c2 = await make('reduce'), p = await c2.newPage(); await p.goto(BASE + PAGE + '?mute=1'); await p.waitForTimeout(1200); ok(await p.evaluate(() => !document.querySelector('.u-fig svg').getAnimations({ subtree: true }).some(a => a.playState === 'running')), `5: at ${width} nothing moves under reduced motion`); await snap('loop-reduced', p);
    /* 7: under reduced motion the part the voice is on gets a ring; every cued sentence of every step has a drawn part to ring */
    await p.click('.u-prow[href="#watch"]'); await p.waitForFunction(() => window.__lesson); await p.waitForTimeout(500); const none = [];
    for (let i = 0; i < 14; i++) { await p.evaluate(i => __lesson.go(i), i); await p.waitForTimeout(200); none.push(...await p.evaluate(async n => { const all = [...document.querySelectorAll('.pic:not([hidden]) svg [data-at], .pic:not([hidden]) svg [data-hi]')], of = e => e.dataset.hi ?? e.dataset.at, out = []; for (const k of new Set(all.map(of))) { const on = all.filter(e => of(e) === k); on.forEach(e => e.classList.add('lp-hi')); await new Promise(r => setTimeout(r, 40)); if (!document.querySelector('#u-stage .u-ring')) out.push(`step ${n} sentence ${k}`); on.forEach(e => e.classList.remove('lp-hi')); await new Promise(r => setTimeout(r, 40)); } return out; }, i + 1)); }
    ok(!none.length, `7: at ${width} under reduced motion no ring for ${none.join(', ')}`); await c2.close(); } }
await b.close(); srv.close(); console.log(fails ? `f3 stage: ${fails} failed of ${n}` : `f3 stage: all ${n} passed`); process.exit(fails ? 1 : 0);
