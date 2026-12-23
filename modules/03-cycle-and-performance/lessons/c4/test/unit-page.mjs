// The c4 unit page. The checks every unit page passes, then c4's own: the design task's graded hand checks and its messages.
//   node modules/03-cycle-and-performance/lessons/c4/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit c4)
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
import { routes } from './routes.mjs';
import { marking } from './marking.mjs';
import { doView } from './do-view.mjs';
const page = new URL('../index.html', import.meta.url).href;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
// the lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const b = await chromium.launch(), pg = await b.newPage({ viewport: VP }), errs = [];
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(page);

// the page's frame: parts, outcomes (closed), the key, no results before any answer
ok(await pg.locator('#parts li').count() === 5 && /Exam depth.*optional/s.test(await pg.innerText('#parts a[href="#deep"]')), 'the parts list is drawn, with exam depth as an optional fifth part');
ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.locator('#key dl dt').count() > 0, 'the key lists symbols');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
ok(await pg.getAttribute('#watch a.btn', 'href') === 'watch.html', 'the Watch button opens watch.html');

// Practise starts on the first skill, as a worked example with a box to answer in
await pg.click('#practise .mount button');
ok(await pg.locator('#practise .mount input').count() > 0, 'Practise shows an answer box');
const s = await pg.evaluate(() => JetPractice.skill('c4.tsfc'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');

// the design task opens and shows its brief
await pg.click('#do .mount button');
ok((await pg.innerText('#do .mount')).length > 40, 'the design task opens');

// a prediction outside the model is refused in words; a wrong hand check names the mistake; the model waits for the right ones
ok(await pg.evaluate(() => { const s = document.querySelector('#do .dpic svg'), t = [...s.querySelectorAll('text')].map(e => e.textContent); return t[1] === '?' && !/\d/.test(t[1]) && !/100/.test(t.join() + s.getAttribute('aria-label')); }), 'before the prediction the picture says ? for the specific thrust');
const say = async (sel, v) => { await pg.fill(sel, String(v)); await pg.press(sel, 'Enter'); await pg.waitForTimeout(80); };
await pg.click('#do .tool[data-t="calc"]'); ok(await pg.isVisible('#do .panel.calc'), 'the design task has a calculator'); await pg.click('#do .tool[data-t="calc"]');
ok(!/84|3\.10/.test(await pg.innerText('#do .mount')), 'the brief does not give the answer away');
await say('#dpred', '20'); ok(/starts at 40/.test(await pg.innerText('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction below the model is not saved');
await say('#dpred', '300'); ok(/stops at 160/.test(await pg.innerText('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction above the model is not saved');
await say('#dpred', '95');
const pic = () => pg.evaluate(() => document.querySelector('#do .dpic svg').getAttribute('aria-label'));
ok(/for you to work out/.test(await pic()), 'before the first hand check the picture gives no number away');
const T = await pg.evaluate(() => ({ w: 1000 * C4.F / 95, c: C4.cLim, p: 100 * C4.pLim, x: C4.xLim, th: C4.A.ETA_TH, V: C4.VT }));
await say('#dhand0', (T.w / 1000).toFixed(3)); ok(/newtons/.test(await pg.innerText('#dhand0f')), 'hand check 1: kilonewtons are named');
await say('#dhand0', '500'); ok(await pg.isVisible('#dhand0f .show'), 'after two misses a worked step is offered'); await pg.click('#dhand0f .show'); ok(/Worked:/.test(await pg.innerText('#dhand0f')), 'the worked step shows');
await say('#dhand0', T.w.toFixed(1)); ok(await pg.isVisible('#dhand1') && !(await pg.isVisible('#do .model')), 'hand check 1 right: the TSFC is asked for, the model still waits'); ok(/still a question/.test(await pic()), 'the picture shows the fan, and the fuel is still a question');
await say('#dhand1', (2 * T.c).toFixed(2)); ok(/one engine/.test(await pg.innerText('#dhand1f')), 'hand check 2: one engine is named');
await say('#dhand1', (T.c * 3600).toFixed(0)); ok(/hours into seconds/.test(await pg.innerText('#dhand1f')), 'hand check 2: hours are named');
await say('#dhand1', '14.75'); ok(/highest value is rounded down/.test(await pg.innerText('#dhand1f')) && !(await pg.locator('#dhand2').count()), 'hand check 2: 14.75, over the limit, is refused'); await say('#dhand1', '14.74'); ok(/highest value is rounded down/.test(await pg.innerText('#dhand1f')), 'hand check 2: 14.74, the limit rounded up, is refused');
await say('#dhand1', '14.7'); ok(await pg.isVisible('#dhand2'), 'hand check 2: right to 3 figures is accepted');
await say('#dhand2', (T.p * T.th).toFixed(1)); ok(/overall efficiency/.test(await pg.innerText('#dhand2f')), 'hand check 3: the overall efficiency is named');
await say('#dhand2', '84.8'); ok(/lowest value is rounded up/.test(await pg.innerText('#dhand2f')), 'hand check 3: a value below the lowest is refused'); await say('#dhand2', '85'); ok(/3 figures/.test(await pg.innerText('#dhand2f')) && !(await pg.locator('#dhand3').count()), 'hand check 3: 85 gets a reminder of 3 figures, free'); await pg.click('form:has(#dhand2) .hint'); ok(/Hint:/.test(await pg.innerText('#dhand2f')), 'hand check 3 has a hint');
// leaving the page keeps the work so far
await pg.reload(); await pg.click('#do .mount button'); ok(await pg.isVisible('#dhand2') && !(await pg.locator('#dhand1').count()) && /saved prediction: 95/.test(await pg.innerText('#dfbp')), 'a reload keeps the prediction and the steps already done');
ok(/237\.2.*43\.1.*44/s.test(await pg.innerText('.givens:has(+ form #dhand2)')), 'hand check 3 shows its givens beside it'); await say('#dhand2', '84.86'); ok(/lowest value is rounded up/.test(await pg.innerText('#dhand2f')), 'hand check 3: 84.86, just below the lowest, is refused'); await say('#dhand2', '84.87'); ok(await pg.isVisible('#dhand3'), 'hand check 3: 84.87, which keeps within the limit on the values shown, is accepted');
await say('#dhand3', (2 / (T.p / 100) - 2).toFixed(4)); ok(/ratio/.test(await pg.innerText('#dhand3f')), 'hand check 4: the ratio is named');
await say('#dhand3', '83.1'); ok(await pg.isVisible('#do .model'), 'the model opens after the hand checks, also from 3-figure values'); ok(!/84\.[56]/.test(await pg.innerText('#do .mount')), 'the exact value is not printed before the learner’s answer'); ok(/4 figures/.test(await pg.innerText('#dhand3f')), '83.1 is told that rounding along the way moved it');
ok(await pg.evaluate(() => { const h = document.querySelector('#do .model .dh').getBoundingClientRect().top, p = document.querySelector('#do .dpic').getBoundingClientRect().top; return h >= -1 && h < innerHeight / 2 && p < innerHeight; }), 'the slider and the picture show together when the model opens');
await say('#dans', '85'); ok(/34\.02 tonnes: over the limit/.test(await pg.innerText('#dfb')), '85 is over, and does not read as 34');
await say('#dans', '70'); ok(/Go higher/.test(await pg.innerText('#dfb')), '70 is told to go higher');
await say('#dans', '83'); ok(/early rounding/.test(await pg.innerText('#dfb')), '83 names early rounding as a possible cause'); await say('#dans', '84.5'); ok(/rounded down/.test(await pg.innerText('#dfb')), 'the exact value is told to round down');
await say('#dans', '84'); ok(await pg.isVisible('#dwrite'), '84 asks for an explanation in the learner’s own words first'); await pg.click('.whyq button'); ok(await pg.isVisible('#dwrite') && /Write a sentence/.test(await pg.innerText('#dwritef')), 'an empty explanation is asked for again, with the reason'); ok(await pg.innerText('.whyq button') === 'Continue without writing', 'then the button says that it goes on without writing'); await pg.fill('#dwrite', 'The fan is <b>bigger</b>.'); ok(await pg.innerText('.whyq button') === 'Continue', 'with words in the box it says Continue again'); await pg.click('.whyq button'); ok(await pg.locator('.whyq button').count() === 3, 'then the choice of reasons');
await pg.click('.whyq button[data-k="0"]'); ok(!(await pg.evaluate(() => JetPractice.state().done['c4.design'])), 'a wrong reason does not pass');
await pg.click('.whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['c4.design'] === true), 'the right reason passes the design task'); ok(/You wrote: The fan is <b>bigger/.test(await pg.innerText('.whyq .fbw')), 'the learner’s own words are shown beside the full answer'); ok(/less speed added/.test(await pg.innerText('.whyq .fbw')) && /over the limit/.test(await pg.innerText('.whyq .fbw')), 'with a list to check them against, and what a real engine would burn'); ok(/in the simple model/.test(await pg.innerText('#do .endcard')) && await pg.locator('#do .endcard a[href="#deep"]').count() === 1, 'the end card says simple model, and links to exam depth');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');
ok(await pg.evaluate(() => { for (let s = C4.A.S_LO; s <= C4.A.S_HI; s++) { const o = C4.task(s), t = LP.f(o.t, 2); if ((+t <= C4.A.LIMIT) !== (o.t <= C4.A.LIMIT)) return false; } return true; }), 'no slider value reads as within the limit when it is over');
// every hand step, by every route from the values its brief prints, worked and typed to 3, 4 and 5 figures: what keeps within the limit on those values is right, what does not is refused
{ await pg.reload(); const r = await pg.evaluate(() => { let cfg; const D = window.C4Do, forget = D.forget; window.C4Do = (m, c) => { cfg = c; }; window.C4Do.forget = forget; document.querySelector('#do .mount button').click(); window.C4Do = D;
  const V = 237.2, F = 40.05, H = 43.1, th = .44, n = 2, h = 8, T = 34, sf = (v, k) => +v.toPrecision(k), S = cfg.hand(95), bad = [], took = { yes: 0, no: 0 }; let typed = 0;
  const accepts = (s, v) => !(s.refuse && s.refuse(v)) && (s.ok ? s.ok(v) : Math.abs(v - s.ans) <= s.tol), burnC = c => c * F * n * h * 3600 / 1e6, burnP = p => burnC(V / (th * p / 100 * H)), burnX = x => burnP(100 * 2 / (2 + x / V));
  const see = (i, v, meets, w) => { typed++; const a = accepts(S[i], v); took[a ? 'yes' : 'no']++; if (a !== meets) bad.push(`${w}: ${v} ${a ? 'accepted' : 'refused'}`); };
  for (const k of [3, 4, 5]) { const R = v => sf(v, k), cs = [R(T * 1e6 / (n * h * 3600)) / F, R(R(T * 1e6 / (h * 3600)) / n) / F, T * 1e6 / R(n * F * h * 3600)];
    for (const v of [R(1000 * F / 95)]) see(0, v, true, 'air flow');
    for (const c0 of cs) for (const j of [3, 4, 5]) { const c = sf(c0, j); see(1, c, burnC(c) <= T, 'TSFC');
      for (const c1 of [c, Math.floor(c0 * 10 ** (j - 2)) / 10 ** (j - 2)].filter(x => burnC(x) <= T)) for (const p0 of [R(V / (c1 * H)) / th, V / R(c1 * H) / th, V / R(R(c1 * H) * th)]) for (const m of [3, 4, 5]) for (const p of [sf(100 * p0, m), Math.ceil(100 * p0 * 10 ** (m - 2)) / 10 ** (m - 2)]) { see(2, p, burnP(p) <= T, 'propulsive efficiency');
        if (burnP(p) <= T) for (const x0 of [(R(2 / (p / 100)) - 2) * V, R(2 / (p / 100) - 2) * V]) for (const x of [sf(x0, m)]) if (burnX(x) <= T) see(3, x, true, 'specific thrust'); } } }
  return { typed, took, bad: [...new Set(bad)] }; });
  ok(!r.bad.length && r.took.no > 5, `hand steps from the values shown: ${r.typed} typed, ${r.took.yes} right, ${r.took.no} over the limit and refused` + (r.bad.length ? `; wrong: ${r.bad.slice(0, 12).join('; ')}` : '')); }
// what a learner works out from the figures shown in a worked step is accepted, or refused with the rounding named: both ways of rounding, 4 figures to all
{ const r = await pg.evaluate(() => { let cfg; const D = window.C4Do, forget = D.forget; window.C4Do = (m, c) => { cfg = c; }; window.C4Do.forget = forget; document.querySelector('#do .mount button').click(); window.C4Do = D; const bad = [], got = []; let n = 0;
  const num = t => +t.replace(/,/g, ''), acc = (s, v) => !(s.refuse && s.refuse(v)) && (s.ok ? s.ok(v) : Math.abs(v - s.ans) <= s.tol), dn = (v, k) => Math.floor(v * 10 ** k + 1e-9) / 10 ** k, up = (v, k) => Math.ceil(v * 10 ** k - 1e-9) / 10 ** k;
  for (const p of [60, 84, 95, 100, 95.25, 133.3, 160]) { const S = cfg.hand(p), w = S.map(s => s.work); const one = (i, v, how, must) => { n++; const s = S[i]; if (acc(s, v)) return; if (must || !(s.refuse && /rounded (down|up)/.test(s.refuse(v)))) bad.push(`step ${i + 1}, ${how}: ${v}`); };
    const a = /and ([\d,.]+) ÷ ([\d.]+) = ([\d,.]+)/.exec(w[0]).slice(1).map(num), b = /and ([\d.]+) ÷ ([\d.]+) kN.*it is ([\d.]+)\./.exec(w[1]).slice(1).map(num), c = /([\d.]+) ÷ ([\d.]+) = ([\d.]+)\. In percent.*it is ([\d.]+)\./.exec(w[2]).slice(1).map(num), d = /^2 ÷ ([\d.]+) = ([\d.]+).*ratio is ([\d.]+)\. × ([\d.]+) m\/s = ([\d.]+)\./.exec(w[3]).slice(1).map(num);
    one(0, a[0] / a[1], 'in full', 1); one(0, a[2], 'as shown', 1); const q = b[0] / b[1], e = 100 * c[0] / c[1]; one(1, b[2], 'as shown', 1); one(2, c[3], 'as shown', 1); one(2, 100 * c[2], 'as shown before rounding'); one(3, d[4], 'as shown', 1); one(3, (2 / d[0] - 2) * d[3], 'in full', 1); one(3, d[2] * d[3], 'from the ratio shown', 1);
    one(1, q, 'in full'); one(2, e, 'in full'); for (const k of [2, 3, 4]) { one(1, dn(q, k), `rounded down to ${k} decimals`, k < 4); one(1, up(q, k), `rounded up to ${k} decimals`); } for (const k of [1, 2, 3]) { one(2, up(e, k), `rounded up to ${k} decimals`, 1); one(2, dn(e, k), `rounded down to ${k} decimals`); } if (p === 95) got.push(w[1], w[2]); } return { n, bad: [...new Set(bad)], got }; });
  ok(!r.bad.length, `the figures shown in the worked steps: ${r.n} results typed, each right or told how to round${r.bad.length ? '; not: ' + r.bad.join('; ') : ''}`); }
// after every reply in the design task its first line is in view
await pg.reload(); await pg.evaluate(() => sessionStorage.clear()); await pg.reload(); await pg.click('#do .mount button');
{ const r = await doView(pg), f = r.filter(x => x.bad); ok(!f.length && r.length === 30, `design task: the first line of every reply is in view (${r.length} replies)${f.length ? '; not: ' + f.map(x => `${x.name}: ${x.bad}`).join('; ') : ''}`); await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  ok(await pg.evaluate(() => { const a = [...document.querySelectorAll('#do .endcard .btn')].map(e => e.getBoundingClientRect()); return a.length === 2 && Math.max(a[1].left - a[0].right, a[1].top - a[0].bottom) >= 8; }), 'the two buttons of the end card stand at least 8 px apart'); }
// a prediction that is the exact value already skips the target steps
await pg.reload(); await pg.click('#do .mount button'); await say('#dpred', '84.5'); await say('#dhand0', (await pg.evaluate(() => 1000 * C4.F / 84.5)).toFixed(1)); ok(await pg.isVisible('#do .model') && await pg.locator('.hand form').count() === 1, '84.5 goes straight to the model');

// every formula: its own answer is right, no trap is (400 draws); the skill opens with two plain rearrangements
const fs = await pg.evaluate(() => { const S = JetSkills['c4.derive'], seen = {}, bad = [], open = new Set(); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const p = S.gen(r, { solo: true }); if (seen[p.expr]) continue; seen[p.expr] = p.m; if (!LP.formulaMatch(p.expr, p.expr, p.vars)) bad.push(p.expr); p.traps.forEach(([t]) => { let m = false; try { m = LP.formulaMatch(t, p.expr, p.vars); } catch (e) { bad.push('unreadable ' + t); } if (m) bad.push(p.expr + ' = trap ' + t); }); }
  for (let i = 0; i < 60; i++) open.add(S.gen(r, { first: false, solo: false, proof: false }).m); return { n: Object.keys(seen).length, bad, open: [...open].join() }; });
ok(fs.n === 12 && !fs.bad.length, `12 formulas, each right answer accepted and every trap told apart (${fs.n}${fs.bad.length ? ': ' + fs.bad.join('; ') : ''})`); ok(fs.open === 'solve', 'the formula skill opens with plain rearrangements');
const eq = await pg.evaluate(() => [['V₀/(η × H)', 'V0/(n*H)'], ['v0/(n h)', 'V0/(n*H)'], ['(2V₀ + Fs)/(2 k H)', '(V0 + Fs/2)/(k*H)'], ['F V₀/(n H)', 'F*V0/(n*H)'], ['tsfc fs m', 'TSFC*Fs*m'], ['2V₀(1 − p)/p', 'V0*(2/p - 2)']].map(([a, b]) => { const v = { V0: [100, 600], n: [.2, .45], H: [40, 50], Fs: [80, 700], F: [5, 300], TSFC: [8, 35], m: [20, 900], k: [.3, .45], p: [.3, .45] }; Object.keys(v).forEach(k => { if (!new RegExp('(^|[^A-Za-z])' + k + '([^A-Za-z0-9]|$)').test(b)) delete v[k]; }); try { return LP.formulaMatch(a, b, v) ? '' : a; } catch (e) { return a + ': ' + e.message; } }).filter(Boolean));
console.log('     other ways to write it, not read: ' + (eq.join('; ') || 'none'));
// "put p in and simplify": an answer with p put in but V₀ not cancelled is not finished; no finished form may be called that
{ const UNF = ['V0/(k*(2*V0/(2*V0+Fs))*H)', 'V0/(k*H)*(2*V0+Fs)/(2*V0)', 'V₀/(k*(2*V₀/(2*V₀+Fs))*H)', 'V₀ ÷ (k × H) × (2V₀ + Fs) ÷ (2V₀)', 'v0/(k*h)*(2*v0+fs)/(2*v0)', 'v₀/(k h) × (2v₀ + fs)/(2v₀)', 'V_0/(k*H)*(2*V_0+Fs)/(2*V_0)', 'V0*(2*V0+Fs)/(2*V0*k*H)', 'V0*(V0+Fs/2)/(V0*k*H)', 'TSFC = V0/(k*H)*(2*V0+Fs)/(2*V0)'],
  FIN = ['(V0+Fs/2)/(k*H)', '(V₀ + Fs/2) ÷ (k × H)', '(v0+fs/2)/(k*h)', '(V0+0.5*Fs)/(k*H)', '(Fs/2+V0)/(H*k)', '(V0+Fs/2)/k/H', '((V0+Fs/2)/k)/H', '1/(k*H)*(V0+Fs/2)', '(2*V0+Fs)/(2*k*H)', '(2V₀ + Fs)/(2 k H)', '(Fs+2*V0)/(2*H*k)', '0.5*(2*V0+Fs)/(k*H)', '((2*V0+Fs)/2)/(k*H)', '(V0+V0+Fs)/(2*k*H)', '(V0+(V0+Fs))/(2*k*H)', 'V0/(k*H)+Fs/(2*k*H)', 'V0/k/H+Fs/2/k/H', '(V0/k+Fs/(2*k))/H', '(V0/H+Fs/(2*H))/k', 'V0/(2*k*H)+(V0+Fs)/(2*k*H)', 'V0*(1+Fs/(2*V0))/(k*H)', 'V0/(k*H)*(1+Fs/(2*V0))', 'V₀(1 + Fs/(2V₀))/(k H)', 'V0*(1+0.5*Fs/V0)/(k*H)', 'V0*(2+Fs/V0)/(2*k*H)', 'V0/(2*k*H)*(2+Fs/V0)', 'TSFC = (V0+Fs/2)/(k*H)', 'TSFC = V0/(k*H)*(2*V0+Fs)/(2*V0) = (2*V0+Fs)/(2*k*H)', 'V0/(k*H)*(2*V0+Fs)/(2*V0) = (V0+Fs/2)/(k*H)'];
  const r = await pg.evaluate(([UNF, FIN]) => { let p; for (let i = 0; i < 4000 && !(p && p.unfinished); i++) p = JetSkills['c4.derive'].gen(Math.random, { solo: true }); const V = { V0: [100, 600], Fs: [80, 700], k: [.35, .55], H: [40, 50] }, is = t => p.unfinished(LP.normFormula(t)), m = t => { try { return LP.formulaMatch(t, p.expr, p.vars || V); } catch (e) { return false; } };
    const others = new Set(); for (let i = 0; i < 600; i++) { const q = JetSkills['c4.derive'].gen(Math.random, { solo: true }); if (q.unfinished) others.add(q.expr); }
    return { expr: p.expr, on: [...others], missed: UNF.filter(t => is(t) !== true), wrong: FIN.filter(t => is(t) !== false), unread: FIN.filter(t => !m(t)), equal: UNF.filter(m).length }; }, [UNF, FIN]);
  ok(r.expr === '(V0 + Fs/2)/(k*H)' && r.on.join() === r.expr, 'one formula, and only that one, says when it is unfinished'); ok(!r.missed.length, `p put in and not cancelled is unfinished: ${UNF.length} forms${r.missed.length ? '; missed: ' + r.missed.join(' ; ') : ''}`); ok(!r.wrong.length && !r.unread.length, `no finished form is called unfinished, and each is read as right: ${FIN.length} forms${r.wrong.length ? '; called unfinished: ' + r.wrong.join(' ; ') : ''}${r.unread.length ? '; not right: ' + r.unread.join(' ; ') : ''}`);
  /* through the page: the player must read the option. Until it does, this is reported as waiting, never as passed */
  const has = /\bunfinished\b/.test(await (await import('node:fs/promises')).readFile(new URL('../../../../../kit/lesson/practice.js', import.meta.url), 'utf8'));
  const type = async t => { await pg.evaluate(() => { const S = {}; ['c4.tsfc', 'c4.specific', 'c4.trip', 'c4.link'].forEach(k => { S[k] = { stage: 2, streak: 3, right: 3, tries: 3, mastered: true, box: 3, due: Date.now() + 9e9, seen: [] }; }); S['c4.derive'] = { stage: 2, streak: 0, right: 2, tries: 2, mastered: false, box: -1, due: 0, seen: ['m:solve', 'm:sub', 'm:eff'] }; localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, skills: S, done: {} })); }); await pg.reload();
    await pg.evaluate(() => { const s = JetSkills['c4.derive'], g = s.gen; s.gen = (r, o) => { let p; for (let i = 0; i < 4000 && !(p && p.unfinished); i++) p = g(r, { solo: true }); return p; }; }); await pg.click('#practise .mount button'); await pg.waitForTimeout(150);
    const q = await pg.innerText('#practise .mount .ctx'); await pg.fill('#practise form.final input', t); await pg.press('#practise form.final input', 'Enter'); await pg.waitForTimeout(150); return { q, fb: await pg.locator('#practise .item .fb:visible').allInnerTexts().then(a => a.join(' ')), rec: await pg.evaluate(() => { const s = JetPractice.skill('c4.derive'); return [s.tries, s.streak].join(); }) }; };
  const f = await type(FIN[0]); ok(/Put p in and simplify/.test(f.q) && /^Right/.test(f.fb.trim()), `the finished form is right on the page (${f.fb.trim().slice(0, 40)})`);
  for (const t of UNF.slice(0, 2)) { const g = await type(t), free = !/^Right/.test(g.fb.trim()) && g.fb.trim() && g.rec === '2,0'; if (has) ok(free, `${t} on the page: a free note, nothing counted (${g.fb.trim().slice(0, 60)})`); else console.log(`WAIT ${t} on the page: waiting for the player option (now: ${g.fb.trim().slice(0, 40)})`); }
  /* the same problem again and again: the worked solution is offered with the third note, not before, and still nothing is counted */
  if (has) { const at = () => pg.evaluate(() => ({ sol: !document.querySelector('#practise .item [data-t=sol]').hidden, fb: document.querySelector('#practise .item .fb').textContent, rec: (s => [s.tries, s.streak].join())(JetPractice.skill('c4.derive')) })), seen = []; await type(UNF[0]);
    seen.push(await at()); for (let i = 0; i < 2; i++) { await pg.fill('#practise form.final input', UNF[i]); await pg.press('#practise form.final input', 'Enter'); await pg.waitForTimeout(150); seen.push(await at()); }
    ok(seen.map(x => x.sol).join() === 'false,false,true' && /worked solution/i.test(seen[2].fb) && !/worked solution/i.test(seen[1].fb) && seen.every(x => x.rec === '2,0'), `three unfinished answers to one problem: the worked solution is offered from the third (${seen.map(x => x.sol).join()}), nothing counted`);
    await pg.click('#practise .item [data-t=sol]'); await pg.waitForTimeout(200); const w = await pg.evaluate(() => { const e = document.querySelector('#practise .item .solution'); return e && !e.hidden ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }); ok(w.length > 40, `and it opens (${w.slice(0, 70)})`); }
  await pg.evaluate(() => localStorage.clear()); await pg.reload(); }
// every taught route is accepted and every trap refused, in every variant (test/routes.mjs)
const N_ = 12 + 12 + 10 + 12 + 3 + 8, rt = await pg.evaluate(routes, 2000); console.log(`     ${rt.problems} problems in ${rt.variants} variants: ${rt.routes} routes typed (${rt.three} from 3-figure values, all right; ${rt.over} over a limit and told to round down; ${rt.close} boxes get the free close note), ${rt.steps} guided boxes, ${rt.traps} traps, ${rt.raw} problems as generated`);
ok(rt.variants === N_, 'every variant was drawn (' + rt.variants + ')'); ok(!rt.bad.length, 'every taught route is accepted and every trap refused' + (rt.bad.length ? ` (${rt.bad.length}): ` + rt.bad.join('; ') : ''));
// the page's own marking (test/marking.mjs): right working is right, a named mistake is named, and no problem carries the keep-4 message
{ const m = marking(100); ok(Object.keys(m.variants).length === N_ && !m.bad, `the page's own marking: ${m.right} right values typed, ${m.slips} named mistakes typed, ${m.problems} problems, ${m.bad} judged wrongly (want 0)`); }
// the verdict questions: a fair comparison picks the lower TSFC; a reading from a lower speed is not compared with a cruise reading
const jd = await pg.evaluate(() => { let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, n = { fair: 0, other: 0, unit: 0, bad: 0 };
  for (let i = 0; i < 6000; i++) { const p = JetSkills['c4.tsfc'].gen(r, { solo: true }); if (p.m !== 'tsfc') continue; const j = p.judge, x = [...j.q.matchAll(/(?:reads|quotes) ([\d.]*\d)/g)].map(m => +m[1]); if (/Which unit/.test(j.q)) { n.unit++; const u = /in (\S+) and the thrust in (\S+)\./.exec(j.q), [m, t] = u[1].split('/'); if (j.choices[j.ans] !== `${m}/(${u[2] === 'newtons' ? 'N' : u[2]}·${t})`) n.bad++; (n.asked = n.asked || new Set()).add(j.q); (n.at = n.at || new Set()).add(j.ans); } else if (/Lower and slower/.test(j.q)) { n.other++; const k = x[1] / p.ans; n.lo = Math.min(n.lo || 9, k); n.hi = Math.max(n.hi || 0, k); n.least = Math.min(n.least || 99, x[1]); if (!(k > 0.915 && k < 0.985 && x[1] >= 14 && x[1] <= 19 && x[0] < 0.82 * p.ans) || !/cruise readings/.test(j.choices[j.ans])) n.bad++; } else { n.fair++; if (x[0] < 14 || x[0] > 19 || (x[0] < p.ans) !== (j.ans === 1) || Math.abs(x[0] / p.ans - 1) < 0.03) n.bad++; } } return { ...n, asked: n.asked.size, at: n.at.size }; });
ok(jd.fair > 20 && jd.other > 20 && jd.unit > 20 && jd.asked === 3 && jd.at === 3 && !jd.bad, `verdict questions: ${jd.fair} fair comparisons, ${jd.other} with a reading from another speed, ${jd.unit} on the unit (${jd.asked} different ones, the right choice in ${jd.at} places), ${jd.bad} wrong; the other maker's cruise reading is ${jd.lo.toFixed(3)} to ${jd.hi.toFixed(3)} times this engine's own, never under ${jd.least}`);
const hr = await pg.evaluate(() => { let one = 0, bad = 0; for (let i = 0; i < 4000; i++) { const p = JetSkills['c4.trip'].gen(Math.random, { solo: i % 2 > 0 }), t = JSON.stringify(p); if (/\b1 hour\b/.test(p.ctx)) one++; if (/\b1 hours\b/.test(t) || /(?<!\b1) hour\b(?! has)/.test(p.ctx)) bad++; } return { one, bad }; }); ok(hr.one > 20 && !hr.bad, `trip fuel: “1 hour” ${hr.one} times, never “1 hours” (${hr.bad} wrong)`);
// each number skill shows its own figure, symbols only
ok(await pg.evaluate(() => ['tsfc', 'specific', 'trip', 'link'].every(k => { const p = JetSkills['c4.' + k].gen(Math.random, { solo: true }), h = JetSkills['c4.' + k].pic(p); return p.tri && /<svg/.test(h) && !/<text[^>]*>[^<]*\d{2}/.test(h); })), 'each number skill has its figure, without values');
await pg.evaluate(() => { document.querySelector('#reset').click(); }); await pg.focus('#reset'); await pg.locator('#reset').blur(); ok(/^Reset/.test(await pg.innerText('#reset')), 'leaving the reset button disarms it');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/c4-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
