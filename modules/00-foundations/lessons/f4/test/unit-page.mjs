// The f4 unit page. The checks every unit page passes, then f4's own: the design task's graded hand checks and its messages, the formulas, and the marking of every problem.
//   node modules/00-foundations/lessons/f4/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit f4)
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
import { routes } from './routes.mjs';
import { marking } from './marking.mjs';
import { doView } from './do-view.mjs';
const page = new URL('../index.html', import.meta.url).href;
let fails = 0, count = 0; const ok = (c, m) => { count++; console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
// the lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const b = await chromium.launch(), pg = await b.newPage({ viewport: VP }), errs = [];
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(page);

// the page's frame: parts, outcomes (closed), the key, no results before any answer
ok(await pg.locator('#parts li').count() === 4 && !(await pg.locator('#deep').count()), 'the parts list is drawn: four parts, no exam depth');
ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.locator('#key dl dt').count() > 0, 'the key lists symbols');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
ok(await pg.getAttribute('#watch a.btn', 'href') === 'watch.html', 'the Watch button opens watch.html');

// Practise starts on the first skill, as a worked example with a box to answer in
await pg.click('#practise .mount button');
ok(await pg.locator('#practise .mount input').count() > 0, 'Practise shows an answer box');
const s = await pg.evaluate(() => JetPractice.skill('f4.torque'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');

// the design task opens and shows its brief
await pg.click('#do .mount button');
ok((await pg.innerText('#do .mount')).length > 40, 'the design task opens');

// a prediction outside the model is refused in words; a wrong hand check names the mistake; the model waits for the right ones
ok(await pg.evaluate(() => { const s = document.querySelector('#do .dpic svg'), t = [...s.querySelectorAll('text')].map(e => e.textContent); return t.some(x => /start = \?/.test(x)) && /You choose the speed at the start/.test(s.getAttribute('aria-label')) && !/\b4[67]\b/.test(t.join(' ') + s.getAttribute('aria-label')); }), 'before the prediction the picture says ? for the speed at the start');
const say = async (sel, v) => { await pg.fill(sel, String(v)); await pg.press(sel, 'Enter'); await pg.waitForTimeout(80); };
await pg.click('#do .tool[data-t="calc"]'); ok(await pg.isVisible('#do .panel.calc'), 'the design task has a calculator'); await pg.click('#do .tool[data-t="calc"]');
const DO = () => pg.innerText('#do .mount'), GIVES = /(?<![\d.])4[67](\.\d+)?(?![\d])/;
ok(!GIVES.test(await DO()) && !/20\.8|2\.98/.test(await DO()), 'the brief gives neither the answer nor a hand step away');
await say('#dpred', '20'); ok(/idle on the ground/.test(await pg.innerText('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction below the model is not saved');
await say('#dpred', '85'); ok(/already in its last stretch/.test(await pg.innerText('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction above the model is not saved'); ok(await pg.evaluate(() => F4.time(80) < 3), 'and what it says is true: from there it takes less than 3 seconds');
await say('#dpred', '60');
const pic = () => pg.evaluate(() => document.querySelector('#do .dpic svg').getAttribute('aria-label'));
ok(/for you to work out/.test(await pic()), 'before the first hand check the picture gives no number away');
const T = await pg.evaluate(() => ({ t: F4.time(60), last: F4.last, spare: F4.spare }));
await say('#dhand0', '12.3'); ok(/Multiply by τ/.test(await pg.innerText('#dhand0f')), 'hand check 1: dividing by τ is named');
await say('#dhand0', '79.2'); ok(/gap to 100/.test(await pg.innerText('#dhand0f')), 'hand check 1: the fan speed in place of the gap is named'); ok(await pg.isVisible('#dhand0f .show'), 'after two misses a worked step is offered'); await pg.click('#dhand0f .show'); ok(/Worked:/.test(await pg.innerText('#dhand0f')), 'the worked step shows');
await say('#dhand0', '20.8'); ok(await pg.isVisible('#dhand1') && !(await pg.isVisible('#do .model')), 'hand check 1 right: the last stretch is asked for, the model still waits'); ok(/for you to work out/.test(await pic()), 'the picture still leaves the time to work out');
await say('#dhand1', (T.last / 1.3).toFixed(2)); ok(/time constants/.test(await pg.innerText('#dhand1f')), 'hand check 2: a time in time constants is named');
await say('#dhand1', (1.3 * Math.log10(20.8 / 2.1)).toFixed(2)); ok(/log key/.test(await pg.innerText('#dhand1f')), 'hand check 2: the log key is named');
await say('#dhand1', (1.3 * Math.log(20.8)).toFixed(2)); ok(/last gap first/.test(await pg.innerText('#dhand1f')), 'hand check 2: ln of the first gap alone is named');
await say('#dhand1', '3'); ok(/3 figures/.test(await pg.innerText('#dhand1f')) && !(await pg.locator('#dhand2').count()), 'hand check 2: 3 gets a reminder of 3 figures, free'); await pg.click('form:has(#dhand1) .hint'); ok(/Hint:/.test(await pg.innerText('#dhand1f')), 'hand check 2 has a hint');
// leaving the page keeps the work so far
await pg.reload(); await pg.click('#do .mount button'); ok(await pg.isVisible('#dhand1') && !(await pg.locator('#dhand0').count()) && /saved prediction: 60/.test(await pg.innerText('#dfbp')), 'a reload keeps the prediction and the steps already done');
ok(/20\.8.*97\.9.*1\.3/s.test(await pg.innerText('.givens:has(+ form #dhand1)')), 'hand check 2 shows its givens beside it'); await say('#dhand1', '2.98'); ok(await pg.isVisible('#dhand2'), 'hand check 2: right to 3 figures is accepted');
await say('#dhand2', '1.20'); ok(/only the climb/.test(await pg.innerText('#dhand2f')), 'hand check 3: the climb alone is named'); await say('#dhand2', (40 / 16 + T.last).toFixed(2)); ok(/climb stops at a gap/.test(await pg.innerText('#dhand2f')), 'hand check 3: a climb to 100 % is named'); await say('#dhand2', (37.9 / 16).toFixed(2)); ok(/the rate falls/.test(await pg.innerText('#dhand2f')), 'hand check 3: a steady climb to the end is named');
await say('#dhand2', T.t.toFixed(2)); ok(await pg.isVisible('#dhand3') && /in time/.test(await pg.innerText('#dhand2f')), 'hand check 3: right, and it says whether the prediction is in time'); ok(!GIVES.test(await DO()), 'up to here the task has not shown its answer');
await say('#dhand3', (16 * T.spare).toFixed(1)); ok(/how far it climbs/.test(await pg.innerText('#dhand3f')), 'hand check 4: the distance is named'); await say('#dhand3', (100 - 16 * T.spare).toFixed(1)); ok(/climb ends at 79\.2 %, not at 100 %/.test(await pg.innerText('#dhand3f')), 'hand check 4: the last stretch left out is named');
await say('#dhand3', '46.9'); ok(await pg.isVisible('#do .model'), 'the model opens after the hand checks'); ok(!/(?<![\d.])47(?![\d])/.test(await DO()), 'the whole number is not printed before the learner’s answer');
ok(await pg.evaluate(() => { const h = document.querySelector('#do .model .dh').getBoundingClientRect().top, p = document.querySelector('#do .dpic').getBoundingClientRect().top; return h >= -1 && h < innerHeight / 2 && p < innerHeight; }), 'the slider and the picture show together when the model opens');
await say('#dans', '46'); ok(/5\.06 seconds: too late\. Go higher/.test(await pg.innerText('#dfb')), '46 is too late, and does not read as 5 seconds');
await say('#dans', '60'); ok(/Go lower/.test(await pg.innerText('#dfb')) && !/early rounding/.test(await pg.innerText('#dfb')), '60 is told to go lower');
await say('#dans', '48'); ok(/early rounding/.test(await pg.innerText('#dfb')), '48 names early rounding as a possible cause'); await say('#dans', '46.9'); ok(/rounded up/.test(await pg.innerText('#dfb')), 'the exact value is told to round up'); await say('#dans', '55.5'); ok(/whole number/.test(await pg.innerText('#dfb')), 'another broken number: a whole number is asked for');
await say('#dans', '47'); ok(await pg.isVisible('#dwrite'), '47 asks for an explanation in the learner’s own words first'); await pg.click('.whyq button'); ok(await pg.isVisible('#dwrite') && /Write a sentence/.test(await pg.innerText('#dwritef')), 'an empty explanation is asked for again, with the reason'); ok(await pg.innerText('.whyq button') === 'Continue without writing', 'then the button says that it goes on without writing'); await pg.fill('#dwrite', 'The thrust is <b>too big</b>.'); ok(await pg.innerText('.whyq button') === 'Continue', 'with words in the box it says Continue again'); await pg.click('.whyq button'); ok(await pg.locator('.whyq button').count() === 3, 'then the choice of reasons');
await pg.click('.whyq button[data-k="0"]'); ok(!(await pg.evaluate(() => JetPractice.state().done['f4.design'])), 'a wrong reason does not pass');
await pg.click('.whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['f4.design'] === true), 'the right reason passes the design task'); ok(/You wrote: The thrust is <b>too big/.test(await pg.innerText('.whyq .fbw')), 'the learner’s own words are shown beside the full answer'); ok(/slow down and sink/.test(await pg.innerText('.whyq .fbw')) && /leaves a margin/.test(await pg.innerText('.whyq .fbw')), 'with a list to check them against, and what a real designer would do'); ok(/in the simple model/.test(await pg.innerText('#do .endcard')) && await pg.locator('#do .endcard a.btn').count() === 1, 'the end card says simple model, and has one way on');
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');
ok(await pg.evaluate(() => { for (let s = 25; s <= 79; s++) { const t = F4.time(s); if ((+LP.f(t, 2) <= 5) !== (t <= 5)) return false; } return F4.time(47) <= 5 && F4.time(46) > 5 && F4.ANS === 47; }), 'no slider value reads as in time when it is too late, and 47 is the lowest that is in time');
// every hand step, for every prediction the page takes, by every route from the values its brief prints, worked and typed to 3, 4 and 5 figures: right. No named slip is taken for right
{ await pg.reload(); const r = await pg.evaluate(() => { let cfg; const D = window.F4Do, forget = D.forget; window.F4Do = (m, c) => { cfg = c; }; window.F4Do.forget = forget; document.querySelector('#do .mount button').click(); window.F4Do = D;
  const sf = (v, k) => +v.toPrecision(k), bad = [], num = t => +t.replace(/,/g, ''); let typed = 0, slips = 0, works = 0; const acc = (s, v) => !(s.refuse && s.refuse(v)) && (s.ok ? s.ok(v) : Math.abs(v - s.ans) <= s.tol), see = (S, i, v, w) => { typed++; if (!acc(S[i], v)) bad.push(`step ${i + 1}, ${w}: ${v} for ${S[i].ans.toFixed(3)}`); };
  const P = []; for (let p = 25; p <= 79; p++) P.push(p); P.push(46.9, 47.5, 33.3, 62.25); for (const p of P) { if (cfg.predict.check(p, String(p))) { bad.push(`prediction ${p} is refused`); continue; } const S = cfg.hand(p);
    for (const k of [3, 4, 5]) for (const j of [3, 4, 5]) { const R = v => sf(v, k), h = R(16 * 1.3), g = R(100 - 97.9), last = R(1.3 * R(Math.log(R(h / g)))); see(S, 0, sf(h, j), 'gap'); see(S, 1, sf(1.3 * R(Math.log(R(h / g))), j), 'last stretch'); for (const L of [last, 2.98]) { see(S, 2, sf(R(R(100 - h - p) / 16) + L, j), `from ${p} %`); see(S, 3, sf(100 - h - R(16 * R(5 - L)), j), 'turned round'); } }
    S.forEach((s, i) => { for (const [t, m] of s.traps) { slips++; if (acc(s, t)) bad.push(`step ${i + 1}, from ${p} %: a slip is right (${m.slice(0, 40)})`); } const shown = num(/(?:=|is|:) ([\d.,]+) (?:s|%)\.$/.exec(s.work)?.[1] || 'NaN'); works++; if (!acc(s, shown)) bad.push(`step ${i + 1}, from ${p} %: the worked step ends at ${shown} (${s.work.slice(-40)})`); }); }
  return { typed, slips, works, bad: [...new Set(bad)] }; });
  ok(!r.bad.length, `hand steps from the values shown: ${r.typed} typed, ${r.works} worked steps, ${r.slips} slips` + (r.bad.length ? `; wrong (${r.bad.length}): ${r.bad.slice(0, 8).join('; ')}` : '')); }
// after every reply in the design task its first line is in view
await pg.reload(); await pg.evaluate(() => sessionStorage.clear()); await pg.reload(); await pg.click('#do .mount button');
{ const r = await doView(pg), f = r.filter(x => x.bad); ok(!f.length && r.length === 31, `design task: the first line of every reply is in view (${r.length} replies)${f.length ? '; not: ' + f.map(x => `${x.name}: ${x.bad}`).join('; ') : ''}`); await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); }
// every formula: its own answer is right, no trap is (400 draws), and the first one is the rate rule
const fs = await pg.evaluate(() => { const S = JetSkills['f4.derive'], seen = {}, bad = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, kinds = {};
  for (let i = 0; i < 400; i++) { const p = S.gen(r, { solo: true }); if (seen[p.expr]) continue; seen[p.expr] = p.m; kinds[p.m] = (kinds[p.m] || 0) + 1; if (!LP.formulaMatch(p.expr, p.expr, p.vars)) bad.push(p.expr); p.traps.forEach(([t]) => { let m = false; try { m = LP.formulaMatch(t, p.expr, p.vars); } catch (e) { bad.push('unreadable ' + t); } if (m) bad.push(p.expr + ' = trap ' + t); }); }
  return { n: Object.keys(seen).length, bad, kinds: JSON.stringify(kinds), first: S.gen(r, { first: true }).expr, exp: S.formulaHint('G*exp(-t/T)'), none: S.formulaHint('G*e^(-t/T)') }; });
{ const k = JSON.parse(fs.kinds); ok(fs.n === 10 && k.rate === 3 && k.curve === 3 && k.time === 4 && Object.keys(k).length === 3, `10 formulas: three rates, three curves, four times (${fs.n}, ${fs.kinds})`); }; ok(!fs.bad.length, `each right answer is accepted and every trap told apart ${fs.bad.join('; ')}`); ok(fs.first === '(H - R)/T', 'the formula skill opens with the rate rule'); ok(/e\^/.test(fs.exp || '') && !fs.none, 'exp(…) gets a note on how to type it');
const eq = await pg.evaluate(() => [['(H−R)/τ', '(H - R)/T'], ['(H − R) ÷ T', '(H - R)/T'], ['G e^(−t/T)', 'G*e^(-t/T)'], ['G/e^(t/T)', 'G*e^(-t/T)'], ['G × 2.718^(−t/T)', 'G*e^(-t/T)'], ['T ln(G/g)', 'T*ln(G/g)'], ['-T*ln(g/G)', 'T*ln(G/g)'], ['T*(ln(G) - ln(g))', 'T*ln(G/g)'], ['S-(S-n)/e^(t/T)', 'S - (S - n)*e^(-t/T)']].map(([a, b]) => { const v = { H: [50, 95], R: [15, 28], G: [40, 60], g: [2, 30], S: [80, 100], n: [40, 70], T: [2, 30], t: [1, 40], e: [2.718, 2.718] }; Object.keys(v).forEach(k => { if (!new RegExp('(^|[^A-Za-z])' + k + '([^A-Za-z0-9]|$)').test(b)) delete v[k]; }); try { return LP.formulaMatch(a, b, v) ? '' : a; } catch (e) { return a + ': ' + e.message; } }).filter(Boolean));
console.log('     other ways to write it, not read: ' + (eq.join('; ') || 'none'));
// every taught route is accepted and every trap refused, in every variant (test/routes.mjs)
const N_ = 12, rt = await pg.evaluate(routes, 1000); console.log(`     ${rt.problems} problems in ${rt.variants} variants: ${rt.routes} routes typed (${rt.three} from 3-figure values), ${rt.steps} guided boxes (${rt.close} get the free close note), ${rt.traps} traps`);
ok(rt.variants === N_, 'every variant was drawn (' + rt.variants + ')'); ok(!rt.bad.length, 'every taught route is accepted and every trap refused' + (rt.bad.length ? ` (${rt.bad.length}): ` + rt.bad.join('; ') : ''));
// the page's own marking (test/marking.mjs): right working is right, a named mistake is named, and no problem carries the keep-4 message
{ const m = marking(100); ok(Object.keys(m.variants).length === N_ && !m.bad, `the page's own marking: ${m.right} right values typed, ${m.slips} named mistakes typed, ${m.problems} problems, ${m.bad} judged wrongly (want 0)`); }
await pg.evaluate(() => { document.querySelector('#reset').click(); }); await pg.focus('#reset'); await pg.locator('#reset').blur(); ok(/^Reset/.test(await pg.innerText('#reset')), 'leaving the reset button disarms it');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/f4-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(`f4 unit page: ${count - fails} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
