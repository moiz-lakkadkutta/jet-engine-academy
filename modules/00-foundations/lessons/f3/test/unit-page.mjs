// The f3 unit page: outcomes, textbook chapters, the key, the learner's results and the one-sensor design task.
//   node modules/00-foundations/lessons/f3/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit f3)
// Loads the page by file URL (no server). The lessons gate passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS.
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
await pg.fill('#do form.predict input', '90°'); await pg.click('#do form.predict button'); ok(await pg.locator('#do .model').isVisible() && /90°/.test(await pg.innerText('#do .fbp')), 'a prediction of 90° opens the model');
const scan = await pg.evaluate(() => { const r = document.querySelector('#dsl'), out = []; for (let v = +r.min; v <= +r.max; v++) { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); const svg = document.querySelector('#do .dpic svg'), a = v * Math.PI / 180, x = 6 * Math.cos(a) + 2 * Math.sin(a), y = 2 * Math.cos(a) + 3 * Math.sin(a);
  out.push({ v, ok: document.querySelector('#do .live').textContent.startsWith('✓'), size: +document.querySelector('#do .dread strong').textContent, want: Math.sqrt(x * x + y * y), nan: /NaN|undefined/.test(svg.outerHTML + document.querySelector('#do .dread').textContent), inside: [...svg.querySelectorAll('text')].every(t => { const b = t.getBBox(); return b.x >= -1 && b.x + b.width <= 441; }) }); } return out; });
ok(scan.length === 180 && scan.every(x => Math.abs(x.size - x.want) <= 0.0051 && !x.nan && x.inside), `Do: the movement is right and drawn inside the picture at all ${scan.length} angles`);
ok(scan.filter(x => x.ok).map(x => x.v).join() === '26,27', `Do: the model shows ✓ only at the softest angles: ${scan.filter(x => x.ok).map(x => x.v)}`);
const answer = async v => { await pg.fill('#do form.final input', String(v)); await pg.click('#do form.final button'); return pg.innerText('#do .fb'); };
ok(/Not yet.*stiffest direction/.test(await answer(117)), 'the other favourite direction is named as the stiffest');
ok(/Not yet.*21\.8|Not yet.*33\.7|Not yet.*away from the push/.test(await answer(90)), 'straight down: says how far the movement is from the push');
ok(/measure from straight down/.test(await answer(63)), '63°, measured from straight down, is named'); ok(/^✗ Not yet. At −27° the push points across and up/.test(await answer(-27)), '−27° is named as across and up'); { const t = await answer(153); ok(/Not yet. At 153° the push points back and down/.test(t) && !/across and up/.test(t), '153° is named as back and down: ' + t); }
ok(/So close/.test(await answer(30)), '30° is called close'); ok(/Not yet/.test(await answer(45)), '45°, the Watch’s answer, is not the answer here');
await pg.evaluate(() => { window.__fresh = document.querySelector('#do .mount').innerHTML.length; });
ok(/^✓ Right: 27°.*other way/s.test(await answer(207)), '207°, the same line pushed the other way, passes');
await pg.click('#do .whyq button[data-k="0"]'); ok(/Not that one/.test(await pg.innerText('#do .fbw')), 'explain: a wrong reason is answered');
await pg.click('#do .whyq button[data-k="1"]'); ok(await pg.evaluate(() => JetPractice.state().done['f3.design'] === true), 'design task recorded as passed'); ok((await pg.innerText('#parts')).includes('passed'), 'the parts list shows Do passed');
for (const v of ['27', '26', '26.6', '26.57°', '206.6']) { await pg.reload(); await pg.click('#do .mount button'); await pg.fill('#do form.predict input', '45'); await pg.click('#do form.predict button'); ok(/^✓ Right/.test(await answer(v)), `${v} passes`); }
const wide = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(wide <= 0, `the page is not wider than the screen at ${VP.width} px (${wide})`);
await pg.goto(page + '#key'); ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/f3-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close(); console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
