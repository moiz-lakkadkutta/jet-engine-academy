// No label of a Watch picture may be hidden for lack of room (unit.js `declutter` gives such a label the class u-off): every step,
// with every part of its picture shown, and no label over another, before and after the answer, on the built unit page. 640 x 400 is 200 % zoom on a small laptop.
//   node tools/build-units.mjs c3 && node modules/03-cycle-and-performance/lessons/c3/test/labels.mjs [--steps 7,8] [--shots folder] [--dark]
import fs from 'node:fs'; import { serve, open, chromium, ROOT } from './serve.mjs';
const PAGE = 'modules/03-cycle-and-performance/units/c3.html', A = process.argv, arg = n => (A.includes(n) ? A[A.indexOf(n) + 1] : ''), only = arg('--steps').split(',').filter(Boolean).map(Number), shots = arg('--shots');
if (!fs.existsSync(ROOT + '/' + PAGE)) { console.log('build the page first: node tools/build-units.mjs c3'); process.exit(1); }
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(); let bad = 0, seen = 0, looks = 0;
for (const [w, h] of [[640, 400], [390, 844], [1280, 800]]) { let off = 0;
  const { page: p, ctx, errors } = await open(b, BASE, PAGE + '?mute=1#watch', { width: w, height: h, dark: A.includes('--dark') }); await p.waitForFunction(() => window.__lesson); await p.waitForTimeout(600);
  const B = await p.evaluate(() => window.__lesson.B.map(x => x.ask ? { ans: x.ask.ans, num: x.ask.num, expr: x.ask.expr } : null));
  /* and no two labels a learner sees may print over each other */
  await p.evaluate(() => { window.__over = T => { const see = t => { for (let e = t; e && e.tagName !== 'BODY'; e = e.parentElement) { const c = getComputedStyle(e); if (+c.opacity < .3 || c.visibility === 'hidden' || c.display === 'none') return false; } return t.getClientRects().length > 0; }, B = T.filter(see).map(t => [t.textContent, t.getBoundingClientRect()]), out = []; B.forEach(([a, r], i) => B.slice(i + 1).forEach(([b, q]) => { if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > .35 * Math.min(r.height, q.height)) out.push(`"${a}" over "${b}"`); })); return out; }; });
  const look = async name => { await p.evaluate(() => document.querySelectorAll('.u-watchstage .pic svg [data-at]').forEach(e => e.classList.add('at'))); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const T = [...document.querySelectorAll('.u-watchstage .pic svg text')].filter(t => t.textContent.trim()); return { n: T.length, off: [...T.filter(t => t.classList.contains('u-off')).map(t => t.textContent), ...window.__over(T)] }; });
    looks++; seen += r.n; off += r.off.length; bad += r.off.length + (r.n ? 0 : 1); if (r.off.length || !r.n) console.log(`FAIL ${w} x ${h}, ${name}: ${r.n ? 'hidden: ' + r.off.join('; ') : 'no labels found'}`);
    if (shots) await p.locator('.u-stage').first().screenshot({ path: `${shots}/${name.replace(/\W+/g, '-')}-${w}.png` }); };
  for (let i = 0; i < B.length; i++) { if (only.length && !only.includes(i + 1)) continue; await p.evaluate(i => window.__lesson.go(i), i); await p.waitForTimeout(300); await look(`step ${i + 1}`); const a = B[i]; if (!a) continue;
    if (a.ans !== undefined) await p.click(`.ask .choices button[data-j="${a.ans}"]`); else { await p.fill('.ask input', a.expr || String(+a.num.toPrecision(4))); await p.keyboard.press('Enter'); } await p.waitForTimeout(300); await look(`step ${i + 1} answered`); }
  /* the figure beside Practise and beside the exam problems, on the same stage */
  if (!only.length) for (const part of ['practise', 'deep']) { await p.evaluate(x => { location.hash = '#' + x; }, part); await p.waitForTimeout(500); await p.click(`#${part} .mount button`); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const T = [...document.querySelectorAll('svg.c3 text')].filter(t => t.textContent.trim() && t.getClientRects().length && t.closest('svg').clientWidth > 0); return { n: T.length, off: [...T.filter(t => t.classList.contains('u-off')).map(t => t.textContent), ...window.__over(T)] }; });
    looks++; seen += r.n; off += r.off.length; bad += r.off.length + (r.n ? 0 : 1); if (r.off.length || !r.n) console.log(`FAIL ${w} x ${h}, ${part}: ${r.n ? 'hidden: ' + r.off.join('; ') : 'no labels found'}`); if (shots) await p.screenshot({ path: `${shots}/${part}-${w}.png` }); }
  if (errors.length) { bad++; console.log('FAIL page errors: ' + errors.join('; ')); } console.log(`${off ? 'FAIL' : 'ok  '} ${w} x ${h}: ${off} labels hidden`); await ctx.close(); }
await b.close(); srv.close(); console.log(`c3 labels: ${looks} views, ${seen} labels, ${bad} failed`); process.exit(bad ? 1 : 0);
