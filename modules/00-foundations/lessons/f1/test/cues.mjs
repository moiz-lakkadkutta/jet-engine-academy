// f1's pictures follow the voice: for every step with a picture, Play (muted, so the silent caption timer paces the
// sentences) and check at each sentence that exactly the parts cued up to it are drawn (data-at), and that each
// sentence's data-hi parts are highlighted while it is on. Also: reduced motion still builds sentence by sentence.
// Adapted from docs/lessons/player/test/cues.mjs for this unit.
//   node modules/00-foundations/lessons/f1/test/cues.mjs [base URL, default http://127.0.0.1:8791/]
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const BASE = process.argv[2] || 'http://127.0.0.1:8791/', U = BASE + 'modules/00-foundations/lessons/f1/watch.html?mute';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const b = await chromium.launch(), errs = [];
const run = async (reduce, only) => {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  await ctx.route(u => /fonts\.(googleapis|gstatic)/.test(u.href), r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(U); await pg.waitForTimeout(300);
  const steps = await pg.evaluate(() => LESSON.steps.map((s, i, a) => ({ pic: !!s.pic && !(i > 0 && a[i - 1].pic === s.pic), n: LP.sentences(s.say).length })));
  for (let i = 0; i < steps.length; i++) {
    if (!steps[i].pic || (only && !only.includes(i + 1))) continue;
    await pg.evaluate(n => { location.hash = '#step=' + n; }, i + 1); await pg.waitForTimeout(250);
    await pg.evaluate(() => { const v = document.getElementById('voice'); if (v) v.checked = false; });
    const playBtn = () => pg.locator('button', { hasText: /^(▶|↺)/ }).first();
    await playBtn().click();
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
await run(false);
await run(true, [5, 12]);
await b.close();
ok(!errs.length, 'no page errors: ' + errs.join('; '));
console.log(`cues: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
