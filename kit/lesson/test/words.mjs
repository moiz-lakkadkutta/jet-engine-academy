/* The words a learner reads in Practise and after a second wrong choice, on a built unit page.
     node kit/lesson/test/words.mjs [unit ...]      QA_VIEWPORT=390|1280
   1  every skill, answered clean from the first problem to mastery: "At least N more problems" never promises too few, never goes up, is never 0
      before mastery, and goes away with it
   2  the line under the answer box says how many figures to keep; no question says it too
   3  "first step shown" only where a first step is on the page, else "method shown"
   4  a mastered skill: a good place to stop, with "Stop for today" second in the row, on screen, leading to the unit's home. Only when progress is saved
   5  after a second wrong choice in Watch the right one has a ✓ and its weight, no colour of its own, and keeps them on the way back
   6  the unit's own page no longer says "rusty"
   Last line: "words: N passed, M failed". */
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), units = (await import('./units.mjs')).pick(process.argv.slice(2)), w = +(process.env.QA_VIEWPORT || 1280);
let pass = 0, fail = 0; const ok = (c, m, i = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${m}${i !== '' ? ': ' + (typeof i === 'string' ? i : JSON.stringify(i)) : ''}`); } };
const FIGS = 'keep full precision, or at least 4 figures, until the last step.', b = await chromium.launch();
const IT = '.u-part[data-part="practise"] .item';
const see = pg => pg.evaluate(q => { const it = document.querySelector(q), P = __practice.P, shown = e => e && !e.hidden && e.offsetParent, t = e => (shown(e) ? e.textContent.trim() : ''); return { id: __practice.id, stage: __practice.stage, more: t(it.querySelector('.meta .more')), label: t(it.querySelector('.meta .stage')), prec: t(it.querySelector('.prec')), ctx: it.querySelector(':scope > .ctx').textContent, start: !!shown(it.querySelector('.start')), formula: JetSkills[__practice.id].kind === 'formula', mastered: JetPractice.skill(__practice.id).mastered }; }, IT);
/* f1's sample ends a mission after three right answers: its header counts those instead, and the full practice, which these checks are about,
   goes on behind "Practise more" (.fun-more). A page without missions has neither */
const mission = pg => pg.locator(`${IT} .fun-n`).isVisible(), onward = pg => pg.evaluate(q => { const it = document.querySelector(q); (it.querySelector(':scope > .fun-more') || it.querySelector(':scope > .go')).click(); }, IT);
/* a clean answer: every open box gets its own value, the verdicts theirs */
async function clean(pg) {
  for (let n = 0; n < 30; n++) { const s = await pg.evaluate(q => { const it = document.querySelector(q), P = __practice.P, go = it.querySelector(':scope > .go'); if (!go.hidden) return 'over';
      const at = i => { const s = P.steps[i], whole = s.whole || P.whole && i === P.steps.length - 1; return String(whole ? Math.round(s.v) : s.v); }, put = (x, v) => { x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); };
      const mark = it.querySelector('.markall'); if (mark && !mark.hidden) { it.querySelectorAll('.chain li.blank').forEach(li => put(li.querySelector('input'), at(+li.dataset.i))); mark.click(); return 'marked'; }
      const jq = [...it.querySelectorAll('.jq')].find(e => ![...e.querySelectorAll('button')].some(x => x.classList.contains('chosen'))); if (jq) { const J = [].concat(P.judge)[+jq.dataset.n]; jq.querySelectorAll('button')[J.ans].click(); return 'judged'; }
      const f = [...it.querySelectorAll('.chain li.blank form, form.final')].find(f => f.querySelector('input:not(:disabled)')); if (!f) return 'stuck'; const li = f.closest('li.blank'); put(f.querySelector('input'), li ? at(+li.dataset.i) : String(P.expr ?? P.ans)); f.requestSubmit(); return 'typed'; }, IT);
    if (s === 'over') return true; if (s === 'stuck') return false; await pg.waitForTimeout(15); } return false; }
for (const { id, file } of units.map(u => ({ id: u.id || u.unit || u, file: u.file || u.out || u.page }))) {
  const url = 'file://' + ROOT + file, open = async (hash, init) => { const c = await b.newContext({ viewport: { width: w, height: w < 600 ? 844 : 800 }, reducedMotion: 'reduce' }), pg = await c.newPage(); if (init) await pg.addInitScript(init); await pg.goto(url + hash); await pg.waitForFunction(() => window.JetUnit); await pg.waitForTimeout(250); return { c, pg }; };
  ok(!/rusty/.test(readFileSync(ROOT + file, 'utf8')), `${id}: the page never says "rusty"`);
  { const { c, pg } = await open('#practise'), skills = await pg.evaluate(() => JET_UNIT.skills);
    { const s = pg.locator('.u-part[data-part="practise"] .mount > button'); if (await s.count() && await s.first().isVisible()) await s.first().click(); }
    for (const [n, sk] of skills.entries()) { await pg.locator(`${IT} .skillnav button[data-s="${sk}"]`).evaluate(e => e.click()); const said = [], odd = []; let s;
      for (let k = 0; k < 40; k++) { s = await see(pg); if (s.id !== sk) break; const m = s.more.match(/^At least (\d+) more problems?$/); if (!await mission(pg)) said.push(m ? +m[1] : NaN); if (m && (m[1] === '1') !== !/problems/.test(s.more)) odd.push(s.more);
        if (!s.formula && !(s.prec.includes(FIGS) && s.prec.split('figures').length <= 4)) odd.push('line: ' + s.prec); if (/figures? until|at least \d figures|full precision/.test(s.ctx)) odd.push('question: ' + s.ctx.slice(-80));
        if (s.formula && s.stage < 2 && /first step shown/.test(s.label) && !s.start) odd.push('label: ' + s.label); if (s.formula && s.stage === 1 && s.start && /method shown/.test(s.label)) odd.push('label: ' + s.label);
        if (!await clean(pg)) { odd.push('could not answer'); break; } if ((await see(pg)).mastered) break; await onward(pg); await pg.waitForTimeout(15); }
      const N = said.length, end = await see(pg); ok(end.mastered && N > 0 && said.every((v, k) => v >= 1 && v <= N - k) && said.every((v, k) => !k || v <= said[k - 1]) && !end.more, `${id} ${sk}: "At least N more problems", ${N} clean answers to mastery`, { said, after: end.more }); ok(!odd.length, `${id} ${sk}: the lines on each problem`, odd.slice(0, 3));
      if (!n) { await pg.waitForTimeout(500); const r = await pg.evaluate(q => { const it = document.querySelector(q), k = [...it.querySelectorAll(':scope > :is(.go,.stopnow,.skipdo)')], R = e => e.getBoundingClientRect(), low = k.map(e => R(e).bottom <= innerHeight + 1 && R(e).top > 0); return { t: k.map(e => e.textContent.trim()), href: k[1] && k[1].getAttribute('href'), low, apart: k.every((e, i) => !i || R(e).top >= R(k[i - 1]).bottom), fb: [...it.querySelectorAll('.fb')].map(e => e.textContent).join(' ') }; }, IT);
        ok(/Skill mastered.*This is a good place to stop for today: your progress is saved\./.test(r.fb) && r.t[1] === 'Stop for today' && r.href === '#' && r.low.every(Boolean) && r.apart, `${id}: a mastered skill offers a place to stop`, r);
        if (r.t[1] === 'Stop for today') await pg.locator(`${IT} > .stopnow`).click(); await pg.waitForTimeout(300); ok(await pg.evaluate(() => document.body.dataset.route) === 'home', `${id}: "Stop for today" leads to the unit's home`); await pg.evaluate(() => { location.hash = '#practise'; }); await pg.waitForTimeout(300); }
    } await c.close(); }
  { /* storage that can't be written: nothing is saved, so nothing says so */
    const { c, pg } = await open('#practise', () => { Storage.prototype.setItem = () => { throw new Error('full'); }; }); { const s = pg.locator('.u-part[data-part="practise"] .mount > button'); if (await s.count() && await s.first().isVisible()) await s.first().click(); }
    let m = false; for (let k = 0; k < 40 && !m; k++) { if (!await clean(pg)) break; m = (await see(pg)).mastered; if (!m) { await onward(pg); await pg.waitForTimeout(15); } }
    const t = await pg.locator(IT).innerText(); ok(m && /Skill mastered/.test(t) && !/progress is saved|Stop for today/.test(t), `${id}: storage full: no word of saved progress`, t.slice(0, 200)); await c.close(); }
  { const { c, pg } = await open('#watch'); await pg.waitForFunction(() => window.__lesson); const qs = await pg.evaluate(() => __lesson.L.steps.map((s, i) => [i, s.ask]).filter(([, a]) => a && a.choices && !a.guess && a.choices.length > 2).map(([i, a]) => [i, a.ans, a.choices.length]));
    for (const [i, ans, n] of qs) { await pg.evaluate(i => __lesson.go(i), i); await pg.waitForTimeout(200); const bad = [...Array(n).keys()].filter(j => j !== ans).slice(0, 2); for (const j of bad) { await pg.locator(`.ask .choices button[data-j="${j}"]`).evaluate(e => e.click()); await pg.waitForTimeout(80); }
      const look = () => pg.evaluate(ans => { const B = [...document.querySelectorAll('.ask .choices button')], g = B.filter(e => e.classList.contains('right')), e = B[ans], c = getComputedStyle(e), plain = B.find(x => x !== e && x.getAttribute('aria-pressed') !== 'true' && !x.classList.contains('off')) || null, p = plain && getComputedStyle(plain); return { n: g.length, it: g[0] === e, mark: getComputedStyle(e, '::before').content, bold: +c.fontWeight >= 700, said: /, the right answer$/.test(e.textContent), colour: !p || p.color === c.color && p.backgroundColor === c.backgroundColor }; }, ans);
      const good = r => r.n === 1 && r.it && r.mark.includes('✓') && r.bold && r.said && r.colour; let r = await look(); ok(good(r), `${id} Watch step ${i + 1}: the right choice is marked after the second miss`, r);
      await pg.evaluate(i => __lesson.go(i ? i - 1 : 1), i); await pg.waitForTimeout(120); await pg.evaluate(i => __lesson.go(i), i); await pg.waitForTimeout(200); r = await look(); ok(good(r), `${id} Watch step ${i + 1}: and still on the way back`, r); }
    await c.close(); }
}
await b.close(); console.log(`words: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
