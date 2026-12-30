/* On your own, a problem with several steps asks for its final answer only (owner, 2026-12-22): no step names and no step boxes.
     1  one box, with what is asked and its unit; no step name on the page; the question and the figures are there
     2  a right final answer finishes the problem and counts as clean
     3  a miss brings every labelled step back, keeps what was typed and its message at the last box, and is not clean afterwards;
        a right last box then finishes the problem, whatever the other boxes hold
     4  a note that costs nothing (too few figures, nothing typed) brings no steps back
     4b a value within 1 % is a free note once: a second one with a different value brings the steps back and is not clean; the same
        value typed again costs nothing
     4c a correct rounding with too few figures never counts, before or after a near value, and does not use up the free near note
     5  the calculator opened before a miss still writes into the box
     6  a problem with several results (steps marked key) keeps all its boxes, and still prints no other step
     7  progress saved in the middle of such a skill, also by the page before this change, still loads
     8  when the steps come back because there is a mistake to find, the page says so, in the owner's words, once for the eye and once for a screen reader
     9  a problem that asks for a verdict after its number: the right number closes its box like a right step and says "Right." above
        the second question (gone with the next message, the worked solution's too; the calculator then offers no "Use as answer"), all of it on screen (the number too, where the window has room); a screen reader hears it once, with the question; guided and on your own
     10 with the steps back and two boxes filled, a close note in one does not silence the other: right, wrong or empty, it is marked
   Every type of problem of every skill of the built units, drawn until each multi-step type has been seen.
     node kit/lesson/test/exam-stage.mjs [unit…]      SHOTS=<folder> saves pictures at 390 and 1280 */
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const { chromium } = await import(ROOT + 'tools/qa/node_modules/playwright/index.mjs');
const want = process.argv.slice(2), units = (await import('./units.mjs')).pick(want);
if (!units.length) { console.log(`FAIL no built unit named ${want.join(', ')}`); process.exit(1); }
const SHOTS = process.env.SHOTS || '';
let fails = 0, passes = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const b = await chromium.launch();
/* the page puts an answer's reply in view in its next animation frame, before that frame is painted. On a busy computer no frame may have come in the time a check waits: so it waits for two frames too, then looks.
   Not a longer patience: a page that moves later than that, or not at all, still fails */
const frames = pg => pg.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
/* kinds() counts in a browser of its own, without Chrome's Maglev compiler: that changes the last digits of some draws from some moment on, so a share near the limit was not the same in every run. The player is tested in Chrome as it is */
const counter = await chromium.launch({ args: ['--js-flags=--no-maglev'] });
const KINDS = {}, kinds = u => KINDS[u.unit] = KINDS[u.unit] || count(u);   /* counted once a unit */

/* one figure of the answer, when that is a rounding near it but not right: what check 4 types. In the page and here */
const ONE = (ans, tol) => { const t = +ans.toPrecision(1), d = Math.abs(t - ans); return d > tol && d < .02 * Math.abs(ans) ? String(t) : ''; };
/* values within 1 % of the answer, outside the tolerance, that no named slip claims, and no message of its own: neither the answer rounded or cut off
   at 1 to 3 figures (220 for 221.55) nor a value a soft message of the unit answers. What check 4b types, two or more of them. In the page only (LP); near.mjs checks it */
const NEAR = P => { const T = [...(P.traps || []), ...(P.steps[P.steps.length - 1].traps || [])].filter(t => !(t[2] && t[2].soft)).map(t => t[0]); return [.9902, .993, .9958, 1.0042, 1.0071, 1.0097].map(f => +(P.ans * f).toPrecision(6)).filter(v => Math.abs(v - P.ans) > 1.05 * P.tol && !T.some(t => Math.abs(v - t) <= Math.abs(v - P.ans)) && ![1, 2, 3].some(k => { const p = 10 ** (Math.floor(Math.log10(Math.abs(P.ans))) - k + 1), q = P.ans / p; return [Math.round(q), Math.trunc(q)].some(x => Math.abs(v / p - x) < 1e-7 * Math.abs(q)); }) && !window.LP.nearestTrap(v, [...(P.traps || []), ...(P.steps[P.steps.length - 1].traps || [])].filter(window.LP.isSoft), P.tol)).map(String); };
/* of those, the ones no soft message of the unit's own (player.js, LP.isSoft) answers either: they get the player's near note. In the page only */
const PLAIN = P => { const T = [...(P.traps || []), ...(P.steps[P.steps.length - 1].traps || [])].filter(t => window.LP.isSoft(t)); return NEAR(P).filter(v => !window.LP.nearestTrap(+v, T, P.tol)); };
/* the page at one skill, on its own, serving only the wanted type of problem, and only problems the check can use (need: 'one' an answer
   with such a rounding, 'near' two such near values, 'both' these two together, 'trap' a named mistake far from it). A check that a draw could skip would hide a fault.
   A type that gives it in fewer than 1 problem of 20 (an answer right to within 1 % has no near values) FAILS, unless the unit names it in
   <unit folder>/test/exam-stage-allow.json, as { "<check>": { "<type>": "<reason>" } }. A name that is not needed any more fails too.
   kinds() counts over one fixed series, the same in every run: 1500 problems of a skill, and as many again (10 times at most) while a
   type's share is still too near the 1 in 20 to tell (3 standard errors: 18 of 375 was 4.8 %, where 20,000 draws give 7.8 %). 'both' needs a name of its own only where 'one' and 'near' need none */
/* the answer cut off at the first of 3 and 2 figures that is not close enough to be right and is no rounding to 1 figure, which is another note. What the end of check 4 types */
const CUT = (a, tol) => { const c = [3, 2].map(k => { const p = 10 ** (Math.floor(Math.log10(Math.abs(a))) - k + 1); return [Math.trunc(a / p) * p, Math.round(a / p) * p]; }).filter(([t, r]) => Math.abs(t - a) > tol && Math.abs(t - r) > 1e-9).map(([t]) => t)[0]; return c && +c.toPrecision(3) !== +a.toPrecision(1) ? String(+c.toPrecision(3)) : ''; };
/* 'cut' is asked of a type only where 'near' runs, and needs a name only where not one problem has it (answers such as 0.25, 2 and 3): else problems are drawn until one does */
const HAS = { cut: p => !!CUT(p.ans, p.tol), one: p => !!ONE(p.ans, p.tol), near: p => NEAR(p).length >= 2, both: p => !!ONE(p.ans, p.tol) && NEAR(p).length >= 2, trap: p => (p.traps || []).some(t => !(t[2] && t[2].soft) && Math.abs(t[0] - p.ans) > .05 * Math.abs(p.ans)) };
const LIB = `const ONE = ${ONE}, CUT = ${CUT}, NEAR = ${NEAR}, PLAIN = ${PLAIN}, HAS = { ${Object.entries({ ...HAS, plain: p => PLAIN(p).length >= 2 }).map(([k, f]) => `${k}: ${f}`).join(', ')} }; HAS`;   // plain: 'near' without the unit's soft messages, wanted by check 8 and never asked of a unit
async function open(u, id, kind, w, old, need = [], stage = 2, h = w < 600 ? 844 : 800) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 600 }), pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); await ctx.route(/^(https?|wss?):/, r => r.abort());
  await pg.goto('file://' + ROOT + u.out + '#theme=light');
  await pg.evaluate(([id, kind, old, stage]) => { const all = Object.keys(window.JetSkills), done = { stage: 2, streak: 3, right: 3, tries: 3, mastered: true, box: 3, due: Date.now() + 9e9, seen: [] };
    const mine = old ? { stage: 2, streak: 1, mastered: false, box: -1, due: 0, right: 4, tries: 6, guided: 2, counted: 5, clean: 2, seen: [kind], owed: [kind], cleanK: [], missV: [], recent: [] } : { stage, streak: 1, mastered: false, box: -1, due: 0, right: 3, tries: 3, guided: 1, /* three right: in a lesson with missions this skill's mission is finished, so Practise draws every type (kit/fun/short.js) */ seen: [kind], cleanK: [] };
    localStorage.clear(); localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, skills: Object.fromEntries(all.map(i => [i, i === id ? mine : done])), done: {} })); }, [id, kind, old, stage]);
  await pg.goto('about:blank'); await pg.goto('file://' + ROOT + u.out + '#theme=light'); await pg.waitForTimeout(150);
  await pg.evaluate(([id, kind, need, lib]) => { const S = window.JetSkills[id], g = S.gen, HAS = eval(lib), fit = p => p.kind === kind && need.every(k => k === 'judge' ? !!p.judge : HAS[k](p)); const pool = []; let at = 0;   /* the player asks for up to 400 problems to choose one: 12 that fit are drawn once and served in turn */
    S.gen = (...a) => { if (pool.length === 12) return { ...pool[at++ % 12] }; let p; for (let k = 0; k < 5000; k++) { p = g.apply(S, a); if (fit(p)) { pool.push(p); return { ...p }; } } return p; }; location.hash = S.depth ? '#deep' : '#practise'; }, [id, kind, need, LIB]);
  await pg.waitForTimeout(300); const start = pg.locator('.u-part:not([hidden]) .mount > button'); if (await start.count() && await start.first().isVisible()) { await start.first().click(); await pg.waitForTimeout(200); } const nav = pg.locator(`button[data-s="${id}"]`); if (await nav.count()) { await nav.first().evaluate(e => e.click()); await pg.waitForTimeout(150); }
  return { ctx, pg, errs };
}
const SEE = () => { const it = [...document.querySelectorAll('.item')].find(e => e.offsetParent), P = window.__practice.P, vis = e => !!e && !!e.offsetParent, txt = [...it.querySelectorAll('.chain .lab')].filter(vis).map(e => e.textContent.replace(/:$/, '').trim());
  const boxes = [...it.querySelectorAll('form.num-row input')].filter(e => vis(e) && !e.closest('.panel')), fb = it.querySelector('.fb'), s = JSON.parse(localStorage.getItem('jet-course-skills')).skills[window.__practice.id];
  return { id: window.__practice.id, kind: P.kind, ans: P.ans, tol: P.tol, unit: P.unit, ask: P.ask, n: P.steps.length, steps: P.steps.map(x => ({ v: x.v, label: x.label.replace(/<[^>]+>/g, ''), key: !!x.key })), judge: [].concat(P.judge || []).map(q => q.ans), traps: (P.traps || []).filter(t => !(t[2] && t[2].soft) && Math.abs(t[0] - P.ans) > .05 * Math.abs(P.ans)).map(t => [t[0], t[1]]),
    shown: (() => { const S = document.querySelector('#u-scroll').getBoundingClientRect(), g = document.querySelector('#u-seg').offsetHeight; return [...it.querySelectorAll('.chain .lab')].filter(e => { const r = e.getBoundingClientRect(); return vis(e) && r.top >= S.top + g - 1 && r.bottom <= Math.min(S.bottom, innerHeight); }).length; })(), labels: txt, boxes: boxes.length, last: boxes.length ? boxes[boxes.length - 1].value : null, focus: document.activeElement === boxes[boxes.length - 1], form: vis(it.querySelector('form.final')) ? it.querySelector('form.final').textContent.replace(/\s+/g, ' ').trim() : '', ctx: vis(it.querySelector('.ctx')), givens: it.querySelectorAll('.givens li').length, given: (P.givens || []).length, stage: it.querySelector('.stage').textContent,
    fb: vis(fb) ? fb.textContent.trim() : '', bad: fb.classList.contains('bad'), fbIn: !!fb.closest('li') && fb.closest('li') === [...it.querySelectorAll('.chain > li')].pop(), over: vis(it.querySelector('.go')), streak: s.streak, clean: s.clean || 0, tries: s.tries }; };
const typed = v => String(+(+v).toPrecision(7));

/* 8: the sentence that says why the steps are there (owner, 2026-12-22): after a miss that brings them back, seen once and announced
   once, under the feedback and never in its place. A second near value brings them back too, and its note says to check the method, then the calculation
   to look for: the sentence fits. A second note on how the answer is written (cut off) has no mistake in the steps to find: no sentence */
const BACK = 'The steps are back: check each one to find the mistake.';
async function sentence(u, k, w, h, theme, first) {
  const tag = `${u.unit} ${w}x${h} ${k.kind}:`, P = '.u-part:not([hidden]) ', plain = t => t.replace(/<[^>]+>/g, '').trim(), can = h => !k.can || k.can.includes(h), plainly = can('near') && k.has.plain > 0;   // can: what this type's problems give, where kinds() says so
  let dark = false; const at = async () => { let x; for (let i = 0; i < 3; i++) { x = await open(u, k.id, k.kind, w, false, k.multi ? [plainly ? 'plain' : 'near', 'trap'].filter(h => h === 'plain' || can(h)) : []); if (i === 2 || await x.pg.evaluate(() => !!localStorage.getItem('jet-course-skills'))) break; await x.ctx.close(); }   // under load the browser can reload before it has kept the progress open() wrote
    const pg = x.pg; await pg.setViewportSize({ width: w, height: h }); if (theme === 'dark') { await pg.evaluate(() => window.JetTheme.set('dark')); await pg.waitForTimeout(150); const L = await pg.evaluate(() => { const c = getComputedStyle(document.querySelector('.u-sheet')).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number); return Math.max(...c); }); if (!dark) ok(L < 110, `${tag} the sheet is dark (${L})`); dark = true; }
    /* what a screen reader is told: each time the sentence comes into a live region */
    await pg.evaluate(t => { window.__said = 0; const R = '[aria-live]:not([aria-live=off]),[role=status],[role=alert]', it = [...document.querySelectorAll('.item')].find(e => e.offsetParent), had = new Map(); const look = () => it.querySelectorAll(R).forEach(r => { const n = r.textContent.split(t).length - 1; if (n > (had.get(r) || 0)) window.__said += n - (had.get(r) || 0); had.set(r, n); }); look(); new MutationObserver(look).observe(it, { subtree: true, childList: true, characterData: true }); }, BACK);
    const box = () => pg.locator(P + '.item form.num-row input:visible').last();
    const look = async () => ({ ...await pg.evaluate(SEE), ...await pg.evaluate(t => { const it = [...document.querySelectorAll('.item')].find(e => e.offsetParent), fb = it.querySelector('.fb'), clear = e => { const r = e.getBoundingClientRect(), S = document.querySelector('#u-scroll').getBoundingClientRect(), g = document.querySelector('#u-seg').offsetHeight; return r.top >= S.top + g - 1 && r.bottom <= Math.min(S.bottom, innerHeight) + 1; };
      const all = [...it.querySelectorAll('*')].filter(e => ![...e.children].some(c => c.textContent.includes(t)) && e.textContent.includes(t) && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().height > 8 && !e.closest('.vh')), a = document.activeElement, by = a && (a.getAttribute('aria-describedby') || '').split(' ').map(i => document.getElementById(i)).filter(Boolean).map(e => e.textContent).join(' ');
      return { seen: all.length, exact: all.every(e => e.textContent.trim() === t), size: all.length ? parseFloat(getComputedStyle(all[0]).fontSize) : 0, clear: all.length ? clear(all[0]) : false, boxClear: clear([...it.querySelectorAll('form.num-row input')].filter(e => e.offsetParent && !e.closest('.panel')).pop()), below: all.length ? all[0].getBoundingClientRect().top >= fb.getBoundingClientRect().bottom - 1 : false, said: window.__said, twice: !!by && by.includes(t) }; }, BACK) });
    return { x, pg, look, send: async v => { await box().fill(v); await box().press('Enter'); await pg.waitForTimeout(120); await frames(pg); return look(); } }; };
  let o = await at(), s = await o.look(); const why = q => `seen ${q.seen}, announced ${q.said}`;
  if (s.kind !== k.kind || (k.multi && s.boxes !== 1)) { ok(false, `${tag} the page shows this type of problem with one box (${s.kind}, ${s.boxes})`); await o.x.ctx.close(); return; }
  ok(!s.seen && !s.said, `${tag} no sentence before a miss (${why(s)})`);
  if (!k.multi) {   // one step: nothing comes back
    s = await o.send(typed(s.ans * 1.37 + 7)); ok(s.bad && !s.seen && !s.said, `${tag} a miss on a one-step problem: no sentence (${why(s)}, "${s.fb.slice(0, 50)}")`); await o.x.ctx.close(); return; }
  const slip = s.traps[0] || [s.ans * 1.37, '']; s = await o.send(typed(slip[0]));
  ok(s.boxes === s.n && s.seen === 1 && s.exact && s.size >= 14, `${tag} a miss brings the steps back and the sentence says so, once, as written (${why(s)}, exact ${s.exact}, ${s.size} px)`);
  ok(s.said === 1 && !s.twice, `${tag} it is announced once, and not read again with the box (announced ${s.said}, in the box's description ${s.twice})`);
  ok(s.bad && /^Not yet\./.test(s.fb) && s.fb.includes(plain(slip[1]).slice(0, 25)) && !s.fb.includes(BACK) && s.below, `${tag} the feedback and its named slip stay as they were, above it ("${s.fb.slice(0, 80)}", below ${s.below})`);
  ok(s.clear, `${tag} it is on screen`); ok(s.boxClear, `${tag} the answer box is on screen with it`);
  if (SHOTS && first) await o.pg.screenshot({ path: `${SHOTS}/${u.unit}-${w}x${h}-${theme}-back.png` });
  s = await o.send(typed(s.ans * 1.61)); ok(s.bad && !s.seen && s.said === 1, `${tag} a second miss, with the steps already open: no sentence (${why(s)})`);
  await o.x.ctx.close();
  if (!can('near')) return;
  /* a second near value also brings the steps back, and is no miss */
  o = await at(); const [v, soft] = await o.pg.evaluate(([lib, near]) => { const P = window.__practice.P, T = [...(P.traps || []), ...P.steps[P.steps.length - 1].traps || []].filter(t => window.LP.isSoft(t)); eval(`${lib}; window.__vals = ${near}(P)`); return [window.__vals, T.map(t => t[1])]; }, [LIB.replace(/; HAS$/, ''), plainly ? 'PLAIN' : 'NEAR']); s = await o.send(v[0]); if (s.boxes === 1) s = await o.send(v[1]);
  ok(s.boxes === s.n && !s.bad && (/Check the method/.test(s.fb) || !plainly && soft.some(m => s.fb.includes(plain(m)))) && s.seen === 1 && s.exact && s.said === 1 && !s.twice && s.below && s.clear && s.boxClear, `${tag} a second near value brings the steps back, with the sentence once under its note (${s.boxes} of ${s.n} boxes; ${why(s)}; on screen ${s.clear}, the answer box ${s.boxClear}; "${s.fb.slice(0, 90)}")`);
  if (SHOTS && first) await o.pg.screenshot({ path: `${SHOTS}/${u.unit}-${w}x${h}-${theme}-near.png` });
  await o.x.ctx.close();
  if (theme === 'dark') return;   // the rest does not depend on the theme
  /* a near value, then the answer cut off. About 1 problem in 6 has one: drawn again until then */
  if (!k.has.cut) return;   // allowed() has failed the unit unless it names the type
  let cut = false; for (let i = 0; i < 60 && !cut; i++) { o = await at(); const q = await o.look(), c = CUT(q.ans, q.tol), n = await o.pg.evaluate(near => eval(near)(window.__practice.P), String(NEAR));
    if (c) { await o.send(n[0]); s = await o.send(c); cut = /cut off/.test(s.fb); } await o.x.ctx.close(); }
  ok(cut && s.boxes === s.n && !s.bad && !s.seen && !s.said, `${tag} the answer cut off, as the second note, brings the steps back without the sentence (drawn ${cut}; ${s.boxes} of ${s.n} boxes; ${why(s)}; "${s.fb.slice(0, 90)}")`);
}
{ const todo = []; for (const u of units) { const K = await kinds(u), many = K.filter(k => k.multi && !k.keys), single = K.find(k => !k.multi && k.n === 1);
    many.forEach((k, i) => { for (const [w, h, t] of [[390, 844, 'light'], [1280, 800, 'light'], ...(i ? [] : [[320, 640, 'light'], [320, 640, 'dark'], [390, 844, 'dark'], [1280, 800, 'dark']])]) todo.push([u, k, w, h, t, !i]); });
    if (single) todo.push([u, single, 390, 844, 'light', false]); }
  await Promise.all(Array.from({ length: 3 }, async () => { while (todo.length) { const j = todo.shift(); try { await sentence(...j); } catch (e) { ok(false, `${j[0].unit} ${j[2]} ${j[1].kind}, the sentence: ${String(e.message).split('\n')[0]}`); } } })); }

/* a wrong value for a step's box: never the step's own value, nor the problem's answer (the page rightly says so when it is typed in a step's box) */
const WRONG = (v, ans, tol) => [[1.77, 13], [1.61, 29], [2.31, 47], [2.93, 71]].map(([a, b]) => v * a + b).find(w => Math.abs(w - ans) > 5 * tol + .03 * Math.abs(ans) && Math.abs(w - v) > .1 * Math.abs(v));
{ const v = 40, w = 40 * 1.77 + 13, far = (x, a, t) => x !== undefined && Math.abs(x - a) > 5 * t; ok(WRONG(v, 1e6, 1) === w && far(WRONG(v, w, .4), w, .4) && far(WRONG(v, w * 1.004, .4), w * 1.004, .4), `check 10's wrong value is never the answer (${WRONG(v, w, .4)} where the answer is ${w})`);
  const own = 13 / -.77; ok(Math.abs(WRONG(own, 1e6, 1) - own) > .1 * Math.abs(own), `nor the step's own value (${WRONG(own, 1e6, 1)} for ${own.toFixed(2)})`); }
/* 10: the steps are back and two of their boxes are filled: after a close note in one, Enter in the other marks it */
async function other(u, k) {
  const tag = `${u.unit} 1280 ${k.kind}:`; let pair = null;
  for (const what of ['right', 'wrong', 'empty']) { let x, pg; const P = '.u-part:not([hidden]) .item ', li = i => `${P}.chain li[data-i="${i}"]`;
    for (let t = 0; t < 12; t++) { x = await open(u, k.id, k.kind, 1280, false); pg = x.pg;   /* until a problem has a step whose 2-figure rounding is outside its tolerance: inside it, it is right */
      pair = await pg.evaluate(() => { const T = window.__practice.P.steps, V = T.map(s => s.v), i = V.findIndex((v, i) => i < V.length - 1 && Math.abs(+v.toPrecision(2) - v) > 1.05 * (T[i].tol || (T[i].tol4 ? 6e-4 : T[i].unit === '°' ? .2 : .01 * Math.abs(v))) && Math.abs(v) < 1e5 && window.LP.isRounding(+v.toPrecision(2), v)), j = V.findIndex((v, j) => j !== i && j < V.length - 1); return i < 0 ? null : { i, j: j < 0 ? V.length - 1 : j, V, ans: window.__practice.P.ans, tol: window.__practice.P.tol }; }); if (pair) break; await x.ctx.close(); }
    if (!pair) { console.log(`  not tested: ${tag} no step has a 2-figure rounding`); return; }
    const { i, j, V, ans, tol } = pair, see = () => pg.evaluate(([a, b]) => { const it = [...document.querySelectorAll('.item')].find(e => e.offsetParent), f = it.querySelector('.fb'), l = f.closest('li'), n = it.querySelector(`.chain li[data-i="${b}"]`); return { fb: f.hidden ? '' : f.textContent.trim(), at: l ? +l.dataset.i : -1, done: n.classList.contains('done') }; }, [i, j]);
    await pg.locator(`${P}form.final input`).fill(typed(V[V.length - 1] * 1.61 + 7)); await pg.locator(`${P}form.final input`).press('Enter'); await pg.waitForTimeout(80);
    await pg.locator(`${li(j)} input`).fill(what === 'right' ? typed(V[j]) : what === 'wrong' ? typed(WRONG(V[j], ans, tol)) : ''); const near = pg.locator(`${li(i)} input`); await near.fill(String(+V[i].toPrecision(2))); await near.press('Enter'); await pg.waitForTimeout(60); const a = await see();
    await pg.locator(`${li(j)} input`).press('Enter'); await pg.waitForTimeout(60); const f = await see();
    ok(/^Close/.test(a.fb) && a.at === i && (what === 'right' ? f.done : !f.done && f.at === j && (what === 'wrong' ? /^Not yet/ : /^Type a number first/).test(f.fb)), `${tag} a close note in one step box, then Enter in another that is ${what}: it is marked (${V[i]} as ${+V[i].toPrecision(2)}: "${a.fb.slice(0, 30)}" at ${a.at}, then "${f.fb.slice(0, 40)}" at ${f.at}, done ${f.done})`); await x.ctx.close(); } }
{ const todo = []; for (const u of units) for (const k of (await kinds(u)).filter(k => k.multi && !k.keys)) todo.push([u, k]);
  await Promise.all(Array.from({ length: 3 }, async () => { while (todo.length) { const j = todo.shift(); await other(...j).catch(e => ok(false, `${j[0].unit} ${j[1].kind}, another step box: ${String(e.message).split('\n')[0]}`)); } })); }

/* 9: the second question. miss: a wrong verdict first */
async function second(u, k, w, h, theme, stage, miss, shot) {
  const x = await open(u, k.id, k.kind, w, false, ['judge'], stage, h), pg = x.pg, P = '.u-part:not([hidden]) ', tag = `${u.unit} ${w}x${h} ${theme} ${k.kind}, ${stage < 2 ? 'guided' : 'on your own'}:`;
  if (theme === 'dark') { await pg.evaluate(() => window.JetTheme.set('dark')); await pg.waitForTimeout(100); }
  await pg.evaluate(() => { window.__right = 0; const it = [...document.querySelectorAll('.item')].find(e => e.offsetParent), had = new Map(), N = t => (t.match(/\bright\b/gi) || []).length, look = () => it.querySelectorAll('[aria-live]:not([aria-live=off]),[role=status]').forEach(r => { const n = r.hidden ? 0 : N(r.textContent); if (n > (had.get(r) || 0)) window.__right += n; had.set(r, n); }); look(); new MutationObserver(look).observe(it, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); });
  const box = P + '.item form.num-row input:visible:not([disabled])', Q = await pg.evaluate(() => { const p = window.__practice.P; return { kind: p.kind, ans: p.ans, keyed: p.steps.some(s => s.key), steps: p.steps.map(s => s.v), judge: [].concat(p.judge).map(q => [q.ans, q.q.replace(/<[^>]+>/g, ''), q.choices.length]) }; });
  ok(Q.kind === k.kind, `${tag} the page shows this type (${Q.kind})`);
  for (let i = 0; i < 40 && await pg.locator(box).count(); i++) {   // every open box: the exam's are filled, then marked together
    const at = await pg.locator(box).evaluateAll(es => es.map(e => { const li = e.closest('li[data-i]'); return li ? +li.dataset.i : -1; })), v = j => typed(j < 0 ? Q.ans : Q.steps[j]);
    if (at.length > 1) { for (const [n, j] of at.entries()) await pg.locator(box).nth(n).fill(v(j)); } else await pg.locator(box).first().fill(v(at[0]));
    await pg.evaluate(() => { window.__right = 0; }); await pg.locator(box).first().press('Enter'); await pg.waitForTimeout(120); await frames(pg); if (await pg.locator(P + '.jq').count()) break; }
  const see = () => pg.evaluate(() => { const it = [...document.querySelectorAll('.item')].find(e => e.offsetParent), j = it.querySelector('.judge'), S = document.querySelector('#u-scroll').getBoundingClientRect(), g = document.querySelector('#u-seg').offsetHeight, vis = e => !!e && !!e.offsetParent, inn = e => { if (!vis(e)) return false; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2); return r.top >= S.top + g - 1 && r.bottom <= Math.min(S.bottom, innerHeight) + 1 && !!t && (e.contains(t) || t.contains(e)); };
    const said = [...it.querySelectorAll('.fb')].filter(e => vis(e) && e.textContent.trim() === 'Right.'), done = [...it.querySelectorAll('.done > .val')].filter(vis).pop(), q = j && j.querySelector('.jq'), a = document.activeElement;
    return { said: said.length, ok: said.every(e => e.classList.contains('ok')), above: !!said[0] && !!q && !!done && said[0].getBoundingClientRect().bottom <= q.getBoundingClientRect().top + 1 && done.getBoundingClientRect().bottom <= said[0].getBoundingClientRect().top + 1, saidIn: inn(said[0]), doneIn: inn(done), room: !!done && !!q && q.getBoundingClientRect().bottom - done.getBoundingClientRect().top <= Math.min(S.bottom, innerHeight) - S.top - g - 20, qIn: !!q && inn(q.querySelector('p')), choicesIn: !!q && [...q.querySelectorAll('button')].every(inn), done: done ? done.textContent : '', open: [...it.querySelectorAll('form.num-row')].filter(e => vis(e) && !e.closest('.panel')).length, focus: !!q && q.contains(a) && a.matches('button'), live: window.__right, fb: [...it.querySelectorAll('.fb')].filter(vis).map(e => e.textContent.trim()).join(' | '), over: vis(it.querySelector('.go')) }; });
  const name = async () => ((await pg.locator(P + '.jq').first().ariaSnapshot()).match(/group "([^"]*)"/) || [])[1] || '';
  let s = await see(), n = await name();
  ok(!s.open && /^= \S/.test(s.done), `${tag} the number's box is closed and its value stands there, as after a right step (${s.open} open, "${s.done}")`);
  ok(s.said === 1 && s.ok && s.above, `${tag} "Right." shows once in the right-answer style, between the number and the question (${s.said}, style ${s.ok}, in order ${s.above})`);
  ok(s.saidIn && (s.doneIn || !s.room) && s.qIn && s.choicesIn, `${tag} the number, "Right.", the question and its answers are on screen (${s.doneIn}${s.room ? '' : ', no room for the number'}, ${s.saidIn}, ${s.qIn}, ${s.choicesIn})`);
  ok(s.focus && s.live === 0 && n.startsWith('Right. ') && (n.match(/Right/g) || []).length === 1 && n.length > 12, `${tag} a screen reader hears "Right." once, then the question (focus ${s.focus}, also announced ${s.live} times, the group is "${n.slice(0, 60)}")`);
  if (shot) await pg.screenshot({ path: `${SHOTS}/${u.unit}-${w}x${h}-${theme}-${k.kind.replace(/\W/g, '-')}-second.png` });
  if (miss) { const wrong = [...Array(Q.judge[0][2]).keys()].find(c => c !== Q.judge[0][0]); await pg.locator(`${P}.jq[data-n="0"] button[data-j="${wrong}"]`).click(); await pg.waitForTimeout(60); s = await see(); n = await name(); ok(/^Not that verdict\./.test(s.fb) && !s.said && !/^Right/.test(n) && !s.open && !!s.done, `${tag} after a wrong verdict only its message shows, and the number stays right ("${s.fb.slice(0, 60)}", "${n.slice(0, 40)}", "${s.done}")`); }
  for (const [i, [c]] of Q.judge.entries()) await pg.locator(`${P}.jq[data-n="${i}"] button[data-j="${c}"]`).click(); await pg.waitForTimeout(60); s = await see();
  ok(s.over && !s.said && (miss || stage < 2 || new RegExp(`^Right, ${Q.judge.length > 1 ? 'numbers and verdicts' : 'number and verdict'}\\.`).test(s.fb)), `${tag} the last line after the verdict is as it was ("${s.fb.slice(0, 60)}")`);
  ok(!x.errs.length, `${tag} no page errors (${x.errs.slice(0, 2).join(' | ')})`); await x.ctx.close();
}
/* 9: two misses, then the right number with the calculator open, then the worked solution instead of the verdict */
async function solved(u, k, w, h) {
  const x = await open(u, k.id, k.kind, w, false, ['judge'], 2, h), pg = x.pg, P = '.u-part:not([hidden]) ', tag = `${u.unit} ${w}x${h} ${k.kind}, two misses, then right:`, box = P + '.item form.num-row input:visible:not([disabled])';
  const v = await pg.evaluate(() => { const p = window.__practice.P; return { ans: p.ans, steps: p.steps.map(s => s.v) }; }), fill = async f => { const at = await pg.locator(box).evaluateAll(es => es.map(e => { const li = e.closest('li[data-i]'); return li ? +li.dataset.i : -1; })), keyed = await pg.locator(P + '.markall').count(), last = at.length - 1; for (const [n, j] of at.entries()) if (keyed || n === last) await pg.locator(box).nth(n).fill(typed(f(j < 0 ? v.ans : v.steps[j]))); await pg.locator(box).nth(last).press('Enter'); await pg.waitForTimeout(100); };
  await fill(a => a * 1.37 + 7); await fill(a => a * 2.3 + 31); const calc = pg.locator(P + '.panel.calc'), sum = async () => { await calc.locator('input').fill('6*7'); await calc.locator('[data-k="="]').click(); await pg.waitForTimeout(40); return calc.locator('[data-use]:visible').count(); };
  await pg.locator(P + '.tool[data-t="calc"]').click(); const before = await sum(); await fill(a => a); const jq = await pg.locator(P + '.jq').count(), left = await calc.locator('[data-use]:visible').count(), after = await sum();
  ok(jq > 0 && before === 1 && !left && !after, `${tag} the calculator offers "Use as answer" while a box is open, and not once the number is right (${before}; then ${left}, and ${after} on a new sum; ${jq} questions)`);
  await pg.locator(P + '.tool[data-t="sol"]').click(); await pg.waitForTimeout(700);
  const s = await pg.evaluate(() => { const it = [...document.querySelectorAll('.item')].find(e => e.offsetParent), f = [...it.querySelectorAll('.fb')].filter(e => e.offsetParent), go = it.querySelector('.go').getBoundingClientRect(), r = f.length ? f[f.length - 1].getBoundingClientRect() : go; return { fb: f.map(e => e.textContent.trim()), behind: getComputedStyle(it.querySelector('.go')).position === 'sticky' && r.top < go.bottom && r.bottom > go.top + 1 }; });
  ok(s.fb.length === 1 && /^Worked solution below\./.test(s.fb[0]) && !s.behind, `${tag} "Show worked solution" leaves its own message alone, clear of Next (${s.fb.map(t => t.slice(0, 40)).join(' | ')}; behind Next ${s.behind})`);
  ok(!x.errs.length, `${tag} no page errors (${x.errs.slice(0, 2).join(' | ')})`); await x.ctx.close();
}
/* 9: in a guided problem the calculator follows to the next step's box */
async function follows(u, k) {
  const x = await open(u, k.id, k.kind, 1280, false, ['judge'], 1), pg = x.pg, P = '.u-part:not([hidden]) ', box = pg.locator(P + '.chain li.blank input:not([disabled])').first(), calc = pg.locator(P + '.panel.calc'), n = await pg.evaluate(() => window.__practice.P.steps.length), tag = `${u.unit} 1280 ${k.kind}, guided:`;
  if (n > 1) { await pg.locator(P + '.tool[data-t="calc"]').click(); await box.fill(typed(await pg.evaluate(() => window.__practice.P.steps[0].v))); await box.press('Enter'); await pg.waitForTimeout(80); await calc.locator('input').fill('6*7'); await calc.locator('[data-k="="]').click(); const b = calc.locator('[data-use]:visible'); if (await b.count()) await b.click(); const v = await box.inputValue(); ok(v === '42', `${tag} "Use as answer" writes into the next step's box ("${v}")`); }
  await x.ctx.close();
}
{ const todo = []; for (const u of units) for (const k of (await kinds(u)).filter(k => k.judge)) { todo.push(() => follows(u, k)); for (const z of [[390, 844], [1280, 800]]) todo.push(() => solved(u, k, ...z)); }
  await Promise.all(Array.from({ length: 3 }, async () => { while (todo.length) await todo.shift()().catch(e => ok(false, `the worked solution after a right number: ${String(e.message).split('\n')[0]}`)); })); }
{ const todo = []; for (const u of units) { const J = (await kinds(u)).filter(k => k.judge);
    J.forEach((k, i) => { for (const [w, h] of [[320, 640], [390, 844], [1280, 800]]) for (const t of i ? ['light'] : ['light', 'dark']) for (const st of [2, 1]) todo.push([u, k, w, h, t, st, w === 390, !!SHOTS && (!i || w === 320) && st === 2]); }); }
  await Promise.all(Array.from({ length: 3 }, async () => { while (todo.length) { const j = todo.shift(); try { await second(...j); } catch (e) { ok(false, `${j[0].unit} ${j[2]} ${j[1].kind}, the second question: ${String(e.message).split('\n')[0]}`); } } })); }

/* the page draws problems while it loads, and what it drew sets the order of the next ones: that series is fixed too */
async function count(u) {
  const ctx = await counter.newContext(), pg = await ctx.newPage(); await ctx.addInitScript(() => { let z = 1; Math.random = () => (z = z * 16807 % 2147483647) / 2147483647; }); await ctx.route(/^(https?|wss?):/, r => r.abort()); await pg.goto('file://' + ROOT + u.out);
  const r = await pg.evaluate(lib => { const HAS = eval(lib); let z = 20261222; const rnd = () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };  Math.random = rnd;   // one fixed series, also for the order of the types, so that every run finds the same
    const own = Object.keys(window.JetSkills).filter(i => window.JetSkills[i].unit === window.JET_UNIT.id && window.JetSkills[i].kind !== 'formula'), out = {}, unsure = id => Object.values(out).some(k => k.id === id && k.multi && !k.keys && Object.entries(k.has).some(([h, n]) => h !== 'plain' && Math.abs(n / k.seen - .05) < 3 * Math.sqrt(.05 * .95 / k.seen)));
    for (const id of own) for (let k = 0; k < 15000 && (k % 1500 || !k || unsure(id)); k++) { const p = window.JetSkills[id].gen(rnd, { solo: true }); if (!p.steps) continue; const was = out[`${id}|${p.kind}`]; out[`${id}|${p.kind}`] = { id, kind: p.kind, seen: (was ? was.seen : 0) + 1, has: Object.fromEntries(Object.keys(HAS).map(h => [h, (was ? was.has[h] : 0) + HAS[h](p)])), multi: !!p.multi && p.steps.length > 1, judge: !!(was && was.judge) || !!p.judge, keys: p.steps.filter(s => s.key).length, n: p.steps.length }; } return Object.values(out).map(k => ({ ...k, can: Object.keys(HAS).filter(h => h !== 'plain' && k.has[h] >= .05 * k.seen) })); }, LIB);
  await ctx.close(); return r;
}

async function one(u, k, w, first) {
  const tag = `${u.unit} ${w} ${k.kind}:`, x = await open(u, k.id, k.kind, w, false, k.keys ? [] : ['one', 'trap'].filter(h => k.can.includes(h))), pg = x.pg, see = () => pg.evaluate(SEE); let s = await see();
  const P = '.u-part:not([hidden]) ';
  if (s.kind !== k.kind || s.id !== k.id) { ok(false, `${tag} the page shows this type of problem (${s.id} ${s.kind})`); await x.ctx.close(); return; }
  if (k.keys) {   // several results: every one keeps its box, no other step is named
    ok(s.boxes === k.keys && s.labels.length === k.keys, `${tag} each of its ${k.keys} results keeps its box, and no other step shows (${s.boxes} boxes; ${s.labels.join(', ')})`);
    if (SHOTS && first) await pg.screenshot({ path: `${SHOTS}/${u.unit}-${w}-results.png` }); await x.ctx.close(); return; }
  const plain = t => t.replace(/<[^>]+>/g, '');
  ok(s.boxes === 1 && !s.labels.length, `${tag} one box and no step names (${s.boxes} boxes; ${s.labels.join(', ')})`);
  ok(s.form.includes(plain(s.ask)) && (!s.unit || s.form.includes(plain(s.unit))) && s.ctx && s.givens === s.given, `${tag} the question, the figures, what is asked and its unit are there ("${s.form}", ${s.givens} of ${s.given} figures)`);
  ok(!/every step/i.test(s.stage), `${tag} the stage's name does not promise steps ("${s.stage}")`);
  if (SHOTS && first) await pg.screenshot({ path: `${SHOTS}/${u.unit}-${w}-1-asked.png` });
  if (s.boxes !== 1) { await x.ctx.close(); return; }
  const box = () => pg.locator(P + '.item form.num-row input:visible').last(), send = async v => { await box().fill(v); await box().press('Enter'); await pg.waitForTimeout(60); await frames(pg); return see(); };
  const verdicts = async js => { for (let j = 0; j < js.length; j++) await pg.locator(`${P}.jq[data-n="${j}"] button[data-j="${js[j]}"]`).click(); return see(); };
  /* 4: nothing typed, then one figure too few */
  await box().press('Enter'); s = await see(); ok(s.boxes === 1 && !s.bad, `${tag} an empty box brings no steps back`);
  const two = k.can.includes('one') ? ONE(s.ans, s.tol) : ''; if (k.can.includes('one')) ok(!!two, `${tag} a problem with a 1-figure rounding near its answer was drawn (${s.ans})`);
  if (two) { s = await send(two); ok(s.boxes === 1 && !s.bad, `${tag} ${two} for ${s.ans}, a rounding, brings no steps back ("${s.fb.slice(0, 60)}")`); }
  /* 2 */
  s = await send(typed(s.ans)); if (s.judge.length) s = await verdicts(s.judge); ok(s.over && s.clean === 1 && s.streak === 2, `${tag} the right final answer finishes the problem, clean (over ${s.over}, clean ${s.clean}, streak ${s.streak}, "${s.fb.slice(0, 60)}")`);
  if (SHOTS && first) await pg.screenshot({ path: `${SHOTS}/${u.unit}-${w}-2-right.png` });
  /* 3 and 5, on a new problem of the type */
  await pg.locator(P + '.item > .go').click(); await pg.waitForTimeout(150); s = await see(); const fresh = s.boxes; await pg.locator(P + '.tool[data-t="calc"]').click(); await pg.waitForTimeout(60);
  const slip = s.traps[0] || [s.ans * 1.37, '']; s = await send(typed(slip[0]));
  ok(fresh === 1 && s.boxes === s.n && s.labels.length === s.n && s.labels.every((l, i) => l === s.steps[i].label), `${tag} a miss brings all ${s.n} steps back by name (${s.boxes} boxes; ${s.labels.join(', ')})`);
  ok(s.bad && s.fbIn && s.last === typed(slip[0]) && s.focus, `${tag} what was typed and its message stay with the last box, which keeps the focus (in the box's step ${s.fbIn}, "${s.last}", focus ${s.focus}, "${s.fb.slice(0, 70)}")`);
  ok(s.shown >= 2, `${tag} the steps that came back are on screen above the message, with the calculator open too (${s.shown} of ${s.n})`);
  if (k.can.includes('trap')) ok(slip[1] && s.fb.includes(plain(slip[1]).slice(0, 25)), `${tag} the mistake is still named ("${s.fb.slice(0, 80)}")`);
  if (SHOTS && first) await pg.screenshot({ path: `${SHOTS}/${u.unit}-${w}-3-missed.png` });
  { const c = pg.locator(P + '.panel.calc'); await c.locator('input').fill('6*7'); await c.locator('[data-k="="]').click(); await c.locator('[data-use]').click(); await pg.waitForTimeout(60); const v = await box().inputValue(); ok(v === '42', `${tag} the calculator opened before the miss still fills the answer box ("${v}")`); }
  { const f = pg.locator(P + '.chain li[data-i="0"] input'); await f.fill(typed(s.steps[0].v)); await f.press('Enter'); await pg.waitForTimeout(60); const t = await see(); ok(t.boxes === s.n - 1 && !t.over, `${tag} a step can be checked on its own (${t.boxes} boxes left)`); }
  s = await send(typed(s.ans)); if (s.judge.length) s = await verdicts(s.judge); ok(s.over && s.clean === 1 && s.streak === 2, `${tag} the right last box then finishes it, not clean (over ${s.over}, clean ${s.clean}, streak ${s.streak})`);
  const left = await pg.locator(P + '.chain li.blank').count(), vals = await pg.locator(P + '.chain li.done .val').count(); ok(!left && vals >= s.n, `${tag} every step then shows its working (${vals} of ${s.n})`);
  ok(!x.errs.length, `${tag} no page errors (${x.errs.slice(0, 2).join(' | ')})`); await x.ctx.close();
  /* 7 */
  if (first) { const y = await open(u, k.id, k.kind, w, true), t = await y.pg.evaluate(SEE); ok(t.id === k.id && t.boxes === 1 && t.streak === 1 && t.tries === 6 && !y.errs.length, `${tag} progress saved in the middle of the skill loads (${t.id}, ${t.boxes} box, streak ${t.streak}, ${t.tries} tries; ${y.errs.join(' | ')})`); await y.ctx.close(); }
}

/* 4b: the near notes, each case on a page of its own */
async function near(u, k, w) {
  const tag = `${u.unit} ${w} ${k.id} ${k.kind}:`, P = '.u-part:not([hidden]) ';
  const run = async (what, pick, after, need = 'near') => { const x = await open(u, k.id, k.kind, w, false, [need]), pg = x.pg, see = () => pg.evaluate(SEE), box = () => pg.locator(P + '.item form.num-row input:visible').last(), send = async v => { await box().fill(v); await box().press('Enter'); await pg.waitForTimeout(60); await frames(pg); return see(); };
    const vals = await pg.evaluate(near => eval(near)(window.__practice.P), `(${NEAR})`);
    if (vals.length < 2) ok(false, `${tag} ${what}: two near values to type (${vals.join(', ')})`);
    else { const typedIn = pick(vals, ONE(...await pg.evaluate(() => [window.__practice.P.ans, window.__practice.P.tol]))), at = []; let s; if (!typedIn.every(Boolean)) { ok(false, `${tag} ${what}: every value to type is there (${typedIn.map(v => v || 'none').join(', ')})`); await x.ctx.close(); return; } for (const v of typedIn) { s = await send(v); at.push(s.boxes); if (s.boxes > 1) break; } const mid = s; s = await send(typed(s.ans)); if (s.judge.length) { for (let j = 0; j < s.judge.length; j++) await pg.locator(`${P}.jq[data-n="${j}"] button[data-j="${s.judge[j]}"]`).click(); s = await see(); } after(s, at, mid, typedIn); }
    ok(!x.errs.length, `${tag} ${what}: no page errors (${x.errs.slice(0, 2).join(' | ')})`); await x.ctx.close(); };
  await run('two near values', v => v.slice(0, 3), (s, at, mid, v) => ok(at.length === 2 && at[0] === 1 && at[1] === mid.n && !mid.bad && s.over && !s.clean && s.streak < 2, `${tag} a first near value is free, a second one brings the ${mid.n} steps back and is not clean (${v.join(', ')} for ${s.ans}: ${at.join(', ')} boxes; then over ${s.over}, clean ${s.clean}, streak ${s.streak}; "${mid.fb.slice(-120)}")`));
  if (k.can.includes('both')) {   // 4c
    for (const [what, pick] of [['a near value, then a rounding', (v, few) => [v[0], few]], ['a rounding, a near value, the rounding again', (v, few) => [few, v[0], few]]])
      await run(what, pick, (s, at, mid, v) => ok(at.every(n => n === 1) && !/second close note/.test(mid.fb) && s.over && s.clean === 1 && s.streak === 2, `${tag} ${what}: the rounding costs nothing (${v.join(', ')} for ${s.ans}: ${at.join(', ')} boxes; then over ${s.over}, clean ${s.clean}, streak ${s.streak}; "${mid.fb.slice(-120)}")`), 'both');
    await run('a rounding between two near values', (v, few) => [v[0], few, v[1]], (s, at, mid, v) => ok(at.join() === `1,1,${mid.n}` && s.over && !s.clean, `${tag} a rounding between two near values: the second near value still brings the steps back (${v.join(', ')} for ${s.ans}: ${at.join(', ')} boxes; then clean ${s.clean})`), 'both'); }
  await run('one near value, typed again', v => [v[0], v[0], v[0] + (v[0].includes('.') ? '0' : '.0')], (s, at, mid, v) => ok(at.join() === '1,1,1' && s.over && s.clean === 1 && s.streak === 2, `${tag} the same near value again costs nothing (${v.join(', ')} for ${s.ans}: ${at.join(', ')} boxes; then over ${s.over}, clean ${s.clean}, streak ${s.streak})`));
}

/* 8, one fixed case, the same in every run: the player's note answers the first near value and the unit's own soft message the second. The steps still come back */
{ const pg = await b.newPage(); try { await pg.route(/^(https?|wss?):/, r => r.abort()); await pg.goto('file://' + ROOT + 'kit/lesson/test/fixture/j-practice.html');
    await pg.evaluate(() => window.play({ multi: true, steps: [['First', 85.2], ['Second', 12.7], ['Last', 57.4321]].map(([label, v]) => ({ label, show: 'x', v, unit: 'K' })), ask: 'T', ans: 57.4321, unit: 'K', tol: .05, traps: [[57, 'Keep at least 4 figures until the last step.', { soft: true }]] }, 2));
    const at = []; for (const v of ['57.815', '57.213']) { await pg.locator('.item form.num-row input:visible').last().fill(v); await pg.locator('.item form.num-row input:visible').last().press('Enter'); await pg.waitForTimeout(60); at.push(await pg.evaluate(t => ({ boxes: [...document.querySelectorAll('.item form.num-row input')].filter(e => e.offsetParent && !e.closest('.panel')).length, fb: document.querySelector('.item .fb').textContent, bad: document.querySelector('.item .fb').classList.contains('bad'), back: [...document.querySelectorAll('.item .stepsback')].filter(e => e.offsetParent && e.textContent === t).length }), BACK)); }
    const [p, q] = at; ok(p.boxes === 1 && !p.bad && !p.back && /Check the method/.test(p.fb), `a fixed problem: the first near value gets the player's note and brings no steps back (${JSON.stringify(p)})`);
    ok(q.boxes === 3 && !q.bad && q.back === 1 && /^Keep at least 4 figures until the last step\./.test(q.fb) && /second close note/.test(q.fb), `a fixed problem: the unit's soft message answers the second near value, and the steps come back with the sentence (${JSON.stringify(q)})`); } catch (e) { ok(false, `a fixed problem with a soft message: ${String(e.message).split('\n')[0]}`); } await pg.close(); }

/* the types a unit exempts from a check, against what its problems give; the exemptions that stand are printed */
const FEWEST = { cut: 'an answer that can be cut off at 2 or 3 figures', one: 'a 1-figure rounding near the answer', near: 'two values within 1 % of the answer that are not right', both: 'such a rounding and such values together', trap: 'a named mistake far from the answer' };
function allowed(u, K) {
  const file = `${u.src}/test/exam-stage-allow.json`, A = existsSync(ROOT + file) ? JSON.parse(readFileSync(ROOT + file, 'utf8')) : {}, used = [], L = K.filter(k => !k.keys);
  const needs = (k, h) => h === 'cut' ? k.can.includes('near') && !k.has.cut : !k.can.includes(h) && (h !== 'both' || (k.can.includes('one') && k.can.includes('near')));
  for (const k of L) for (const h of Object.keys(HAS)) if (needs(k, h)) { const why = (A[h] || {})[k.kind]; if (why) used.push(`${k.kind} ${h}: ${why}`);
    ok(!!why, `${u.unit} ${k.kind}: only ${k.has[h]} of ${k.seen} problems have ${FEWEST[h]}, so the '${h}' check cannot run. Was a tolerance loosened? If it is meant, name the type under "${h}" in ${file}, with the reason`); }
  for (const [h, types] of Object.entries(A)) for (const [kind, why] of Object.entries(types)) { const k = L.find(x => x.kind === kind);
    ok(!!HAS[h] && !!k && needs(k, h) && typeof why === 'string' && why.trim().length > 9, `${file}: "${h}" for ${kind} ${!HAS[h] ? `is no check (${Object.keys(HAS).join(', ')})` : !k ? 'names no one-box type of this unit' : !needs(k, h) ? `is not needed (${k.has[h]} of ${k.seen} problems allow it${h === 'both' ? ", or 'one' or 'near' is exempt already" : ''}): delete it` : 'needs a reason'}`); }
  return used;
}

/* a unit whose problems have none of this says so in the last line. Two ways to know that they were found: every number skill of its registry entry
   gave problems with steps (the formula skills give none), and its skills.js names no such problem either */
const none = []; for (const u of units) { const K = await kinds(u); if (K.some(k => k.multi || k.judge || k.n === 1)) continue;
  const { default: C } = await import(ROOT + 'kit/course/course.js'), src = readFileSync(`${ROOT}${u.src}/skills.js`, 'utf8'), R = C.UNITS[u.unit], ids = R ? [...R.skills, ...R.deep, ...R.old || []] : [] /* not the gate: a design task is a done mark, never a drawn problem */, seen = [...new Set(K.map(k => k.id))], formulas = (src.match(/\bkind: *'formula'/g) || []).length, named = src.match(/\b(multi|judge)\b *[:=,}]/g) || [];
  ok(seen.length > 0 && seen.every(i => ids.includes(i)) && seen.length + formulas === ids.length && !named.length, `${u.unit}: none of its problems has several steps to one answer or a verdict, but were they all found? ${seen.length} number skills drawn and ${formulas} formula skills, of ${ids.length} registered; skills.js names ${named.join(' ') || 'none'}`);
  none.push(`${u.unit}: no problem of this kind, nothing tested (${K.reduce((n, k) => n + k.seen, 0)} problems of ${K.length} types in ${seen.length} skills counted)`); }
const jobs = [], list = [];
for (const u of units) { const K = (await kinds(u)).filter(k => k.multi); list.push(`${u.unit}: ${K.length ? K.map(k => `${k.id} ${k.kind} (${k.keys ? k.keys + ' results' : k.n + ' steps'})`).join(', ') : 'none'}`); for (const x of allowed(u, K)) list.push(`  exempt: ${x}`); let f1 = true, f2 = true; for (const k of K) { const first = k.keys ? f2 : f1; if (k.keys) f2 = false; else f1 = false; for (const w of [390, 1280]) { const add = f => jobs.push(() => f().catch(e => ok(false, `${u.unit} ${w} ${k.kind}: ${String(e.message).split('\n').slice(0, 4).join(' ')}`))); add(() => one(u, k, w, first)); if (!k.keys && k.can.includes('near')) add(() => near(u, k, w)); } } }
console.log('problems with several steps, on your own\n  ' + list.join('\n  '));
await Promise.all(Array.from({ length: 3 }, async () => { while (jobs.length) { await jobs.shift()(); } }));
await b.close(); await counter.close();
console.log(`exam stage: ${units.length} unit(s): ${passes} passed, ${fails} failed`);
if (none.length) console.log(`exam stage: ${passes} passed, ${fails} failed; ${none.join('; ')}`);
process.exit(fails ? 1 : 0);
