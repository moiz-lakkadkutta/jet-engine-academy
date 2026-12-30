// No answer in the accessibility tree before it is given: every question step is opened on a fresh page, and the text of its hidden
// q1 parts is looked for in Chrome's raw tree (CDP Accessibility.getFullAXTree; ariaSnapshot alone misses display:none SVG text).
// Then the question is answered, and the same text must be there. Last, a fault is planted: the rule that hides them is overruled, and that must be seen.
//   node modules/03-cycle-and-performance/lessons/c5/test/hidden.mjs [page, from the repo root: default watch.html] [--width 390]
import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), A = process.argv.slice(2), W = +(A[A.indexOf('--width') + 1] || 1280) || 1280, page = A.find(x => /html/.test(x)) || UNIT + 'watch.html?mute'; let bad = 0, n = 0;
const tree = async p => { const c = await p.context().newCDPSession(p); return (await c.send('Accessibility.getFullAXTree')).nodes.filter(x => !x.ignored && x.role?.value === 'StaticText').map(x => x.name?.value || ''); };
const load = async i => { const u = await open(b, BASE, page + (page.includes('watch') ? `#step=${i}` : '#watch'), { width: W, height: W < 600 ? 844 : 800 }); await u.page.waitForFunction(() => window.__lesson); if (!page.includes('watch')) await u.page.evaluate(i => window.__lesson.go(i - 1), i); await u.page.waitForTimeout(900); return u; };
const first = await load(1), B = await first.page.evaluate(() => window.__lesson.B.map(x => x.ask ? { ans: x.ask.ans, num: x.ask.num, expr: x.ask.expr } : null)); await first.ctx.close();
for (let i = 0; i < B.length; i++) { const a = B[i]; if (!a) continue; const { page: p, ctx } = await load(i + 1);
  const hid = await p.evaluate(() => [...document.querySelectorAll('svg.c5 .q1 text')].map(e => e.textContent)); if (!hid.length) { await ctx.close(); continue; }
  const t0 = await tree(p), leak = hid.filter(h => t0.includes(h));
  if (a.ans !== undefined) await p.click(`.ask .choices button[data-j="${a.ans}"]`); else { await p.fill('.ask input', a.expr || String(+a.num.toPrecision(4))); await p.keyboard.press('Enter'); }
  await p.waitForTimeout(900); const t1 = await tree(p), lost = hid.filter(h => !t1.includes(h)); n += hid.length;
  if (leak.length || lost.length) bad++; console.log(`${leak.length || lost.length ? 'FAIL' : 'ok  '} step ${i + 1}: ${hid.length} hidden texts; in the tree before the answer: ${leak.join('; ') || 'none'}; missing after it: ${lost.join('; ') || 'none'}`); await ctx.close(); }
/* the planted fault: at the first step with such texts they are on show at once, and the tree must have them */
let seen = 0; for (let i = 0; i < B.length && !seen; i++) { if (!B[i]) continue; const { page: p, ctx } = await load(i + 1), hid = await p.evaluate(() => [...document.querySelectorAll('svg.c5 .q1 text')].map(e => e.textContent)); if (hid.length) { await p.addStyleTag({ content: '.pic svg .q1.q1.q1{visibility:visible!important}' }); await p.waitForTimeout(400); const t = await tree(p); seen = hid.some(h => t.includes(h)) ? 1 : -1; } await ctx.close(); }
if (seen !== 1) bad++; console.log(`${seen === 1 ? 'ok  ' : 'FAIL'} planted: an answer on show before its question is ${seen === 1 ? 'seen' : seen ? 'not seen' : 'not placed'}`);
await b.close(); srv.close(); console.log(`c5 hidden answers at ${W}: ${n} texts, ${bad} failed`); process.exit(bad || !n ? 1 : 0);
