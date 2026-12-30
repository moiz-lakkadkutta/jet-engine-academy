// The c5 unit page. The checks every unit page passes, then c5's own: the design task end to end, the marking of every problem, the taught routes.
//   node modules/03-cycle-and-performance/lessons/c5/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit c5)
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
import { routes, PLANTS } from './routes.mjs';
import { marking } from './marking.mjs';
import { doView, doTask, starter, REPLIES } from './do-view.mjs';
const page = new URL('../index.html', import.meta.url).href;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
// the lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const b = await chromium.launch(), ctx = await b.newContext({ viewport: VP }), pg = await ctx.newPage(), errs = [];
await ctx.route(/^https?:/, r => /fonts\.(googleapis|gstatic)/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/css', body: '' }) : r.abort());   // the page's own files are on disk; nothing else is needed
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(page);

// the page's frame: parts, outcomes (closed), the key, no results before any answer
ok(await pg.locator('#parts li').count() === 4, 'the parts list is drawn: check, watch, practise, do');
ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.locator('#key dl dt').count() > 0, 'the key lists symbols');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
ok(await pg.getAttribute('#watch a.btn', 'href') === 'watch.html', 'the Watch button opens watch.html');
ok(await pg.evaluate(() => { const T = document.querySelector('#outcomes ol').textContent, G = document.querySelector('#gate .skills').textContent; return ['c5.exit', 'c5.meas', 'c5.poly', 'c5.turb', 'c5.derive'].every(id => T.includes(JetSkills[id].title) && G.includes(JetSkills[id].title)); }), 'the five skills stand by name in the outcomes and in the progress');
{ const t = await pg.evaluate(() => [document.querySelector('#lede').textContent, document.querySelector('#t3real').textContent, document.querySelector('#t2one').textContent, C5.PR, C5.T3real, C5.E.T2]); ok(t[0].includes(t[3].toFixed(2)) && +t[1] === Math.round(t[4]) && +t[2] === Math.round(t[5]), `the numbers in the words come from calc.js (${t[3]} times; ${t[1]} K and ${t[2]} K)`); }

// the check and Practise open; Practise starts on the first skill, as a worked example with a box to answer in
await pg.click('#check .mount button'); ok(await pg.locator('#check .mount input').count() > 0, 'the check asks a question from an earlier unit');
await pg.click('#practise .mount button');
ok(await pg.locator('#practise .mount input').count() > 0, 'Practise shows an answer box');
const s = await pg.evaluate(() => JetPractice.skill('c5.exit'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');

// the design task: the whole way, with every reply; then each reply's first line is in view
await doTask(pg, starter(pg, page), ok).catch(e => ok(false, 'the design task stopped: ' + e.message.slice(0, 300)));
await starter(pg, page)(); { const r = await doView(pg).catch(e => [{ name: 'stopped', bad: e.message.slice(0, 300) }]), f = r.filter(x => x.bad); ok(!f.length && r.length === REPLIES, `design task: the first line of every reply is in view (${r.length} replies)${f.length ? '; not: ' + f.map(x => `${x.name}: ${x.bad}`).join('; ') : ''}`); }
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');
ok(await pg.evaluate(() => { const D = C5.D, L = C5.A.LIMIT; for (let i = C5.A.R_LO * 10; i <= C5.A.R_HI * 10; i++) { const t = C5.poly(D.T1, i / 10, C5.e); if ((+t.toFixed(1) <= L) !== (t <= L) || (t <= L) !== (i <= Math.round(D.ANS * 10))) return false; } return true; }), 'no slider value reads as within the limit when it is over, and the answer is the last that is within');
// leaving the page keeps the work so far
{ await starter(pg, page)(); const say = async (sel, v) => { await pg.fill(sel, String(v)); await pg.press(sel, 'Enter'); await pg.waitForTimeout(80); }; await say('#dpred', '15'); await say('#dhand0', await pg.evaluate(() => C5.D.tau.toFixed(4))); await pg.reload(); await pg.click('#do .mount button'); ok(await pg.isVisible('#dhand1') && !(await pg.locator('#dhand0').count()) && /saved prediction: 15/.test(await pg.innerText('#dfbp')), 'a reload keeps the prediction and the step already done'); await pg.click('#dfbp .again'); ok(await pg.isEnabled('#dpred') && !(await pg.locator('#dhand1').count()), 'and Start again starts again');
  await pg.click('#do .tool[data-t="calc"]'); ok(await pg.isVisible('#do .panel.calc'), 'the design task has a calculator'); }
// every hand step, from the values its brief prints, worked and typed to 3, 4 and 5 figures, is right; and so is the result of its worked step
{ await pg.evaluate(() => sessionStorage.clear()); await pg.reload(); const r = await pg.evaluate(() => { let cfg; const D = window.C5Do, forget = D.forget; window.C5Do = (m, c) => { cfg = c; }; window.C5Do.forget = forget; document.querySelector('#do .mount button').click(); window.C5Do = D;
  const S = cfg.hand(15), bad = [], sf = (v, k) => +v.toPrecision(k), T1 = 403.8, L = 950, e = .895, k = .2857; let n = 0; const see = (i, v, w) => { n++; const s = S[i], t = s.traps.find(([x]) => Math.abs(v - x) < Math.abs(v - s.ans)); if (Math.abs(v - s.ans) > s.tol || t) bad.push(`step ${i + 1}, ${w}: ${v}`); };
  for (const f of [3, 4, 5]) { const R = v => sf(v, f), tau = R(L / T1), y = R(e / k); see(0, tau, `${f} figures`); for (const p of [tau ** y, tau ** (e / k), (L / T1) ** y]) for (const g of [3, 4, 5]) see(1, sf(p, g), `${f} figures on the way`);
    const a = R(14.58 ** k); for (const b of [R(14.58 ** (k / e)), R(14.58 ** R(k / e))]) for (const v of [(a - 1) / (b - 1), R(a - 1) / R(b - 1), (R(T1 * a) - T1) / (R(T1 * b) - T1)]) for (const g of [3, 4, 5]) see(2, sf(100 * v, g), `${f} figures on the way`); }
  S.forEach((s, i) => { const m = /= ([\d.,]+)(?: %)?\.$/.exec(s.work); if (!m) bad.push(`step ${i + 1}: no result in "${s.work}"`); else see(i, +m[1], 'the worked step'); }); return { n, bad: [...new Set(bad)], steps: S.length, near: [14.5, 14.58].map(v => cfg.hand(v).length).join() }; });
  ok(!r.bad.length && r.steps === 3 && r.near === '1,1', `hand steps from the values shown: ${r.n} results, each right${r.bad.length ? '; not: ' + r.bad.slice(0, 8).join('; ') : ''}`); }
await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await pg.reload();

// every formula: its own answer is right, no trap is (400 draws); the skill opens with the real exit temperature
const fs = await pg.evaluate(() => { const S = JetSkills['c5.derive'], seen = {}, bad = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const p = S.gen(r, { solo: true }); if (seen[p.expr]) continue; seen[p.expr] = p.m; if (!LP.formulaMatch(p.expr, p.expr, p.vars)) bad.push(p.expr); if (!LP.formulaMatch(p.show, p.expr, p.vars)) bad.push('as shown: ' + p.show); p.traps.forEach(([t]) => { let m = false; try { m = LP.formulaMatch(t, p.expr, p.vars); } catch (e) { bad.push('unreadable ' + t); } if (m) bad.push(p.expr + ' = trap ' + t); }); }
  return { n: Object.keys(seen).length, bad, open: S.gen(r, { first: true }).expr }; });
ok(fs.n === 9 && !fs.bad.length, `9 formulas, each right answer accepted, also as the solution shows it, and every trap told apart (${fs.n}${fs.bad.length ? ': ' + fs.bad.join('; ') : ''})`); ok(fs.open === 'T1 + (Ts - T1)/n', 'the formula skill opens with the real exit temperature');
// every taught route is accepted and every trap refused, in every variant (test/routes.mjs)
const N_ = 9 + 9 + 9 + 8, rt = await pg.evaluate(routes, [4000]); console.log(`     ${rt.problems} problems in ${rt.variants} variants: ${rt.routes} routes typed (${rt.three} from 3-figure values: ${rt.keep} told to keep 4 figures, ${rt.free} a rounding, a free note; ${rt.close} boxes get the free close note), ${rt.steps} guided boxes, ${rt.traps} traps, ${rt.raw} problems as generated`);
ok(rt.variants === N_, 'every variant was drawn (' + rt.variants + ')'); ok(!rt.bad.length, 'every taught route is accepted and every trap refused' + (rt.bad.length ? ` (${rt.bad.length}): ` + rt.bad.join('; ') : ''));
{ let n = 0; for (const [p, says] of PLANTS) { const r = await pg.evaluate(routes, [150, p]); if (r.bad.some(m => says.test(m) && !rt.bad.some(o => o.split(' × ')[0] === m.split(' × ')[0]))) n++; else console.log(`     planted, not caught: ${p}`); } ok(n === PLANTS.length, `faults planted in the routes: ${n} of ${PLANTS.length} caught`); }
// the page's own marking (test/marking.mjs): right working is right, a named mistake is named
{ const m = marking(100), x = Object.entries(m.variants).filter(([, v]) => v.bad); ok(Object.keys(m.variants).length === N_ && !m.bad, `the page's own marking: ${m.right} right values typed, ${m.slips} named mistakes typed, ${m.problems} problems, ${m.bad} judged wrongly (want 0)${x.length ? ': ' + x.map(([k, v]) => `${k}: ${v.ex}`).join('; ') : ''}`); }
await pg.evaluate(() => JetPractice.mark('c5.test')); await pg.evaluate(() => document.querySelector('#reset').click()); ok(await pg.innerText('#reset-yes') === 'Wipe all progress' && await pg.evaluate(() => JetPractice.state().done['c5.test'] === true), 'the reset button asks before it wipes anything'); await pg.evaluate(() => { localStorage.clear(); });

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/c5-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
