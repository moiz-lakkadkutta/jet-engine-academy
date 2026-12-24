// f1's Practise and Do, as a learner meets them: a triangle beside every angle problem, an example before the first problem that needs sin or
// Pythagoras, never the same type of problem twice in a row for a learner who gets them right, a named reply for adding two speeds, and a Do
// that cannot be passed by reading the model.   node modules/00-foundations/lessons/f1/test/practise.mjs [--no-plants]
// The page is built in memory from the sources, so it is never a stale one. No sound. Each planted fault must be caught.
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
const VP = { 390: { width: 390, height: 664 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'], URL_ = 'http://f1.test/modules/00-foundations/units/f1.html';
const HTML = buildUnit('modules/00-foundations/lessons/f1').html, b = await chromium.launch({ args: ['--mute-audio'] });
const open = async (html, hash, set) => { const x = await b.newContext({ viewport: VP, reducedMotion: 'reduce' }), p = await x.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.route('**/*', r => r.request().url() === URL_ ? r.fulfill({ status: 200, contentType: 'text/html', body: html }) : r.abort()); await p.goto(URL_); await p.waitForFunction(() => window.JetPractice && document.body.dataset.route);
  if (set) await p.evaluate(set); await p.evaluate(h => { location.hash = h; }, hash); await p.waitForFunction(h => document.body.dataset.route === h, hash); const start = p.locator(`[data-part=${hash}] .mount > button`); await p.waitForTimeout(150); if (await start.count()) await start.click(); return p; };
const go = p => p.locator('.item > .go'), box = p => p.locator('.item form input:not(:disabled)').first(), enter = async (p, v) => { await box(p).fill(String(v)); await p.keyboard.press('Enter'); };
const now = p => p.evaluate(() => { const { P, stage, id } = __practice; return { id, stage, kind: P.kind, v: P.variant, expr: P.expr, ans: P.ans, t: P.fig && P.fig.t, steps: (P.steps || []).map(s => s.v), fig: P.fig, own: !!P.own }; });
/* answers the open problem right, as a learner does: every open box in turn */
const solve = async p => { const n = await now(p); if (n.expr) await enter(p, n.expr); else for (const v of n.stage === 1 ? n.steps : [n.ans]) { if (await go(p).isVisible()) break; await enter(p, +v.toPrecision(6)); } await go(p).waitFor({ state: 'visible', timeout: 3000 }); return n; };
/* the triangle as it stands on the stage: its words, those in sight only */
const tri = p => p.evaluate(() => { const s = document.querySelector('#u-fig svg'); return s && { label: s.getAttribute('aria-label') || '', words: [...s.querySelectorAll('text')].filter(t => getComputedStyle(t).visibility === 'visible').map(t => t.textContent.trim()) }; });
const masteredBut = id => `for (const i of ['f1.factor', 'f1.solve', 'f1.spin', 'f1.angle']) if (i !== '${id}') Object.assign(JetPractice.skill(i), { mastered: true, due: Date.now() + 9e8 });`;

const parts = {
  /* a learner who gets everything right, skill by skill */
  async order(html, ok) { await Promise.all(['f1.factor', 'f1.solve', 'f1.spin', 'f1.angle'].map(async id => { const p = await open(html, 'practise', masteredBut(id)), seen = [], ex = [];
    for (let i = 0; i < 20 && !await p.evaluate(i => JetPractice.skill(i).mastered, id); i++) { if (i) { await go(p).click(); await p.waitForFunction(() => document.querySelector('.item > .go').hidden); } if (await p.locator('.f1ex').count()) { ex.push((await now(p)).v); await p.waitForTimeout(100);
        const y = await p.evaluate(() => { const at = e => document.querySelector(e).getBoundingClientRect(), q = at('.item > .ctx'); document.querySelector('.f1up button').click(); const k = at('.f1ex > .kick'); return { q: q.bottom > 0 && q.bottom < innerHeight, k: k.top > 0 && k.bottom < innerHeight, f: document.activeElement.className }; }); ok(y.q && y.k && y.f === 'kick', `${id}: it opens at the question, and one tap leads up to the example (${JSON.stringify(y)})`); } seen.push(await solve(p)); }
    const k = seen.map(n => n.kind), twice = k.filter((x, i) => i && x === k[i - 1]); ok(await p.evaluate(i => JetPractice.skill(i).mastered, id), `${id}: mastered after ${k.length} right answers`);
    if (id !== 'f1.solve') ok(!twice.length, `${id}: never the same type twice in a row (${k.join(' ')})`); else ok(seen.every((n, i) => !i || n.v !== seen[i - 1].v), `${id}: never the same formula twice in a row`);
    if (id === 'f1.factor') ok(k[0] !== 'f1.factor:0', `${id}: does not open with the kg/s to lb/h that Watch has just done (${k[0]})`);
    if (id === 'f1.angle') { const first = [1, 2].map(j => seen.find(n => n.v === 'f1.angle:' + j)); ok(ex.length === 2 && first.every(n => n && n.stage === 1) && ['f1.angle:1', 'f1.angle:2'].every(v => ex.includes(v)), `${id}: an example stands before the first sin and the first Pythagoras, once each (${ex})`); }
    ok(!p.errs.length, `${id}: no script error ${p.errs[0] || ''}`); await p.context().close(); })); },
  /* every story has its own triangle, on the stage: the sides it gives, the one it asks as "?", and the value only when it is over */
  async pictures(html, ok) { await Promise.all([['fan', 0, 'β'], ['swim', 0, 'angle'], ['drift', 0, 'drift'], ['cross', 1, 'crosswind'], ['climb', 1, 'climb'], ['fan', 2, 'W₁'], ['swim', 2, 'her real path']].map(async ([t, k, asked]) => {
    const p = await open(html, 'practise', `${masteredBut('f1.angle')} { const S = JetSkills['f1.angle'], g = S.gen; S.gen = (r, o) => { let q; for (let i = 0; i < 900; i++) { q = g(r, { ...o, first: false }); if (q.variant === 'f1.angle:${k}' && q.fig.t === '${t}') break; } return q; };
      Object.assign(JetPractice.skill('f1.angle'), { stage: 2, tries: 3, guided: 1, seen: [0, 1, 2].map(i => 'f1.angle:' + i) }); }`), n = await now(p), a = await tri(p) || { label: '', words: [] }, w = a.words.join(' | ');
    ok(n.t === t && n.v === 'f1.angle:' + k, `${t} ${k}: the problem can be drawn (${n.t} ${n.v})`); ok(/^Right triangle/.test(a.label) && a.words.includes(`${asked} = ?`), `${t} ${k}: its triangle is on the stage and asks for ${asked} (${w})`);
    const f = x => new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 4 }).format(x), W = Math.hypot(n.fig.a, n.fig.b), given = k === 1 ? [f(W) + ' m/s', f(n.fig.ang) + '°'] : [f(n.fig.a) + ' m/s', f(n.fig.b) + ' m/s'];
    ok(given.every(x => w.includes(x)), `${t} ${k}: with the values it gives, ${given} (${w})`); ok(!/opposite|adjacent|long side/.test(w), `${t} ${k}: on your own it does not name the method's sides (${w})`);
    if (k === 2) { await enter(p, +(n.fig.a + n.fig.b).toPrecision(6)); await p.waitForTimeout(100); const m = await p.innerText('.item .fb'); ok(/You added the two speeds/.test(m), `${t}: adding the two speeds is named (${m.slice(0, 90)})`); }
    else { await solve(p); await p.waitForTimeout(150); const z = (await tri(p)).words; ok(z.some(x => x.startsWith(`${asked} = `) && x !== `${asked} = ?`) && !z.includes(`${asked} = ?`), `${t} ${k}: the value takes the place of "?" when it is over (${z.join(' | ')})`); }
    await p.context().close(); })); },
  /* the Do: a prediction that is not close has the sum in three typed lines before the model, so moving the slider alone never passes it */
  async design(html, ok) { const done = p => p.evaluate(() => !!JetPractice.state().done['f1.design']), typed = async (p, sel, v) => { await p.fill(sel, String(v)); await p.keyboard.press('Enter'); await p.waitForTimeout(80); };
    await Promise.all([[21181, true], [21132, true], [1, false], [15560, false], [27421, false]].map(async ([v, near]) => { const p = await open(html, 'do'), Q = await p.evaluate(() => F1.Q), model = () => p.locator('#dsl').isVisible(); await typed(p, '#dpred', v);
      ok(await model() === near && await p.locator('.hand').isVisible() !== near, `Do, prediction ${v}: ${near ? 'close, the model opens' : 'not close, the sum comes before the model'}`);
      if (v === 1) { const miss = async (i, x, re) => { await typed(p, '#dh' + i, x); const m = await p.innerText('#dhf' + i), r = await p.evaluate(i => { const y = document.querySelector('#dhf' + i).getBoundingClientRect(), n = document.querySelector('#dh' + i).getBoundingClientRect(); return n.top >= 0 && y.bottom <= innerHeight + 1; }, i); ok(re.test(m) && !await model(), `Do, line ${i + 1}, ${Math.round(x)}: ${m}`); ok(r, `Do, line ${i + 1}: the reply and its box are both on screen`); };
        await miss(0, Q.onL * 1.77, /1983 mistake/); await typed(p, '#dh0', +Q.onKg.toPrecision(3)); await miss(1, Q.needKg - Q.onL, /kilograms minus litres/); ok(!await p.locator('.hand .show:visible').count(), 'Do: one miss, no worked line yet'); await miss(1, 5, /Check this line/); ok(await p.locator('.hand .show:visible').count() === 1, 'Do: after two misses the line can be shown'); await p.locator('.hand .show:visible').click(); ok(/16,839/.test(await p.innerText('#dhf1')), 'Do: and it is');
        await typed(p, '#dh1', +Q.moreKg.toPrecision(3)); await miss(2, Q.moreKg, /still kilograms/); await miss(2, Q.needKg / Q.rho, /from empty/); await typed(p, '#dh2', +(+Q.moreKg.toPrecision(3) / Q.rho).toPrecision(4)); ok(await model() && await p.evaluate(() => document.activeElement.id) === 'dsl', 'Do: three lines right, with 3 figures along the way, and the model opens, focus on its slider');
        await typed(p, '#dans', Q.addFirst); ok(!await done(p) && await p.locator('.whyq').isVisible(), 'Do: the least fuel, then the last question'); await p.click('.whyq button[data-k="1"]'); ok(await done(p), 'Do: passed'); ok(!p.errs.length, `Do: no script error ${p.errs[0] || ''}`); }
      await p.context().close(); })); }
};
const judge = async (html, which) => { const bad = []; let n = 0; await Promise.all(which.map(k => parts[k](html, (c, m) => { n++; if (!c) bad.push(m); }).catch(e => { n++; bad.push(`${k} stopped: ${e.message.split('\n')[0]}`); }))); return { bad, n }; };
const own = await judge(HTML, Object.keys(parts)); let fail = own.bad.length; own.bad.forEach(m => console.log('FAIL ' + m));
const put = (a, z) => { if (HTML.split(a).length !== 2) throw Error('a planted fault no longer fits the page: ' + a); return HTML.replace(a, () => z); };
const PLANTS = process.argv.includes('--no-plants') ? [] : [
  ['the first two problems are of one type', 'order', () => put("two[J && J.skill(key).stage >= 1 ? 1 : 0]", 'two[0]'), /same type twice/],
  ['skill 1 opens with kg/s to lb/h', 'order', () => put("'uplift'], o, [1, 2])", "'uplift'], o)"), /does not open with/],
  ['no example before sin', 'order', () => put("'f1.angle:1': ['A quick", "'f1.angle:9': ['A quick"), /an example stands/],
  ['the climb is thrown away again', 'pictures', () => put('g = span(r, 15, 40, 1)', 'g = span(r, 3, 8, 0.1)'), /climb 1: the problem can be drawn/],
  ['the answer shows at once', 'pictures', () => put('svg .pans{visibility:hidden}', 'svg .pans{visibility:visible}'), /./, true],
  ['the triangle is gone', 'pictures', () => put('if (p.fig) p.tri = true;', ''), /its triangle is on the stage/],
  ['any prediction passes', 'design', () => put('if (near) show(); else hand(', 'show(); if (0) hand('), /before the model/]
];
/* the answer in sight before it is asked for: read by its own rule, since "?" stands beside it */
const early = async html => { const p = await open(html, 'practise', masteredBut('f1.angle')); await solve(p); await go(p).click(); await p.waitForTimeout(100); const w = (await tri(p)).words; await p.context().close(); return w.filter(x => / = (?!\?)/.test(x)); };
{ const e = await early(HTML); own.n++; if (e.length) { fail++; console.log('FAIL the asked value is in sight before the answer: ' + e); } }
for (const [name, part, make, re, byEarly] of PLANTS) { own.n++; const caught = byEarly ? (await early(make())).length > 0 : (await judge(make(), [part])).bad.some(m => re.test(m)); if (!caught) { fail++; console.log('FAIL planted fault not caught: ' + name); } }
await b.close(); console.log(`f1 practise ${VP.width}: ${own.n - fail} passed, ${fail} failed, ${PLANTS.length} planted faults`); process.exit(fail ? 1 : 0);
