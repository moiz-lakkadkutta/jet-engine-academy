#!/usr/bin/env node
/* t2 on the built look (the unit page tools/build-units.mjs makes, built here in memory: nothing is written to the repo), at
   390×844 and 1280×800 with captions on. #67's design review, points 1 to 4:
     node modules/02-thermofluids/lessons/t2/test/stage.mjs [folder for a frame of every step and answer]
   test/unit-page.mjs runs it too, at the gate's viewport (QA_VIEWPORT), so the lessons gate holds these points.
   1  a question's answer is nowhere on the board or picture, nor in their text alternatives, before it is given; the moment
      it is given (even with the voice on its first sentence) no "?" or empty "=" stays, the answer shows, and no part is missing;
   2  with the whole picture drawn, at most 7 labels (8 where the step gives numbers to work with), each at least 14 px, none on
      a shape, a line, a pattern or another label, none removed by the page for want of room;
   3  the design task: the verdict stands beside the slider, and the picture is at the temperature the feedback names;
   4  the labels keep one size from step to step (within 10 %). */
import { mkdirSync } from 'node:fs';
import { chromium, serve, open, ROOT, UNIT } from './serve.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
const OUT = process.argv[2] ? process.argv[2].replace(/\/$/, '') + '/' : ''; if (OUT) mkdirSync(OUT, { recursive: true });
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const PAGE = 'modules/02-thermofluids/units/t2.html', built = buildUnit(process.env.T2_DIR || UNIT.replace(/\/$/, '')), html = built.html || built;
const { srv, BASE } = await serve(), b = await chromium.launch();
/* step: [what to type or which choice, what must show once answered, what must not show before] */
const ASK = { 2: [2, /never all work/, /never all/], 5: [0, /water/, /\bwater’s entropy rises|\bwater\b(?!’s\?)/], 7: ['1 - Tc/Th', /1 − Tc\/Th/, /1 − ?Tc/], 8: ['3.87', /3\.87 MW/, /3\.87|3\.9/], 12: ['11.7', /11\.7 J/, /11\.7/], 13: [0, /326\.6 K/, /326|3\.8|R\/cp/] };
const onStage = p => p.evaluate(() => { const vis = e => { for (let q = e; q && q !== document.body; q = q.parentElement) { const c = getComputedStyle(q); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .9) return false; } return e.getClientRects().length > 0; };
  const svg = document.querySelector('.pic:not([hidden]) svg'), eq = document.querySelector('#eq');
  const board = [...eq.querySelectorAll('.tk')].filter(vis).map(t => t.textContent + (a => a === 'none' || a === 'normal' ? '' : a.replace(/^"|"$/g, ''))(getComputedStyle(t, '::after').content)).join(' ');
  return { board, pic: [...svg.querySelectorAll('text')].filter(vis).map(t => t.textContent).join(' | '), alt: svg.getAttribute('aria-label') + ' ' + (eq.getAttribute('aria-label') || ''), late: [...svg.querySelectorAll('[data-at]:not(.at)')].length }; });
const layout = p => p.evaluate(() => { const svg = document.querySelector('.pic:not([hidden]) svg'), out = [];
  const shown = e => { for (let q = e; q && q !== svg; q = q.parentElement) { const c = getComputedStyle(q); if (c.display === 'none' || c.visibility === 'hidden') return false; } return true; };
  const T = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && !t.closest('defs') && t.closest('svg') === svg);
  T.filter(t => t.classList.contains('u-off')).forEach(t => out.push(`"${t.textContent}" removed for want of room`));
  const L = T.filter(t => shown(t) && t.getClientRects().length).map(t => { const r = t.getBoundingClientRect(), m = t.getCTM(), px = parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b), h = r.height; return { t: t.textContent, px, plain: !/\b(b|mid|big)\b/.test(t.getAttribute('class') || ''), l: r.left, r: r.right, a: r.top + h * .2, b: r.bottom - h * .22 }; });
  L.forEach((x, i) => { if (x.px < 13.95) out.push(`"${x.t}" is ${x.px.toFixed(1)} px`); L.slice(i + 1).forEach(y => { if (Math.min(x.r, y.r) - Math.max(x.l, y.l) > 0 && Math.min(x.b, y.b) - Math.max(x.a, y.a) > 0) out.push(`"${x.t}" on "${y.t}"`); }); });
  for (const e of svg.querySelectorAll('line,path,circle,rect')) { if (e.closest('defs,marker') || !shown(e)) continue; const c = getComputedStyle(e); if (c.stroke === 'none' && c.fill === 'none') continue; const m = e.getScreenCTM(), hit = new Set();
    if (c.fill !== 'none') for (const x of L) for (let i = 0; i <= 6; i++) { const P = new DOMPoint(x.l + (x.r - x.l) * i / 6, (x.a + x.b) / 2).matrixTransform(m.inverse()); if (e.isPointInFill(P)) hit.add(x.t); }
    if (c.stroke !== 'none') { const n = e.getTotalLength(), k = Math.ceil(n / 3); for (let i = 0; i <= k; i++) { const q = e.getPointAtLength(n * i / k), s = new DOMPoint(q.x, q.y).matrixTransform(m); for (const x of L) if (s.x > x.l && s.x < x.r && s.y > x.a && s.y < x.b) hit.add(x.t); } }
    hit.forEach(t => out.push(`"${t}" on a ${e.tagName}`)); }
  return { out: [...new Set(out)], n: L.length, px: (L.find(x => x.plain) || {}).px }; });
for (const [width, height] of [[390, 844], [1280, 800]].filter(([w]) => !process.env.QA_VIEWPORT || +process.env.QA_VIEWPORT === w)) {
  const ctx = await b.newContext({ viewport: { width, height } }); await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(BASE + PAGE + '#watch'); await page.waitForTimeout(1200);
  const at = () => page.$eval('#count', e => +e.textContent.split('/')[0]), snap = async t => { if (!OUT) return; await page.waitForFunction(() => !['#eq', '#ghosts'].some(q => document.querySelector(q)?.getAnimations({ subtree: true }).some(a => a.playState === 'running')), null, { timeout: 4000 }).catch(() => {}); await page.waitForTimeout(150); await page.screenshot({ path: `${OUT}${width}-${t}.png` }); }, sizes = [];
  const whole = async (s, when) => { await page.evaluate(() => document.querySelectorAll('.pic svg [data-at]').forEach(e => e.classList.add('at'))); await page.waitForTimeout(1500); const r = await layout(page), max = /^(3|4|5|8|12|13)$/.test(String(s)) ? 8 : 7;
    r.out.forEach(m => ok(false, `2: step ${s} at ${width}, ${when}: ${m}`)); ok(r.n <= max, `2: step ${s} at ${width}, ${when}: ${r.n} labels`); if (r.px) sizes.push([s, r.px]); await snap(`s${String(s).padStart(2, '0')}${when === 'answered' ? '-answered' : ''}`); };
  ok(await page.getAttribute('#u-cc', 'aria-pressed') === 'true', `captions are on at ${width}`);
  for (let s = 1; s <= 15; s++) { ok(await at() === s, `step ${s} reached at ${width}`); const a = ASK[s]; await page.waitForTimeout(500);
    if (a) { const q = await onStage(page); ok(!a[2].test(s === 5 ? q.pic.replace('cold water', '') : `${q.board} ${q.pic} ${q.alt}`), `1: step ${s} at ${width}: the answer shows before it is given: ${q.board} / ${q.pic} / ${q.alt}`);
      const go = async () => { if (typeof a[0] === 'string') { await page.fill('.u-lesson .ask input', a[0]); await page.keyboard.press('Enter'); } else await page.locator('.u-lesson .ask .choices button').nth(a[0]).click(); await page.waitForTimeout(700); };
      if (s > 6) { const right = a[0]; a[0] = typeof right === 'string' ? (s === 7 ? 'Tc/Th' : '5000') : (right + 1) % 3; await go(); a[0] = right; const w = await onStage(page); ok(!a[2].test(`${w.board} ${w.pic} ${w.alt}`), `1: step ${s} at ${width}: the answer shows after a wrong one: ${w.board} / ${w.pic} / ${w.alt}`); }
      await go(); const d = await onStage(page); ok(!/\?|=\s*$/.test(`${d.board}\n${d.pic}`.replace(/\n/g, ' | ')) && !/=\s*$/.test(d.board), `1: step ${s} at ${width}: a question mark or an empty "=" stays: ${d.board} / ${d.pic}`);
      const times = (`${d.board}\n${s === 5 ? d.pic.replace('cold water', '') : d.pic}`.match(new RegExp(a[1].source, 'g')) || []).length, sup = s !== 13 || (/^T2=T1×\(p2\/p1\)R\/cp$/.test(d.board.replace(/\\00a0|\s/g, '')) && await page.$eval('#eq sup', e => e.textContent === 'R/cp').catch(() => false));
      ok(times === 1 && a[1].test(s < 7 || s === 13 ? d.pic : d.board) && sup, `1: step ${s} at ${width}: the answer must stand once on the stage, on the board if it is an equation (${times} times): ${d.board} / ${d.pic}`); ok(!d.late, `1: step ${s} at ${width}: ${d.late} parts missing after an early answer`);
      await whole(s, 'answered'); await page.locator('.u-lesson .ask .go').click(); }
    else { await whole(s, 'whole'); if (s < 15) { await page.click('#next'); await page.waitForTimeout(250); if (await at() === s) await page.click('#next'); } }
    await page.waitForTimeout(350); }
  { const v = sizes.filter(([s]) => s < 15).map(x => x[1]), lo = Math.min(...v), hi = Math.max(...v); ok(hi / lo <= 1.1, `4: labels change size between steps at ${width}: ${sizes.map(([s, p]) => `${s}: ${p.toFixed(1)}`).join(', ')}`); console.log(`     labels at ${width}: ${lo.toFixed(1)} to ${hi.toFixed(1)} px`); }
  /* steps 10 and 11 are no questions, yet step 10's board opens with "?": it ends without one, and step 11, played to its last sentence, ends on the whole formula */
  await page.goto(BASE + PAGE + '#watch'); await page.reload(); await page.waitForTimeout(900); for (let i = 1; i < 15 && await at() < 11; i++) { await page.click('#next'); await page.waitForTimeout(300); if (await page.locator('.u-lesson .ask .choices button').first().isVisible().catch(() => false)) { await page.locator('.u-lesson .ask .choices button').nth(ASK[await at()][0]).click(); await page.locator('.u-lesson .ask .go').click(); await page.waitForTimeout(300); } else if (await page.locator('.u-lesson .ask input').first().isVisible().catch(() => false)) { await page.fill('.u-lesson .ask input', ASK[await at()][0]); await page.keyboard.press('Enter'); await page.locator('.u-lesson .ask .go').click(); await page.waitForTimeout(300); } }
  { const t10 = await page.evaluate(() => { const e = window.LESSON.steps[9].eqAt; return e[Math.max(...Object.keys(e).map(Number))].flat().join(' '); }); ok(!t10.includes('?'), `1: step 10 ends on "${t10}"`);
    const e = await page.evaluate(() => window.LESSON.steps[10].eqAt), last = e[Math.max(...Object.keys(e).map(Number))].flat().join(' '); ok(!last.includes('?') && last.includes('p₂/p₁'), `1: step 11 ends on "${last}"`);
    ok(await at() === 11, `step 11 reached again at ${width}: ${await at()}`); const end = await page.waitForFunction(() => (t => /cp ?ln/.test(t) && /R ?ln/.test(t) && !/\?/.test(t))(document.querySelector('#eq').textContent), null, { timeout: 60000 }).then(() => true, () => false); ok(end, `1: step 11 at ${width}: the formula is not whole at the end`); await page.waitForTimeout(1500); await snap('s11-end'); }
  /* 3: the design task */
  await page.goto(BASE + PAGE + '#do'); await page.reload(); await page.waitForTimeout(900); if (await page.locator('#dpred').count() === 0) await page.locator('#do .mount button').click();
  const calc = await page.evaluate(() => ({ c: T2.caught(600), w: T2.won(600) }));
  await page.fill('#dpred', '600'); await page.keyboard.press('Enter'); await page.waitForTimeout(700); await snap('do-open');
  const out = async () => `${await page.innerText('#do output')} · ${await page.innerText('#do .live')}`, pic = () => page.evaluate(() => [...document.querySelectorAll('.dpic svg')].filter(s => s.getClientRects().length).map(s => s.getAttribute('aria-label')).join(' '));
  ok(/the same as at your prediction/.test(await out()) && !/119\.3/.test(await page.innerText('#do .model')), `3: at ${width} before the hand check: ${await out()}`);
  await page.fill('#dheat', calc.c.toFixed(1)); await page.keyboard.press('Enter'); await page.fill('#dwork', calc.w.toFixed(1)); await page.keyboard.press('Enter'); await page.waitForTimeout(700); await snap('do-hand');
  ok(/the same as your 119\.3/.test(await out()), `3: at ${width} the slider starts at the prediction: ${await out()}`);
  await page.focus('#dsl'); await page.keyboard.press('ArrowRight'); ok(/✗ less/.test(await out()), `3: at ${width} a worse boiler says ✗ beside the slider: ${await out()}`); await snap('do-worse');
  await page.keyboard.press('PageDown'); ok(/✓ more/.test(await out()), `3: at ${width} a better boiler says ✓ beside the slider: ${await out()}`);
  { const g = await page.evaluate(() => { const S = document.querySelector('#do .slider'), R = [...S.children].filter(e => e.getClientRects().length && e.textContent.trim() || e.id === 'dsl').map(e => { const g = document.createRange(); g.selectNodeContents(e); return [e.id === 'dsl' ? 'slider' : e.textContent, e.matches('label,output,.live') ? g.getBoundingClientRect() : e.getBoundingClientRect()]; }), box = S.getBoundingClientRect(), out = []; R.forEach(([n, r], i) => { if (r.left < box.left || r.right > box.right) out.push(`${n} leaves the box`); R.slice(i + 1).forEach(([m, q]) => { if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 1) out.push(`${n} over ${m}`); }); }); const x = [...S.querySelectorAll('.mini')].sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).map(b => b.textContent).join(' '); if (x !== '−100 −10 +10 +100') out.push('buttons in the order ' + x);
      if (document.querySelector('#do .live').getBoundingClientRect().top - document.querySelector('#dsl').getBoundingClientRect().bottom > 80) out.push('the verdict is far from the slider'); return out; }); ok(!g.length, `3: at ${width} the slider block: ${g.join('; ')}`); }
  for (const v of [495, 700]) { await page.fill('#dans', String(v)); await page.keyboard.press('Enter'); await page.waitForTimeout(500); ok((await pic()).includes(`${v} kelvin`) && (await out()).startsWith(`${v} K`), `3: at ${width} the feedback is about ${v} K, the picture says: ${await pic()}`); }
  await snap('do-wrong'); await page.fill('#dans', '480'); await page.keyboard.press('Enter'); await page.waitForTimeout(700); ok((await pic()).includes('480 kelvin'), `3: at ${width} the picture shows the answer`); await snap('do-right'); await page.click('.whyq [data-k="2"]'); await page.waitForTimeout(600); { const v = await page.evaluate(() => { const r = document.querySelector('#do .fbw').getBoundingClientRect(); return [r.top, innerHeight]; }); ok(v[0] >= 0 && v[0] < v[1] - 60, `3: at ${width} the explanation starts in view (${v.map(Math.round)})`); } await snap('do-end');
  ok(!errors.length, `page errors at ${width}: ${errors.join('; ')}`); await ctx.close(); }
/* 5: a step without a question on a small upright phone gets more room (the page's .u-lean). Step 1 fills it with the taller arrangement; step 2 asks, so it
   has the low one, and so has step 1 on a phone on its side */
if (!process.env.QA_VIEWPORT || +process.env.QA_VIEWPORT === 390) await Promise.all([[390, 664], [375, 667], [360, 640], [390, 780], [664, 390]].map(async ([width, height]) => {
  const ctx = await b.newContext({ viewport: { width, height } }); await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
  const page = await ctx.newPage(); await page.goto(BASE + PAGE + '#watch'); await page.waitForTimeout(1200); const up = height > width;
  for (const s of [1, 2]) { if (s === 2) await page.click('#next'); await page.waitForTimeout(500); await page.evaluate(() => document.querySelectorAll('.pic svg [data-at]').forEach(e => e.classList.add('at'))); await page.waitForTimeout(1500);
    const which = await page.evaluate(() => ['l', 'n'].filter(k => { const e = document.querySelector('.pic:not([hidden]) svg .ph' + k); return e && getComputedStyle(e).display !== 'none'; }).join()), r = await layout(page);
    ok(which === (up && s === 1 ? 'l' : 'n') || (!up && !which), `5: step ${s} at ${width}x${height}: the arrangement is "${which}"`); r.out.forEach(m => ok(false, `5: step ${s} at ${width}x${height}: ${m}`)); if (OUT) await page.screenshot({ path: `${OUT}short-${width}x${height}-s${s}.png` }); }
  await ctx.close(); }));
await b.close(); srv.close(); console.log(fails ? `t2 stage: ${fails} failed of ${n}` : `t2 stage: all ${n} passed`); process.exit(fails ? 1 : 0);
