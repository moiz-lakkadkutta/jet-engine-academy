// The b1 unit page. The checks every unit page passes, then b1's own: the design task's graded hand checks and its messages.
//   node modules/06-combustion-fuels-emissions/lessons/b1/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit b1)
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
import { routes } from './routes.mjs';
import { marking } from './marking.mjs';
import { doView } from './do-view.mjs';
const page = new URL('../index.html', import.meta.url).href;
const REPLIES = 29;   // what do-view.mjs brings about at least
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
// the lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const b = await chromium.launch(), pg = await b.newPage({ viewport: VP }), errs = [];
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(page);

// the page's frame: parts, outcomes (closed), the key, no results before any answer
ok(await pg.locator('#parts li').count() === 4 && await pg.locator('#parts a[href="#deep"], #deep').count() === 0, 'the parts list is drawn: four parts, no exam depth');
ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.locator('#key dl dt').count() > 0, 'the key lists symbols');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
ok(await pg.getAttribute('#watch a.btn', 'href') === 'watch.html', 'the Watch button opens watch.html');

// Practise starts on the first skill, as a worked example with a box to answer in
await pg.click('#practise .mount button');
ok(await pg.locator('#practise .mount input').count() > 0, 'Practise shows an answer box');
const s = await pg.evaluate(() => JetPractice.skill('b1.count'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');

// the design task opens and shows its brief
await pg.click('#do .mount button');
ok((await pg.innerText('#do .mount')).length > 40, 'the design task opens');

// a prediction outside the model is refused in words; a wrong hand check names the mistake; the model waits for the right ones
const T = await pg.evaluate(() => ({ Wf: B1.TO.Wf, L: B1.K.air, o: B1.K.o, air: B1.TO.air, need: B1.TO.need, phi: B1.TO.phi, A0: B1.A.FRONT0, G: B1.A.LIMIT, front: B1.front(B1.A.FRONT0), x: B1.xLim, ANS: B1.ANS }));
ok(T.ANS === Math.ceil(100 * T.phi / T.G) && Math.abs(T.phi - T.Wf * T.L / T.air) < 1e-9 && Math.abs(T.front - 100 * T.phi / T.A0) < 1e-9, `the answer, worked again here: ${T.ANS} % (${T.x.toFixed(2)} %)`);
const texts = () => pg.evaluate(() => [...document.querySelectorAll('#do .dpic svg text')].map(e => e.textContent)), pic = () => pg.evaluate(() => document.querySelector('#do .dpic svg').getAttribute('aria-label')), inn = s => pg.innerText(s);
/* until hand check 3 is done the picture is the brief's own old combustor, with its smoke; the learner's share comes with the model */
const soot = () => pg.locator('#do .dpic svg circle.soot').count(), old = async () => { const t = await texts(); return /still a question/.test(await pic()) && /it smokes/.test(await pic()) && /^φ in the front: \?$/.test(t.find(x => /φ/.test(x))) && t.includes(`front: ${T.A0} %`) && t.includes(`later: ${100 - T.A0} %`) && !t.includes('front: 50 %') && await soot() > 0; };
{ const t = await texts(), n = (await pic()).match(/\d+(\.\d+)?/g); ok(await old() && t.filter(x => /\d/.test(x)).every(x => /^limit/.test(x) || x === `front: ${T.A0} %` || x === `later: ${100 - T.A0} %`) && n.every(x => +x === T.A0), `before the prediction the picture is the old combustor of the brief, with no other number but the limit, and ? for φ (${t.join(' | ')})`); }
const say = async (sel, v) => { await pg.fill(sel, String(v)); await pg.press(sel, 'Enter'); await pg.waitForTimeout(80); };
const TELLS = new RegExp(`\\b(${T.ANS}|${T.x.toFixed(1).replace('.', '\\.')}|${T.x.toFixed(2).replace('.', '\\.')})\\b`);
await pg.click('#do .tool[data-t="calc"]'); ok(await pg.isVisible('#do .panel.calc'), 'the design task has a calculator'); await pg.click('#do .tool[data-t="calc"]');
ok(!TELLS.test(await inn('#do .mount')), 'the brief does not give the answer away');
await say('#dpred', T.A0); ok(/it smokes\. The front needs more air/.test(await inn('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction that smokes already is not saved');
await say('#dpred', '90'); ok(/stops at 80/.test(await inn('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction above the model is not saved');
await say('#dpred', '50'); ok(/Prediction saved: 50/.test(await inn('#dfbp')) && !(await pg.isEnabled('#dpred')), 'a prediction in the model is saved');
ok(await old(), `after the prediction the picture shows the old combustor: ${T.A0} % in front, ${100 - T.A0} % later, smoke, and φ still a question (${(await texts()).join(' | ')}; ${await soot()} dots of smoke)`);
await say('#dhand0', (T.Wf / T.L).toFixed(4)); ok(/Multiply/.test(await inn('#dhand0f')), 'hand check 1: a division is named'); await say('#dhand0', (T.Wf * T.o).toFixed(2)); ok(/That is the oxygen/.test(await inn('#dhand0f')), 'hand check 1: the oxygen alone is named');
ok(await pg.isVisible('#dhand0f .show'), 'after two misses a worked step is offered'); await pg.click('#dhand0f .show'); ok(/Worked:/.test(await inn('#dhand0f')), 'the worked step shows');
await say('#dhand0', T.need.toFixed(1) + ' kg'); ok(!(await pg.locator('#dhand1').count()) && (await inn('#dhand0f')).trim().length > 20, `hand check 1: a wrong unit is answered (${(await inn('#dhand0f')).trim().slice(0, 60)})`);
await say('#dhand0', T.need.toFixed(1)); ok(await pg.isVisible('#dhand1') && !(await pg.isVisible('#do .model')), 'hand check 1 right: φ is asked for, the model still waits'); ok(await old(), 'φ of the front is still a question in the picture, which is still the old combustor');
await say('#dhand1', (1 / T.phi).toFixed(3)); ok(/Inverted/.test(await inn('#dhand1f')), 'hand check 2: the inverse is named'); await say('#dhand1', (T.Wf / T.air).toFixed(5)); ok(/fuel–air ratio/.test(await inn('#dhand1f')), 'hand check 2: the fuel–air ratio is named'); await say('#dhand1', (1 - T.phi).toFixed(3)); ok(/share of the oxygen that is left/.test(await inn('#dhand1f')), 'hand check 2: the share that is left is named');
await pg.click('form:has(#dhand1) .hint'); ok(/Hint:/.test(await inn('#dhand1f')), 'hand check 2 has a hint'); await say('#dhand1', T.phi.toPrecision(2)); ok(/Close.*Not counted as wrong/.test(await inn('#dhand1f')), `hand check 2: φ rounded to two figures (${T.phi.toPrecision(2)}) gets the free note`); await say('#dhand1', T.phi.toFixed(3)); ok(await pg.isVisible('#dhand2') && /still it smokes/.test(await inn('#dhand1f')), 'hand check 2: right to 3 figures is accepted, and leads on to the front'); ok(await old(), 'after hand check 2 the picture is still the old combustor');
// leaving the page keeps the work so far
await pg.reload(); await pg.click('#do .mount button'); ok(await pg.isVisible('#dhand2') && !(await pg.locator('#dhand1').count()) && /saved prediction: 50/.test(await inn('#dfbp')), 'a reload keeps the prediction and the steps already done');
{ const g = await inn('.givens:has(+ form #dhand2)'); ok([T.need.toFixed(1), T.air.toFixed(1), String(T.A0)].every(v => g.includes(v)), `hand check 3 shows its givens beside it (${g.replace(/\s+/g, ' ')})`); }
await say('#dhand2', (T.phi * T.A0 / 100).toFixed(3)); ok(/divide by the share/.test(await inn('#dhand2f')), 'hand check 3: times the share is named'); await say('#dhand2', (T.phi / (1 - T.A0 / 100)).toFixed(3)); ok(/joins later/.test(await inn('#dhand2f')), 'hand check 3: the other share is named'); await say('#dhand2', (T.air * T.A0 / 100).toFixed(1)); ok(/That is the air in the front/.test(await inn('#dhand2f')), 'hand check 3: the air alone is named');
await say('#dhand2', T.front.toPrecision(2)); ok(/Close.*Not counted as wrong/.test(await inn('#dhand2f')), `hand check 3: φ rounded to two figures (${T.front.toPrecision(2)}) gets the free note`); await say('#dhand2', T.front.toFixed(2)); ok(await pg.isVisible('#do .model'), 'the model opens after the hand checks, also from 3-figure values'); { const t = await texts(), a = await pic(); ok(t.includes('front: 50 %') && t.includes('later: 50 %') && !(await soot()) && /no smoke/.test(a) && !/still a question|it smokes/.test(a) && t.includes(`φ in the front: ${(2 * T.phi).toFixed(2)} ✓`), `then the picture shows the learner's own share, without smoke (${t.join(' | ')}; ${await soot()} dots of smoke)`); } ok(!TELLS.test(await inn('#do .mount')), 'the answer is not printed before the learner’s own');
ok(await pg.evaluate(() => { const h = document.querySelector('#do .model .dh').getBoundingClientRect().top, p = document.querySelector('#do .dpic').getBoundingClientRect().top; return h >= -1 && h < innerHeight / 2 && p < innerHeight; }), 'the slider and the picture show together when the model opens');
/* the live model against the sum worked here: words, tick and picture say the same at every place of the slider */
{ const r = await pg.evaluate(([phi, G]) => { const s = document.querySelector('#dsl'), bad = [], at = { yes: 0, no: 0 }, was = s.value; for (let v = +s.min; v <= +s.max; v++) { s.value = v; s.oninput(); const p = 100 * phi / v, clear = p <= G, d = document.querySelector('#do .dpic svg'), live = document.querySelector('#do .live').textContent, soot = d.querySelectorAll('circle.soot').length; at[clear ? 'yes' : 'no']++;
      const shown = +/φ ([\d.]+)/.exec(live)[1]; if (shown !== +p.toFixed(2) || (shown <= G) !== clear || /✓/.test(live) !== clear || (soot === 0) !== clear || /no smoke/.test(d.getAttribute('aria-label')) !== clear) bad.push(`${v}: ${live}, ${soot}`); } s.value = was; s.oninput(); return { bad, at }; }, [T.phi, T.G]);
  ok(!r.bad.length && r.at.yes > 10 && r.at.no > 10, `slider: φ, words, tick and smoke agree at ${r.at.yes} clear and ${r.at.no} smoky places, and none reads as within the limit when it is over${r.bad.length ? '; not: ' + r.bad.slice(0, 5).join('; ') : ''}`); }
await say('#dans', T.ANS - 1); ok(/above 1\.25, so it smokes\. Give it more air/.test(await inn('#dfb')), 'one percent less smokes, and is told so');
await say('#dans', '50'); ok(/no smoke\. But a smaller share clears it too.*Go lower/.test(await inn('#dfb')), '50 is told to go lower'); await say('#dans', (T.ANS / 100).toFixed(2)); ok(/in percent: × 100/.test(await inn('#dfb')), 'a fraction is told to give percent'); await say('#dans', '120'); ok(/between 0 and 100/.test(await inn('#dfb')), '120 % is refused in words');
await say('#dans', T.x.toFixed(1)); ok(/right in thought.*round up\. Not counted as wrong/.test(await inn('#dfb')), 'the exact value is told to round up, free');
await say('#dans', T.ANS); ok(await pg.isVisible('#dwrite') && /^Right/.test((await inn('#dfb')).trim()) && (await inn('#dfb')).includes(`Your prediction, 50 %, was ${50 - T.ANS} too high`), `${T.ANS} asks for an explanation in the learner’s own words first (${(await inn('#dfb')).trim().slice(-60)})`); await pg.click('.whyq button'); ok(await pg.isVisible('#dwrite') && /Write a sentence/.test(await inn('#dwritef')), 'an empty explanation is asked for again, with the reason'); ok(await inn('.whyq button') === 'Continue without writing', 'then the button says that it goes on without writing'); await pg.fill('#dwrite', 'The front is <b>lean</b> then.'); ok(await inn('.whyq button') === 'Continue', 'with words in the box it says Continue again'); await pg.click('.whyq button'); ok(await pg.locator('.whyq button').count() === 3, 'then the choice of reasons');
for (const k of [0, 1]) { await pg.click(`.whyq button[data-k="${k}"]`); ok(/Not that one/.test(await inn('.whyq .fbw')) && !(await pg.evaluate(() => JetPractice.state().done['b1.design'])), `wrong reason ${k + 1} does not pass`); }
await pg.click('.whyq button[data-k="2"]'); ok(await pg.evaluate(() => JetPractice.state().done['b1.design'] === true), 'the right reason passes the design task'); ok(/You wrote: The front is <b>lean/.test(await inn('.whyq .fbw')), 'the learner’s own words are shown beside the full answer'); ok(/harder to light again/.test(await inn('.whyq .fbw')) && (await inn('.whyq .fbw')).includes(T.phi.toFixed(3)), 'with a list to check them against, and φ with all the air');
ok(/The smoke is gone/.test(await inn('#do .endcard')) && await pg.locator('#do .endcard a[href="#practise"]').count() === 1, 'the end card says what is won, and leads to Practise');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');
// every hand step, by every route from the values its brief prints, worked and typed to 3, 4 and 5 figures, is right; the figures of the worked steps too; every named mistake is refused
{ await pg.reload(); const r = await pg.evaluate(() => { let cfg; const D = window.B1Do, forget = D.forget; window.B1Do = (m, c) => { cfg = c; }; window.B1Do.forget = forget; document.querySelector('#do .mount button').click(); window.B1Do = D;
  const S = cfg.hand(50), num = t => +t.replace(/,/g, ''), given = i => S[i].given.map(([, v]) => num(/[\d.,]+/.exec(v)[0])), [Wf, L] = given(0), [need, air] = given(1), [need3, air3, pc] = given(2), sf = (v, k) => +v.toPrecision(k), bad = [], n = { typed: 0, traps: 0 }, acc = (s, v) => !(s.refuse && s.refuse(v)) && (s.ok ? s.ok(v) : Math.abs(v - s.ans) <= s.tol);
  const see = (i, v, w) => { n.typed++; if (!acc(S[i], v)) bad.push(`step ${i + 1}, ${w}: ${v} refused`); };
  for (const k of [3, 4, 5, 12]) { const R = v => sf(v, k); for (const j of [3, 4, 5, 12]) { const t = v => sf(v, j); see(0, t(Wf * L), 'fuel × recipe');
    for (const a of [need, R(Wf * L)]) { see(1, t(a / air), 'air needed ÷ air'); for (const b of [need3, a]) { see(2, t(b / R(air3 * pc / 100)), 'the front’s air first'); see(2, t(R(b / air3) / (pc / 100)), 'φ ÷ share'); } }
    see(1, t(Wf / R(air / L)), 'fuel ÷ fuel the air can burn'); see(1, t(R(Wf / air) * L), 'fuel–air ratio × recipe'); } }
  S.forEach((s, i) => { const end = num(/= ([\d.,]*\d)[^=]*$/.exec(s.work)[1]); see(i, end, 'as the worked step shows it'); s.traps.forEach(([v]) => { n.traps++; for (const x of [v, sf(v, 3)]) if (acc(s, x)) bad.push(`step ${i + 1}: the mistake ${x} is accepted`); }); });
  return { ...n, bad: [...new Set(bad)] }; });
  ok(!r.bad.length && r.typed > 100 && r.traps > 9, `hand steps from the values shown: ${r.typed} results typed, all right; ${r.traps} named mistakes, all refused${r.bad.length ? '; wrong: ' + r.bad.slice(0, 12).join('; ') : ''}`); }
// after every reply in the design task its first line is in view
await pg.reload(); await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await pg.reload(); await pg.click('#do .mount button');
{ const r = await doView(pg), f = r.filter(x => x.bad); ok(!f.length && r.length >= REPLIES, `design task: the first line of every reply is in view (${r.length} replies, at least ${REPLIES})${f.length ? '; not: ' + f.map(x => `${x.name}: ${x.bad}`).join('; ') : ''}`); await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); }
// a prediction that is right is told so
{ await pg.reload(); await pg.click('#do .mount button'); await say('#dpred', T.ANS); await say('#dhand0', T.need.toFixed(1)); await say('#dhand1', T.phi.toFixed(3)); await say('#dhand2', T.front.toFixed(2)); await say('#dans', T.ANS); ok(/Your prediction was right/.test(await inn('#dfb')), `${T.ANS} as a prediction is called right at the end`); await pg.evaluate(() => sessionStorage.clear()); }

// every formula: its own answer is right, no trap is (400 draws); the skill opens with two plain rearrangements
const fs = await pg.evaluate(() => { const S = JetSkills['b1.derive'], seen = {}, bad = [], open = new Set(); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const p = S.gen(r, { solo: true }); if (seen[p.expr]) continue; seen[p.expr] = p.m; if (!LP.formulaMatch(p.expr, p.expr, p.vars)) bad.push(p.expr); p.traps.forEach(([t]) => { let m = false; try { m = LP.formulaMatch(t, p.expr, p.vars); } catch (e) { bad.push('unreadable ' + t); } if (m) bad.push(p.expr + ' = trap ' + t); }); }
  for (let i = 0; i < 60; i++) open.add(S.gen(r, { first: false, solo: false, proof: false }).m); return { n: Object.keys(seen).length, bad, open: [...open].join() }; });
ok(fs.n === 12 && !fs.bad.length, `12 formulas, each right answer accepted and every trap told apart (${fs.n}${fs.bad.length ? ': ' + fs.bad.join('; ') : ''})`); ok(fs.open === 'solve', 'the formula skill opens with plain rearrangements');
{ const V = { c: [1, 16], h: [2, 34], mf: [.1, 9], ma: [20, 90], L: [13, 18], p: [.2, 1.9], s: [.2, .9], G: [1.1, 1.6], n: [17, 30] };
  const eq = await pg.evaluate(([V, A]) => A.map(([a, b]) => { const v = Object.fromEntries(Object.entries(V).filter(([k]) => new RegExp('(^|[^A-Za-z])' + k + '([^A-Za-z0-9]|$)').test(b))); try { return LP.formulaMatch(a, b, v) ? '' : a; } catch (e) { return a + ': ' + e.message; } }).filter(Boolean), [V, [['c + 0.25h', 'c + h/4'], ['h/4+c', 'c + h/4'], ['(4c + h)/4', 'c + h/4'], ['44c/(12c + h)', '44*c/(12*c + h)'], ['44 × c ÷ (12 × c + h)', '44*c/(12*c + h)'], ['32(c + h/4)/(12c + h)', '32*(c + h/4)/(12*c + h)'], ['(32c + 8h)/(12c + h)', '32*(c + h/4)/(12*c + h)'], ['mf × L/p', 'mf*L/p'], ['mf L/(s ma)', 'mf*L/(s*ma)'], ['mf*L/ma/s', 'mf*L/(s*ma)'], ['4n − 4c', '4*(n - c)'], ['1 − mf × L/ma', '1 - mf*L/ma'], ['(ma − mf × L)/ma', '1 - mf*L/ma'], ['ma = mf × L/p', 'mf*L/p'], ['p/g', 'p/G']]]);
  console.log('     other ways to write it, not read: ' + (eq.join('; ') || 'none')); }
// every taught route is accepted and every trap refused, in every variant (test/routes.mjs)
const N_ = 12 + 12 + 12 + 12, rt = await pg.evaluate(routes, 2000); console.log(`     ${rt.problems} problems in ${rt.variants} variants: ${rt.routes} routes typed (${rt.three} from 3-figure values; ${rt.close} boxes get the free close note), ${rt.steps} guided boxes, ${rt.traps} traps, ${rt.raw} problems as generated`);
ok(rt.variants === N_, 'every variant was drawn (' + rt.variants + ')'); ok(!rt.bad.length, 'every taught route is accepted and every trap refused' + (rt.bad.length ? ` (${rt.bad.length}): ` + rt.bad.join('; ') : ''));
// the page's own marking (test/marking.mjs): right working is right, a named mistake is named, and no problem carries the keep-4 message
{ const m = marking(100); ok(Object.keys(m.variants).length === N_ && !m.bad, `the page's own marking: ${m.right} right values typed, ${m.slips} named mistakes typed, ${m.problems} problems, ${m.bad} judged wrongly (want 0)`); }
// the verdict question: lean leaves oxygen, rich leaves fuel; it is asked on the learner's own problems, not on the first one
const jd = await pg.evaluate(() => { let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, n = { rich: 0, lean: 0, none: 0, bad: 0 };
  for (let i = 0; i < 3000; i++) { const first = i % 10 === 0, p = JetSkills['b1.phi'].gen(r, first ? { first: true } : { solo: true }); if (p.m !== 'phi') { if (p.judge) n.bad++; continue; } if (first) { n.none++; if (p.judge) n.bad++; continue; } const j = p.judge, g = p.givens.map(x => x[1]), phi = g[0] * g[2] / g[1]; n[phi > 1 ? 'rich' : 'lean']++;
    if (!j || !(phi > 1 ? /^Fuel/ : /^Oxygen/).test(j.choices[j.ans]) || Math.abs(phi - 1) < .02 || Math.abs(phi - p.ans) > 1e-9 || !(phi > 1 ? /rich/ : /lean/).test(p.sense)) n.bad++; } return n; });
ok(jd.rich > 20 && jd.lean > 20 && jd.none > 20 && !jd.bad, `verdict questions: ${jd.rich} rich flames, ${jd.lean} lean ones, ${jd.none} first problems without one, ${jd.bad} wrong`);
const hr = await pg.evaluate(() => { let one = 0, bad = []; for (const k of ['count', 'weigh', 'air', 'phi']) for (let i = 0; i < 500; i++) { const p = JetSkills['b1.' + k].gen(Math.random, { solo: i % 2 > 0 }), t = JSON.stringify([p.ctx, p.sense, p.hints, p.steps]); if (/(?<![\d.,])1 molecules\b|NaN|undefined|Infinity|(?<![\d.,])1 × 12\b/.test(t)) bad.push(p.ctx.slice(0, 80)); one++; } return { one, bad }; }); ok(hr.one === 2000 && !hr.bad.length, `the problems' words: ${hr.one} read, never “1 molecules”, “1 × 12” or a number that is none (${hr.bad.length} wrong${hr.bad[0] ? ': ' + hr.bad[0] : ''})`);
// each skill shows its own figure, symbols only: oxygen's share of the air, which every air problem gives, is the one number in them
{ const r = await pg.evaluate(() => { const fine = h => /<svg/.test(h) && !/<text[^>]*>[^<]*\d{2}/.test(h.replace(/oxygen 23\.3 %/g, 'oxygen')), S = k => JetSkills['b1.' + k], D = S('derive'), own = new Set();
    const four = ['count', 'weigh', 'air', 'phi'].every(k => { const p = S(k).gen(Math.random, { solo: true }); return p.tri && fine(S(k).pic(p)); });
    /* a formula has the figure of its own quantities: the kit asks `stage`, and an own `pic` would hide it */
    const twelve = Array.from({ length: 12 }, (_, i) => D.stage({ variant: 'b1.derive:' + i })); twelve.forEach(h => own.add(h)); return { four, twelve: twelve.every(fine), own: own.size, plain: !D.pic && !D.gen(Math.random, { solo: true }).tri }; });
  ok(r.four, 'each number skill has its figure, without values'); ok(r.twelve && r.own === 6 && r.plain, `each of the twelve formulas has a figure, without values: ${r.own} different ones, and no fixed one hides them`); }
await pg.evaluate(() => { document.querySelector('#reset').click(); }); await pg.focus('#reset'); await pg.locator('#reset').blur(); ok(/^Reset/.test(await pg.innerText('#reset')), 'leaving the reset button disarms it');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/b1-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
