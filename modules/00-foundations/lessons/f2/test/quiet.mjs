/* f2, step 8 on the built page: until the learner taps a piece, nothing is read aloud (fun/quiet.js, SILENCE), and the answer is then Hope's.
     node modules/00-foundations/lessons/f2/test/quiet.mjs        QA_VIEWPORT 390 | 1280 (without it 1280)
   Play is pressed at step 8 after a fresh open and after a reload; the browser's voice is watched, not heard. Then the silence is taken
   out on purpose and the test must see the browser's voice read the prompt. Last line: "f2 quiet: N passed, M failed". */
import { readFileSync } from 'node:fs'; import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const HTML = readFileSync(new URL('../../../units/f2.html', import.meta.url), 'utf8'), W = +(process.env.QA_VIEWPORT || 1280), H = W < 600 ? 844 : 800;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const b = await chromium.launch({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
/* the player mutes itself for a driven browser (kit/lesson/player.js), so the page must take this one for a visitor's; --mute-audio keeps it silent */
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
async function walk(html, tap) {
  const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 600, userAgent: UA }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); window.__said = []; window.__played = 0; const s = window.speechSynthesis; if (s) s.speak = u => { __said.push(u.text); };
    const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { __played++; return play.call(this); }; });
  await c.route(/^http/, r => r.request().url().startsWith('http://f2.test/') ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
  const out = {}, start = async () => { await p.waitForFunction(() => window.__lesson && window.LESSON && !document.querySelector('#u-meter'), null, { timeout: 20000 });
    await p.evaluate(() => __lesson.go(LESSON.steps.findIndex(s => s.find))); await p.waitForTimeout(400); await p.evaluate(() => { __said.length = 0; __played = 0; document.querySelector('#play').click(); }); await p.waitForTimeout(3600);
    return p.evaluate(() => ({ said: [...__said], played: __played, at: LESSON.steps[__lesson.idx()].find || '' })); };
  await p.goto('http://f2.test/f2.html#watch'); out.first = await start(); await p.reload(); out.again = await start();
  if (tap) { await p.evaluate(() => { __said.length = 0; __played = 0; }); const s = p.locator('.ask:not(#u-mirror) .choices button'), a = await p.evaluate(() => LESSON.steps[__lesson.idx()].ask.ans); await s.nth(typeof a === 'number' ? a : 0).click(); await p.waitForTimeout(1800); out.tap = await p.evaluate(() => ({ said: [...__said], played: __played })); }
  out.errs = errs; await c.close(); return out; }
const r = await walk(HTML, true);
for (const k of ['first', 'again']) { ok(r[k].at, `${k}: step 8 is open`); ok(r[k].played > 0, `${k}: Play plays the silent clip (${r[k].played} played)`); ok(!r[k].said.length, `${k}: the browser's voice reads "${r[k].said.join(' ')}" before the tap`); }
ok(r.tap.played > 0 && r.tap.said.every(t => t === 'Right.') /* the player's own word, in every lesson */, `after the tap Hope's recording plays, not the browser's voice (${JSON.stringify(r.tap)})`); ok(!r.errs.length, 'script error: ' + r.errs[0]);
const cut = 'v.clips[step.find] = SILENCE'; ok(HTML.split(cut).length === 2, 'planted: the silence is found once in the page');
const x = await walk(HTML.replace(cut, '0'), false); ok(x.first.said.length > 0, 'planted: without the silence the browser voice reads the prompt, and this test sees it');
await b.close(); console.log(`f2 quiet: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
