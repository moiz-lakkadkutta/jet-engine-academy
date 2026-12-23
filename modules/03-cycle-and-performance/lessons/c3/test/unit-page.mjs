// The c3 unit page. The checks every unit page passes, then c3's own: the design task's graded hand checks and its messages.
//   node modules/03-cycle-and-performance/lessons/c3/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit c3)
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
import { routes } from './routes.mjs';
import { marking } from './marking.mjs';
import { replies } from './replies.mjs';
const page = new URL('../index.html', import.meta.url).href;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
// the lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const b = await chromium.launch(), pg = await b.newPage({ viewport: VP }), errs = [];
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(page);

// the page's frame: parts, outcomes (closed), the key, no results before any answer
ok(await pg.locator('#parts li').count() >= 3, 'the parts list is drawn');
ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.locator('#key dl dt').count() > 0, 'the key lists symbols');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
ok(await pg.getAttribute('#watch a.btn', 'href') === 'watch.html', 'the Watch button opens watch.html');

// Practise starts on the first skill, as a worked example with a box to answer in
await pg.click('#practise .mount button');
ok(await pg.locator('#practise .mount input').count() > 0, 'Practise shows an answer box');
const s = await pg.evaluate(() => JetPractice.skill('c3.thermal'));
await pg.waitForTimeout(400); ok(await pg.evaluate(() => { const t = [...document.querySelectorAll('#practise svg.c3 text')]; return t.length === 3 && t.every(e => { for (let x = e; x && x.id !== 'practise'; x = x.parentElement) if (getComputedStyle(x).opacity === '0' || getComputedStyle(x).display === 'none') return false; return true; }); }), 'Practise shows the first skill’s figure, every part of it');
// every skill has the figure that fits its problem, wide and on a phone; none shows a value, an answer or a part that waits for a sentence
{ const r = await pg.evaluate(() => { const bad = [], n = {}; let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, mm = window.matchMedia;
    const want = (id, p) => id === 'c3.thermal' ? /left as heat/ : id === 'c3.overall' ? /thrust power/ : id === 'c3.derive' ? (/H|W/.test(Object.keys(p.vars).join()) || /^Overall/.test(p.ask) ? /thrust power/ : /V₀.*Vj/) : p.m === 'scale' ? /D = \?/ : p.m === 'two' || p.multi ? /Vb.*Vc/ : /V₀.*Vj/;
    for (const phone of [false, true]) { window.matchMedia = q => ({ matches: phone }); for (const id of ['c3.thermal', 'c3.propulsive', 'c3.overall', 'c3.size', 'c3.derive', 'c3.exam', 'c3.split']) for (let i = 0; i < 60; i++) { const p = JetSkills[id].gen(rnd, { solo: true }), h = p.tri ? JetSkills[id].pic(p) : '', w = [...new DOMParser().parseFromString(h, 'text/html').querySelectorAll('svg text')].map(t => t.textContent).join(' '); n[w] = 1;
      if (!want(id, p).test(w) || /data-at/.test(h) || /\d{2}|%/.test(w)) bad.push(`${id} ${p.m} ${phone ? 'phone' : 'wide'}: ${w}`); } } window.matchMedia = mm; return { bad: [...new Set(bad)], n: Object.keys(n).length }; });
  ok(!r.bad.length && r.n === 7, `every problem has its own skill’s figure (${r.n} different)` + (r.bad.length ? ': ' + r.bad.join('; ') : '')); }
ok(s && s.stage === 0, 'the first skill starts as a worked example');

// the design task opens and shows its brief
await pg.click('#do .mount button');
ok((await pg.innerText('#do .mount')).length > 40, 'the design task opens');

// a prediction outside the model is refused in words; a wrong hand check names the mistake; the model waits for the right ones
const say = async (sel, v) => { await pg.fill(sel, String(v)); await pg.press(sel, 'Enter'); await pg.waitForTimeout(80); };
await pg.click('#do .tool[data-t="calc"]'); ok(await pg.isVisible('#do .panel.calc'), 'the design task has a calculator'); await pg.click('#do .tool[data-t="calc"]');
await say('#dpred', '3.1'); ok(/metres/.test(await pg.innerText('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction in metres is asked for in centimetres');
await say('#dpred', '900'); ok(/stops at 400/.test(await pg.innerText('#dfbp')) && await pg.isEnabled('#dpred'), 'a prediction past the slider is not saved');
await say('#dpred', '300');
const T = await pg.evaluate(() => ({ m: C3.fanOf(300).m, W2: C3.W2, V: C3.VjGoal, g: C3.mGoal, F: C3.F, V0: C3.V0 }));
const pic = () => pg.innerHTML('#do .dpic'); ok(/300 cm/.test(await pic()) && />\? kg\/s/.test(await pic()) && !/✗|✓/.test(await pic()), 'the picture shows the predicted fan, and none of its numbers yet');
await pg.click('.hand .hint'); ok(/diameter squared/.test(await pg.innerText('#dhand0f')) && /Hint:/.test(await pg.innerText('#dhand0f')), 'each hand step has a hint within reach, before any miss');
await say('#dhand0', (T.W2 * 300 / 282).toFixed(0)); ok(/diameter squared/.test(await pg.innerText('#dhand0f')), 'hand check 1: flow scaled with the diameter is named');
await say('#dhand0', '1.13'); ok(/how many times/.test(await pg.innerText('#dhand0f')), 'hand check 1: the bare ratio is named');
ok(await pg.isVisible('#dhand0f .show'), 'after two misses a worked step is offered'); await pg.click('#dhand0f .show'); ok(/Worked:/.test(await pg.innerText('#dhand0f')), 'the worked step shows');
await say('#dhand0', T.m.toFixed(0)); ok(await pg.isVisible('#dhand1') && !(await pg.isVisible('#do .model')), 'hand check 1 right: the jet speed is asked for, the model still waits');
ok(/447 kg\/s/.test(await pic()) && /jet: \?/.test(await pic()), 'the picture fills in the air flow and nothing more');
ok(!/32[01]/.test(await pg.innerText('#do .hand')), 'the page does not give the jet speed away');
await say('#dhand1', (T.V - T.V0).toFixed(1)); ok(/speed gained/.test(await pg.innerText('#dhand1f')), 'hand check 2: the speed gained is named');
ok(/exactly 85 %/.test(await pg.innerText('.hand')) && !/How fast may/.test(await pg.innerText('.hand')), 'hand check 2 asks for the exact speed, not for a limit'); await say('#dhand1', '329'); ok(await pg.isEnabled('#dhand1'), 'a far value is not let through'); await say('#dhand1', '321'); await say('#dhand2', (T.F / T.V).toFixed(1)); ok(/Vj − V₀/.test(await pg.innerText('#dhand2f')), 'hand check 3: dividing by the whole jet speed is named');
await say('#dhand2', '478'); ok(await pg.isVisible('#dhand3'), 'hand check 3 right: the verdict is asked for'); ok((await pg.locator('#do .hand .givens').count()) === 3 && /395\.1/.test(await pg.locator('#do .hand .givens').first().innerText()), 'each number step has its givens beside it');
await pg.click('.hand .judge button[data-k="1"]'); ok(/Not that one/.test(await pg.innerText('#dhand3f')) && await pg.evaluate(() => document.activeElement.dataset.k === '1') && !(await pg.isVisible('#do .model')), 'a wrong verdict is explained and does not go on');
await pg.click('.hand .judge button[data-k="0"]'); ok(/^Right: it is not enough/.test(await pg.innerText('#dhand3f')) && !/Yes/.test(await pg.innerText('#dhand3f')), 'the reply to “No” agrees with it');
// the size by hand, before the model: each wrong way is named, rounding is asked for, and the live fan is still closed
const D = await pg.evaluate(() => ({ ANS: C3.ANS, need: +LP.f(C3.mGoal, 1), W: +LP.f(C3.W2, 1), D: C3.DD })), fd = () => pg.innerText('#dhand4f');
ok(await pg.isVisible('#dhand4') && !(await pg.isVisible('#do .model')) && /round up to a whole centimetre/.test(await pg.innerText('#do .hand')), 'the size is worked out by hand first, and the question says to round up');
ok(!/311|310|✓|85\.05|✗/.test(await pg.innerText('#do .hand') + (await pic()).replace(/<style>[^]*?<\/style>/g, '').replace(/<[^>]*>/g, ' ')), 'nothing on the page gives the size away');
for (const [v, re, what] of [[D.D * D.need / D.W, /square root/, 'no square root'], [D.D * Math.sqrt(D.W / D.need), /wrong way round/, 'the ratio turned over'], [Math.sqrt(D.need / D.W), /how many times as wide/, 'the ratio alone'], [D.need / D.W, /how many times the air/, 'the air ratio alone'], [3.103, /metres/, 'metres'], [310, /477\.5 kg\/s, less than the 478\.5/, 'rounded down'], [312, /a smaller one does too/, 'one too many']]) for (const n of v > 300 && v % 1 === 0 ? [3] : [3, 4, 5]) { await say('#dhand4', +v.toPrecision(n)); ok(re.test(await fd()) && await pg.isEnabled('#dhand4'), `the size: ${what} is named (${+v.toPrecision(n)})`); }
// every route from the numbers shown, with 3, 4 and 5 figures kept at each step: the value before rounding gets a free note, the rounded-up one is right
{ const sg = (v, n) => +v.toPrecision(n), got = new Set(), near = new Set(); for (const n of [3, 4, 5]) for (const need of [sg(D.need, n), D.need, sg(T.g, n)]) for (const W of [sg(D.W, n), D.W]) for (const r of [D.D * sg(Math.sqrt(sg(need / W, n)), n), D.D * Math.sqrt(need / W), Math.sqrt(sg(sg(D.D ** 2, n) * sg(need / W, n), n)), D.D / sg(Math.sqrt(sg(W / need, n)), n), D.D * sg(Math.sqrt(need), n) / sg(Math.sqrt(W), n)]) { const x = sg(r, Math.max(n, 4)); near.add(x); got.add(Math.ceil(x)); }
  const miss = []; for (const x of near) { await say('#dhand4', x); if (!/rounded up.*Not counted as wrong/.test(await fd()) || !(await pg.isEnabled('#dhand4'))) miss.push(x); } ok(near.size >= 5 && !miss.length, `the size before rounding, by ${near.size} different workings: a free note` + (miss.length ? ', not for ' + miss.join() : '')); ok([...got].join() === String(D.ANS), `every working of 3, 4 or 5 figures rounds up to ${D.ANS} (${[...got].join()})`); }
await say('#dhand4', D.ANS); ok(await pg.isVisible('#do .model'), 'the model opens after the hand checks'); ok(await pg.evaluate(() => +document.querySelector('#dsl').value === C3.ANS && document.querySelector('#dans').value === '') && /✓ enough/.test(await pg.innerText('#do .slider')), 'the slider starts at the size found by hand, and checks it; the last box is empty');
await pg.click('#do [data-d="-1"]'); ok(/84\.98 %: ✗ not enough/.test(await pg.innerText('#do .slider')), 'one centimetre narrower is not enough'); ok(await pg.evaluate(() => [...document.querySelectorAll('#do [data-d]')].every(b => b.getAttribute('aria-label').startsWith(b.textContent))) && /^310 cm/.test(await pg.getAttribute('#dsl', 'aria-valuetext')), 'the buttons’ names hold what they show, and the slider says centimetres');
ok(await pg.evaluate(() => { const h = document.querySelector('#do .model .dh').getBoundingClientRect().top, p = document.querySelector('#do .dpic').getBoundingClientRect().top; return h >= -1 && h < innerHeight / 2 && p < innerHeight; }), 'the slider and the picture show together when the model opens');
await say('#dans', '310'); ok(/84\.98 %/.test(await pg.innerText('#dfb')) && /wider/.test(await pg.innerText('#dfb')), '310 is told to go wider, and its miss does not read as 85');
await say('#dans', '330'); ok(/smaller one does too/.test(await pg.innerText('#dfb')), '330 is told a smaller one does too');
await say('#dans', '310.3'); ok(/round up/.test(await pg.innerText('#dfb')), 'the exact size is told to round up');
await say('#dans', '311'); ok(await pg.locator('.whyq button').count() === 3, '311 opens the explain question');
await pg.click('.whyq button[data-k="0"]'); ok(!(await pg.evaluate(() => JetPractice.state().done['c3.design'])), 'a wrong reason does not pass');
await pg.click('.whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['c3.design'] === true), 'the right reason passes the design task'); ok(await pg.locator('#do .endcard a[href="#deep"]').count() === 1 && /small next step/.test(await pg.innerText('#do .endcard')), 'the end card gives one small next step, and a link to exam depth');
{ const t = await pg.evaluate(() => { const y = document.querySelector('#do .whyq .fbw'), m = y.querySelector('details.more'), short = [...y.childNodes].filter(n => n !== m).map(n => n.textContent).join(' ').trim(); return { short, open: m.open, items: m.querySelectorAll('li strong').length }; });
  ok(/^Yes\. Design task passed ✓/.test(t.short) && t.short.split(/[.!?]\s/).length <= 4 && !t.open && t.items >= 4, `the last reply: the pass and two sentences, then ${t.items} labelled lines folded under More`); }
{ const nm = await pg.evaluate(() => ['dpred', 'dhand0', 'dhand1', 'dhand2', 'dhand4', 'dans'].map(id => { const i = document.getElementById(id), t = i.labels[0].textContent, d = (i.getAttribute('aria-describedby') || '').split(' ').map(x => document.getElementById(x)); return { id, ok: /, in (cm|kg\/s|m\/s)/.test(t) && d.every(Boolean) && (!/hand/.test(id) || d.length === 3) }; }).filter(x => !x.ok).map(x => x.id)); ok(!nm.length, 'every box of the design task is named with its unit, and described by its heading and its givens' + (nm.length ? ': ' + nm : '')); }
ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the page is no wider than the screen');

// every whole-centimetre prediction gets the right verdict, and no step of it calls a right answer a mistake
const pr = await pg.evaluate(() => { const bad = []; for (let d = 200; d <= 400; d++) { const q = C3.fanOf(d); if ((q.m >= C3.mGoal) !== (q.eta >= C3.A.GOAL) || (q.eta >= C3.A.GOAL) !== (d >= C3.ANS)) bad.push(d); } return bad; });
ok(!pr.length, 'flow, share and answer agree for every fan from 200 to 400 cm' + (pr.length ? ': ' + pr.join() : ''));
await pg.reload(); await pg.click('#do .mount button'); await say('#dpred', '311'); await say('#dhand0', '480.5'); await say('#dhand1', '320.9'); await say('#dhand2', '478.5'); await pg.click('.hand .judge button[data-k="1"]'); ok(/it is enough/.test(await pg.innerText('#dhand3f')), '311 is called enough'); await say('#dhand4', '311');
await pg.reload(); await pg.click('#do .mount button'); ok(!(await pg.isEnabled('#dpred')) && await pg.isVisible('#do .model') && /480\.5/.test(await pg.innerText('#do .hand')) && /311 cm/.test(await pg.innerText('#do .hand')), 'after leaving the page the prediction and the finished steps are still there');
await pg.click('#do .again'); ok(await pg.isEnabled('#dpred') && !(await pg.isVisible('#do .model')), '“Start again” clears them'); await say('#dpred', '282'); await say('#dhand0', '395'); ok(await pg.isVisible('#dhand1'), 'ESN 011’s own size is a fair prediction, and its air flow is right');

// the verdict is judged on the figures shown
await pg.reload(); await pg.click('#do .mount button'); await pg.click('#do .again'); await say('#dpred', '310.34'); await say('#dhand0', '478.5'); await say('#dhand1', '321'); await say('#dhand2', '478'); await pg.click('.hand .judge button[data-k="1"]'); ok(/478\.5 kg\/s is at least 478\.5/.test(await pg.innerText('#dhand3f')), 'two flows that print the same are called enough');

// exam depth is in the parts list, optional, and every mention of part 5 is a link to it
ok(await pg.locator('#parts li').count() === 5 && /optional/.test(await pg.locator('#parts li').last().innerText()), 'the parts list has the optional fifth part');
ok(await pg.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); const w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); let bad = 0, n = 0; while (w.nextNode()) if (/part 5/i.test(w.currentNode.data)) { n++; if (w.currentNode.parentElement.closest('a')?.getAttribute('href') !== '#deep') bad++; } document.querySelectorAll('details').forEach(d => { d.open = false; }); return n >= 6 && !bad; }), 'every mention of part 5 links to it');
ok(await pg.evaluate(() => { const T = document.body.innerHTML; return !/with every type of problem/.test(T) && (T.match(/Every type of problem in the skill must also be done clean once, and a guided one counts too/g) || []).length >= 4; }), 'the mastery rule is said in the same words in all four places');

// part 5, exam depth: opens on a worked example; at the exam stage only the asked results are boxes, marked together; it is not needed for mastery
await pg.click('#deep .mount button'); ok(await pg.locator('#deep .chain li.done').count() >= 3 && await pg.locator('#deep .chain li.blank').count() === 1, 'exam depth starts as a worked example'); ok(/not needed to master/i.test(await pg.innerText('#deep')), 'exam depth says it is optional');
await pg.evaluate(() => { const k = JetPractice.skill('c3.exam'); k.stage = 2; const m = document.querySelector('#deep .mount'); m.innerHTML = ''; JetPractice.ladder(m, ['c3.exam'], { name: 'exam depth' }); });
{ const n = await pg.evaluate(() => { const { P, stage } = window.__practice; return { stage, keys: P.steps.filter(x => x.key).map(x => Math.abs(x.v) < 999.5 ? x.v.toPrecision(3) : String(+x.v.toPrecision(3))),   /* 82.0 keeps its last zero: it is the third figure */
      all: P.steps.length }; }); ok(n.stage >= 2 && await pg.locator('#deep .chain li').count() === n.keys.length && n.keys.length < n.all, `the exam stage shows only the ${n.keys.length} asked results of ${n.all}`);
  const bx = pg.locator('#deep .chain li.blank input'); for (let i = 0; i < n.keys.length; i++) await bx.nth(i).fill(n.keys[i]); await pg.click('#deep .markall'); await pg.waitForTimeout(150); ok(await pg.locator('#deep .chain li.blank').count() === 0, 'the results to 3 figures are marked right together'); }
await pg.evaluate(() => JetPractice.reset()); await pg.reload();

// every formula: its own answer is right, no trap is (400 draws); the skill opens with two plain rearrangements
const fs = await pg.evaluate(() => { const S = JetSkills['c3.derive'], seen = {}, bad = [], open = new Set(); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const p = S.gen(r, { solo: true }); if (seen[p.expr]) continue; seen[p.expr] = p.m; if (!LP.formulaMatch(p.expr, p.expr, p.vars)) bad.push(p.expr); p.traps.forEach(([t]) => { let m = false; try { m = LP.formulaMatch(t, p.expr, p.vars); } catch (e) { bad.push('unreadable ' + t); } if (m) bad.push(p.expr + ' = trap ' + t); }); }
  for (let i = 0; i < 60; i++) open.add(S.gen(r, { first: false, solo: false, proof: false }).m); for (let i = 0; i < 60; i++) { const p = S.gen(r, { solo: true }); if (Object.keys(p.vars).some(v => /^(n|W|m|k)$/.test(v)) && !Object.keys(p.vars).filter(v => /^(n|W|m|k)$/.test(v)).every(v => p.ctx.includes(`${v} for `))) bad.push('no key beside ' + p.expr); } return { n: Object.keys(seen).length, bad, open: [...open].join() }; });
ok(fs.n === 12 && !fs.bad.length, `12 formulas, each right answer accepted and every trap told apart (${fs.n}${fs.bad.length ? ': ' + fs.bad.join('; ') : ''})`); ok(fs.open === 'solve', 'the formula skill opens with plain rearrangements');
// after the opening rearrangements the next guided formula is the short one that cancels
{ const k = await pg.evaluate(() => { JetPractice.reset(); const m = document.createElement('div'); document.body.append(m); const out = []; for (let i = 0; i < 12; i++) out.push(JetSkills['c3.derive'].gen(Math.random, { proof: true }).expr); const z = JetPractice.skill('c3.derive'); m.remove(); return { all: out.every(x => x === '2/(1 + k)'), kept: 'recent' in z || Object.keys(z).join() }; }); ok(k.all, `the first guided formula that cancels is the easiest one (${JSON.stringify(k)})`); }
// the one-jet figure: both formulas while there is help, names only once the learner works alone
{ const g = await pg.evaluate(() => { const bad = []; for (const id of ['c3.propulsive', 'c3.size', 'c3.derive']) for (let i = 0; i < 40; i++) for (const solo of [true, false]) { const p = JetSkills[id].gen(Math.random, { solo }), h = JetSkills[id].pic(p); if (!/One jet\./.test(h)) continue; if (/½ṁ\(|ṁ\(V/.test(h) === solo) bad.push(id + solo); } return [...new Set(bad)]; }); ok(!g.length, 'on your own, the one-jet figure shows no formula' + (g.length ? ': ' + g : '')); }
// Vj, Vb, Vc, ṁc, ηp … are drawn with subscripts, and a name for a screen reader never holds markup
{ const s = await pg.evaluate(async () => { document.querySelectorAll('details').forEach(d => { d.open = true; }); await new Promise(r => setTimeout(r, 50)); const w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT), bad = []; while (w.nextNode()) { const n = w.currentNode; if (/V[jbc](?![a-z])|η(?:th|[pot])(?![a-z])/.test(n.data) && !n.parentElement.closest('svg,code,script,style,[data-sym]')) bad.push(n.data.trim().slice(0, 40)); } document.querySelectorAll('details').forEach(d => { d.open = false; }); return { bad, n: document.querySelectorAll('sub.c3sub').length, tag: [...document.querySelectorAll('[aria-label]')].filter(e => /<|&lt;/.test(e.getAttribute('aria-label'))).length, raw: /<\/?su[bp]/.test(document.querySelector('main').innerText) }; }); ok(s.n > 20 && !s.bad.length && !s.tag && !s.raw, `every speed and efficiency has its letter as a subscript (${s.n})` + (s.bad.length ? ': ' + s.bad.slice(0, 5).join(' | ') : '')); }
// `unfinished`: does something with Vj still cancel? Every form a learner could write, typed four ways; each is first shown to be right or, for the last list, equal
{ const FIN = {   // right and finished
    '2*V0/(Vj+V0)': ['2*V0/(Vj+V0)', '2*V0/(V0+Vj)', '2V0/(Vj+V0)', '(2*V0)/(Vj+V0)', '2*(V0/(Vj+V0))', '2/(1+Vj/V0)', '2/(Vj/V0+1)', '2/((Vj+V0)/V0)', 'V0/(0.5*(Vj+V0))', 'V0/(1/2*(Vj+V0))', 'V0/((Vj+V0)/2)', 'V0/(0.5*Vj+0.5*V0)', 'V0/(Vj/2+V0/2)', '1/(0.5*(1+Vj/V0))', '1/(0.5+0.5*Vj/V0)', '1/(1/2+Vj/(2*V0))', '1/((Vj+V0)/(2*V0))', '2*V0*(Vj+V0)^-1', '2*V0*(Vj+V0)^(-1)', '2*(1+Vj/V0)^(-1)', '((Vj+V0)/(2*V0))^-1', '2*V0*1/(Vj+V0)', 'V0*2/(V0+Vj)', '1-(Vj-V0)/(Vj+V0)', '2-2*Vj/(Vj+V0)', '2*(1-Vj/(Vj+V0))', '1-(1-V0/Vj)/(1+V0/Vj)', '1/(1+(Vj-V0)/(2*V0))', '1/(1+0.5*(Vj/V0-1))', 'V0/(V0+(Vj-V0)/2)', 'V0/(V0+0.5*(Vj-V0))', '(V0+V0)/(Vj+V0)', 'V0/(Vj+V0)+V0/(Vj+V0)', 'ηp=2*V0/(Vj+V0)'],
    '(Vj - V0)/(2*V0)': ['(Vj-V0)/(2*V0)', '(Vj-V0)/2/V0', '0.5*(Vj-V0)/V0', '1/2*(Vj-V0)/V0', '(Vj-V0)/V0/2', '((Vj-V0)/V0)/2', '0.5*(Vj/V0-1)', '(Vj/V0-1)/2', 'Vj/(2*V0)-1/2', 'Vj/(2*V0)-0.5', '0.5*Vj/V0-0.5', '-(V0-Vj)/(2*V0)', '(V0-Vj)/(-2*V0)', '(1/(2*V0))*(Vj-V0)', '(Vj-V0)*(2*V0)^-1', '0.5*(Vj-V0)*V0^-1', '(Vj+V0)/(2*V0)-1', '(Vj+V0)/(2*V0) - 1', '(0.5*Vj-0.5*V0)/V0', '(Vj/2-V0/2)/V0', '1/(2*V0/(Vj-V0))', '1/(2*V0/(Vj+V0))-1', '(Vj-V0)/(V0+V0)', '0.5*(Vj-V0)*(1/V0)', 'Vj/(2*V0)-V0/(2*V0)', '1/(2/(1+Vj/V0))-1', '0.5(Vj-V0)/V0'],
    '(Vj - V0)/(Vj + V0)': ['(Vj-V0)/(Vj+V0)', '(Vj-V0)/(V0+Vj)', '(Vj-V0)*(Vj+V0)^-1', '(Vj-V0)*(Vj+V0)^(-1)', '((Vj+V0)/(Vj-V0))^-1', '(1-V0/Vj)/(1+V0/Vj)', '(Vj/V0-1)/(Vj/V0+1)', '1-2*V0/(Vj+V0)', '1-2/(1+Vj/V0)', '1-2*V0*(Vj+V0)^-1', '-(V0-Vj)/(Vj+V0)', '(V0-Vj)/(-Vj-V0)', 'Vj/(Vj+V0)-V0/(Vj+V0)', '1/(1+V0/Vj)-1/(1+Vj/V0)', '1/((Vj+V0)/(Vj-V0))', '1/(1+2*V0/(Vj-V0))', '2*Vj/(Vj+V0)-1', '2/(1+V0/Vj)-1', '1-V0/(0.5*(Vj+V0))', '(Vj-V0)*(1/(Vj+V0))', '(Vj+V0-2*V0)/(Vj+V0)', '((Vj-V0)/V0)/((Vj+V0)/V0)', '(0.5*(Vj-V0))/(0.5*(Vj+V0))'] };
  const UN = {   // right, and something with Vj still cancels
    '2*V0/(Vj+V0)': ['(Vj-V0)*V0/(0.5*(Vj-V0)*(Vj+V0))', '(Vj-V0)*V0/(1/2*(Vj-V0)*(Vj+V0))', '2*(Vj-V0)*V0/((Vj-V0)*(Vj+V0))', '(Vj-V0)*V0/(0.5*(Vj^2-V0^2))', '2*V0*(Vj-V0)/(Vj^2-V0^2)', '2*(Vj*V0-V0^2)/(Vj^2-V0^2)', '(Vj-V0)*V0*(0.5*(Vj-V0)*(Vj+V0))^-1', 'V0/(0.5*(Vj^2-V0^2)/(Vj-V0))', '2*V0*(Vj+V0)/(Vj+V0)^2', '1-(Vj-V0)^2/(Vj^2-V0^2)'],
    '(Vj - V0)/(2*V0)': ['0.5*(Vj-V0)^2/((Vj-V0)*V0)', '1/2*(Vj-V0)^2/((Vj-V0)*V0)', '(Vj-V0)^2/(2*V0*(Vj-V0))', '0.5*(Vj-V0)*(Vj-V0)/((Vj-V0)*V0)', '0.5*(Vj-V0)^2/(Vj*V0-V0^2)', '0.5*(Vj^2-2*Vj*V0+V0^2)/((Vj-V0)*V0)', '0.5*(Vj^2-V0^2)/((Vj-V0)*V0)-1', '(0.5*(Vj-V0)*(Vj+V0)-(Vj-V0)*V0)/((Vj-V0)*V0)', '((Vj-V0)/(Vj+V0))/(2*V0/(Vj+V0))'],
    '(Vj - V0)/(Vj + V0)': ['(Vj-V0)^2/(Vj^2-V0^2)', '(Vj-V0)^2/((Vj-V0)*(Vj+V0))', '0.5*(Vj-V0)^2/(0.5*(Vj^2-V0^2))', '0.5*(Vj-V0)^2/(0.5*(Vj-V0)*(Vj+V0))', '(Vj-V0)*(Vj-V0)/((Vj-V0)*(Vj+V0))', '(Vj^2-V0^2)/(Vj+V0)^2', '(Vj^2-2*Vj*V0+V0^2)/(Vj^2-V0^2)', '1-(Vj-V0)*V0/(0.5*(Vj^2-V0^2))', '(Vj-V0)^2*((Vj-V0)*(Vj+V0))^-1'] };
  const THROUGH = {   // right, unfinished, and let through: only V₀ or a lone Vj cancels, or two fractions wait to be joined
    '2*V0/(Vj+V0)': ['2*V0^2/(V0*(Vj+V0))'], '(Vj - V0)/(2*V0)': ['Vj*(1-V0/Vj)/(2*V0)'], '(Vj - V0)/(Vj + V0)': ['(Vj^2-Vj*V0)/(Vj*(Vj+V0))', '(Vj*V0-V0^2)/(V0*(Vj+V0))'] };
  const r = await pg.evaluate(([F, U, T]) => { const V = { V0: [200, 260], Vj: [300, 650] }, sup = s => s.replace(/\^2/g, '²'), as = s => [s, s.replace(/-/g, '−'), sup(s).replace(/V0/g, 'V₀').replace(/\*/g, ' × ').replace(/\//g, ' ÷ '), s.toLowerCase(), s.toUpperCase().replace(/ΗP/, 'ηp'), s.replace(/Vj/g, 'V_j').replace(/V0/g, 'V_0'), LP.normFormula(s)], out = { fin: 0, un: 0, thr: 0, bad: [] };
    for (const [L, want, k] of [[F, false, 'fin'], [U, true, 'un'], [T, false, 'thr']]) for (const [ex, a] of Object.entries(L)) for (const s of a) { let m = false; try { m = LP.formulaMatch(s, ex, V); } catch (e) { m = e.message; } if (m !== true && m !== 'loose') out.bad.push(`${s}: not the answer (${m})`); out[k]++; for (const t of as(s)) { const g = window.C3Unfinished(t); if (g !== want) out.bad.push(`${t} → ${g}`); } } return out; }, [FIN, UN, THROUGH]);
  ok(!r.bad.length, `unfinished: ${r.fin} finished forms pass, ${r.un} unfinished ones are found, ${r.thr} unfinished ones are let through on purpose, each typed 7 ways` + (r.bad.length ? ` (${r.bad.length}): ` + r.bad.slice(0, 12).join(' ; ') : ''));
  ok(await pg.evaluate(() => ['', '(', 'Vj +', 'm*(Vj-V0)', 'sqrt(Vj)', '5', '2*V0/(Vj+V0', 'V0//Vj'].every(s => window.C3Unfinished(s) === false)), 'unfinished: a text it cannot read is never called unfinished');
  const items = await pg.evaluate(() => { const y = new Set(), n = new Set(); for (let i = 0; i < 400; i++) { const p = JetSkills['c3.derive'].gen(Math.random, { solo: true }); (typeof p.unfinished === 'function' ? y : n).add(p.expr); } return { y: [...y].sort(), n: n.size }; });
  ok(items.y.join() === '(Vj - V0)/(2*V0),(Vj - V0)/(Vj + V0)' && items.n === 10, `unfinished: on two of the 12 formulas (${items.y.join(' ; ')})`);
  /* through the page: Watch step 10 and both Practise formulas. Until the player has the option this is reported as waiting, never as passed */
  const has = /\bunfinished\b/.test(await (await import('node:fs/promises')).readFile(new URL('../../../../../kit/lesson/practice.js', import.meta.url), 'utf8')), c2 = await b.newContext({ viewport: VP }), p2 = await c2.newPage(), res = [];
  const type = async (sel, t) => { await p2.fill(sel, t); await p2.press(sel, 'Enter'); await p2.waitForTimeout(60); };
  await p2.goto(new URL('../watch.html?mute=1', import.meta.url).href); await p2.waitForFunction(() => window.__lesson); await p2.evaluate(() => window.__lesson.go(9)); await p2.waitForTimeout(200);
  const W = '2*V0/(Vj+V0)', free = r => r.note && !r.bad && r.open && !/^Right/.test(r.t), look = () => p2.evaluate(() => { const e = document.querySelector('.ask .fb'), x = document.querySelector('.ask input'); return { t: e.hidden ? '' : e.innerText.trim(), note: e.classList.contains('note'), bad: e.classList.contains('bad'), open: !!x && !x.disabled, sol: !!document.querySelector('.ask [data-t=sol]:not([hidden])') }; });
  for (const [i, t] of UN[W].entries()) { await type('.ask input', t); const r = await look(); res.push([`Watch: ${t}`, free(r) && r.sol === i >= 2, r]); }
  await type('.ask input', FIN[W][0]); { const r = await look(); res.push([`Watch, then ${FIN[W][0]}`, /^Right/.test(r.t), r]); }
  for (const ex of ['(Vj - V0)/(2*V0)', '(Vj - V0)/(Vj + V0)']) { const put = async () => { await p2.goto(page); await p2.evaluate(() => { sessionStorage.clear(); localStorage.clear(); localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, skills: { 'c3.derive': { stage: 2, streak: 0, right: 2, tries: 2, mastered: false, box: -1, due: 0, seen: ['m:solve', 'm:sub', 'm:eff'] } }, done: {} })); }); await p2.goto('about:blank'); await p2.goto(page); await p2.evaluate(ex => { const s = JetSkills['c3.derive'], g = s.gen; s.gen = (r, o) => { let p; for (let i = 0; i < 4000 && !(p && p.expr === ex); i++) p = g(r, { ...o, solo: true }); return p; }; const m = document.querySelector('#practise .mount'); m.innerHTML = ''; JetPractice.ladder(m, ['c3.derive']); }, ex); await p2.waitForTimeout(150); };
    const box = '#practise form.final input', see = () => p2.evaluate(() => { const v = e => e && e.getClientRects().length > 0, e = [...document.querySelectorAll('#practise .item .fb')].filter(v).pop(), x = document.querySelector('#practise form.final input'), s = JetPractice.skill('c3.derive'); return { t: e ? e.innerText.trim() : '', note: !!e && e.classList.contains('note'), bad: !!e && e.classList.contains('bad'), open: !!x && !x.disabled, sol: v(document.querySelector('#practise [data-t=sol]')), n: [s.tries || 0, s.streak || 0].join() }; });
    await put(); const n0 = (await see()).n;
    for (const [i, t] of UN[ex].entries()) { await type(box, t); const r = await see(); res.push([`Practise: ${t}`, free(r) && r.n === n0 && r.sol === i >= 2, r]); }
    await type(box, FIN[ex][0]); { const r = await see(); res.push([`Practise, then ${FIN[ex][0]}, a clean first try`, /^Right/.test(r.t) && r.n.split(',')[1] === '1', r]); }
    for (const t of FIN[ex].slice(1, 6)) { await put(); await type(box, t); const r = await see(); res.push([`Practise: ${t}`, /^Right/.test(r.t), r]); } }
  const no = res.filter(x => !x[1]).map(x => `${x[0]} → ${JSON.stringify(x[2]).slice(0, 200)}`);
  if (has) ok(!no.length, `unfinished on the page: ${res.length} answers typed; each unfinished one gets a free note, the third offers the worked solution, and a finished one is right` + (no.length ? ` (${no.length}): ` + no.slice(0, 4).join(' ; ') : '')); else console.log('WAIT unfinished on the page: waiting for the player option'); await c2.close(); }
// every reply in Do opens with its start in view (test/replies.mjs), and the end card's two buttons stand apart
{ const r = await replies(b, page); ok(!r.bad.length, `Do: the start of each reply is in view, ${r.n} replies at six sizes` + (r.bad.length ? ` (${r.bad.length}): ` + r.bad.slice(0, 6).join(' ; ') : '')); ok(r.gap >= 6, `Do: the two buttons at the end are ${r.gap.toFixed(1)} px apart`); }
// every taught route is accepted and every trap refused, in every variant (test/routes.mjs)
const rt = await pg.evaluate(routes, 2000); console.log(`     ${rt.problems} problems in ${rt.variants} variants: ${rt.routes} routes typed (${rt.three} from 3-figure values, ${rt.told} of them told to keep 4, ${rt.held} not told, want few: a free note comes first; ${rt.close} boxes get the free close note), ${rt.steps} guided boxes, ${rt.traps} traps, ${rt.raw} problems as generated`);
ok(rt.variants === 38 && rt.exam === 2000, 'every variant was drawn'); ok(!rt.bad.length, 'every taught route is accepted and every trap refused' + (rt.bad.length ? ` (${rt.bad.length}): ` + rt.bad.join('; ') : ''));
// the keep-4 message only takes the place of a plain miss: judged by the page's own marking, with and without it (test/marking.mjs)
{ const m = marking(100); ok(Object.keys(m.variants).length === 38 && m.became > 1000 && !m.other && !m.lost && !m.blamed && !m.boxBad, `the keep-4 message: ${m.typed} typed values in ${m.problems} problems, ${m.became} plain misses became the message, ${m.other} other changes, want 0; 3-figure working told of a slip it did not make: ${m.blamed}, want 0; guided-box misses not told why: ${m.boxBad} of ${m.boxes}, want 0`); }

// two-jet problems, worked again as the sum of the two wakes; the verdict keeps its right answer in any order; unneeded numbers are there
const tw = await pg.evaluate(() => { const S = JetSkills['c3.propulsive']; let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, n = { two: 0, bad: 0, j: 0, jBad: 0, extra: 0 };
  for (let i = 0; i < 900; i++) { const p = S.gen(r, { solo: true }), g = p.givens.map(x => x[1]); if (p.m === 'two') { n.two++; const [v, mc, jc, mb, jb] = g, T = (mc * (jc - v) + mb * (jb - v)) * v, W = (mc * (jc - v) ** 2 + mb * (jb - v) ** 2) / 2; if (Math.abs(100 * T / (T + W) / p.ans - 1) > 1e-6) n.bad++; }
    if (p.judge) { n.j++; if (p.judge.choices[p.judge.ans] !== 'It falls') n.jBad++; } if (p.m === 'eta' && g.length === 3) n.extra++; } return n; });
ok(tw.two > 50 && !tw.bad, `two-jet problems: ${tw.two} checked against the wakes, ${tw.bad} wrong`); ok(tw.j > 50 && !tw.jBad, 'the verdict question keeps its right answer in any order'); ok(tw.extra > 100, 'most one-jet problems carry a flow nobody needs');
await pg.evaluate(() => { document.querySelector('#reset').click(); }); await pg.focus('#reset'); await pg.locator('#reset').blur(); ok(/^Reset/.test(await pg.innerText('#reset')), 'leaving the reset button disarms it');

// every formula types with the keys on the shared box (letters come from the keyboard): V0 is read as V₀
const fm = await pg.evaluate(() => ({ sub: LP.formulaMatch('2*V₀/(Vj + V₀)', '2*V0/(Vj+V0)', { V0: [200, 260], Vj: [300, 650] }), small: LP.formulaMatch('2 × v0 ÷ (vj + v0)', '2*V0/(Vj+V0)', { V0: [200, 260], Vj: [300, 650] }), other: LP.formulaMatch('2/(1 + Vj/V0)', '2*V0/(Vj+V0)', { V0: [200, 260], Vj: [300, 650] }) }));
ok(!!fm.sub && !!fm.small && !!fm.other, 'V₀, v0 and the textbook form are all accepted');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/c3-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
