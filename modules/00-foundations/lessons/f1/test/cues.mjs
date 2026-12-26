// f1's pictures follow the voice: for every step with a picture, Play (muted, so the silent caption timer paces the
// sentences) and check at each sentence that exactly the parts cued up to it are drawn (data-at), and that each
// sentence's data-hi parts are highlighted while it is on. Also: reduced motion still builds sentence by sentence.
// Adapted from kit/lesson/test/cues.mjs for this unit.
//   node modules/00-foundations/lessons/f1/test/cues.mjs [base URL, default: the files of this repo] [words: only the check of the words, the clips and the parts | parts: print the parts]
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
import { readFileSync } from 'node:fs';
const BASE = process.argv[2] || new URL('../../../../../', import.meta.url).href, U = BASE + 'modules/00-foundations/lessons/f1/watch.html?mute';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const b = await chromium.launch(), errs = [];
/* the words at which each move of a picture or a board happens (the script for the voice, 24 Dec 2026), and a recorded clip for every line, in one voice */
const AT = { 1: ['Meet', 'The fuel truck', 'In 1983', 'First one engine', 'All from'], 2: ['How much', 'The flight plan needed', 'Guess'], 3: ['A secret', 'Three litres plus', 'And litres divided'], 4: ['One kilogram', 'So those pounds', 'And multiplying'],
  5: ['Okay, that sum', 'The dripsticks', 'Litres cancel', 'How many litres'], 6: ['Now the sum', 'Their factor', 'Write the units', 'They took off', 'But the captain'], 7: ['Our own engine', 'At take-off', 'A flight planner', 'So chain'],
  8: ['Now a formula', 'In one turn', 'N turns per minute', 'So the tip speed'], 9: ['Say a blade maker', 'How fast', 'That', 'An equation', 'So undo'], 11: ['Is it right', 'Sixty is', 'Seconds cancel', '2,600 rpm', 'Faster than sound'],
  12: ['Hop on', 'The air flows', 'So to you', 'From here on'], 13: ['How steep', 'Opposite β', 'Opposite over', 'Metres per second over', 'Your turn'], 14: ['Why do', 'The axial speed', 'Every slice', 'Now practise'] };
/* what each picture and board shows at which sentence: a part's sentence number(s), then its first words (a figure is #) or its shape. Read off the lesson as reviewed on
   24 Dec 2026; a part that comes a sentence early or late differs here. After a wanted change: node cues.mjs <base> parts prints the new lists */
const PARTS = process.argv[3] === 'parts' ? [] : JSON.parse(readFileSync(new URL('./cue-parts.json', import.meta.url), 'utf8'));
const parts = pg => pg.evaluate(() => { const fig = t => t.replace(/\s+/g, ' ').trim().replace(/\d[\d,.]*/g, '#').slice(0, 40), list = s => { if (typeof s !== 'string') return []; const d = document.createElement('div'); d.innerHTML = s; const o = {};
    for (const e of d.querySelectorAll('[data-at],[data-hi]')) { const k = `${e.dataset.at ?? '-'}/${e.dataset.hi ?? '-'} ${fig(e.textContent) || [...e.children].map(x => x.tagName).slice(0, 4).join('+') || e.tagName}`; o[k] = (o[k] || 0) + 1; } return Object.entries(o).map(([k, n]) => n > 1 ? `${k} x${n}` : k); };
  return LESSON.steps.map(s => ({ pic: list(s.pic), narrow: list(s.picNarrow), eq: Object.entries(s.eqAt || {}).map(([k, v]) => `${k} ${fig(JSON.stringify(v)).replace(/["[\]{}]/g, '')}`) })); });
const words = async () => { const pg = await b.newPage(); await pg.goto(U); await pg.waitForFunction(() => window.LESSON && window.LESSON_VOICE);
  const S = await pg.evaluate(() => LESSON.steps.map(s => ({ find: s.find, wait: !!LESSON_VOICE.clips[s.find], say: s.say, p: LP.sentences(s.say), moves: s.moves, t: LESSON_VOICE.clips[s.say]?.t }))), V = await pg.evaluate(() => [LESSON_VOICE.voice, Object.keys(LESSON_VOICE.clips).length]);
  S.forEach((s, i) => { const at = AT[i + 1] || []; at.forEach((w, n) => { const k = s.moves ? s.moves[n] : n; ok(s.p[k]?.startsWith(w), `step ${i + 1}: move ${n} happens at "${s.p[k]}", not at "${w}"`); });
    ok(s.t && s.t.length === s.p.length && s.t.every((x, k) => !k || x > s.t[k - 1]), `step ${i + 1}: a recorded clip with a start for each of its ${s.p.length} sentences`); ok(!/[[\]]/.test(s.say), `step ${i + 1}: a word for the voice only stands in the caption`); });
  (await parts(pg)).forEach((x, i) => { for (const k of ['pic', 'narrow', 'eq']) { const w = PARTS[i][k], g = x[k]; ok(JSON.stringify(w) === JSON.stringify(g), `step ${i + 1} ${k}: a part comes at another sentence: ${g.filter(q => !w.includes(q)).join(' | ')} instead of ${w.filter(q => !g.includes(q)).join(' | ')}`); } });
  const W = S.filter(s => s.find); ok(W.length === 1 && W.every(s => s.wait), 'the prompt before the tap has its clip of silence');
  ok(V[0] === 'Hope' && V[1] === S.length + W.length, `one voice, Hope, and no clip too many (${V})`); await pg.close(); };
const run = async (reduce, only) => {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  await ctx.route(u => /fonts\.(googleapis|gstatic)/.test(u.href), r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(U); await pg.waitForTimeout(300);
  const steps = await pg.evaluate(() => LESSON.steps.map((s, i, a) => ({ find: !!s.find, ans: s.ask?.ans, pic: !!s.pic && !(i > 0 && a[i - 1].pic === s.pic), n: LP.sentences(s.say).length })));
  for (let i = 0; i < steps.length; i++) {
    if (!steps[i].pic || (only && !only.includes(i + 1))) continue;
    await pg.evaluate(n => { location.hash = '#step=' + n; }, i + 1); await pg.waitForTimeout(250);
    await pg.evaluate(() => { const v = document.getElementById('voice'); if (v) v.checked = false; });
    if (steps[i].find) await pg.click(`.ask .choices button[data-j="${steps[i].ans}"]`); else await pg.click('#play');   // a line that answers a tap is said after the tap (fun/find.js)
    for (let k = 0; k < steps[i].n; k++) {
      const seen = await pg.waitForFunction(k => { const s = document.querySelectorAll('#cap .s'); return s[k] && s[k].classList.contains('on'); }, k, { timeout: 15000 }).then(() => true, () => false);
      ok(seen, `${reduce ? 'reduced ' : ''}step ${i + 1}: sentence ${k} came on`); if (!seen) break;
      await pg.waitForTimeout(120);
      const r = await pg.evaluate(k => { const svg = document.querySelector('.pic svg'); if (!svg) return { none: true };
        const bad = [...svg.querySelectorAll('[data-at]')].filter(e => (+e.dataset.at <= k) !== e.classList.contains('at')).map(e => e.dataset.at + (e.classList.contains('at') ? ' shown' : ' hidden'));
        const hi = [...svg.querySelectorAll(`[data-hi="${k}"]`)];
        return { bad, hiN: hi.length, hiOk: hi.every(e => e.classList.contains('lp-hi') || e.getAnimations({ subtree: true }).length > 0 || e.dataset.hiDone) }; }, k);
      ok(!r.none, `step ${i + 1}: picture present`);
      ok(!r.bad || !r.bad.length, `${reduce ? 'reduced ' : ''}step ${i + 1} sentence ${k}: data-at parts wrong: ${(r.bad || []).join(', ')}`);
      if (r.hiN) ok(r.hiOk, `${reduce ? 'reduced ' : ''}step ${i + 1} sentence ${k}: data-hi parts not highlighted`);
    }
    const pause = pg.locator('button', { hasText: /Pause/ }); if (await pause.count()) await pause.first().click();   // stop before moving on
  }
  await ctx.close();
};
if (process.argv[3] === 'parts') { const pg = await b.newPage(); await pg.goto(U); await pg.waitForFunction(() => window.LESSON && window.LP); console.log('[\n' + (await parts(pg)).map(x => JSON.stringify(x)).join(',\n') + '\n]'); await b.close(); process.exit(0); }
await words();
if (process.argv[3] !== 'words') { await run(false); await run(true, [5, 12]); }
await b.close();
ok(!errs.length, 'no page errors: ' + errs.join('; '));
console.log(`cues: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
