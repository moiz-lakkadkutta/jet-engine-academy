// The t1 unit page: outcomes, textbook map, notation, results, and keyboard-only completion of the Watch questions,
// a Practise problem and the design task.   node modules/02-thermofluids/lessons/t1/test/unit-page.mjs
// Loads the pages by file URL (no server, no port), like m1's test. The lessons gate (tools/qa/qa.mjs lessons --viewport
// 390|1280) passes QA_VIEWPORT; on a failure the page is saved in QA_ARTIFACTS.
import { pathToFileURL } from 'node:url';
import { chromium, open, ROOT, UNIT } from './serve.mjs';
const BASE = pathToFileURL(ROOT).href + '/';
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'];
const shot = async (pg, tag) => { if (!fails || !process.env.QA_ARTIFACTS) return; const f = `${process.env.QA_ARTIFACTS}/t1-unit-page-${tag}.png`; await pg.screenshot({ path: f, fullPage: true }).catch(() => {}); console.log('screenshot: ' + f); };
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
{ const { spawnSync } = await import('node:child_process'), t = spawnSync(process.execPath, [new URL('skills.mjs', import.meta.url).pathname], { encoding: 'utf8' }); if (t.status) console.log(t.stdout + t.stderr); ok(t.status === 0, 'marking is fair (test/skills.mjs): ' + t.stdout.trim().split('\n').pop()); }
const b = await chromium.launch();
try {
  const { page: pg, ctx, errors } = await open(b, BASE, UNIT + 'index.html', VP);
  const T = await pg.evaluate(() => ({ T3C: LP.f(T1.T3C), MW: LP.f(T1.MW, 1), wBest: T1.wBest, w: T1.w, cp: T1.cp, T2C: T1.T2C, hotC: T1.hotC, wMax: T1.wMax, wMaxStd: T1.wMaxStd }));
  ok((await pg.textContent('#lede')).includes(`${T.T3C} °C`) && (await pg.textContent('#lede')).includes(`${T.MW} MW`), 'the hook in the lede is bound to calc (T3 and the power)');
  ok(await pg.locator('#outcomes').count() === 1 && !(await pg.locator('#outcomes').getAttribute('open')), 'outcomes block present and closed');
  ok(await pg.locator('#outcomes ol > li').count() === 6, '6 learning outcomes');
  ok(await pg.locator('#outcomes table').count() === 2, 'textbook chapters and notation tables');
  ok(await pg.locator('#gate .skills li').count() === 6, '5 skills and the design task in the progress list');
  ok(await pg.locator('#gate .res').count() === 0, 'no results line before any answer');

  /* Practise by keyboard: Tab to the start button, Enter, type the worked example's answer, Enter */
  await pg.focus('#practise .mount button'); await pg.keyboard.press('Enter');
  const t = await pg.innerText('#practise .mount');
  const m = t.match(/takes air in at ([\d,]+) K and delivers it at ([\d,]+) K/);
  ok(!!m, 'the worked example is the Watch-like machine (an airliner core compressor)');
  if (m) {
    const [a, z] = [m[1], m[2]].map(x => +x.replace(/,/g, ''));
    await pg.focus('#practise input'); await pg.keyboard.type(((z - a) * 1004.5 / 1000).toPrecision(4)); await pg.keyboard.press('Enter');
    const s = await pg.evaluate(() => JetPractice.skill('t1.work'));
    ok(s.tries === 1 && s.right === 1 && !s.counted, `worked example answered by keyboard: ${JSON.stringify({ tries: s.tries, right: s.right })}`);
    ok(/^Your results: 1 answer, 1 right in the end\.$/.test((await pg.innerText('#gate .res')).trim()), 'results line after the worked example');
  }

  /* the design task, keyboard only: open, predict, slider by arrow keys, answer, explain */
  await pg.focus('#do .mount button'); await pg.keyboard.press('Enter');
  ok(await pg.evaluate(() => document.activeElement.id === 'dpred'), 'design task: focus lands in the prediction box');
  await pg.keyboard.type('500'); await pg.keyboard.press('Enter');
  ok((await pg.innerText('#dfbp')).includes('already passes'), 'design task: a prediction below today’s work is refused with a reason');
  await pg.fill('#dpred', ''); await pg.keyboard.type('684'); await pg.keyboard.press('Enter');
  ok(await pg.evaluate(() => document.activeElement.id === 'dsc'), 'design task: prediction saved, focus on the sense check');
  ok(await pg.isHidden('#do .model'), 'design task: the model stays closed until the sense check is right');
  const r680 = 684 * 1000 / T.cp;
  await pg.keyboard.type(String(Math.round(r680))); await pg.keyboard.press('Enter');   // the rise alone
  ok((await pg.innerText('#dfbs')).includes('rise alone'), 'design task: the rise alone is named in the sense check');
  await pg.keyboard.type(String(Math.round(T.T2C + r680))); await pg.keyboard.press('Enter');   // the standard day
  ok((await pg.innerText('#dfbs')).includes(`${T.T2C.toFixed(0)} °C day`), 'design task: the standard day is named in the sense check');
  await pg.keyboard.type(String(Math.round(T.hotC + 684))); await pg.keyboard.press('Enter');   // cp taken as 1
  ok((await pg.innerText('#dfbs')).includes('cp = 1'), 'design task: cp = 1 is named in the sense check, not passed');
  await pg.keyboard.type((T.hotC + r680).toFixed(1)); await pg.keyboard.press('Enter');   // right, and over the limit
  ok((await pg.innerText('#dfbs')).includes('over the') && await pg.evaluate(() => document.activeElement.id === 'dfix') && await pg.isHidden('#do .model'), 'design task: over the limit, the most-work step opens, model still closed');
  await pg.keyboard.type(String(Math.round(684 + (684 - T.wMax)))); await pg.keyboard.press('Enter');   // wrong direction
  ok((await pg.innerText('#dfbx')).includes('subtract'), 'design task: the wrong direction is named');
  await pg.keyboard.type(String(Math.round(T.wMaxStd))); await pg.keyboard.press('Enter');   // the standard day
  ok((await pg.innerText('#dfbx')).includes('alone allows'), 'design task: the standard-day answer is named');
  ok(await pg.isHidden('#do .model'), 'design task: the model stays closed until the most work is found by hand');
  await pg.keyboard.type(T.wMax.toFixed(0)); await pg.keyboard.press('Enter');
  ok(await pg.evaluate(() => document.activeElement.id === 'dsl'), 'design task: most work right by hand, model open, focus on the slider');
  for (let i = 0; i < 5; i++) await pg.keyboard.press('PageUp');   // +50
  const v1 = +await pg.inputValue('#dsl');
  ok(v1 === Math.round(T.w / 1000) + 50, `design task: Page Up moves 10 kJ/kg (${v1})`);
  while (+await pg.inputValue('#dsl') < T.wBest) await pg.keyboard.press('ArrowRight');
  { const [say, rows] = await pg.evaluate(() => [document.querySelector('#dsl').getAttribute('aria-valuetext'), document.querySelector('.dread').innerText]), hot = say.match(/hot day ([\d.,]+) °C/)[1];
    ok(hot === '699.9' && rows.includes(hot), `design task: at the answer the slider's words give the hot day as the read-out does, 699.9 °C (${hot})`); }
  ok((await pg.innerText('#do .dread')).includes('✓ under') && !(await pg.innerText('#do .dread')).includes('✗'), `design task: at ${T.wBest} kJ/kg both days pass`);
  await pg.keyboard.press('ArrowRight');
  ok((await pg.innerText('#do .dread')).includes('✗ over'), `design task: at ${T.wBest + 1} kJ/kg the hot day fails`);
  await pg.focus('#dans'); await pg.keyboard.type(String(T.wBest + 1)); await pg.keyboard.press('Enter');
  ok((await pg.innerText('#dfb')).startsWith('Not yet.'), 'design task: one too many is "Not yet"');
  await pg.fill('#dans', ''); await pg.keyboard.type(String(T.wBest)); await pg.keyboard.press('Enter');
  ok((await pg.innerText('#dfb')).startsWith('Right.'), 'design task: the answer is accepted');
  ok(await pg.evaluate(() => document.activeElement.closest('.whyq') !== null), 'design task: focus moves to the explain question');
  await pg.keyboard.press('Tab'); await pg.keyboard.press('Enter');   // the second choice: the hot day
  await pg.waitForTimeout(150);
  ok(await pg.evaluate(() => JetPractice.state().done['t1.design'] === true), 'design task passed and recorded');
  ok(await pg.evaluate(() => !!document.activeElement.closest('.endcard')), 'design task: focus moves to the way on');
  ok((await pg.innerText('#parts')).includes('passed'), 'the parts list shows Do passed');
  ok(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join('; ') : ''));
  await shot(pg, 'index'); await ctx.close();

  /* the Watch's questions, keyboard only: the guess (step 3), the formula (step 10), the number (step 11) */
  const { page: w, ctx: c2, errors: e2 } = await open(b, BASE, UNIT + 'watch.html?mute#step=3', VP);
  await w.waitForFunction(() => window.__lesson);
  await w.focus('.ask button'); await w.keyboard.press('Tab'); await w.keyboard.press('Enter');
  ok(await w.isVisible('.ask .go'), 'Watch step 3: the guess answered by keyboard, Continue shown');
  await w.focus('.ask .go'); await w.keyboard.press('Enter'); await w.waitForTimeout(250);   // Continue
  for (let i = 0; i < 12 && await w.$eval('#count', e => +e.textContent.split('/')[0]) < 10; i++) { await w.focus('#next'); await w.keyboard.press('Enter'); await w.waitForTimeout(250); }   // Tab to › and Enter
  ok(await w.$eval('#count', e => +e.textContent.split('/')[0]) === 10, 'Watch: arrow keys reach step 10');
  await w.focus('.ask input'); await w.keyboard.type('cp*(T2-T1)'); await w.keyboard.press('Enter'); await w.waitForTimeout(200);
  ok(await w.isVisible('.ask .go'), 'Watch step 10: the formula typed and checked by keyboard');
  ok(!e2.length, 'Watch: no page errors' + (e2.length ? ': ' + e2.join('; ') : ''));
  await shot(w, 'watch'); await c2.close();
} catch (e) { fails++; console.log('FAIL (the test threw) ' + String(e.message).split('\n')[0]); }
await b.close();
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
