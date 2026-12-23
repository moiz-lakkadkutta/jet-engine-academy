#!/usr/bin/env node
/* t3 on the built look (the unit page tools/build-units.mjs makes, built here in memory: nothing is written to the repo), at
   390×844 and 1280×800 with captions on. #67's design review, points 1 to 4:
     node modules/02-thermofluids/lessons/t3/test/stage.mjs [folder for a frame of every step and answer]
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
const PAGE = 'modules/02-thermofluids/units/t3.html', built = buildUnit(process.env.T3_DIR || UNIT.replace(/\/$/, '')), html = built.html || built;
const { srv, BASE } = await serve(), b = await chromium.launch();
/* step: [what to type or which choice, what must show once answered, what must not show before] */
const ASK = { 3: [1, /cruise/, /less dense/], 7: ['p/(R*T)', /p\/\(RT\)/, /p ?\/ ?\(RT\)/], 8: [1, /cruise/, /a third/], 9: ['0.380', /0\.380 kg/, /0\.380/], 13: ['1.667', /1\.667/, /1\.667/], 15: ['649', /649 kJ/, /649/] };
const onStage = p => p.evaluate(() => { const vis = e => { for (let q = e; q && q !== document.body; q = q.parentElement) { const c = getComputedStyle(q); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .9) return false; } return e.getClientRects().length > 0; };
  const svg = document.querySelector('.pic:not([hidden]) svg'), eq = document.querySelector('#eq');
  const board = [...eq.querySelectorAll('.tk')].filter(vis).map(t => t.textContent + (a => a === 'none' || a === 'normal' ? '' : a.replace(/^"|"$/g, ''))(getComputedStyle(t, '::after').content)).join(' ');
  return { board, pic: [...svg.querySelectorAll('text')].filter(vis).map(t => t.textContent).join(' | '), alt: svg.getAttribute('aria-label') + ' ' + (eq.getAttribute('aria-label') || ''), late: [...svg.querySelectorAll('[data-at]:not(.at)')].length }; });
const layout = p => p.evaluate(() => { const svg = document.querySelector('.pic:not([hidden]) svg'), out = [];
  const shown = e => { for (let q = e; q && q !== svg; q = q.parentElement) { const c = getComputedStyle(q); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .02) return false; } return true; };   // opacity: the opening picture's two words take turns (loop.mjs holds that they never show together)
  const T = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && !t.closest('defs') && t.closest('svg') === svg && !t.classList.contains('print'));   // print: words printed on a drawn thing (the bag, the balloon). backdrop: the cabin wall behind the whole opening picture
  T.filter(t => t.classList.contains('u-off')).forEach(t => out.push(`"${t.textContent}" removed for want of room`));
  const L = T.filter(t => shown(t) && t.getClientRects().length).map(t => { const r = t.getBoundingClientRect(), m = t.getCTM(), px = parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b), h = r.height; return { t: t.textContent, px, plain: !/\b(b|mid|big)\b/.test(t.getAttribute('class') || ''), l: r.left, r: r.right, a: r.top + h * .2, b: r.bottom - h * .22 }; });
  L.forEach((x, i) => { if (x.px < 13.95) out.push(`"${x.t}" is ${x.px.toFixed(1)} px`); L.slice(i + 1).forEach(y => { if (Math.min(x.r, y.r) - Math.max(x.l, y.l) > 0 && Math.min(x.b, y.b) - Math.max(x.a, y.a) > 0) out.push(`"${x.t}" on "${y.t}"`); }); });
  for (const e of svg.querySelectorAll('line,path,circle,rect')) { if (e.closest('defs,marker') || !shown(e)) continue; const c = getComputedStyle(e); if (c.stroke === 'none' && c.fill === 'none') continue; const m = e.getScreenCTM(), hit = new Set();
    if (c.fill !== 'none') for (const x of L) for (let i = 0; i <= 6; i++) { const P = new DOMPoint(x.l + (x.r - x.l) * i / 6, (x.a + x.b) / 2).matrixTransform(m.inverse()); if (e.isPointInFill(P)) hit.add(x.t); }
    if (c.stroke !== 'none') { const n = e.getTotalLength(), k = Math.ceil(n / 3); for (let i = 0; i <= k; i++) { const q = e.getPointAtLength(n * i / k), s = new DOMPoint(q.x, q.y).matrixTransform(m); for (const x of L) if (s.x > x.l && s.x < x.r && s.y > x.a && s.y < x.b) hit.add(x.t); } }
    if (!e.classList.contains('backdrop')) hit.forEach(t => out.push(`"${t}" on a ${e.tagName}`)); }
  return { out: [...new Set(out)], n: L.length, px: (L.find(x => x.plain) || {}).px }; });
for (const [width, height] of [[390, 844], [1280, 800]].filter(([w]) => !process.env.QA_VIEWPORT || +process.env.QA_VIEWPORT === w)) {
  const ctx = await b.newContext({ viewport: { width, height } }); await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html })); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto(BASE + PAGE + '#watch'); await page.waitForTimeout(1200);
  const at = () => page.$eval('#count', e => +e.textContent.split('/')[0]), snap = async t => { if (!OUT) return; await page.waitForFunction(() => !['#eq', '#ghosts'].some(q => document.querySelector(q)?.getAnimations({ subtree: true }).some(a => a.playState === 'running')), null, { timeout: 4000 }).catch(() => {}); await page.waitForTimeout(150); await page.screenshot({ path: `${OUT}${width}-${t}.png` }); }, sizes = [];
  const whole = async (s, when) => { await page.evaluate(() => document.querySelectorAll('.pic svg [data-at]').forEach(e => e.classList.add('at'))); await page.waitForTimeout(1500); const r = await layout(page), max = /^(5|15)$/.test(String(s)) ? 8 : 7;
    r.out.forEach(m => ok(false, `2: step ${s} at ${width}, ${when}: ${m}`)); ok(r.n <= max, `2: step ${s} at ${width}, ${when}: ${r.n} labels`); if (r.px) sizes.push([s, r.px]); await snap(`s${String(s).padStart(2, '0')}${when === 'answered' ? '-answered' : ''}`); };
  ok(await page.getAttribute('#u-cc', 'aria-pressed') === 'true', `captions are on at ${width}`);
  for (let s = 1; s <= 16; s++) { ok(await at() === s, `step ${s} reached at ${width}`); const a = ASK[s]; await page.waitForTimeout(500);
    if (a) { const q = await onStage(page); ok(!a[2].test(`${q.board} ${q.pic} ${q.alt}`), `1: step ${s} at ${width}: the answer shows before it is given: ${q.board} / ${q.pic} / ${q.alt}`);
      const go = async () => { if (typeof a[0] === 'string') { await page.fill('.u-lesson .ask input', a[0]); await page.keyboard.press('Enter'); } else await page.locator('.u-lesson .ask .choices button').nth(a[0]).click(); await page.waitForTimeout(700); };
      await go(); const d = await onStage(page); ok(!/\?|=\s*$/.test(`${d.board}\n${d.pic}`.replace(/\n/g, ' | ')) && !/=\s*$/.test(d.board), `1: step ${s} at ${width}: a question mark or an empty "=" stays: ${d.board} / ${d.pic}`);
      ok(a[1].test(`${d.board} ${d.pic}`), `1: step ${s} at ${width}: the answer is not on the board and in the picture: ${d.board} / ${d.pic}`); ok(!d.late, `1: step ${s} at ${width}: ${d.late} parts missing after an early answer`);
      await whole(s, 'answered'); await page.locator('.u-lesson .ask .go').click(); }
    else { await whole(s, 'whole'); if (s < 16) { await page.click('#next'); await page.waitForTimeout(250); if (await at() === s) await page.click('#next'); } }
    await page.waitForTimeout(350); }
  { const v = sizes.filter(([s]) => s < 16).map(x => x[1]), lo = Math.min(...v), hi = Math.max(...v); ok(hi / lo <= 1.1, `4: labels change size between steps at ${width}: ${sizes.map(([s, p]) => `${s}: ${p.toFixed(1)}`).join(', ')}`); console.log(`     labels at ${width}: ${lo.toFixed(1)} to ${hi.toFixed(1)} px`); }
  /* 3: the design task */
  await page.goto(BASE + PAGE + '#do'); await page.reload(); await page.waitForTimeout(900); if (await page.locator('#dpred').count() === 0) await page.locator('#do .mount button').click();
  const H = await page.evaluate(() => { const q = T3.hand(5); return [q.rho.v.toPrecision(4), q.ratio.v.toPrecision(3)]; }), live = async () => `${await page.innerText('#do output')} · ${await page.innerText('#do .live')}`, pic = () => page.evaluate(() => [...document.querySelectorAll('.dpic svg')].filter(s => s.getClientRects().length).map(s => s.getAttribute('aria-label')).join(' '));
  const labels = async when => { const o = await page.evaluate(() => { const svg = [...document.querySelectorAll('.dpic svg')].find(s => s.getClientRects().length), k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width, out = [], t = [...svg.querySelectorAll('text')].map(e => [e.textContent, parseFloat(getComputedStyle(e).fontSize) * k, e.getBoundingClientRect()]); t.forEach(([a, px, r], i) => { if (px < 13.95) out.push(`${a} ${px.toFixed(1)} px`); t.slice(i + 1).forEach(([b, , q]) => { if (Math.min(r.right, q.right) > Math.max(r.left, q.left) && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 5) out.push(`${a} on ${b}`); }); }); return out; }); ok(!o.length, `2: the cooler ${when} at ${width}: ${o.join('; ')}`); };
  await page.fill('#dpred', '5'); await page.keyboard.press('Enter'); await page.waitForTimeout(700); await snap('do-open'); await labels('open'); ok(/covered/.test(await live()), `3: at ${width} the density is covered at first: ${await live()}`);
  await page.fill('#dens', H[0]); await page.keyboard.press('Enter'); await page.fill('#dratio', H[1]); await page.keyboard.press('Enter'); await page.waitForTimeout(700); await snap('do-hand'); ok(/the same as your prediction/.test(await live()), `3: at ${width} beside the slider: ${await live()}`);
  await page.focus('#dsl'); await page.keyboard.press('ArrowRight'); ok(/✗ less dense/.test(await live()), `3: at ${width} a worse cooler: ${await live()}`); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); ok(/✓ denser/.test(await live()), `3: at ${width} a better cooler: ${await live()}`);
  for (const v of [1, 8, 0]) { await page.fill('#dans', String(v)); await page.keyboard.press('Enter'); await page.waitForTimeout(500); ok((await pic()).startsWith(`${v} row`), `3: at ${width} the feedback is about ${v} rows, the picture says: ${await pic()}`); await labels(`${v} rows`); }
  await snap('do-wrong'); await page.fill('#dans', '3'); await page.keyboard.press('Enter'); await page.waitForTimeout(700); ok((await pic()).startsWith('3 rows'), `3: at ${width} the picture shows the answer`); await page.click('.whyq [data-k="1"]'); await page.waitForTimeout(600); { const v = await page.evaluate(() => { const r = document.querySelector('#do .fbw').getBoundingClientRect(); return [r.top, innerHeight]; }); ok(v[0] >= 0 && v[0] < v[1] - 60, `3: at ${width} the explanation starts in view (${v.map(Math.round)})`); } await snap('do-end');
  ok(!errors.length, `page errors at ${width}: ${errors.join('; ')}`); await ctx.close(); }
await b.close(); srv.close(); console.log(fails ? `t3 stage: ${fails} failed of ${n}` : `t3 stage: all ${n} passed`); process.exit(fails ? 1 : 0);
