// m2 labels on the BUILT page (its fonts are not the authored page's): no picture label touches another label, a line, an
// arrowhead or a bar's edge, and no label changes size while a step plays. Build the page first; it is not kept in the unit.
//   node tools/build-units.mjs m2 && node modules/05-turbomachinery/lessons/m2/test/labels.mjs [--width 390] [--rest] [--page file]
//   --rest: only the resting and answered pictures and the Do (fast); without it every step is also played with captions on
// Boxes are the letters' ink, in screen pixels. Two labels on one row need 8 px between them, or they read as one; one above
// the other 2 px; a label and a line 1 px, a label and an arrow 3 px. No label is under 13 px.
// While a step plays it looks twice: every 150 ms, and at fixed points. At each new line of the voice, once that line's first frame is
// painted, every animation that is running is set to 0, 25, 50, 75 and 100 % of its time, looked at, and put back where it was.
// Proven on commit 932e120, where the design review found labels touching in steps 3, 4, 5, 6, 7 and 13: it reports all six.
import { chromium } from './serve.mjs';
const opt = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const W = +opt('--width', 390), REST = process.argv.includes('--rest'), PAGE = opt('--page', new URL('../../../units/m2.html', import.meta.url).pathname);
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: W, height: W < 1024 ? 844 : 800 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const U = `file://${PAGE}?mute=1`, found = new Map(); let looks = 0;
await p.addInitScript(() => { window.__labels = root => { const svg = document.querySelector(root); if (!svg) return null; const cx = (window.__cx ??= document.createElement('canvas').getContext('2d'));
  const vis = e => { for (let x = e; x && x !== svg.parentNode; x = x.parentNode) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .3) return false; } return true; };
  const T = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && vis(t)).map(t => { const m = t.getScreenCTM(), s = getComputedStyle(t), g = t.getBBox(), y = t.y.baseVal[0].value; cx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const k = cx.measureText(t.textContent);
    const q = (x, yy) => new DOMPoint(x, yy).matrixTransform(m), a = q(g.x, y - k.actualBoundingBoxAscent), z = q(g.x + g.width, y + k.actualBoundingBoxDescent); return { s: t.textContent, x: a.x, y: a.y, r: z.x, b: z.y, h: parseFloat(s.fontSize) * m.a, base: q(0, y).y }; });
  const hits = [];
  T.forEach((a, i) => T.slice(i + 1).forEach(c => { const gx = Math.max(a.x, c.x) - Math.min(a.r, c.r), gy = Math.max(a.y, c.y) - Math.min(a.b, c.b);
    if (gy < 0 && gx < 8 || gx < 0 && gy < 2) hits.push(`"${a.s}" and "${c.s}" (${gx.toFixed(1)}, ${gy.toFixed(1)} px)`); }));
  T.forEach(t => { if (t.h < 13) hits.push(`"${t.s}" is too small to read (${t.h.toFixed(1)} px)`); });
  for (const g of svg.querySelectorAll('path,line,circle,rect,polyline')) { if (g.closest('defs') || !g.getTotalLength || g.matches('.lane') || !vis(g)) continue; const cs = getComputedStyle(g); if (cs.stroke === 'none' && cs.fill === 'none') continue;
    const L = g.getTotalLength(), m = g.getScreenCTM(); if (!L) continue; const sw = cs.stroke === 'none' ? 0 : parseFloat(cs.strokeWidth) * (cs.vectorEffect === 'non-scaling-stroke' ? 1 : m.a), head = cs.markerEnd !== 'none' ? sw * 2.3 : 0, near = new Set();
    for (let k = 0; k <= 200; k++) { const q = g.getPointAtLength(L * k / 200).matrixTransform(m), tol = Math.max(sw / 2, head && L * (1 - k / 200) * m.a < head * 2 ? head : 0) + (head ? 3 : 1);
      for (const t of T) { if (near.has(t)) continue; const dx = Math.max(t.x - q.x, 0, q.x - t.r), dy = Math.max(t.y - q.y, 0, q.y - t.b); if (Math.hypot(dx, dy) < tol) { near.add(t); hits.push(`"${t.s}" on ${g.tagName}.${(g.getAttribute('class') || '').trim().replace(/ /g, '.')}`); } } } }
  return { hits, sizes: T.map(t => [t.s, t.h]), on: [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')), pic: svg.getBoundingClientRect().height }; }; });
/* the fixed points: runs in the page, so that a busy computer cannot make it miss one */
await p.addInitScript(() => { let key = ''; window.__fixed = null; const tick = () => { requestAnimationFrame(tick); const F = window.__fixed; if (!F) { key = ''; return; } const svg = document.querySelector('.pic svg'); if (!svg) return;
  const on = [...document.querySelectorAll('#cap .s')].findIndex(s => s.classList.contains('on')), now = `${on}|${[...svg.querySelectorAll('[data-at]')].map(g => g.classList.contains('at') ? 1 : 0).join('')}`; if (now === key) return; key = now;
  setTimeout(() => { F.lines.push(on); const A = svg.getAnimations({ subtree: true }).filter(a => a.playState === 'running' && a.effect.getTiming().iterations !== Infinity), T = A.map(a => a.currentTime), end = A.map(a => a.effect.getComputedTiming().endTime);
    for (const x of [0, .25, .5, .75, 1]) { A.forEach((a, i) => { a.currentTime = x === 1 ? Math.max(0, end[i] - .01) : end[i] * x; }); const r = window.__labels('.pic svg'); F.looks++; r.hits.forEach(h => F.hits.push(`line ${on + 1} at ${x * 100} %: ${h}`)); }
    A.forEach((a, i) => { a.currentTime = T[i]; }); }, 0); }; requestAnimationFrame(tick); }); let fixed = 0;
const look = async (where, root) => { const r = await p.evaluate(root => window.__labels(root), root); looks++; if (!r) return null; r.hits.forEach(h => { const k = h.replace(/ \(.*px\)$/, ''); if (!found.has(`${where.split(',')[0]}: ${k}`)) found.set(`${where.split(',')[0]}: ${k}`, `${where}: ${h}`); }); return r; };
await p.goto(U + '#watch'); await p.waitForFunction(() => window.__lesson); await p.waitForTimeout(1200);
const B = await p.evaluate(() => window.__lesson.B.map(b => b.ask ? { ans: b.ask.ans, num: b.ask.num, expr: b.ask.expr } : null)); let sizes = 0;
for (let i = 0; i < B.length; i++) { const PIC = '.pic svg', st = `step ${i + 1}`; await p.evaluate(i => window.__lesson.go(i), i); await p.waitForTimeout(1500);
  if (!REST) { await p.evaluate(i => { window.__fixed = { looks: 0, hits: [], lines: [] }; const s = LESSON.steps[i]; document.querySelector(s.find ? `.ask .choices button[data-j="${s.ask.ans}"]` : '#play').click(); }, i); const t0 = Date.now(), H = {}, pics = new Set(); while (Date.now() - t0 < 45000) { const r = await look(st + ', playing', PIC); if (!r || r.on < 0 && Date.now() - t0 > 2500) break; if (Date.now() - t0 > 1200) { pics.add(Math.round(r.pic)); r.sizes.forEach(([s, h]) => (H[s] ??= []).push(h)); } await p.waitForTimeout(150); }
    { const F = await p.evaluate(() => { const f = window.__fixed; window.__fixed = null; return f; }), n = await p.evaluate(i => LP.sentences(window.__lesson.B[i].say).length, i), miss = Array.from({ length: n }, (_, k) => k).filter(k => !F.lines.includes(k)); fixed += F.looks; if (miss.length) errs.push(`${st}: no fixed look at line ${miss.map(k => k + 1).join(', ')}`);
      F.hits.forEach(h => { const k = `${st}: ${h.replace(/^line.*?%: /, '').replace(/ \(.*px\)$/, '')}`; if (!found.has(k)) found.set(k, `${st}, ${h}`); }); }
    const j = Object.entries(H).filter(([, v]) => Math.max(...v) - Math.min(...v) > 1); if (j.length || Math.max(...pics) - Math.min(...pics) > 4) { sizes++; console.log(`FAIL ${st}: the picture changes size while it plays: heights ${[...pics].join(', ')} px${j.length ? `; "${j[0][0]}" ${Math.min(...j[0][1]).toFixed(1)} to ${Math.max(...j[0][1]).toFixed(1)} px` : ''}`); } await p.waitForTimeout(500); }
  await look(st + ', at rest', PIC); const a = B[i];
  if (a) { await p.evaluate(i => window.__lesson.go(i), i); await p.waitForTimeout(700); if (a.expr || a.num !== undefined) { await p.fill('.ask form input', a.expr || String(+a.num.toPrecision(4))); await p.evaluate(() => document.querySelector('.ask form button[type=submit]').click()); } else await p.evaluate(k => document.querySelector(`.ask .choices button[data-j="${k}"]`).click(), a.ans); await p.waitForTimeout(2600); await look(st + ', answered', PIC); await p.evaluate(i => { if (LESSON.steps[i].find) __lesson.pause(); }, i); } }   // a step that asks first has started to play: pause it, or the next step's Play would be a pause
await p.goto(U + '#do'); await p.reload(); await p.waitForTimeout(1200); await p.evaluate(() => { const g = document.querySelector('#do .mount button'); if (g && !document.querySelector('#dpn')) g.click(); }); await p.waitForTimeout(300);
await p.fill('#dpn', '2'); await p.fill('#dpr', '400'); await p.evaluate(() => document.querySelector('#do form.predict button[type=submit]').click()); await p.waitForTimeout(800);
const root = await p.evaluate(() => [...document.querySelectorAll('svg.m2')].filter(s => s.getBoundingClientRect().width > 50 && s.querySelector('.ok90')).map(s => { s.parentNode.id ||= 'lab-do'; return `#${s.parentNode.id} > svg.m2`; })[0]);
for (const n of [1, 2, 3]) for (const r of [370, 383, 400, 410, 425, 436, 450, 465, 480]) { await p.evaluate(([n, r]) => { document.querySelector(`#do .stg button[data-n="${n}"]`).click(); const s = document.querySelector('#dsl'); s.value = r; s.dispatchEvent(new Event('input', { bubbles: true })); }, [n, r]); await p.waitForTimeout(60); await look(`Do ${n} × ${r} mm`, root); }
/* the practice sketches, each in the Do's place */
{ const U = 400; for (const [n, t] of Object.entries({ 'compressor swirl': { kind: 'swirl', comp: true, U, V1: 60, V2: 260 }, 'turbine swirl': { kind: 'swirl', U, V1: 760, V2: -60 }, 'impulse swirl': { kind: 'swirl', U, V1: null, V2: -12 }, 'no swirl': { kind: 'swirl', comp: true, U, V1: 0, V2: 140 }, 'compressor rotor': { kind: 'angle', comp: true }, 'turbine rotor': { kind: 'angle' }, 'compressor vane': { kind: 'angle', comp: true, vane: true }, 'turbine vane': { kind: 'angle', vane: true } })) {
  await p.evaluate(([root, t]) => { document.querySelector(root).outerHTML = window.M2P.tri(t); }, [root, t]); await p.waitForTimeout(300); await look(`sketch, ${n}`, root); } }
/* a fresh load of each question: no label that waits for the answer is in Chrome's accessibility tree */
{ await p.goto(U + '#watch'); await p.reload(); await p.waitForFunction(() => window.__lesson); const cdp = await p.context().newCDPSession(p); let hid = 0;
  for (let i = 0; i < B.length; i++) { if (!B[i]) continue; await p.evaluate(i => window.__lesson.go(i), i); await p.waitForTimeout(600); const q = await p.evaluate(() => [...document.querySelectorAll('.pic svg .q1 text')].map(t => t.textContent)); hid += q.length;
    const { nodes } = await cdp.send('Accessibility.getFullAXTree'), names = new Set(nodes.filter(n => !n.ignored && n.role && n.role.value === 'StaticText').map(n => n.name && n.name.value)); q.filter(t => names.has(t)).forEach(t => found.set(`spoken ${i} ${t}`, `step ${i + 1}: the hidden label "${t}" reaches a screen reader`)); }
  if (!hid) errs.push('no hidden label was looked at'); console.log(`${hid} hidden labels looked up in the accessibility tree`); }
await b.close();
for (const h of found.values()) console.log('FAIL ' + h); errs.forEach(e => console.log('FAIL page error: ' + e));
const bad = found.size + sizes + errs.length; console.log(`m2 labels (${W}, built${REST ? ', at rest' : ''}): ${looks} looks, ${fixed} at fixed points, ${found.size} touching, ${sizes} size changes`); process.exit(bad ? 1 : 0);
