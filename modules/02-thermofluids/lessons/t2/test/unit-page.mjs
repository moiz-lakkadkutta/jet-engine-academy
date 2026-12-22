// The t2 unit page: outcomes, textbook map, notation, results, and keyboard-only completion of a Practise problem, the
// design task and the Watch's questions.   node modules/02-thermofluids/lessons/t2/test/unit-page.mjs
// Loads the pages by file URL (no server, no port). The lessons gate (tools/qa/qa.mjs lessons --viewport 390|1280) passes
// QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS.
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, open, ROOT, UNIT } from './serve.mjs';
const BASE = pathToFileURL(ROOT).href + '/';
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const shot = async (pg, tag) => { if (!fails || !process.env.QA_ARTIFACTS) return; const f = `${process.env.QA_ARTIFACTS}/t2-unit-page-${tag}.png`; await pg.screenshot({ path: f, fullPage: true }).catch(() => {}); console.log('screenshot: ' + f); };
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const b = await chromium.launch();
try {
  const { page: pg, ctx, errors } = await open(b, BASE, UNIT + 'index.html', VP);
  const T = await pg.evaluate(() => ({ fuel: LP.f(T2.fuel, 1), rest: LP.f(T2.rest), best: T2.Tbest, c: T2.caught(600), w: T2.won(600), wBest: LP.f(T2.wBest, 1), cp: T2.cp, R: T2.R }));
  const lede = await pg.textContent('#lede');
  ok(lede.includes(`${T.fuel} MW`) && lede.includes(`${T.rest} MW`), 'the hook in the lede is bound to calc (fuel power and the rest)');
  ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
  ok(await pg.locator('#outcomes ol').first().locator('> li').count() === 7, '7 learning outcomes');
  ok(await pg.locator('#outcomes table').count() === 2, 'textbook chapters and notation tables');
  ok(await pg.locator('#gate .skills li').count() === 7, '6 skills and the design task in the progress list');
  ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');
  ok(await pg.locator('section.part .mount > .btn.primary').count() === 1, 'one primary button on the page');

  /* Practise by keyboard: the worked example, a compressor like the Watch's fan */
  await pg.focus('#practise .mount button'); await pg.keyboard.press('Enter');
  const m = (await pg.innerText('#practise .mount')).match(/takes in air at ([\d,.]+) K and delivers it at ([\d,.]+) K, with ([\d.]+) times/);
  ok(!!m, 'the worked example is the Watch-like machine (an air compressor)');
  if (m) {
    const [x, y, r] = m.slice(1).map(s => +s.replace(/,/g, ''));
    await pg.focus('#practise input'); await pg.keyboard.type((T.cp * Math.log(y / x) - T.R * Math.log(r)).toFixed(1)); await pg.keyboard.press('Enter');
    const s = await pg.evaluate(() => JetPractice.skill('t2.ds'));
    ok(s.tries === 1 && s.right === 1 && !s.counted, `worked example answered by keyboard: ${JSON.stringify({ tries: s.tries, right: s.right })}`);
  }

  /* the design task, keyboard only: predict, two hand steps, slider, answer, explain */
  const txt = s => pg.innerText(s), foc = id => pg.evaluate(id => document.activeElement.id === id, id), type = async s => { await pg.keyboard.type(String(s)); await pg.keyboard.press('Enter'); };
  await pg.focus('#do .mount button'); await pg.keyboard.press('Enter');
  ok(await foc('dpred'), 'design task: focus lands in the prediction box');
  await type(200); ok((await txt('#dfbp')).includes('°C') && !(await foc('dheat')), 'design task: a prediction that reads as °C is refused with a reason');
  await pg.fill('#dpred', ''); await type(810); ok((await txt('#dfbp')).includes('no heat flows'), 'design task: a boiler hotter than the exhaust is refused with a reason');
  await pg.fill('#dpred', ''); await type(600);
  ok(await foc('dsl') && await pg.isVisible('#do .model') && await pg.isVisible('#dheat'), 'design task: prediction saved, the model is open with the focus on its slider, the hand steps are there');
  ok(await pg.inputValue('#dsl') === '600', 'design task: the model starts at the prediction');
  { const seen = await pg.evaluate(() => { const m = document.querySelector('#do .model'); return m.innerText + ' ' + [...m.querySelectorAll('svg')].map(s => s.getAttribute('aria-label')).join(' ') + ' ' + document.querySelector('#dsl').getAttribute('aria-valuetext'); }); ok(![T.c, T.w].some(v => seen.includes(v.toFixed(1)) || seen.includes(Math.round(v) + ' kilojoules')), 'design task: the model keeps the numbers of the hand check to itself'); }
  await pg.focus('#dheat');
  await type(Math.round(T.c * 1000)); ok((await txt('#dheatfb')).includes('J/kg'), 'design task: J for kJ is named');
  await type((1.148 * 600).toFixed(1)); ok((await txt('#dheatfb')).includes('fall in temperature'), 'design task: the boiler’s own temperature is named');
  await type(T.c.toFixed(1)); ok(await foc('dwork'), 'design task: heat right, focus on the work');
  await type((T.c - T.w).toFixed(1)); ok((await txt('#dworkfb')).includes('must leave'), 'design task: the waste heat is named');
  await type((T.c * (1 - 288.15 / 800)).toFixed(1)); ok((await txt('#dworkfb')).includes('boiler’s temperature'), 'design task: the exhaust’s temperature as the hot side is named');
  await type(T.w.toFixed(1)); ok(await foc('dworkfb') && !(await pg.evaluate(() => JetPractice.state().done['t2.design'])), 'design task: work right by hand, focus on what to do next, not passed yet');
  ok((await txt('#do .live')).includes('119.3 kJ/kg'), 'design task: the model now shows the numbers the learner found');
  await pg.focus('#dsl');
  await pg.keyboard.press('PageDown'); ok(await pg.inputValue('#dsl') === '500', 'design task: Page Down moves 100 K');
  let last = 0, best = 0; for (let t = 500; t >= 430; t -= 10) { const w = +(await txt('#do .live')).match(/^([\d.]+) kJ/)[1]; if (w > last) { last = w; best = t; } await pg.keyboard.press('ArrowLeft'); }
  ok(best === T.best && String(last) === T.wBest, `design task: the readout peaks once, at ${best} K with ${last} kJ/kg`);
  await pg.focus('#dans'); await type(490); ok((await txt('#dfb')).startsWith('Very close.'), 'design task: one step away is "Very close", not passed');
  await pg.fill('#dans', ''); await type(700); { const t = await txt('#dfb'); ok(/too hot/.test(t) && /cooler/.test(t) && !/catches|share/.test(t), 'design task: too hot is told which way to go, without giving away the reason asked for next'); }
  await pg.fill('#dans', ''); await type(T.best); ok((await txt('#dfb')).startsWith('Right'), 'design task: the answer is accepted');
  ok(await pg.evaluate(() => document.activeElement.closest('.whyq') !== null), 'design task: focus moves to the explain question');
  await pg.keyboard.press('Tab'); await pg.keyboard.press('Tab'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
  ok(await pg.evaluate(() => JetPractice.state().done['t2.design'] === true), 'design task passed and recorded');
  ok(await pg.evaluate(() => document.activeElement.matches('.fbw') && !!document.querySelector('#do .endcard')), 'design task: focus goes to the start of the explanation, and the way on is there');
  ok(await pg.locator('#do details.calcd:not([open])').count() === 1, 'design task: the optional derivation is there, closed');
  ok((await txt('#parts')).includes('passed'), 'the parts list shows Do passed');
  ok(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join('; ') : ''));
  await shot(pg, 'index'); await ctx.close();

  /* the other order, as a learner who does not want the numbers goes: predict, model, answer, explain; not passed until the two hand steps are right */
  { const { page: q, ctx: c } = await open(b, BASE, UNIT + 'index.html', VP); const done = () => q.evaluate(() => !!JetPractice.state().done['t2.design']);
    await q.click('#do .mount button'); await q.fill('#dpred', '700'); await q.keyboard.press('Enter'); ok(await q.isVisible('#do .dpic svg'), 'design task, story first: the picture is there straight after the prediction');
    await q.fill('#dans', '480'); await q.keyboard.press('Enter'); await q.click('.whyq [data-k="2"]'); ok(!(await done()) && /two calculations below/.test(await q.innerText('.whyq')), 'design task, story first: the explanation comes, the pass does not, and the page says what is left');
    const v = await q.evaluate(() => [T2.caught(700), T2.won(700)].map(x => x.toPrecision(4))); await q.fill('#dheat', v[0]); await q.keyboard.press('Enter'); await q.fill('#dwork', v[1]); await q.keyboard.press('Enter'); ok(await done() && await q.isVisible('#do .endcard'), 'design task, story first: the two hand steps then pass it'); await c.close(); }

  /* the key opens from #key */
  { const { page, ctx: c } = await open(b, BASE, UNIT + 'index.html#key', VP); ok(await page.evaluate(() => document.getElementById('key').open), '#key opens the key'); await c.close(); }

  /* the Watch from its first question to its end, keyboard only */
  const { page: w, ctx: c2, errors: e2 } = await open(b, BASE, UNIT + 'watch.html?mute#step=2', VP);
  await w.waitForFunction(() => window.__lesson);
  const at = () => w.$eval('#count', e => +e.textContent.split('/')[0]);
  const ANSWERS = { 2: 2, 5: 0, 7: '1 - Tc/Th', 8: '3.87', 12: '11.7', 13: 0 };
  let n = 0;
  for (let i = 0; i < 40 && await at() < 15; i++) { const s = await at(), a = ANSWERS[s];
    if (a !== undefined && !(await w.isVisible('.ask .go'))) { if (typeof a === 'string') { await w.focus('.ask input'); await w.keyboard.type(a); } else { await w.focus('.ask button'); for (let k = 0; k < a; k++) await w.keyboard.press('Tab'); } await w.keyboard.press('Enter'); await w.waitForTimeout(200); if (await w.isVisible('.ask .go')) n++; else { ok(false, `Watch step ${s}: answer not accepted`); break; } await w.focus('.ask .go'); await w.keyboard.press('Enter'); }
    else { await w.focus('#next'); await w.keyboard.press('Enter'); }
    await w.waitForTimeout(250); }
  ok(await at() === 15 && n === 6, `Watch: all 6 questions answered by keyboard, last step reached (${n} answered, step ${await at()})`);
  ok(!e2.length, 'Watch: no page errors' + (e2.length ? ': ' + e2.join('; ') : ''));
  await shot(w, 'watch'); await c2.close();
} catch (e) { fails++; console.log('FAIL (the test threw) ' + String(e.message).split('\n')[0]); }
await b.close();
/* the built look (stage.mjs), the opening picture's loop (loop.mjs) the design task's hand check (hand.mjs), the rounding rule (routes.mjs), the formula keys (keys.mjs) and the constant-cp claim (cp.mjs) */
for (const [name, file] of [['built look', 'stage'], ['opening loop', 'loop'], ['hand check', 'hand'], ['rounding and routes', 'routes'], ['formula keys and 3 figures', 'keys'], ['constant cp', 'cp']]) { const r = spawnSync(process.execPath, [fileURLToPath(new URL(`./${file}.mjs`, import.meta.url))], { encoding: 'utf8', env: { ...process.env, QA_VIEWPORT: process.env.QA_VIEWPORT || '1280' } });
  if (r.status !== 0 || /PENDING/.test(r.stdout)) console.log(r.stdout + r.stderr); ok(r.status === 0, `${name}: ` + (r.stdout.trim().split('\n').pop() || 'no output')); }
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
