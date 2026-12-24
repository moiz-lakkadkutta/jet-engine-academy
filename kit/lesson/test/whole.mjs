/* The option `whole: true` (practice.js, WHOLE): a number problem whose answer is a whole number, such as a count of stages.
     node kit/lesson/test/whole.mjs      QA_VIEWPORT=390|1280
   1. the line under the box asks for a whole number, and the answer is printed as "5 stages" in every place that prints it; the steps before it keep theirs
   2. marking, in the final box, a guided last step, a check, Review and results marked together: 5 and 5.0 right; other whole numbers wrong;
      a slip the unit names is named; any other number that is not whole gets the free note; never a word about significant figures
   2b. on a step in the middle: that step is printed and marked whole, the other steps, the final box and the line are as they were
   3. large counts are told apart; a unit's slip next to the answer keeps its problem (skills-runtime.js)
   4. without the option, nothing changes
   Last line: "whole: N passed, M failed". */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs';
(await import('./units.mjs')).pick(process.argv.slice(2));   // it takes no unit: a name that is not registered is still refused
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const srv = await new Promise(res => { const s = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => res(s)); });
const w = +(process.env.QA_VIEWPORT || 1280), LINE = 'Give the final answer as a whole number; keep full precision, or at least 4 figures, until the last step.', OLD = 'Give 3 significant figures; keep full precision, or at least 4 figures, until the last step. If you give fewer, you get a free reminder, not a miss.', NOTE = 'The answer must be a whole number.', FIG = /significant|rounded|figures|decimal|cut off|Near|Close/;
let pass = 0, fail = 0; const ok = (c, m, i = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${m}${i ? ': ' + i : ''}`); } };
const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 800 }, reducedMotion: 'reduce' }), page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
await ctx.route(u => !u.href.startsWith(`http://127.0.0.1:${srv.address().port}/`), r => r.abort());
/* m2.size's and m3.count's shape: the division, then the whole number of stages. x: before rounding, a: the answer */
const size = (x, a, more = {}) => ({ ctx: 'How many stages?', givens: [['total work', 100 * x, 'kJ/kg']], steps: [{ label: 'Work of one stage', show: 'ψU²', v: 100, unit: 'kJ/kg' }, { label: 'Stages before rounding', show: 'total ÷ one', v: x, unit: 'stages', tol: x * 0.015 }, { label: 'Whole stages', show: 'round up', v: a, unit: 'stages' }],
  ask: 'Fewest stages', ans: a, unit: 'stages', tol: 0.01, whole: true, traps: [[a - 1, 'Round up.']], ...more });
const PART = [4.68, 'You cannot build part of a stage.'], F = 'form.final', L = '.chain li[data-i="2"] form';
const put = (P, how, i) => page.evaluate(([P, how, i]) => { new Function('P', how)(P); }, [P, how, i]);
const HOW = { own: 'window.play(P, 2)', check: 'window.check(P)', Review: 'window.play(P, 2, { mastered: true, streak: 3, box: 1, due: Date.now() - 1e6 }); JetPractice.review(document.getElementById("p"))', guided: 'window.play(P, 1)', worked: 'window.play(P, 0)' };
const read = (q = F) => page.evaluate(q => { const f = document.querySelector('.item .fb'), x = document.querySelector(q + ' input'), z = JetPractice.skill('j.num'); return { t: f.hidden ? '' : f.textContent.trim(), bad: f.classList.contains('bad'), over: !document.querySelector('.item > .go').hidden, focus: !!x && document.activeElement === x, val: x && x.value, streak: z.streak || 0, live: (n => n.matches('[aria-live=polite]') && !!f.textContent.trim() && !n.closest("[aria-hidden=true],[inert]") && n.textContent.trim() === f.innerText.trim())(document.querySelector('.item > .notes')), all: document.querySelector('.item').innerText }; }, q);
const say = async (v, q = F) => { if (q === F && !(await page.$(F))) q = L;   /* the steps came back: the box is in the last one */
  await page.fill(`${q} input`, v); await page.press(`${q} input`, 'Enter'); await page.waitForTimeout(40); return read(q); };
const steps = async () => { await say('100', '.chain li[data-i="0"] form'); await say('4.68', '.chain li[data-i="1"] form'); };
const miss = (r, m) => r.bad && !r.over && (m ? r.t.includes(m) : /Check (your working|this step’s calculation)\./.test(r.t)) && !FIG.test(r.t), note = r => !r.bad && !r.over && r.t.startsWith(NOTE) && /Not counted as wrong/.test(r.t) && !FIG.test(r.t) && r.focus && r.live, right = r => r.over && /^Right/.test(r.t) && !FIG.test(r.t);
try {
  await page.goto(`http://127.0.0.1:${srv.address().port}/kit/lesson/test/fixture/j-practice.html`);
  const P = size(4.68, 5), multi = { ...P, multi: true };
  for (const [name, how, prob, q] of [['on your own', 'own', P, F], ['on your own, several steps', 'own', multi, F], ['check', 'check', P, F], ['Review', 'Review', multi, F], ['guided', 'guided', P, L], ['worked', 'worked', P, L]]) {
    const start = async (p = prob) => { await put(p, HOW[how]); if (how === 'guided') await steps(); }, go = async v => { await start(); return say(v, q); };
    await start(); ok(await page.$eval('.item .prec', e => e.textContent) === LINE, `${name}: the line asks for a whole number`, await page.$eval('.item .prec', e => e.textContent));
    for (const v of ['5', '5.0', '5,0', '5.00', ' 5 stages', 'N = 5']) { const r = await go(v); ok(right(r), `${name}: "${v}" is right`, r.t); }
    { const r = await go('4'); ok(miss(r, 'Round up.'), `${name}: 4 is wrong, by its name`, r.t); } for (const v of ['6', '3', '40']) { const r = await go(v); ok(miss(r), `${name}: ${v} is wrong`, r.t); }
    for (const v of ['4.7', '4.68', '4.99', '5.01', '5.004', '9.3', '4.02']) { const r = await go(v); ok(note(r), `${name}: ${v} gets the free note, near or not`, r.t); }
    await start(); await say('4.7', q); await say('4.7', q); await say('4.68', q); await say('4.6', q); let r = await say('5', q); ok(right(r) && /^Right on the first try/.test(r.t), `${name}: after four notes 5 is still a clean first try`, r.t);
    await start({ ...prob, traps: [PART, ...prob.traps] }); r = await say('4.7', q); ok(miss(r, PART[1]), `${name}: the division before rounding, where the unit names it, is that slip`, r.t); r = await say('9.3', q); ok(note(r), `${name}: and another number is not`, r.t);
    /* printed: after the answer, and in the worked solution */
    await start(); r = await say('5', q); ok(!/5\.0/.test(r.all), `${name}: nowhere 5.000`, (r.all.match(/.*5\.0.*/) || [''])[0]); if (how === 'guided' || how === 'worked') ok(/= 5 stages/.test(r.all) && /4\.680 stages/.test(r.all), `${name}: the finished step says "5 stages", the one before keeps its figures`, r.all.slice(0, 400));
    await start(); await say('3', q); await say('6', q); await page.click('.item [data-t=sol]'); r = await read(); ok(/= 5 stages/.test(r.all) && !/5\.0/.test(r.all) && /4\.680 stages/.test(r.all), `${name}: the worked solution says "5 stages", its step 4.680`, r.all.slice(-300));
  }
  /* a step keeps its figures: the note about them is still there */
  await put(P, HOW.guided); await say('100', '.chain li[data-i="0"] form'); { const r = await say('4.7', '.chain li[data-i="1"] form'); ok(!r.t.startsWith(NOTE), 'guided: 4.7 in the step before is not asked to be whole', r.t); }
  /* the steps come back after a miss, and the last box is still a whole one */
  await put(multi, HOW.own); await say('6'); { let r = await say('4.7', L); ok(note(r), 'several steps, after a miss: 4.7 in the last box gets the note', r.t); r = await say('5', L); ok(r.over && /^Right, on a later try/.test(r.t) && /= 5 stages/.test(r.all), 'and 5 ends it, printed whole', r.t); }
  /* a verdict after the number: its closed box is whole too */
  await put({ ...P, judge: { q: 'Is it enough?', choices: ['Yes', 'No'], ans: 0 } }, HOW.own); await page.fill(F + ' input', '5'); await page.press(F + ' input', 'Enter'); await page.waitForTimeout(60); ok(/= 5 stages/.test(await page.$eval('.chain.one', e => e.textContent)), 'with a verdict: the closed box says "5 stages"');
  /* results marked together: only the last is whole */
  { const K = { ...multi, steps: P.steps.map((s, i) => i ? { ...s, key: true } : s) }, marks = async (a, b) => { if (await page.$('.chain li[data-i="1"] input')) await page.fill('.chain li[data-i="1"] input', a); await page.fill(L + ' input', b); await page.click('.item .markall'); await page.waitForTimeout(40); return page.evaluate(() => ({ t: document.querySelector('.item .fb').textContent, bad: document.querySelector('.item .fb').classList.contains('bad'), s: [...document.querySelectorAll('.stepfb')].map(e => e.textContent).join('|'), all: document.querySelector('.item').innerText })); };
    await put(K, HOW.own); let r = await marks('4.68', '9.3'); ok(!r.bad && r.s === NOTE && /Not counted as wrong/.test(r.t) && !FIG.test(r.t), 'marked together: the note under the last box, without "Close"', `${r.t} · ${r.s}`); r = await marks('4.68', '5'); ok(/^Right on the first try/.test(r.t.trim()) && /= 5 stages/.test(r.all), 'marked together: then 5 is right and clean', r.t); }
  /* large counts, and the ones a figure rule would have let through */
  for (const [a, vs] of [[36, ['35', '37', '40', '36.4']], [100, ['99', '101', '100.4']], [250, ['248', '251', '300']], [1200, ['1199', '1201', '1000', '1200.5']]]) { const Q = { ...size(a - 0.3, a), traps: [[a - 1, 'Round up.']] };
    await put(Q, HOW.own); const g = await page.evaluate(() => ({ n: __practice.P.traps.length, tol: __practice.P.tol })); ok(g.n === 1 && g.tol === 0.01, `${a}: the slip ${a - 1} is kept`, JSON.stringify(g));
    for (const v of vs) { await put(Q, HOW.own); const r = await say(v); ok(/\./.test(v) ? note(r) : miss(r, +v === a - 1 ? 'Round up.' : ''), `${a}: ${v} is ${/\./.test(v) ? 'not whole' : 'wrong'}`, r.t); }
    await put({ ...Q, multi: true }, HOW.own); let r = await say(String(a + 2)); ok(r.bad, `${a}, several steps: ${a + 2} is a miss, never "near"`, r.t); r = await say(String(a + 1), L); ok(r.bad && !/Same value/.test(r.t), `${a}: another whole number is another try`, r.t); r = await say(String(a + 1), L); ok(/Same value/.test(r.t), `${a}: the same again is not counted again`, r.t);
    await put(Q, HOW.own); r = await say(a.toLocaleString('en-GB')); ok(right(r), `${a.toLocaleString('en-GB')} is right`, r.t); }
  { await put(P, HOW.own); const draws = (a, t) => page.evaluate(([P, a, t]) => { let n = 0; NOW = () => { n++; return { ...P, ans: a, steps: [{ label: 'x', show: '', v: a, unit: 'stages' }], traps: [[t, 'A slip.']] }; }; JetSkills['j.num'].gen(Math.random); return n; }, [P, a, t]);
    ok(await draws(1200, 1199) === 1, 'a slip one below 1,200 is served, not drawn again', String(await draws(1200, 1199))); ok(await draws(12, 12) > 1, 'a slip that equals the answer is still drawn again'); }
  /* on a step in the middle of the chain: that step alone */
  { const mid = (a, x = a - 0.32) => ({ ctx: 'How much does each stage do?', givens: [], steps: [{ label: 'Stages before rounding', show: 'total ÷ one', v: x, unit: 'stages' }, { label: 'Whole stages', show: 'round up', v: a, unit: 'stages', whole: true, traps: [[a - 1, 'Round up.']] }, { label: 'Work of each', show: 'total ÷ stages', v: 3.6, unit: 'kJ/kg' }], ask: 'Work', ans: 3.6, unit: 'kJ/kg', tol: 0.018, traps: [] }), M = '.chain li[data-i="1"] form';
    const start = async (a = 5) => { await put(mid(a), HOW.guided); await say(String(a - 0.32), '.chain li[data-i="0"] form'); };
    await start(); ok(await page.$eval('.item .prec', e => e.textContent) === OLD, "a whole step: the problem's line stays");
    for (const v of ['5', '5.0', '5,0', '5 stages']) { await start(); const r = await say(v, M); ok(!r.t && /= 5 stages/.test(r.all) && /4\.680 stages/.test(r.all), `a whole step: ${v} is right and printed "5 stages", the step before keeps its figures`, r.t + r.all.slice(0, 300)); }
    await start(); let r = await say('4', M); ok(miss(r, 'Round up.'), 'a whole step: 4 is wrong, by its name', r.t); r = await say('6', M); ok(miss(r), 'a whole step: 6 is wrong', r.t);
    for (const v of ['4.68', '5.01', '9.3']) { await start(); r = await say(v, M); ok(note(r), `a whole step: ${v} gets the free note`, r.t); }
    await start(); r = await say('3.6', M); ok(!r.bad && /right answer to the last step/.test(r.t), 'a whole step: the final answer typed ahead is said to be that', r.t); await say('4.7', M); await say('5', M); r = await say('4', L); ok(r.bad || /^Close/.test(r.t), 'the last box is judged as before', r.t);
    await start(); await say('4.7', M); await say('5', M); r = await say('3.60', L); ok(/^Right on the first try/.test(r.t) && /= 3\.600 kJ/.test(r.all), 'and the problem is still clean, its answer with figures', r.t + r.all.slice(0, 400));
    await start(1200); r = await say('1199', M); ok(miss(r, 'Round up.'), 'a whole step of 1,200: 1199 is the slip', r.t); r = await say('1201', M); ok(miss(r), '1201 is a miss, a new one', r.t);
    await start(); await say('6', M); await say('7', M); await page.click('.item [data-t=sol]'); r = await read(); ok(/= 5 stages/.test(r.all) && /3\.600 kJ/.test(r.all), 'a whole step: printed whole in the worked solution', r.all.slice(-300));
    await put({ ...mid(5), multi: true }, HOW.own); r = await say('5'); ok(!r.over, 'on your own, the final box is not whole', r.t); }
  { const n = await page.evaluate(P => { let n = 0; NOW = () => { n++; return { ...P, whole: undefined, tol: 0.02, ans: 3.6, traps: [], steps: [{ label: 'w', show: '', v: 1200, unit: 'stages', whole: true, traps: [[1199, 'A slip.']] }, { label: 'x', show: '', v: 3.6, unit: 'K' }] }; }; JetSkills['j.num'].gen(Math.random); return n; }, P); ok(n === 1, 'a whole step of 1,200: its slip 1,199 is served, not drawn again', String(n)); }
  { await put(P, HOW.guided); await say('100', '.chain li[data-i="0"] form'); const r = await say('5', '.chain li[data-i="1"] form'); ok(!r.bad && /right answer to the last step/.test(r.t), 'the whole answer typed in the step before: said so, without a word on figures', r.t); }
  /* without the option: as before */
  { const O = { ...P, whole: undefined, traps: [] }; await put(O, HOW.guided); ok(await page.$eval('.item .prec', e => e.textContent) === OLD, 'without the option: the old line'); await steps(); let r = await say('5', L); ok(r.over && /5\.000 stages/.test(r.all), 'without the option: 5.000 stages, as before', r.all.slice(0, 200)); await put(O, HOW.own); r = await say('4.99'); ok(!r.t.startsWith(NOTE), 'without the option: no whole-number note', r.t); }
  ok(!errs.length, 'no page errors', errs.join(' | '));
} catch (e) { ok(false, 'the test stopped', e.stack); } finally { await browser.close(); srv.close(); }
console.log(`whole: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
