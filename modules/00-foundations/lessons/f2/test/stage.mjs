#!/usr/bin/env node
/* f2 on the built look: the page tools/build-units.mjs makes, built here in memory (nothing is written to the repo), at
   390×844 and 1280×800, captions on. The picture rules from #67's design review:
     node modules/00-foundations/lessons/f2/test/stage.mjs [folder for frames]
   1  a question's answer is not on the board or in the picture before it is given; afterwards no "?" is left and it shows;
   2  no label is hidden by the page for want of room, is under 14 px, or prints over another label or on the drawing;
   3  in the Do the verdict stands beside the slider, and the picture shows the flight the feedback is about;
   4  the labels keep one size while a picture changes into the next, and from step to step (the end card apart);
   5  the opening picture's loop runs without a seam, and stands still and whole under reduced motion. */
import { mkdirSync } from 'node:fs';
import { chromium, serve, pool, UNIT } from './serve.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
const OUT = process.argv[2] ? process.argv[2].replace(/\/$/, '') + '/' : ''; if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, n = 0; const said = new Set(), ok = (c, m) => { n++; if (!c) { fails++; if (!said.has(m)) { said.add(m); console.log('FAIL ' + m); } } };
const PAGE = 'modules/00-foundations/units/f2.html', built = buildUnit(UNIT.replace(/\/$/, '')), html = built.html || built;
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
/* step: [the answer given, what must show afterwards, what must not show before] */
const ASK = { 2: [2, /over 3 ×/, /over 3/], 4: ['2.576', /103\.04 kg.*40 s/, /103\.04|2\.576|\b40 s/], 9: ['a - 2*c*t', /a − 2ct/, /2ct|1\.725/], 11: ['1740', /1,740 kg/, /1,740/], 13: ['a*t - c*t^2', /at − ct²/, /at − ct²/], 16: ['2.594', /2\.594 kg/, /2\.59/] };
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
    return A.map(a => { const d = a.effect.getTiming().duration, e = a.effect.target, s = getComputedStyle(e), v = t => { a.currentTime = t; return a.animationName === 'f2ride' ? new DOMMatrix(s.transform).f : parseFloat(s.strokeDashoffset); }, x = v(0), y = v(d - .001); a.pause();
      const p = s.strokeDasharray.split(',').reduce((t, z) => t + parseFloat(z), 0); return { name: a.animationName, seam: a.animationName === 'f2ride' ? Math.abs(y - x) : Math.abs((y - x) / p - Math.round((y - x) / p)) }; }).map(l => ({ ...l, running })); });
  ok(loops.length === 6 && loops[0].running === 6, `5: at ${width} the opening picture loops on the unit home by itself: ${JSON.stringify(loops[0])}`);
  ok(loops.length === 6 && loops.every(l => l.seam < .01), `5: at ${width} the loop has a seam or a part does not run: ${JSON.stringify(loops)}`);
  for (const t of [0, 2300, 5100, 9700]) { await page.evaluate(t => __A.forEach(a => { a.currentTime = t; }), t); await page.waitForTimeout(80); await snap(`loop-${String(t).padStart(5, '0')}`); }
  /* the Watch: every step whole, each question before and after its answer */
  await page.goto(BASE + PAGE + '?mute=1#watch'); await page.reload(); await page.waitForFunction(() => window.__lesson); await page.waitForTimeout(900);
  ok(await page.getAttribute('#u-cc', 'aria-pressed').catch(() => null) === 'true', `captions are on at ${width}`);
  const sizes = [], check = async (s, when) => { await page.waitForTimeout(2600); const r = await read(page); r.out.forEach(m => ok(false, `2: step ${s} at ${width}, ${when}: ${m}`)); sizes.push([s, r.px]); console.log(`     ${width} step ${s} ${when}: ${r.n} labels, ${r.px.toFixed(1)} px: ${r.board} / ${r.pic}`); await snap(`s${String(s).padStart(2, '0')}${when === 'whole' ? '' : '-' + when}`); return r; };
  for (let s = 1; s <= 17; s++) { await page.evaluate(i => __lesson.go(i), s - 1); const a = ASK[s];
    if (!a) { const r = await check(s, 'whole'); ok(s === 1 || !/\?/.test(r.board + r.pic), `1: step ${s} at ${width} asks nothing but shows a "?": ${r.board} / ${r.pic}`); continue; }
    const q = await check(s, 'before'); ok(!a[2].test(`${q.board} ${q.pic} ${q.alt}`), `1: step ${s} at ${width}: the answer shows before it is given: ${q.board} / ${q.pic}`);
    if (typeof a[0] === 'string') { await page.fill('.u-lesson .ask input', a[0]); await page.keyboard.press('Enter'); } else await page.locator('.u-lesson .ask .choices button').nth(a[0]).click();
    const d = await check(s, 'after'); ok(!/\?/.test(d.board + d.pic) && !/=\s*$/.test(d.board), `1: step ${s} at ${width}: a "?" is left: ${d.board} / ${d.pic}`); ok(a[1].test(d.pic), `1: step ${s} at ${width}: the answer is not in the picture: ${d.pic}`); }
  { const v = sizes.filter(([s]) => s < 17).map(x => x[1]);   /* step 17 is the end card: a cut, not a morph, and a small picture that must stay readable beside its card */
    ok(Math.max(...v) / Math.min(...v) <= 1.15, `4: label size differs between steps at ${width}: ${sizes.map(([s, p]) => `${s}: ${p.toFixed(1)}`).join(', ')}`); }
  /* 2, while the line is spoken: labels come and go with it. A fault counts when it is still there a second later */
  await pool([6, 8, 5, 15, 13, 12, 3, 7, 14, 1].map(s => async () => { const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message)); await page.goto(BASE + PAGE + '?mute=1#watch'); await page.waitForFunction(() => window.__lesson); await page.waitForTimeout(700); await page.evaluate(i => { __lesson.go(i ? 0 : 1); __lesson.go(i); }, s - 1); await page.waitForTimeout(500); await page.click('#play'); let last = [], pics = new Set(), k = 0;
    for (let i = 0; i < 45; i++) { await page.waitForTimeout(900); const r = await read(page); r.out.filter(m => last.includes(m)).forEach(m => ok(false, `2: step ${s} at ${width}, playing: ${m}`)); last = r.out; if (!pics.has(r.pic)) { pics.add(r.pic); await snap(`p${String(s).padStart(2, '0')}-${++k}`, page); }
      if (!/Pause/.test(await page.innerText('#play'))) break; }
    ok(pics.size > 1, `2: step ${s} at ${width} builds with the voice (${pics.size} states)`); await page.close(); }), 5);
  /* 4: steps 10, 11 and 12 share one graph: every label, frame by frame, through each change */
  for (const s of [10, 11]) { await page.evaluate(i => __lesson.go(i), s - 1); await page.waitForTimeout(2600);
    const seen = await page.evaluate(i => new Promise(res => { const o = {}, t0 = performance.now(); __lesson.go(i); const f = () => { document.querySelectorAll('.pic:not([hidden]) svg text').forEach(t => { if (!t.getClientRects().length || t.closest('.q1')) return; const m = t.getScreenCTM(); (o[t.textContent] = o[t.textContent] || []).push(parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b)); }); performance.now() - t0 < 2200 ? requestAnimationFrame(f) : res(o); }; requestAnimationFrame(f); }), s);
    for (const [t, v] of Object.entries(seen)) ok(Math.max(...v) - Math.min(...v) < .6, `4: "${t}" changes size from step ${s} to ${s + 1} at ${width}: ${Math.min(...v).toFixed(1)} to ${Math.max(...v).toFixed(1)} px`); }
  /* 3: the Do */
  await page.goto(BASE + PAGE + '?mute=1#do'); await page.reload(); await page.waitForTimeout(900); if (!await page.locator('#dpred').count()) await page.locator('#do .mount button').click();
  await page.fill('#dpred', '240'); await page.keyboard.press('Enter'); await page.waitForTimeout(700);
  const state = () => page.evaluate(() => ({ live: document.querySelector('#do .live').innerText, gap: document.querySelector('#do .live').getBoundingClientRect().top - document.querySelector('#dsl').getBoundingClientRect().bottom, out: document.querySelector('#do output').innerText, fb: document.querySelector('#dfb').innerText, pic: [...document.querySelectorAll('.u-fig svg')].filter(s => s.getClientRects().length).map(s => s.getAttribute('aria-label') + ' ' + [...s.querySelectorAll('text')].map(t => t.textContent).join(' | ')).join(' ') }));
  { const r = await state(); ok(/^✗/.test(r.live) && r.gap >= 0 && r.gap < 90, `3: at ${width} the verdict stands by the slider: ${JSON.stringify(r)}`); await snap('do-start'); }
  for (const [typed, shown, mark, says] of [['400', 300, '✗', /at 300 min.*dry/], ['230', 230, '✗', /at 230 min.*short/], ['215', 215, '✗', /it would land with 1,4\d\d kg: \d\d kg short of the reserve\. So close.*keep at least 4 figures/], ['180.5', 180, '✓', /at 180 min is safe/], ['40', 60, '✓', /at 60 min, turning back is safe/], ['214', 214, '✓', /Right: 214 min/]]) {
    await page.fill('#dans', typed); await page.press('#dans', 'Enter'); await page.waitForTimeout(700); const r = await state();
    ok(r.live.startsWith(mark) && r.out.startsWith(`${shown} min`) && r.pic.includes(`minute ${shown},`) && r.pic.includes(mark) && says.test(r.fb), `3: at ${width}, answer ${typed}: slider, verdict, picture and feedback must agree on ${shown} min: ${JSON.stringify(r)}`);
    if (['215', '40', '214', '400'].includes(typed)) await snap(`do-${typed}`); }
  ok(!errors.length, `page errors at ${width}: ${errors.join('; ')}`); await ctx.close();
  { const c2 = await make('reduce'), p = await c2.newPage(); await p.goto(BASE + PAGE + '?mute=1'); await p.waitForTimeout(1200); ok(await p.evaluate(() => !document.querySelector('.u-fig svg').getAnimations({ subtree: true }).some(a => a.playState === 'running')), `5: at ${width} nothing moves under reduced motion`); await snap('loop-reduced', p); await c2.close(); } }
await b.close(); srv.close(); console.log(fails ? `f2 stage: ${fails} failed of ${n}` : `f2 stage: all ${n} passed`); process.exit(fails ? 1 : 0);
