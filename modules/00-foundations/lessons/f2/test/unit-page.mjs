// The f2 unit page: outcomes, textbook chapters, notation, the learner's results and the turn-back design task.
//   node modules/00-foundations/lessons/f2/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit f2)
// Loads the page by file URL (no server). The lessons gate passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS.
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs'; import { handWork } from './serve.mjs';
const page = new URL('../index.html', import.meta.url).href;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const b = await chromium.launch(), cx = await b.newContext({ viewport: VP });
await cx.route(u => !u.href.startsWith('file:'), r => /fonts\.(googleapis|gstatic)/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/css', body: '' }) : r.abort());
const pg = await cx.newPage(), errs = [];
pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await pg.goto(page);
const n = (t, re) => +t.match(re)[1].replace(/,/g, '');

// the page's frame: parts, outcomes (closed), the key, no results before any answer
ok(await pg.locator('#parts li').count() === 4, 'the parts list is drawn');
ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
ok(await pg.locator('#outcomes ol > li').count() === 7 && await pg.locator('#outcomes table').count() === 2, '7 outcomes, textbook and notation tables');
ok(await pg.locator('#key dl dt').count() > 10, 'the key lists symbols');
ok(!/placeholder/i.test(await pg.evaluate(() => document.querySelector('main').textContent)), 'no placeholder text');
ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
ok(await pg.getAttribute('#watch a.btn', 'href') === 'watch.html', 'the Watch button opens watch.html');
ok(/20,200/.test(await pg.textContent('#lede')), 'the hook line carries the computed fuel');

// every skill the page names is loaded: a missing one stops the Review after the question before it
const named = [...(await pg.content()).matchAll(/(?:PRE|SKILLS) = \[([^\]]*)\]/g)].flatMap(m => m[1].match(/[a-z]\d\.\w+/g));
ok(named.length === 9 && !(await pg.evaluate(ids => ids.filter(id => !JetSkills[id]), named)).length, `all ${named.length} skills named on the page are loaded`);

// Practise: the worked example does not count; the guided one, clean, does
const rate = async () => { const t = await pg.innerText('#practise .mount'), M1 = n(t, /reads ([\d,.]+) kg/), t1 = n(t, /kg at (\d+) min/), M2 = n(t, /min and ([\d,.]+) kg/), t2 = n(t, /and [\d,.]+ kg at (\d+) min/); return [M1 - M2, (t2 - t1) * 60, (M1 - M2) / ((t2 - t1) * 60)]; };
await pg.click('#practise .mount button');
await pg.locator('#practise .mount input').last().fill((await rate())[2].toPrecision(4)); await pg.locator('#practise button:has-text("Check")').last().click();
let s = await pg.evaluate(() => JetPractice.skill('f2.rate'));
ok(s.tries === 1 && !s.counted, `worked example: 1 answer, not counted ${JSON.stringify(s)}`);
await pg.click('#practise button:has-text("Next")');
{ const v = await rate(), ins = pg.locator('#practise .mount input'), k = await ins.count(); for (const x of v.slice(v.length - k)) { await ins.first().fill(String(+x.toPrecision(5))); await pg.locator('#practise .mount button:has-text("Check")').first().click(); } }
s = await pg.evaluate(() => JetPractice.skill('f2.rate'));
ok(s.tries === 2 && s.counted === 1 && s.clean === 1, `guided clean answer counted ${JSON.stringify({ tries: s.tries, counted: s.counted, clean: s.clean })}`);

// the design task: predict, the live model over its whole range, wrong and right answers, the reason
await pg.click('#do .mount button');
await pg.fill('#do form.predict input', 'half'); await pg.click('#do form.predict button');
ok(await pg.locator('#do .model').isHidden(), 'words are not a prediction: the model stays closed');
await pg.fill('#do form.predict input', '4'); await pg.click('#do form.predict button'); ok(/climb is not over yet/.test(await pg.innerText('#do .fbp')) && await pg.locator('#dpred').isEnabled() && await pg.locator('#do .hand form').count() === 0, 'a prediction of 4 gets a reminder and is not saved');
await pg.fill('#do form.predict input', '4 h'); await pg.click('#do form.predict button');
ok(await pg.locator('#do .model').isHidden() && /240 min/.test(await pg.innerText('#do .fbp')) && await pg.locator('#do .hand form').count() === 1, 'a prediction of 4 h is read as 240 min; the model stays closed and the first hand step opens');
// the hand steps: a slip is named, the next step waits, a second miss offers the step worked, and only the sixth right value opens the model
const H = await pg.evaluate(() => ({ ...F2.H, still: F2.kgkm })), hand = async (i, v) => { await pg.fill(`#dhand${i}`, String(v)); await pg.press(`#dhand${i}`, 'Enter'); return pg.innerText(`#dhand${i}f`); }, open = () => pg.locator('#do .hand form').count(), slipOf = async (i, list) => { for (const [v, re] of list) { const t = await hand(i, v); if (!/^Not yet/.test(t) || !re.test(t)) return `${v}: ${t}`; } return ''; };
const slips = async (i, list) => { const bad = await slipOf(i, list); ok(!bad && await open() === i + 1, `hand step ${i + 1}: ${list.length} slips are named, and the next step waits${bad ? ': ' + bad : ''}`); };
{ const given = (await pg.innerText('#do .item')).replace(/,/g, ''); ok(!/\b(2049|1740|309|0\.6153|2\.347|2\.900?|15897|214)\b/.test(given), 'the task gives neither the climb burn nor the cruise flow'); }
await slips(0, [[1740, /climb alone/], [309, /take-off alone/], [2709, /first flow all the way/], [3789, /Halve the sum/], [3400, /take-off flow all the way/], [2223, /counts from take-off/], [18151, /fuel left/]]);
ok(await pg.getAttribute('#dhand0', 'aria-invalid') === 'true' && await pg.locator('#do .hand .show').isVisible(), 'the second miss offers the step'); await pg.click('#do .hand .show'); ok(/^Worked: .*= 2,049 kg/.test(await pg.innerText('#dhand0f')) && await open() === 1, 'hand step 1: shown worked, but still to be typed');
ok(/^Right.*2,049 kg/.test(await hand(0, '2049 kg')) && await open() === 2 && await pg.locator('#dhand0').isDisabled(), 'hand step 1: right, with its unit typed, opens step 2');
await slips(1, [[2215, /in kilograms/], [36.92, /each second|per minute/], [1.625, /Wrong way up/], [0.4307, /one reading/], [0.3692, /between the readings/]]); { const p = () => pg.evaluate(() => { const s = document.querySelector('#do .dpic svg'); return `${s.textContent} ${s.getAttribute('aria-label')}`; }), was = await p(); await hand(1, 0.6153); const now = await p();
  ok(/cruise: \?/.test(was) && !/0\.6153/.test(was) && /cruise: 0\.6153/.test(now) && /0\.6153 kg\/s in cruise/.test(now) && !/cruise: \?/.test(now), 'the picture shows the cruise flow once hand step 2 is solved, not before'); }
await slips(2, [[H.kmHome, /speed home/], [H.still.toFixed(3), /no wind/], [(H.kmOut / 1000).toPrecision(4), /one metre/], [(H.Vout / H.W).toFixed(1), /metres for each kilogram/]]);
ok(/Not yet|kg\/km/.test(await hand(2, '2.347 kg/m')) && await open() === 3, 'hand step 3: the right number with a wrong unit does not pass'); await hand(2, H.kmOut);
await slips(3, [[H.kmOut, /way out again/]]); await hand(3, H.kmHome);
await slips(4, [[17397, /left out the reserve/], [16651, /left out the last 260 km/], [18151, /left at minute 22/], [16041, /coming home/], [15287, /paid for already/], [17946, /burned by minute 22 too/]]); await hand(4, 15897);
await slips(5, [[192.6, /Add the first 22 min/], [452.5, /only for the way out/], [260, /speed going out/], [237.3, /shares the fuel equally/], [3030, /distance, in kilometres/], [215, /One minute too late: round down/], [213, /too early/]]);
ok(await pg.locator('#do .model').isHidden(), 'the model is still closed'); ok(/^Right.*last whole minute is 214/.test(await hand(5, '3:34')) && await pg.locator('#do .model').isVisible() && await pg.locator('#do .solved').isHidden(), 'the sixth right value, typed as 3:34, opens the model; the worked solution waits');
const scan = await pg.evaluate(() => { const r = document.querySelector('#dsl'), out = []; for (let v = +r.min; v <= +r.max; v++) { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true }));
  const c = [...document.querySelectorAll('#do .dread .rd')], svg = document.querySelector('#do .dpic svg'), land = F2.trip(v).land;
  out.push({ v, ok: c.at(-1).classList.contains('ok'), want: land >= F2.A.RES, dry: /dry/.test(svg.textContent) === (land < 0), nan: /NaN|undefined/.test(svg.outerHTML + document.querySelector('#do .dread').textContent),
    inside: [...svg.querySelectorAll('text')].every(t => { const b = t.getBBox(); return b.x >= -1 && b.x + b.width <= 441; }) }); } return out; });
{ const hs = await pg.evaluate(() => { const r = document.querySelector('#dsl'), was = r.value, o = document.querySelector('#do output'), h = new Set(); for (let v = +r.min; v <= +r.max; v++) { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); h.add(Math.round(o.getBoundingClientRect().height)); } r.value = was; r.dispatchEvent(new Event('input', { bubbles: true })); return [...h]; }); ok(hs.length === 1, `Do: the slider's minute keeps one height, so the slider stays under the finger: ${hs}`); }
ok(scan.length === 241 && scan.every(x => x.ok === x.want && x.dry && !x.nan), `Do: verdict, picture and numbers agree at all ${scan.length} slider minutes`);
ok(scan.every(x => x.inside), 'Do: every label stays inside the picture ' + scan.filter(x => !x.inside).map(x => x.v).slice(0, 8).join());
const ANS = await pg.evaluate(() => F2.Q.T_ANS); ok(scan.filter(x => x.ok).at(-1).v === ANS, `Do: the last minute the model passes is the answer, ${ANS}`);
const answer = async v => { await pg.fill('#do form.final input', String(v)); await pg.click('#do form.final button'); return pg.innerText('#dfb'); };
ok(/Not yet.*dry before home.*Half the fuel/.test(await answer(240)), 'half a tank is named as too late');
ok(/Not yet.*1,4\d\d kg: \d\d kg short.*One minute too late: round down/.test(await answer(ANS + 1)), 'one minute late: says how little it misses by');
ok(/Not yet.*safe.*more than the reserve/.test(await answer(ANS - 30)), 'too early: safe, but not the last');
ok(/climb is not over yet/.test(await answer(3)), 'an answer in hours is caught');
ok(/^Right: 214 min/.test(await answer('3:34')) , 'the right minute passes, typed as 3:34, and its words bring no tick of their own (stage.mjs counts the drawn one)');
{ const t = (await pg.innerText('#do .solved')).replace(/\s+/g, ' '); ok(/2,049 kg/.test(t) && /0\.6153 kg\/s/.test(t) && /15,897 kg/.test(t) && /5\.247 kg\/km/.test(t) && /192\.6 min/.test(t) && /214\.6 min\. The last whole minute is 214\./.test(t) && /Does it make sense\?/.test(t), 'afterwards the whole solution is worked by hand, with a sense check'); }
await pg.click('#do .whyq button[data-k="0"]'); ok(/Not that one/.test(await pg.innerText('#do .fbw')), 'explain: a wrong reason is answered');
await pg.click('#do .whyq button[data-k="1"]');
ok(await pg.evaluate(() => JetPractice.state().done['f2.design'] === true), 'design task recorded as passed');
ok((await pg.innerText('#parts')).includes('passed'), 'the parts list shows Do passed');
const wide = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(wide <= 0, `no sideways scroll at ${VP.width} px (${wide})`);

// the calculator and the scratch pad stand by the prediction; a saved pass still loads, whatever the Do looks like now
await pg.evaluate(() => { const s = JetPractice.state(); localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, skills: s.skills, done: { 'f2.design': true } })); }); await pg.goto('about:blank'); await pg.goto(page);
ok(/passed/.test(await pg.innerText('#parts')), 'a pass saved before the hand steps still counts'); await pg.click('#do .mount button');
await pg.click('#do [data-t=calc]'); await pg.click('#do [data-t=pad]'); ok(await pg.locator('#do .panel.calc input').first().isVisible() && await pg.locator('#do .panel.pad textarea').isVisible(), 'calculator and scratch pad open before the prediction');
await pg.click('#do [data-t=first]'); { const t = await pg.innerText('#do .first'); ok(/area under the flow line/.test(t) && !/\b(214|2,049|2\.3\d|2\.9\d*)\b/.test(t), 'the first step is offered at the prediction, with no value given away'); }
await pg.fill('#dpred', '238'); await pg.press('#dpred', 'Enter'); await handWork(pg);
{ const bad = await pg.evaluate(() => { const r = document.querySelector('#do input[type=range]'), out = []; let n = 0; for (let T = +r.min; T <= +r.max; T++) { r.value = T; r.dispatchEvent(new Event('input', { bubbles: true })); const m = [...document.querySelectorAll('#do .dread .rd')].slice(0, 3).map(e => +(/([\d,]+(?:\.\d+)?)\s*kg/.exec(e.innerText) || [])[1]?.replace(/,/g, '')); if (m.every(Number.isFinite)) { n++; if (Math.abs(m[0] + m[1] + m[2] - F2.A.FUEL) > 1e-9) out.push(`${T}: ${m}`); } } return n > 150 ? out : ['only ' + n]; }); ok(!bad.length, 'the three masses add up to the fuel at the start at every minute that reaches home ' + bad.slice(0, 5).join('; ')); }
{ const t = await answer('214.9'); ok(/^Right: 214 min.*The limit is about 214\.6 min\. A turn after it lands under the reserve, so the last whole minute is 214/.test(t) && !/right too/.test(t) && /answer with no wind/.test(t), '214.9 passes, is not called right, and is explained; the no-wind prediction, 238, is named'); }

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/f2-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
