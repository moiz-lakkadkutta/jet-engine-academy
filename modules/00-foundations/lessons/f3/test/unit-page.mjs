// The f3 unit page: outcomes, textbook chapters, the key, the learner's results and the one-sensor design task.
//   node modules/00-foundations/lessons/f3/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit f3)
// Loads the page by file URL (no server). The lessons gate passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS.
import { byHand, sums } from './do.mjs';
import { readFileSync } from 'node:fs';
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const page = new URL('../index.html', import.meta.url).href;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const b = await chromium.launch(), cx = await b.newContext({ viewport: VP });
await cx.route(u => !u.href.startsWith('file:'), r => /fonts\.(googleapis|gstatic)/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/css', body: '' }) : r.abort());
const pg = await cx.newPage(), errs = [];
pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await pg.goto(page);
ok(await pg.locator('#parts li').count() === 4, 'the parts list is drawn');
ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.locator('#outcomes ol > li').count() === 7 && await pg.locator('#outcomes table').count() === 2, '7 outcomes, textbook and notation tables');
ok(await pg.locator('#key dl dt').count() > 10, 'the key lists symbols');
ok(!/placeholder/i.test(await pg.evaluate(() => document.querySelector('main').textContent)), 'no placeholder text');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
ok(await pg.getAttribute('#watch a.btn', 'href') === 'watch.html', 'the Watch button opens watch.html');
ok(/50 µm down, and also 20 µm across/.test(await pg.textContent('#lede')), 'the hook line carries the computed movement');
// every skill the page names is loaded: a missing one stops the Review after the question before it
const named = [...(await pg.content()).matchAll(/(?:PRE|SKILLS) = \[([^\]]*)\]/g)].flatMap(m => m[1].match(/[a-z]\d\.\w+/g));
ok(named.length === 9 && !(await pg.evaluate(ids => ids.filter(id => !JetSkills[id]), named)).length, `all ${named.length} skills named on the page are loaded`);
// Practise: the worked example does not count; the guided one, clean, does
const type = async () => { const p = await pg.evaluate(() => ({ ans: window.__practice.P.ans })); await pg.locator('#practise .mount input:not(:disabled)').last().fill(String(+p.ans.toPrecision(5))); await pg.locator('#practise .mount button:has-text("Check")').last().click(); };
await pg.click('#practise .mount button'); await type();
let s = await pg.evaluate(() => JetPractice.skill('f3.add')); ok(s.tries === 1 && !s.counted, `worked example: 1 answer, not counted ${JSON.stringify({ tries: s.tries, counted: s.counted })}`);
await pg.click('#practise button:has-text("Next")'); await type();
s = await pg.evaluate(() => JetPractice.skill('f3.add')); ok(s.tries === 2 && s.counted === 1 && s.clean === 1, `guided clean answer counted ${JSON.stringify({ tries: s.tries, counted: s.counted, clean: s.clean })}`);
// the design task: predict, the live model over its whole range, wrong and right answers, the reason
await pg.click('#do .mount button'); await pg.fill('#do form.predict input', 'down'); await pg.click('#do form.predict button');
ok(await pg.locator('#do .model').isHidden(), 'words are not a prediction: the model stays closed');
{ const s = await pg.locator('#do .dpic.before svg').getAttribute('aria-label'); ok(/Which angle is best/.test(s) && !/2[67]/.test(await pg.innerHTML('#do .dpic.before').then(h => h.replace(/<[^>]+>/g, ''))), 'before the prediction the Do shows its own picture, without the answer'); }
ok(!/1, 1|45°/.test(await pg.innerText('#do .mount')) && await pg.locator('#do .tools .tool').count() === 2, 'before the prediction: a scratch pad and a calculator, and no hint that steers it');
await pg.fill('#do form.predict input', '90°'); await pg.click('#do form.predict button'); ok(await pg.locator('#dh0').isVisible() && await pg.locator('#do .model').isHidden() && /90°/.test(await pg.innerText('#do .fbp')), 'a prediction of 90° opens the hand-worked values, and the model stays closed');
// by hand: every named slip gets its own message, nothing wrong goes on, and the model opens only after the last step
{ const H = await pg.evaluate(() => F3DO.HAND.map(h => ({ ...h, hints: (h.hints || []).length }))), fb = i => pg.innerText(`#dhf${i}`), type = async (i, x) => { await pg.fill(`#dh${i}`, String(x)); await pg.press(`#dh${i}`, 'Enter'); }, plain = t => t.replace(/<[^>]+>/g, ''), shut = async i => await pg.locator(`#dhf${i + 1}`).count() === 0 && await pg.locator('#do .model').isHidden();
  ok(H.map(h => h.v.toFixed(1)).join() === '8.0,5.0,0.3,6.6,9.7,0.5,2.0,26.6', `the steps by hand: ${H.map(h => h.v.toFixed(1))}`);
  for (const [i, h] of H.entries()) { let named = 0;
    /* the learner's first s: any push from 0.1 to below 1 will do, and nothing else goes on; no number is called wrong */
    if (h.choose) { for (const [x, w] of [['1', /steps 1 and 2.*below 1/s], ['1.5', /below 1/], ['0.05', /hardly any push down/], ['0', /must point down too/], ['-2', /must point down too/]]) { await type(i, x); const t = await fb(i); ok(w.test(t) && /Not counted as wrong/.test(t) && await shut(i), `step ${i + 1}: first s = ${x}: ${t.slice(0, 90)}`); }
      await type(i, ''); ok(/Type a number first/.test(await fb(i)), `step ${i + 1}: an empty box is not counted`); await pg.click(`#do .hv:has(#dh${i}) .show`); ok(/s = 0\.3\./.test(await fb(i)) && await shut(i), `step ${i + 1}: an example on request`);
      ok(!/6\.6|9\.67/.test(await pg.innerText('#do .hand')), 'the page works out no factor of the learner’s first push'); await type(i, '0.3'); ok(/^Your push: \[1, 0\.3\]/.test(await fb(i)) && await pg.inputValue(`#dh${i}`) === '0.3', `step ${i + 1}: 0.3 is taken`); continue; }
    /* the learner's own search: every try is answered with its own two factors and the way to go, no try is called a mistake, and none but the right one goes on */
    if (h.search) { const K = x => [6 + 2 * x, (2 + 3 * x) / x], tried = [0.3, 0.6, 0.45, 0.9, 1.5, 0.05]; for (const x of tried.slice(1)) { await type(i, x); const t = await fb(i), [a, d] = K(x), nums = [...t.replace(/−/g, '-').matchAll(/= (-?\d+(?:\.\d+)?)/g)].map(m => +m[1]), right = Math.abs(nums[1] - a) < 0.006 && Math.abs(nums[2] - d) < 0.006 && (a > d ? /Across is bigger, so push down less/ : /Down is bigger, so push down more/).test(t);
        ok(right && !sums(t)[1].length && sums(t)[0] === 2 && /^Not equal yet/.test(t) && !await pg.evaluate(i => document.querySelector(`#dhf${i}`).classList.contains('bad'), i) && await shut(i), `step ${i + 1}: s = ${x} is answered: ${t.slice(0, 160)}`); await pg.keyboard.press('Enter'); }
      { const L = await pg.locator('#do .tries li').allInnerTexts(); ok(L.length === tried.length && /^s = 0\.3: 6\.6 across, 9\.67 down/.test(L[0]), `step ${i + 1}: the first s and ${tried.length - 1} more tries are listed once each: ${L[0]}`); }
      for (const [x, w] of [['0', /s = 0 .*this push is turned/s], ['-2', /not turned either.*other direction/s], ['-1', /pushes up/]]) { await type(i, x); ok(w.test(await fb(i)) && await shut(i), `step ${i + 1}: s = ${x}: ${(await fb(i)).slice(0, 90)}`); }
      await type(i, ''); ok(/Type a number first/.test(await fb(i)), `step ${i + 1}: an empty box is not counted`); await pg.click(`#do .hv:has(#dh${i}) .show`); ok(/This is how.*equal at s = 0\.5\./s.test(await fb(i)) && await shut(i), `step ${i + 1}: shown on request`); await type(i, '0.5'); ok(/^Right/.test(await fb(i)) && await pg.inputValue(`#dh${i}`) === '0.5', `step ${i + 1}: 0.5 is right`); continue; }
    for (const [t, m] of h.traps) { ok(Math.abs(t - h.v) > h.tol, `step ${i + 1}: the slip ${t} is far from ${h.v}`); await type(i, +t.toPrecision(5)); const said = await fb(i); if (said.includes(plain(m))) named++; else console.log('     ' + t + ': ' + said); }
    ok(named === h.traps.length && await shut(i), `step ${i + 1}: ${named} of ${h.traps.length} slips named, and none goes on`);
    await type(i, ''); ok(/Type a number first.*Not counted/s.test(await fb(i)), `step ${i + 1}: an empty box is not counted`); await type(i, h.unit === '°' ? '26 µm' : '7 kg'); ok(/answer is in/.test(await fb(i)), `step ${i + 1}: another unit is named: ${await fb(i)}`);
    await type(i, '3*4'); ok(/not the calculation/.test(await fb(i)), `step ${i + 1}: a calculation is not counted`);
    ok(await pg.locator(`#do .hv:has(#dh${i}) .show`).isVisible(), `step ${i + 1}: after two misses it can be shown`);
    for (let k = 0; k < h.hints; k++) await pg.click(`#do .hv:has(#dh${i}) [data-h]`); ok(await pg.locator(`#do .hv:has(#dh${i}) .hints li`).count() === h.hints, `step ${i + 1}: ${h.hints} hints`);
    if (i === 1) { await pg.click('#do .hv:has(#dh1) .show'); ok(/This is how.*= 5 µm\/kN.*Type the result/s.test(await fb(1)) && await pg.inputValue('#dh1') === '' && await shut(1), 'step 2: the working is shown on request, and the learner types its result'); }
    await type(i, h.unit === '°' ? '26.6°' : `${h.v} ${h.unit}`); ok(/^Right/.test(await fb(i)), `step ${i + 1}: ${h.v} ${h.unit} is right: ${(await fb(i)).slice(0, 60)}`); }
  // every text of these steps is in copy.md, and every printed sum adds up from the numbers on screen
  const texts = H.flatMap(h => [h.lead, h.lab && `${h.lab} ${h.unit}`.trim(), h.how, h.then, ...(h.traps || []).map(t => t[1])]).concat(await pg.evaluate(() => F3DO.HAND.flatMap(h => h.hints || []))).filter(Boolean), copy = readFileSync(new URL('../copy.md', import.meta.url), 'utf8'), gone = texts.filter(t => !copy.includes(`| ${plain(t)} |`)); ok(!gone.length, `all ${texts.length} texts of the steps are in copy.md: ${gone.slice(0, 3).join(' / ')}`);
  const all = [...texts, await pg.evaluate(() => F3DO.SOLVED)].map(sums), n = all.reduce((a, x) => a + x[0], 0), bad = all.flatMap(x => x[1]); ok(n >= 15 && !bad.length, `the Do's ${n} printed sums add up from the numbers on screen: ${bad.join('; ')}`); }
/* other first tries: the values follow the learner's own s, and a first s of 0.5 is the answer, so nothing is left to search */
for (const x of [0.5, 0.6, 0.123, 0.9]) { const q = await pg.context().newPage(); await q.goto(pg.url()); await q.evaluate(() => { document.querySelector('#do .mount button')?.click(); }); await q.fill('#do form.predict input', '90'); await q.press('#do form.predict input', 'Enter'); const put = async (i, v) => { await q.fill(`#dh${i}`, String(v)); await q.press(`#dh${i}`, 'Enter'); }; await put(0, 8); await put(1, 5); await put(2, x);
  let slip = ''; if (x !== 0.5) { await put(3, +((2 + 3 * x) / x).toPrecision(3)); slip = await q.innerText('#dhf3'); } await put(3, +(6 + 2 * x).toPrecision(3)); await put(4, +(2 + 3 * x).toPrecision(3)); const moved = await q.innerText('#dhf4'); await put(4, +((2 + 3 * x) / x).toPrecision(3)); const said = await q.innerText('#dhf4');
  ok((x === 0.5 || /factor down: the second row/.test(slip)) && /movement down. Divide it/.test(moved) && sums(said)[0] === 1 && !sums(said)[1].length && (x === 0.5 ? /You found it/ : x < 0.5 ? /push down more/ : /push down less/).test(said) && await q.locator('#dh5').count() === (x === 0.5 ? 0 : 1) && await q.locator('#dh6').count() === (x === 0.5 ? 1 : 0), `first s = ${x}: both factors are the learner's to find, then ${said.slice(0, 200)}`); await q.close(); }
ok(await pg.locator('#do .model').isVisible() && await pg.locator('#do .dpic.before').count() === 0, 'after the last hand-worked value the model opens');
{ await pg.click('#do .tools [data-t="calc"]'); await pg.fill('#do .calc input', 'tan⁻¹(1/2)'); await pg.press('#do .calc input', 'Enter'); ok(/26\.56505/.test(await pg.innerText('#do .calc .out')), 'the calculator works in the Do'); await pg.click('#do .calc [data-use]'); ok(/^26\.56/.test(await pg.inputValue('#dans')), 'its result goes into the box in use'); await pg.click('#do .tools [data-t="calc"]'); }
const scan = await pg.evaluate(() => { const r = document.querySelector('#dsl'), out = []; for (let v = +r.min; v <= +r.max; v++) { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); const svg = document.querySelector('#do .dpic svg'), a = v * Math.PI / 180, x = 6 * Math.cos(a) + 2 * Math.sin(a), y = 2 * Math.cos(a) + 3 * Math.sin(a);
  out.push({ v, ok: document.querySelector('#do .live').textContent.startsWith('✓'), size: +document.querySelector('#do .dread strong').textContent, want: Math.sqrt(x * x + y * y), nan: /NaN|undefined/.test(svg.outerHTML + document.querySelector('#do .dread').textContent), inside: [...svg.querySelectorAll('text')].every(t => { const b = t.getBBox(); return b.x >= -1 && b.x + b.width <= 441; }) }); } return out; });
ok(scan.length === 180 && scan.every(x => Math.abs(x.size - x.want) <= 0.0051 && !x.nan && x.inside), `Do: the movement is right and drawn inside the picture at all ${scan.length} angles`);
ok(scan.filter(x => x.ok).map(x => x.v).join() === '26,27', `Do: the model shows ✓ only at the softest angles: ${scan.filter(x => x.ok).map(x => x.v)}`);
/* the box is the kit's, and no sign is typed into the text. This page is not built, so it lacks the style that draws ✓ or ✗: phones.mjs looks at the drawn sign on the built page */
const boxed = (pg, sel, kind) => pg.evaluate(([sel, kind]) => { const e = document.querySelector(sel); return [e.matches(`.fb.${kind}`) ? '' : `its class is "${e.className}"`, /[✓✗≈]/.test(e.textContent.trim()[0]) ? 'a sign is typed into the text' : ''].filter(Boolean); }, [sel, kind]);
const answer = async v => { await pg.fill('#do form.final input', String(v)); await pg.click('#do form.final button'); return pg.innerText('#dfb'); };
ok(/Not yet.*stiffest direction/.test(await answer(117)), 'the other favourite direction is named as the stiffest');
ok(/Not yet.*21\.8|Not yet.*33\.7|Not yet.*away from the push/.test(await answer(90)), 'straight down: says how far the movement is from the push');
ok(/measure from straight down/.test(await answer(63)), '63°, measured from straight down, is named'); ok(/^Not yet. At −27° the push points across and up/.test(await answer(-27)), '−27° is named as across and up'); { const b = await boxed(pg, '#dfb', 'bad'); ok(!b.length, `a wrong angle: the box for a wrong answer: ${b}`); } { const t = await answer(153); ok(/Not yet. At 153° the push points back and down/.test(t) && !/across and up/.test(t), '153° is named as back and down: ' + t); }
ok(/So close/.test(await answer(30)), '30° is called close'); ok(/Not yet/.test(await answer(45)), '45°, the Watch’s answer, is not the answer here');
await pg.evaluate(() => { window.__fresh = document.querySelector('#do .mount').innerHTML.length; });
ok(/^Right: 27°.*other way/s.test(await answer(207)), '207°, the same line pushed the other way, passes'); { const b = await boxed(pg, '#dfb', 'ok'); ok(!b.length, `a right angle: the box for a right answer: ${b}`); }
await pg.click('#do .whyq button[data-k="0"]'); ok(/Not that one/.test(await pg.innerText('#do .fbw')), 'explain: a wrong reason is answered');
await pg.click('#do .whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['f3.design'] === true), 'design task recorded as passed'); { const s = await pg.innerText('#do .solution'); ok(/Worked solution/.test(s) && /27° to the nearest degree/.test(s) && /Does it make sense/.test(s), 'a worked solution with a sense check follows'); } ok((await pg.innerText('#parts')).includes('passed'), 'the parts list shows Do passed');
for (const v of ['27', '26', '26.6', '26.57°', '206.6']) { await pg.reload(); ok(/passed ✓/.test(await pg.innerText('#do .mount button')) && (await pg.innerText('#parts')).includes('passed'), 'the saved pass loads'); await pg.click('#do .mount button'); await pg.fill('#do form.predict input', '45'); await pg.click('#do form.predict button'); await byHand(pg); { const t = await answer(v), b = await boxed(pg, '#dfb', 'ok'); ok(/^Right/.test(t) && !b.length, `${v} passes: ${b}`); } }
const wide = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(wide <= 0, `the page is not wider than the screen at ${VP.width} px (${wide})`);
await pg.goto(page + '#key'); ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/f3-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close(); console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
