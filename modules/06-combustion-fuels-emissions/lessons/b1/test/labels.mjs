// No label of a stage picture may be hidden for lack of room (unit.js `declutter` gives such a label the class u-off), moved more than half
// its own height from the place it is drawn at, or lie on another label. Every Watch step with every part of its picture shown, before and
// after the answer, and the picture beside the home, Review, Practise and Do, on the unit page built from today's sources. 640 x 400 is 200 % zoom
// on a small laptop. Then faults are planted and must be seen (--own leaves them out; so do --steps and --sizes).
//   node modules/06-combustion-fuels-emissions/lessons/b1/test/labels.mjs [--steps 7,8] [--sizes 375x667] [--shots folder] [--dark] [--jobs 6] [--own]
// The sizes are independent and mostly wait for pictures to settle, so several are open at once (--jobs), each in its own browser context.
import { serve } from './serve.mjs'; import { launch, openPage, planted, PAGE } from './built.mjs';
const A = process.argv, arg = n => (A.includes(n) ? A[A.indexOf(n) + 1] : ''), only = arg('--steps').split(',').filter(Boolean).map(Number), shots = arg('--shots');
const WATCH = [[640, 400], [390, 844], [390, 800], [390, 664], [375, 667], [360, 640], [320, 640], [1280, 800]], PARTS = [...WATCH, [900, 700], [960, 700], [1024, 768], [1100, 800], [1366, 768]], want = arg('--sizes').split(',').filter(Boolean), pick = l => want.length ? l.filter(s => want.includes(s.join('x'))) : l;
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await launch(); let FAULT = null, FOUND = []; const open = (b, base, url, o) => openPage(b, base, url, { ...o, fault: FAULT }), fail = t => { if (FAULT) FOUND.push(t); else { bad++; console.log('FAIL ' + t); } }; let bad = 0, seen = 0, looks = 0;
const read = p => p.evaluate(() => { const svg = [...document.querySelectorAll('#u-stage .pic svg, #u-stage .u-fig svg')].find(e => e.getClientRects().length && e.checkVisibility({ visibilityProperty: true }) && !e.parentElement.closest('svg')); if (!svg) return null;
  const T = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && !t.closest('defs')), on = t => t.getClientRects().length > 0 && t.checkVisibility({ visibilityProperty: true, opacityProperty: true }), box = t => t.getBoundingClientRect(), off = T.filter(t => t.classList.contains('u-off')).map(t => t.textContent), V = T.filter(t => !t.classList.contains('u-off') && on(t)), moved = [], hit = [];
  for (const t of V) { const m = /translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(t.style.transform), c = t.getScreenCTM(); if (!t.dataset.uy || !m) continue; const px = Math.hypot(m[1], m[2]) * Math.hypot(c.a, c.b); if (px > box(t).height / 2) moved.push(`${t.textContent} by ${px.toFixed(0)} px`); }
  V.forEach((a, i) => V.slice(i + 1).forEach(d => { const x = box(a), y = box(d); if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > .3 * Math.min(x.height, y.height)) hit.push(`${a.textContent} on ${d.textContent}`); }));
  return { n: V.length + off.length, off, moved, hit }; });
const judge = async (p, w, h, name, need) => { const r = await read(p); if (!r && !need) return; looks++; const f = r ? [...r.off.map(t => 'hidden: ' + t), ...r.moved.map(t => 'moved: ' + t), ...r.hit.map(t => 'overlap: ' + t)] : ['no picture']; if (r && !r.n) f.push('no labels found'); seen += r ? r.n : 0; if (f.length) fail(`${w} x ${h}, ${name}: ${f.join('; ')}`);
  if (shots && !FAULT) await p.screenshot({ path: `${shots}/${name.replace(/\W+/g, '-')}-${w}x${h}.png` }); };
const JOBS = +arg('--jobs') || 6, tasks = [], each = (list, fn) => list.forEach(x => tasks.push(() => fn(x)));
const watch = async ([w, h], only) => { const { page: p, ctx, errors } = await open(b, BASE, PAGE + '?mute=1#watch', { width: w, height: h, dark: A.includes('--dark') }); await p.waitForFunction(() => window.__lesson); await p.waitForTimeout(600);
  const B = await p.evaluate(() => window.__lesson.B.map(x => x.ask ? { ans: x.ask.ans, num: x.ask.num, expr: x.ask.expr } : null));
  const look = async name => { await p.evaluate(() => document.querySelectorAll('.u-watchstage .pic svg [data-at]').forEach(e => e.classList.add('at'))); await p.waitForTimeout(1500); await judge(p, w, h, name, true); };
  for (let i = 0; i < B.length; i++) { if (only.length && !only.includes(i + 1)) continue; await p.evaluate(i => window.__lesson.go(i), i); await p.waitForTimeout(300); await look(`step ${i + 1}`); const a = B[i];
    /* a step that has both drawings shows the tall one exactly where the page gives it the room: no question, on a small upright phone */
    const d = await p.evaluate(() => { const v = [...document.querySelectorAll('.u-watchstage .pic svg')].find(e => e.getClientRects().length), g = v && v.querySelector('.b1-up'); return { lean: document.documentElement.classList.contains('u-lean'), tall: g ? getComputedStyle(g).display !== 'none' : !!v && !v.querySelector('.sh') }; });
    if (d.lean && !d.tall) fail(`${w} x ${h}, step ${i + 1}: the low drawing in a tall stage`); if (!a) continue;
    if (a.ans !== undefined) await p.click(`.ask .choices button[data-j="${a.ans}"]`); else { await p.fill('.ask input', a.expr || String(+a.num.toPrecision(4))); await p.keyboard.press('Enter'); } await p.waitForTimeout(300); await look(`step ${i + 1} answered`); }
  if (errors.length) fail('page errors: ' + errors.join('; ')); await ctx.close(); };
each(pick(WATCH), z => watch(z, only));
if (!only.length) each(pick(PARTS).flatMap(z => ['home', 'review', 'practise', 'do'].map(part => [...z, part])), async ([w, h, part]) => { const { page: p, ctx, errors } = await open(b, BASE, PAGE + '?mute=1' + (part === 'home' ? '' : '#' + part), { width: w, height: h, dark: A.includes('--dark') }); await p.waitForTimeout(1500); await judge(p, w, h, part, false);
  if (part === 'do') for (const k of [0, .5, 1]) { if (await p.evaluate(k => { const m = document.querySelector('#do .model'), g = m && m.querySelector('input[type=range]'); if (!g) return false; m.hidden = false; g.value = +g.min + k * (g.max - g.min); g.dispatchEvent(new Event('input', { bubbles: true })); return true; }, k)) { await p.waitForTimeout(400); await judge(p, w, h, `do at ${k * 100} percent`, false); } else fail(`${w} x ${h}, do: no model to look at`); }
  if (errors.length) fail('page errors: ' + errors.join('; ')); await ctx.close(); });
/* Practise: each skill's own figure beside its problem, and never the opening picture; "Write the recipe for any fuel" with each of its twelve formulas */
const PHI = /^A line of phi/, ANY = /^Any fuel: c carbon/, BARS = /^Two bars of the same length/, AIR = /^A bar of air/, NEED = [['b1.count', /^An example: one methane and two oxygen/], ['b1.weigh', BARS], ['b1.air', AIR], ['b1.phi', PHI], ...[   // each formula has the figure of its own quantities: φ; the count of atoms; what goes in and comes out by weight; the oxygen in air
  PHI, PHI, ANY, BARS, BARS, BARS, ANY, PHI, PHI, PHI, AIR, ANY].map((is, i) => ['b1.derive', is, i])];
const practise = async ([w, h], list = NEED) => { const { page: p, ctx, errors } = await open(b, BASE, PAGE + '?mute=1', { width: w, height: h, dark: A.includes('--dark') });
  for (let n = 0; n < list.length; n++) { const [id, is, i] = list[n], tag = i === undefined ? id : `derive ${i + 1}`; await p.evaluate(id => { const S = {}; ['b1.count', 'b1.weigh', 'b1.air', 'b1.phi', 'b1.derive'].forEach(k => { S[k] = { stage: 2, streak: 3, right: 3, tries: 3, mastered: true, box: 3, due: Date.now() + 9e9, seen: [] }; }); /* its mission is finished: a running one chooses the problem itself (kit/fun/short.js) */ S[id] = { stage: 2, streak: 0, right: 3, tries: 3, mastered: false, box: -1, due: 0, seen: ['m:solve', 'm:recipe', 'm:put'] }; localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, skills: S, done: {} })); }, id);
    await p.goto(BASE + PAGE + '?mute=1&n=' + n); await p.waitForFunction(() => window.JetSkills && window.JetPractice);
    if (i !== undefined) await p.evaluate(i => { const s = JetSkills['b1.derive'], g = s.gen; s.gen = (r, o) => { let q; for (let k = 0; k < 4000 && !(q && q.variant === 'b1.derive:' + i); k++) q = g(r, { solo: true }); return q; }; }, i);
    await p.evaluate(() => { location.hash = '#practise'; }); await p.waitForTimeout(300); if (!await p.$('#practise .item')) await p.click('#practise .mount button'); await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const s = [...document.querySelectorAll('#u-stage .u-fig svg')].find(e => e.getClientRects().length), P = window.__practice && window.__practice.P; return { v: P ? P.variant : '', q: (document.querySelector('#practise .item .ctx') || {}).textContent || '', a: s ? s.getAttribute('aria-label') || '' : 'no picture' }; });
    if (!r.v.startsWith(i === undefined ? id + ':' : `${id}:${i}`) || i !== undefined && r.v !== `${id}:${i}` || !is.test(r.a)) fail(`${w} x ${h}, ${tag}: "${r.v} ${r.q.slice(0, 60)}" beside "${r.a.slice(0, 60)}"`);
    await judge(p, w, h, tag, true); }
  if (errors.length) fail('page errors: ' + errors.join('; ')); await ctx.close(); };
if (!only.length) each(pick(PARTS), z => practise(z));
await Promise.all(Array.from({ length: JOBS }, async () => { while (tasks.length) await tasks.shift()(); }));
const FAULTS = [
  ['a label on another', ['atoms.js', "${txt(58, 96, 'fuel 1', '', 'middle')}${cue(3", "${txt(270, 96, 'fuel 1', '', 'middle')}${cue(3"], /step 5: .*(hidden|moved|overlap): /, () => watch([390, 844], [5])],
  ['the low drawing where there is room', ['common.js', 'lean ? twin(tall, low, LEAN) : low', 'low'], /step 5: the low drawing in a tall stage/, () => watch([375, 667], [5])],
  ['a picture without a word', ['common.js', "const txt = (x, y, s, cls = '', anchor) =>", "const txt = (x, y, s, cls = '', anchor) => '' &&"], /step 9: no labels found/, () => watch([1280, 800], [9])],
  ['another skill’s figure', ['skills.js', 'window.B1P.sym.weighH : sym()', 'window.B1P.sym.count : window.B1P.sym.count'], /b1\.weigh: .* beside "An example: one methane/, () => practise([1280, 800], [NEED[1]])],
  ['a formula beside another formula’s figure', ['skills.js', "F[['phi', 'phi', 'derive', 'weigh',", "F[['phi', 'phi', 'count', 'weigh',"], /derive 3: .* beside "An example: one methane/, () => practise([1280, 800], [NEED[6]])]
];
if (!A.includes('--own') && !only.length && !want.length) { const n = [looks, seen]; bad += await planted(FAULTS, async (f, go) => { FAULT = f; FOUND = []; try { await go(); } finally { FAULT = null; } return FOUND; }); [looks, seen] = n; }
await b.close(); srv.close(); console.log(`b1 labels: ${looks} views, ${seen} labels, ${bad} failed`); process.exit(bad ? 1 : 0);
