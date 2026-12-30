// No answer in the accessibility tree before it is given: every question step is opened on a fresh page, and the text of its hidden
// q1 parts is looked for in Chrome's raw tree (CDP Accessibility.getFullAXTree; ariaSnapshot alone misses display:none SVG text).
// Then the question is answered, and the same text must be there. Last, two faults are planted, and it must see each.
//   node modules/09-structures-and-rotordynamics/lessons/s1/test/hidden.mjs [--width 390]
import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), A = process.argv.slice(2), W = A.includes('--width') ? +A[A.indexOf('--width') + 1] : 1280, page = UNIT + 'watch.html?mute';
const tree = async p => { const c = await p.context().newCDPSession(p); return (await c.send('Accessibility.getFullAXTree')).nodes.filter(x => !x.ignored && x.role?.value === 'StaticText').map(x => x.name?.value || ''); };
const load = async (i, plant) => { const u = await open(b, BASE, page + `#step=${i}`, { width: W, height: W < 600 ? 844 : 800, plant }); await u.page.waitForFunction(() => window.__lesson); await u.page.waitForTimeout(900); return u; };
const first = await load(1), B = await first.page.evaluate(() => window.__lesson.B.map(x => x.ask ? { ans: x.ask.ans, num: x.ask.num, expr: x.ask.expr } : null)); await first.ctx.close();
const run = async (plant, only, say = () => {}) => { let bad = 0, n = 0, steps = 0; for (let i = 0; i < B.length; i++) { const a = B[i]; if (!a || only && i !== only - 1) continue; const { page: p, ctx } = await load(i + 1, plant);
  const hid = await p.evaluate(() => [...document.querySelectorAll('svg.s1 .q1 text')].filter(e => { const g = e.closest('.s1-up, .s1-side'); return !g || getComputedStyle(g).display !== 'none'; }).map(e => e.textContent)); if (!hid.length) { bad++; say(`FAIL step ${i + 1}: its picture has no words for after the answer`); await ctx.close(); continue; }
  const t0 = await tree(p), leak = hid.filter(h => t0.includes(h)); steps++;
  if (a.ans !== undefined) await p.click(`.ask .choices button[data-j="${a.ans}"]`); else { await p.fill('.ask input', a.expr || String(+a.num.toPrecision(4))); await p.keyboard.press('Enter'); }
  await p.waitForTimeout(900); const t1 = await tree(p), lost = hid.filter(h => !t1.includes(h)); n += hid.length;
  if (leak.length || lost.length) bad++; say(`${leak.length || lost.length ? 'FAIL' : 'ok  '} step ${i + 1}: ${hid.length} hidden texts; in the tree before the answer: ${leak.join('; ') || 'none'}; missing after it: ${lost.join('; ') || 'none'}`); await ctx.close(); } return { bad, n, steps }; };
const r = await run(null, 0, console.log), P = [['the answer is drawn before it is given', 4, { file: 'pics/common.js', a: 'q1 = h => `<g class="q1">${h}</g>`', z: 'q1 = h => `<g class="q1" style="display:inline!important;visibility:visible!important;opacity:1!important">${h}</g>`' }], ['the answer never comes', 4, { file: 'pics/common.js', a: 'q1 = h => `<g class="q1">${h}</g>`', z: 'q1 = h => `<g class="q1" style="visibility:hidden!important">${h}</g>`' }]]; let seen = 0;
for (const [what, step, plant] of P) { const g = await run(plant, step); if (g.bad) seen++; console.log(`${g.bad ? 'ok  ' : 'FAIL'} planted: ${what}: ${g.bad ? 'seen' : 'not seen'}`); }
await b.close(); srv.close(); console.log(`s1 hidden answers at ${W}: ${r.n} texts, ${r.steps - r.bad} steps passed, ${r.bad} failed; ${seen} of ${P.length} planted faults seen`); process.exit(r.bad || !r.n || seen < P.length ? 1 : 0);
