/* A built unit page under a real finger (touches sent to the browser, which scrolls by itself where the page lets it).
     node kit/lesson/test/swipe.mjs [unit ...]
   At 360x640 and 390x844, in Watch, Practise and Do:
   1  a swipe up on the sheet's text raises the sheet under the finger, no frame jumps, and the text scrolls only once the sheet is at full height
   2  one long swipe goes on into the text, and what runs on after it gives way to the page's own scrolling; at full height a swipe scrolls it; a swipe down goes back through the text first and then lowers the sheet
   3  a short swipe is enough, up and down; at peek a swipe up brings the sheet back; a finger that takes a moving sheet makes no jump
   4  sideways, two fingers, a slider, the drawing pad, the box being typed in and an open keyboard: the sheet stays where it is
   5  after a swipe a tap still counts, Enter on the handle still changes the sheet, and the handle can be dragged from anywhere in its strip
   6  something that takes the touched text away in mid-swipe leaves no sheet hanging
   7  planted: without the swipe the check of 1 fails
   Last line: "swipe: N passed, M failed". */
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs'; import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), units = (await import('./units.mjs')).pick(process.argv.slice(2));
let pass = 0, fail = 0; const ok = (c, m, i = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${m}${i !== '' ? ': ' + JSON.stringify(i) : ''}`); } };
const b = await chromium.launch(), PARTS = ['watch', 'practise', 'do'];
const open = async (out, w, h, part, init) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); if (init) await p.addInitScript(init);
  await p.goto(`file://${ROOT}${out}#${part}`); await p.waitForFunction(() => window.__lesson); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const s = p.locator('.u-part:not([hidden]) .mount > button'); if (await s.count() && await s.first().isVisible()) { await s.first().click(); await p.waitForTimeout(500); }
  const cdp = await c.newCDPSession(p), T = (type, ...q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q.map(([x, y], id) => ({ x, y, id })) });
  const st = () => p.evaluate(() => { const s = document.querySelector('#u-sheet'); return { snap: s.dataset.snap, h: Math.round(innerHeight - s.getBoundingClientRect().top), y: Math.round(document.querySelector('#u-scroll').scrollTop), drag: s.classList.contains('u-drag') }; });
  const still = async () => { let a = await st(); for (let i = 0; i < 30; i++) { await p.waitForTimeout(120); const z = await st(); if (z.h === a.h && z.y === a.y && !z.drag) return z; a = z; } return a; };
  /* from (x, y) by dy in n movements; returns the state after each, and at rest */
  const swipe = async (x, y, dy, { n = 10, dx = 0, lift = true, rest = 0 } = {}) => { const seen = []; await T('touchStart', [x, y]); for (let i = 1; i <= n; i++) { await T('touchMove', [x + dx * i / n, y + dy * i / n]); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); seen.push(await st()); } if (rest) await p.waitForTimeout(rest); if (lift) await T('touchEnd'); return { seen, end: lift ? await still() : seen[n - 1] }; };
  /* a place on the sheet's plain text or ground, low enough for a swipe up: nothing there takes the finger itself */
  const spot = (at = .7) => p.evaluate(at => { const s = document.querySelector('#u-sheet'), r = s.getBoundingClientRect(), lo = r.top + 60, hi = innerHeight - 8; for (let k = 0; k < 40; k++) { const y = lo + (hi - lo) * ((at + k / 40) % 1), x = 30 + (k % 5) * 60, e = document.elementFromPoint(x, y); if (e && s.contains(e) && !e.closest('input,canvas,textarea,select,#u-handle,.slider,.chips,button')) return [x, y]; } return [30, hi]; }, at);
  const set = async v => { for (let i = 0; i < 5; i++) { if ((await still()).snap === v) break; await p.evaluate(() => document.querySelector('#u-handle').click()); } await p.evaluate(() => { document.querySelector('#u-scroll').scrollTop = 0; document.activeElement.blur(); }); return still(); };
  return { c, p, T, st, still, swipe, spot, set, errs, full: h - await p.evaluate(() => Math.round(document.querySelector('#u-bar').getBoundingClientRect().height)) }; };
/* 1, also the one the planted fault must fail */
const raises = async t => { const a = await t.set('half'), [x, y] = await t.spot(), by = Math.min(150, t.full - a.h - 4), r = await t.swipe(x, y, -by), S = [a, ...r.seen], step = by / 10;
  const jump = S.slice(1).map((s, i) => s.h - S[i].h).filter(d => d < -1 || d > 2 * step + 2), scrolled = r.seen.filter(s => s.y > a.y + 1 && s.h < t.full - 1).length;
  return { good: r.end.snap === 'full' && r.end.h >= t.full - 1 && !jump.length && !scrolled && S[10].h > a.h + by / 2, a, end: r.end, jump, scrolled }; };
for (const { unit: id, out } of units) {
  await Promise.all([[360, 640], [390, 844]].flatMap(([w, h]) => PARTS.map(async part => { const t = await open(out, w, h, part), m = `${id} ${w}x${h} ${part}: `, { p } = t;
    if (!await p.evaluate(k => { const s = document.querySelector(`.u-part[data-part="${k}"]`); return s && !s.hidden; }, part)) { ok(false, m + 'the part did not open'); await t.c.close(); return; }
    let r = await raises(t); ok(r.good, m + 'a swipe up on the text raises the sheet, without a jump, before the text scrolls', r);
    const room = () => p.evaluate(() => { const s = document.querySelector('#u-scroll'); return s.scrollHeight - s.clientHeight; });
    let a = await t.set('half'), [x, y] = await t.spot(.9); const more = t.full - a.h + 60;
    r = await t.swipe(x, y, -Math.min(more, y - 4), { n: 16 }); const can = Math.min(more, y - 4) > t.full - a.h + 30 && await room() > 40; ok(r.end.snap === 'full' && (!can || r.end.y > 20), m + 'one long swipe raises the sheet and goes on into the text', r.end);
    a = await t.set('half'); [x, y] = await t.spot(.9); if (can) { await t.T('touchStart', [x, y]); for (let i = 1; i <= 8; i++) { await t.T('touchMove', [x, y - i * Math.min(more, y - 4) / 8]); await p.waitForTimeout(12); } await t.T('touchEnd'); await p.waitForTimeout(40); await p.evaluate(() => { document.querySelector('#u-scroll').scrollTop = 0; }); await p.waitForTimeout(500); const e = await t.st(); ok(e.y < 2, m + 'text that runs on after a swipe stops when the page scrolls it itself (a new step)', e); }
    a = await t.set('full'); if (await room() > 80) { [x, y] = await t.spot(.8); r = await t.swipe(x, y, -200); ok(r.end.snap === 'full' && r.end.y > 40, m + 'at full height a swipe scrolls the text', r.end);
      const from = r.end.y; [x, y] = await t.spot(.2); r = await t.swipe(x, y, 40); ok(r.end.snap === 'full' && r.end.y < from, m + 'a swipe down goes back through the text first', { from, end: r.end }); }
    a = await t.set('full'); [x, y] = await t.spot(.2); r = await t.swipe(x, y, 45, { n: 5 }); ok(r.end.snap === 'half' && r.end.h < a.h, m + 'a short swipe down at the top of the text lowers the sheet one step', r.end);
    a = await t.set('half'); [x, y] = await t.spot(.5); r = await t.swipe(x, y, 60, { n: 5 }); ok(r.end.snap === 'peek', m + 'and one more to peek', r.end);
    r = await t.swipe(w / 2, h - 30, -45, { n: 5 }); ok(r.end.snap !== 'peek' && r.end.h > 140, m + 'at peek a short swipe up brings the sheet back', r.end);
    /* a sheet on its way is taken where it is */
    await t.set('half'); await p.evaluate(() => document.querySelector('#u-handle').click()); await p.waitForTimeout(60); { const z = await t.st(), q = [w / 2, h - 40]; if (z.h < t.full - 8) { await t.T('touchStart', q); await t.T('touchMove', [q[0], q[1] + 3]); await p.waitForTimeout(40); const g = await t.st(); await t.T('touchEnd'); const e = await t.still(); ok(!g.drag || g.h >= z.h - 6, m + 'a moving sheet makes no jump when a finger takes it', { z, g, e }); } }
    /* not the sheet's */
    const stays = async (name, f) => { const z = await t.set('half'); const did = await f(z); if (did === false) return; const e = await t.still(); ok(e.snap === z.snap && Math.abs(e.h - z.h) < 2, m + name + ' leaves the sheet where it is', { z, e }); };
    await stays('a sideways swipe', async () => { [x, y] = await t.spot(); await t.swipe(w - 60, y, -14, { dx: -120 }); });
    await stays('two fingers', async () => { [x, y] = await t.spot(); await t.T('touchStart', [x, y], [x + 80, y]); for (let i = 1; i < 8; i++) await t.T('touchMove', [x, y - 12 * i], [x + 80, y - 12 * i]); await t.T('touchEnd'); });
    const on = sel => p.evaluate(sel => { const S = document.querySelector('#u-scroll'), e = [...document.querySelectorAll(sel)].find(e => S.contains(e) && e.getClientRects().length && !e.disabled); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, innerHeight]; }, sel);
    await stays('a finger on a slider', async () => { const q = await on('input[type=range]'); if (!q || q[1] > h - 4) return false; await t.swipe(q[0], q[1], -90); });
    if (part === 'practise') await stays('a finger on the drawing pad', async () => { const o = await on('button[data-t="pad"]'); if (!o) return false; await p.evaluate(() => [...document.querySelectorAll('#u-scroll button[data-t="pad"]')].find(e => e.getClientRects().length).click()); await p.waitForTimeout(200); await t.set('half'); const q = await on('.pad canvas'); if (!q) return false; await t.swipe(q[0], Math.min(q[1], h - 6), -60); await p.evaluate(() => [...document.querySelectorAll('#u-scroll button[data-t="pad"]')].find(e => e.getClientRects().length).click()); });
    if (part !== 'watch') await stays('a finger in the box being typed in', async () => { const q = await on('input:not([type=range]):not([type=checkbox]):not([type=radio])'); if (!q || q[1] > h - 4) return false;  await p.touchscreen.tap(q[0], q[1]); await p.waitForTimeout(200); await t.still(); const q2 = await on('input:focus'); if (!q2) return false; await t.swipe(q2[0], q2[1], -70); });
    /* a tap, the handle, a text that goes away */
    await t.set('half'); [x, y] = await t.spot(); await t.swipe(x, y, -90); { const q = await p.evaluate(() => { const s = [...document.querySelectorAll('#u-seg a,#u-seg button')].find(e => e.getAttribute('aria-current') !== 'page' && e.getAttribute('aria-selected') !== 'true' && e.getClientRects().length), r = s && s.getBoundingClientRect(); window.__tap = 0; if (s) s.addEventListener('click', e => { __tap++; e.preventDefault(); e.stopImmediatePropagation(); }, true); return s && [r.left + r.width / 2, r.top + r.height / 2]; }); if (q) { await p.touchscreen.tap(...q); await p.waitForTimeout(100); ok(await p.evaluate(() => __tap === 1), m + 'the first tap after a swipe counts'); } }
    a = await t.set('half'); await p.focus('#u-handle'); await p.keyboard.press('Enter'); { const e = await t.still(); ok(e.snap !== 'half', m + 'Enter on the handle changes the sheet', e); }
    a = await t.set('half'); { const top = h - a.h; r = await t.swipe(24, top + 12, -(t.full - a.h) * .75); ok(r.end.snap === 'full', m + 'the handle can be dragged from the edge of its strip', r.end); }
    a = await t.set('half'); [x, y] = await t.spot(); r = await t.swipe(x, y, -60, { n: 4, lift: false }); await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); (e && e.closest('#u-scroll *') || document.querySelector('#u-scroll').lastElementChild).remove(); }, [x, y - 60]); await t.T('touchEnd'); { const e = await t.still(); ok(!e.drag && [t.full, a.h, 120].some(v => Math.abs(v - e.h) < 2), m + 'text taken away in mid-swipe leaves no sheet hanging', e); }
    ok(!t.errs.length, m + 'no script error', t.errs); await t.c.close(); })));
  /* the keyboard open over the page: the visible part of the window is 300 px lower */
  { const t = await open(out, 390, 844, 'practise', () => { const g = Object.getOwnPropertyDescriptor(VisualViewport.prototype, 'height').get; Object.defineProperty(VisualViewport.prototype, 'height', { get() { return g.call(this) - (window.__kb ? 300 : 0); } }); });
    await t.p.evaluate(() => { window.__kb = true; visualViewport.dispatchEvent(new Event('resize')); }); const z = await t.still(); await t.swipe(60, 300, 90); await t.swipe(60, 400, -90); const e = await t.still(); ok(e.h === z.h && e.snap === z.snap, `${id} practise: with the keyboard open the sheet stays`, { z, e }); await t.c.close(); }
  { const t = await open(out, 390, 844, 'watch', () => { const add = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (n, f, o) { if (n === 'touchmove' && this.id === 'u-sheet') return; return add.call(this, n, f, o); }; }); ok(!(await raises(t)).good, `${id} planted: a sheet that only its handle moves is caught`); await t.c.close(); }
}
await b.close(); console.log(`swipe: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
