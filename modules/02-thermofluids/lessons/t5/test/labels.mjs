// No label of a stage picture may be hidden for lack of room (unit.js `declutter` gives such a label the class u-off), moved more than half
// its own height from the place it is drawn at, or lie on another label. Every Watch step with every part of its picture shown, before and
// after the answer, and the picture beside the home, Review, Practise and Do, on the built unit page. 640 x 400 is 200 % zoom on a small laptop.
//   node tools/build-units.mjs t5 && node modules/02-thermofluids/lessons/t5/test/labels.mjs [--steps 7,8] [--sizes 375x667] [--shots folder] [--dark] [--jobs 6]
// The sizes are independent and mostly wait for pictures to settle, so several are open at once (--jobs), each in its own browser context.
import fs from 'node:fs'; import { serve, open, chromium, ROOT } from './serve.mjs';
const PAGE = 'modules/02-thermofluids/units/t5.html', A = process.argv, arg = n => (A.includes(n) ? A[A.indexOf(n) + 1] : ''), only = arg('--steps').split(',').filter(Boolean).map(Number), shots = arg('--shots');
if (!fs.existsSync(ROOT + '/' + PAGE)) { console.log('build the page first: node tools/build-units.mjs t5'); process.exit(1); }
const WATCH = [[640, 400], [390, 844], [390, 800], [390, 664], [375, 667], [360, 640], [320, 640], [1280, 800]], PARTS = [...WATCH, [900, 700], [960, 700], [1024, 768], [1100, 800], [1366, 768]], want = arg('--sizes').split(',').filter(Boolean), pick = l => want.length ? l.filter(s => want.includes(s.join('x'))) : l;
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch({ args: ['--mute-audio'] }); let bad = 0, seen = 0, looks = 0;
const read = p => p.evaluate(() => { const svg = [...document.querySelectorAll('#u-stage .pic svg, #u-stage .u-fig svg')].find(e => e.getClientRects().length && e.checkVisibility({ visibilityProperty: true }) && !e.parentElement.closest('svg')); if (!svg) return null;
  const T = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && !t.closest('defs')), on = t => t.getClientRects().length > 0 && t.checkVisibility({ visibilityProperty: true, opacityProperty: true }), box = t => t.getBoundingClientRect(), off = T.filter(t => t.classList.contains('u-off')).map(t => t.textContent), V = T.filter(t => !t.classList.contains('u-off') && on(t)), moved = [], hit = [];
  for (const t of V) { const m = /translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(t.style.transform), c = t.getScreenCTM(); if (!t.dataset.uy || !m) continue; const px = Math.hypot(m[1], m[2]) * Math.hypot(c.a, c.b); if (px > box(t).height / 2) moved.push(`${t.textContent} by ${px.toFixed(0)} px`); }
  V.forEach((a, i) => V.slice(i + 1).forEach(d => { const x = box(a), y = box(d); if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > .3 * Math.min(x.height, y.height)) hit.push(`${a.textContent} on ${d.textContent}`); }));
  return { n: V.length + off.length, off, moved, hit }; });
const judge = async (p, w, h, name, need) => { const r = await read(p); if (!r && !need) return; looks++; const f = r ? [...r.off.map(t => 'hidden: ' + t), ...r.moved.map(t => 'moved: ' + t), ...r.hit.map(t => 'overlap: ' + t)] : ['no picture']; if (r && !r.n) f.push('no labels found'); seen += r ? r.n : 0; bad += f.length; if (f.length) console.log(`FAIL ${w} x ${h}, ${name}: ${f.join('; ')}`);
  if (shots) await p.screenshot({ path: `${shots}/${name.replace(/\W+/g, '-')}-${w}x${h}.png` }); };
const JOBS = +arg('--jobs') || 6, tasks = [], each = (list, fn) => list.forEach(x => tasks.push(() => fn(x)));
each(pick(WATCH), async ([w, h]) => { const { page: p, ctx, errors } = await open(b, BASE, PAGE + '?mute=1#watch', { width: w, height: h, dark: A.includes('--dark') }); await p.waitForFunction(() => window.__lesson); await p.waitForTimeout(600);
  const B = await p.evaluate(() => window.__lesson.B.map(x => x.ask ? { ans: x.ask.ans, num: x.ask.num, expr: x.ask.expr } : null));
  const look = async name => { await p.evaluate(() => document.querySelectorAll('.u-watchstage .pic svg [data-at]').forEach(e => e.classList.add('at'))); await p.waitForTimeout(1500); await judge(p, w, h, name, true); };
  for (let i = 0; i < B.length; i++) { if (only.length && !only.includes(i + 1)) continue; await p.evaluate(i => window.__lesson.go(i), i); await p.waitForTimeout(300); await look(`step ${i + 1}`); const a = B[i];
    if (!a) continue;
    if (a.ans !== undefined) await p.click(`.ask .choices button[data-j="${a.ans}"]`); else { await p.fill('.ask input', a.expr || String(+a.num.toPrecision(4))); await p.keyboard.press('Enter'); } await p.waitForTimeout(300); await look(`step ${i + 1} answered`); }
  if (errors.length) { bad++; console.log('FAIL page errors: ' + errors.join('; ')); } await ctx.close(); });
if (!only.length) each(pick(PARTS).flatMap(z => ['home', 'review', 'practise', 'do'].map(part => [...z, part])), async ([w, h, part]) => { const { page: p, ctx, errors } = await open(b, BASE, PAGE + '?mute=1' + (part === 'home' ? '' : '#' + part), { width: w, height: h, dark: A.includes('--dark') }); await p.waitForTimeout(1500); await judge(p, w, h, part, false);
  if (part === 'do') for (const k of [0, .5, 1]) { if (await p.evaluate(k => { const m = document.querySelector('#do .model'), g = m && m.querySelector('input[type=range]'); if (!g) return false; m.hidden = false; g.value = +g.min + k * (g.max - g.min); g.dispatchEvent(new Event('input', { bubbles: true })); return true; }, k)) { await p.waitForTimeout(400); await judge(p, w, h, `do at ${k * 100} percent`, false); } }
  if (errors.length) { bad++; console.log('FAIL page errors: ' + errors.join('; ')); } await ctx.close(); });
await Promise.all(Array.from({ length: JOBS }, async () => { while (tasks.length) await tasks.shift()(); }));
await b.close(); srv.close(); console.log(`t5 labels: ${looks} views, ${seen} labels, ${bad} failed`); process.exit(bad ? 1 : 0);
