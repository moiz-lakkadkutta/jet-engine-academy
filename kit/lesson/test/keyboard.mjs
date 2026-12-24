/* Typing an answer on a phone with its keyboard open: the box, its Check button and a formula's symbol keys are in view together.
     node kit/lesson/test/keyboard.mjs [unit ...]      SHOTS=<folder> saves a picture of every case
   Every built unit, in a window of 390x500 and 360x420 and in one of 390x844 and 360x740 with a keyboard over it (a keyboard makes
   the window smaller on some phones and lies over the page on others). Practise: the formula skills and one with numbers, at each stage; Watch: each question with a box.
     1  after a tap in the box, with a letter typed, and typed again after the learner scrolled away: the box, Check and the keys are
        whole, in view, below the parts control; where they do not fit together, the box and Check are
     2  a miss: its message starts in view, with the box
     3  after typing, the sheet is as high as before; a question that only opens does not raise it
     4  at a normal height, with no keyboard, neither a tap nor typing moves the page
   Last line: "keyboard: N passed, M failed", with how many cases do not fit. */
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs'; import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), want = process.argv.slice(2), SHOTS = process.env.SHOTS || '', units = (await import('./units.mjs')).pick(want);
if (!units.length) { console.log(`FAIL no built unit named ${want.join(', ')}`); process.exit(1); }
let fails = 0, passes = 0, tight = 0, all = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const SIZES = [[390, 500, 0], [360, 420, 0], [390, 844, 344], [360, 740, 320], [390, 844, -1]];   // width, height, keyboard; -1: none, and nothing moves
const SEE = () => { const i = document.activeElement, f = i.closest('form'); if (!f || !i.matches('input')) return null; const sc = document.querySelector('#u-scroll'), S = sc.getBoundingClientRect(), seg = document.querySelector('#u-seg'), k = f.parentElement.querySelector(':scope > .symkeys'), fb = [...f.closest('.item, .ask').querySelectorAll('.fb')].find(e => e.offsetParent);
  const lo = S.top + (seg.offsetParent ? seg.offsetHeight : 0), hi = Math.min(S.bottom, innerHeight, visualViewport.offsetTop + visualViewport.height), r = e => e.getBoundingClientRect(), B = r(i), C = r(f.querySelector('[type=submit]')), end = Math.max(B.bottom, C.bottom), low = k ? Math.max(end, r(k).bottom) : end, seen = (a, b) => a >= lo - 1 && b <= hi + 1;
  return { box: seen(Math.min(B.top, C.top), end), whole: seen(Math.min(B.top, C.top), low), fits: low - Math.min(B.top, C.top) <= hi - lo - 20, fb: fb ? seen(r(fb).top, Math.min(r(fb).bottom, r(fb).top + 40)) && seen(B.top, B.bottom) : null, at: [lo, hi, B.top, end, low].map(Math.round), top: sc.scrollTop }; };
const b = await chromium.launch();
for (const u of units) for (const [w, h, kb] of SIZES) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message)); await ctx.route(/^https?:/, r => r.abort());
  await pg.addInitScript(() => { const vv = visualViewport; let k = 0; Object.defineProperty(vv, 'height', { get: () => innerHeight - k }); window.__kb = n => { k = n; vv.dispatchEvent(new Event('resize')); }; });
  const size = `${u.unit} ${w}x${h}${kb > 0 ? ' with a keyboard of ' + kb : ''}`, wait = n => pg.waitForTimeout(n);
  const judge = (s, m) => { all++; if (s && !s.fits) tight++; ok(s && (s.fits ? s.whole : s.box), `${m}: ${s && !s.fits ? 'the box and Check' : 'the box, Check and the keys'} in view together (${s ? s.at : 'the box has no focus'})`); };
  const typing = async (box, m, wrong) => { if (kb < 0) { await box.scrollIntoViewIfNeeded(); await wait(150); const t0 = await pg.evaluate(() => document.querySelector('#u-scroll').scrollTop); await box.tap(); await wait(120); await pg.keyboard.type('1'); await wait(120); const s = await pg.evaluate(SEE); ok(s && s.top === t0, `${m}: at a normal height the page stays where it is (${t0}, ${s && s.top})`); return; }
    const sheet = () => pg.evaluate(() => document.querySelector('.u-sheet').getBoundingClientRect().height), h0 = await sheet();
    await box.tap(); if (kb) await pg.evaluate(n => __kb(n), kb); await wait(150); judge(await pg.evaluate(SEE), `${m}, a tap in the box`);
    await pg.keyboard.type('1'); await wait(120); judge(await pg.evaluate(SEE), `${m}, typing`); if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${m.replace(/\W+/g, '-')}.png` });
    await pg.evaluate(() => { document.querySelector('#u-scroll').scrollTop -= 160; }); await wait(60); await pg.keyboard.type('2'); await wait(150); judge(await pg.evaluate(SEE), `${m}, typing after a look at the question`);
    await box.fill(wrong); await pg.keyboard.press('Enter'); await wait(200); const s = await pg.evaluate(SEE); ok(s && s.fb !== false && s.fb !== null, `${m}: the message after a miss is in view with the box (${s && [s.fb, ...s.at]})`); if (kb) await pg.evaluate(() => __kb(0)); await pg.evaluate(() => new Promise(r => { document.activeElement.blur(); setTimeout(() => requestAnimationFrame(r), 420); })); const h1 = await sheet();   /* the page's own clock: it lowers the sheet 300 ms after the box is left, and on a busy computer the test's clock runs ahead of it */ ok(Math.abs(h1 - h0) <= 1, `${m}: after typing the sheet has its height back (${h0}, ${h1})`); };
  await pg.goto('file://' + ROOT + u.out + '#practise'); await wait(300);
  const list = await pg.evaluate(() => { const own = Object.keys(JetSkills).filter(k => document.querySelector(`button[data-s="${k}"]`)), f = own.filter(k => JetSkills[k].kind === 'formula'); return [...f.map(k => [k, true]), ...own.filter(k => !f.includes(k)).slice(0, 1).map(k => [k, false])]; });
  for (const [id, f] of list) for (const stage of [0, 1, 2]) { await pg.evaluate(([i, n]) => Object.assign(JetPractice.skill(i), { stage: n, guided: n, mastered: false, streak: 0 }), [id, stage]); await pg.locator(`button[data-s="${id}"]`).first().evaluate(e => e.click()); await wait(200);
    await typing(pg.locator('.u-part:not([hidden]) .item form input:not(:disabled)').filter({ visible: true }).first(), `${size} ${id} ${['worked', 'guided', 'on your own'][stage]}`, f ? '1' : '987654321'); }
  await pg.goto('about:blank'); await pg.goto('file://' + ROOT + u.out + '#watch'); await pg.waitForFunction(() => window.__lesson); await wait(300);
  for (const [i, f] of await pg.evaluate(() => LESSON.steps.map((s, i) => [i, s.ask && !s.ask.choices ? !!s.ask.expr : null]).filter(([, f]) => f !== null))) { await pg.evaluate(i => __lesson.go(i), i); await wait(400);
    if (!kb) { const s = await pg.evaluate(() => [document.querySelector('.u-sheet').getBoundingClientRect().height, innerHeight]); ok(s[0] <= s[1] / 2 + 1, `${size} Watch step ${i + 1}: a question that opens leaves the picture in view (${s})`); }
    await typing(pg.locator('#numIn'), `${size} Watch step ${i + 1}${f ? ', a formula' : ''}`, f ? '1' : '987654321'); }
  /* the right answer shuts the box: the sheet goes back by itself, with what the page says in view */
  if (!kb) for (const [i, v] of await pg.evaluate(() => LESSON.steps.map((s, i) => [i, s.ask && !s.ask.choices ? String(s.ask.expr ?? s.ask.num) : null]).filter(([, v]) => v !== null))) { const m = `${size} Watch step ${i + 1}, the right answer`; await pg.evaluate(i => __lesson.go(i), i); await wait(400);
    const high = () => pg.evaluate(() => document.querySelector('.u-sheet').offsetHeight), h0 = await high(); await pg.locator('#numIn').tap(); await pg.locator('#numIn').fill(v); const up = await high(); await pg.keyboard.press('Enter'); await wait(900);
    const s = await pg.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), S = r('#u-scroll'), f = r('.ask .fb'); return { h: document.querySelector('.u-sheet').offsetHeight, fb: f.top >= r('#u-seg').bottom - 1 && Math.min(f.bottom, f.top + 24) <= Math.min(S.bottom, innerHeight) + 1, right: document.querySelector('.ask .fb').classList.contains('ok'), go: !!document.querySelector('.u-lesson .ask .go').offsetParent }; });
    ok(up > h0 && Math.abs(s.h - h0) <= 1, `${m}: the sheet goes up for typing and back (${h0}, ${up}, ${s.h})`); ok(s.right && s.fb && s.go, `${m}: what the page says is in view (${JSON.stringify(s)})`); }
  ok(!errs.length, `${size}: no page errors (${errs[0]})`); await ctx.close(); }
await b.close(); console.log(`keyboard: ${passes} passed, ${fails} failed · ${all} cases typed in a small window, ${tight} where the keys do not fit too`); process.exit(fails ? 1 : 0);
