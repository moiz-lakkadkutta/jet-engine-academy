// The t3 unit page: the checks every unit page passes, the Watch by keyboard, then this unit's own browser tests (one viewport each).
//   node modules/02-thermofluids/lessons/t3/test/unit-page.mjs           (the lessons gate runs it: node tools/qa/qa.mjs lessons --unit t3)
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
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
const s = await pg.evaluate(() => JetPractice.skill('t3.mass'));
ok(s && s.stage === 0, 'the first skill starts as a worked example');

// the design task opens and shows its brief
await pg.click('#do .mount button');
ok((await pg.innerText('#do .mount')).length > 40, 'the design task opens');

// exam depth: optional, reached from the top of the page, from the Do's text and from its end; not part of mastery
ok(await pg.locator('#lede a[href="#deep"]').count() === 1 && await pg.locator('#do .why a[href="#deep"]').count() === 1, 'exam depth is linked from the top of the page and from the Do');
await pg.click('#deep .mount button'); ok(await pg.locator('#deep .mount input').count() > 0, 'exam depth starts'); ok(!/molar mass to power/i.test(await pg.innerText('#gate')), 'exam depth is not in the mastery list');
ok(await pg.evaluate(() => /lessons\/t1\/index\.html$/.test(JetSkills['t1.work'].back)), 'the check’s second skill has a link back to its lesson');

// the key opens from #key
await pg.goto(page + '#key');
ok(await pg.evaluate(() => document.getElementById('key').open), '#key opens the key');

// the Watch, keyboard only, from the first question to its end
await pg.goto(new URL('../watch.html', import.meta.url).href + '?mute#step=3'); await pg.waitForFunction(() => window.__lesson);
{ const at = () => pg.$eval('#count', e => +e.textContent.split('/')[0]), A = { 3: 1, 7: 'p/(R*T)', 8: 1, 9: '0.380', 13: '1.667', 15: '649' }; let n = 0;
  for (let i = 0; i < 40 && await at() < 16; i++) { const a = A[await at()];
    if (a !== undefined && !(await pg.isVisible('.ask .go'))) { if (typeof a === 'string') { await pg.focus('.ask input'); await pg.keyboard.type(a); } else { await pg.focus('.ask button'); for (let k = 0; k < a; k++) await pg.keyboard.press('Tab'); } await pg.keyboard.press('Enter'); await pg.waitForTimeout(250); if (!(await pg.isVisible('.ask .go'))) break; n++; await pg.focus('.ask .go'); await pg.keyboard.press('Enter'); }
    else { await pg.focus('#next'); await pg.keyboard.press('Enter'); } await pg.waitForTimeout(250); }
  ok(await at() === 16 && n === 6, `Watch by keyboard: ${n} of 6 questions answered, step ${await at()} of 16`); }
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join('; ') : ''));
if (fails && process.env.QA_ARTIFACTS) { const shot = process.env.QA_ARTIFACTS + '/t3-unit-page.png'; await pg.screenshot({ path: shot, fullPage: true }); console.log('screenshot: ' + shot); }
await b.close();
for (const f of ['ids', 'stage', 'home', 'loop', 'do', 'routes', 'referee']) { const r = spawnSync(process.execPath, [fileURLToPath(new URL(`./${f}.mjs`, import.meta.url))], { encoding: 'utf8', env: { ...process.env, QA_VIEWPORT: process.env.QA_VIEWPORT || '1280' } });
  if (r.status !== 0 || /PENDING/.test(r.stdout)) console.log(r.stdout + r.stderr); ok(r.status === 0, `${f}: ` + (r.stdout.trim().split('\n').pop() || 'no output')); }
console.log(fails ? `unit page: ${fails} failed` : 'unit page: all passed'); process.exit(fails ? 1 : 0);
