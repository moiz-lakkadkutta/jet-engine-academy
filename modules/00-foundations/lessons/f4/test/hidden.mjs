// No answer in the accessibility tree before it is given: every question step is opened on a fresh page, and the text of its hidden
// q1 parts is looked for in Chrome's raw tree (CDP Accessibility.getFullAXTree; ariaSnapshot alone misses display:none SVG text).
// Then the question is answered, and the same text must be there.
//   node modules/00-foundations/lessons/f4/test/hidden.mjs [page, from the repo root: default watch.html] [--width 390]
import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), A = process.argv.slice(2), W = +(A[A.indexOf('--width') + 1] || 1280) || 1280, page = A.find(x => /html/.test(x)) || UNIT + 'watch.html?mute'; let bad = 0, n = 0, good = 0;
const tree = async p => { const c = await p.context().newCDPSession(p); return (await c.send('Accessibility.getFullAXTree')).nodes.filter(x => !x.ignored && x.role?.value === 'StaticText').map(x => x.name?.value || ''); };
const load = async i => { const u = await open(b, BASE, page + (page.includes('watch') ? `#step=${i}` : '#watch'), { width: W, height: W < 600 ? 844 : 800 }); await u.page.waitForFunction(() => window.__lesson); if (!page.includes('watch')) await u.page.evaluate(i => window.__lesson.go(i - 1), i); await u.page.waitForTimeout(900); return u; };
const first = await load(1), B = await first.page.evaluate(() => window.__lesson.B.map(x => x.ask ? { ans: x.ask.ans, num: x.ask.num, expr: x.ask.expr } : null)); await first.ctx.close();
for (let i = 0; i < B.length; i++) { const a = B[i]; if (!a) continue; const { page: p, ctx } = await load(i + 1);
  const hid = await p.evaluate(() => [...document.querySelectorAll('svg.f4 .q1 text')].map(e => e.textContent)); if (!hid.length) { await ctx.close(); continue; }
  const t0 = await tree(p), leak = hid.filter(h => t0.includes(h));
  if (a.ans !== undefined) await p.click(`.ask .choices button[data-j="${a.ans}"]`); else { await p.fill('.ask input', a.expr || String(+a.num.toPrecision(4))); await p.keyboard.press('Enter'); }
  await p.waitForTimeout(900); const t1 = await tree(p), lost = hid.filter(h => !t1.includes(h)); n += hid.length;
  if (leak.length || lost.length) bad++; else good++; console.log(`${leak.length || lost.length ? 'FAIL' : 'ok  '} step ${i + 1}: ${hid.length} hidden texts; in the tree before the answer: ${leak.join('; ') || 'none'}; missing after it: ${lost.join('; ') || 'none'}`); await ctx.close(); }
await b.close(); srv.close(); console.log(`f4 hidden: ${good} passed, ${bad} failed  (at ${W}, ${n} texts)`); process.exit(bad || !n ? 1 : 0);
