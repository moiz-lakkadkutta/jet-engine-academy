#!/usr/bin/env node
/* The unit page's layout in small windows (player batch 2, lane L): node kit/lesson/test/layout.mjs [unit ...]
   Opens each built unit's Practise at the worked example, a guided problem and the exam stage, and its Review, in the windows
   the testers failed in, and reads the page as a learner sees it (elementFromPoint, never a class name):
     L1  at most one answer row stands over the words under it; it carries its step's name; it never covers another box, its
         Check, or the question; in a short window, and when several rows are open, none does
     L2  a phone opens with the question readable, with the keyboard open too
     L3  a picture that is not the problem's own takes a third of the window at most
     L4  whatever takes the keyboard's focus shows it, in Windows' high contrast (forced colours) too
     L5  the open calculator leaves the question and its box in view; after a miss the old text is selected
     L6  no picture label is cut at the edge once answered; a caption with more to read says so; no id twice
     L8  no two labels of the stage's picture lie on one another, on the home, in Review, Practise and Do
     L9  the stage's picture is framed again when the window is resized: the same frame as a page opened at that size; and a
         phone turned with Watch open, both ways, keeps every label and cuts none
     L10 a label stays with the thing it names in a narrow side column and a low window (data-obj, data-on, data-by): Review, Practise, Watch
     L13 at 640x400 (1280x800 at 200 % zoom) what has the focus is on screen and clear of the bars, in the Watch and as each skill's problem opens
     SHOTS=<folder> saves a picture of every state. */
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), want = process.argv.slice(2).filter(a => !a.startsWith('--'));
const units = (await import('./units.mjs')).pick(want);
if (!units.length) { console.error(`layout: no built unit ${want.join(', ') || 'at all'} in tools/pages.json "units"`); process.exit(1); }
const SHOTS = process.env.SHOTS; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const WINDOWS = [[390, 844], [390, 460, 'keyboard'], [640, 400], [640, 360], [1280, 800], [1366, 768]];
let fails = 0, passes = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const b = await chromium.launch();

/* what the sheet shows now: read at the scroll position the page chose, then at every position down to its end */
const LOOK = () => {
  const sc = document.querySelector('#u-scroll'), seg = document.querySelector('#u-seg'), it = [...document.querySelectorAll('.u-part:not([hidden]) .item')].find(e => e.offsetParent); if (!it) return null;
  const S = sc.getBoundingClientRect(), lo = S.top + (seg.offsetParent ? seg.offsetHeight : 0), hi = Math.min(S.bottom, innerHeight);
  const lines = el => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()].filter(q => q.width > 4 && q.height > 6); };
  const seen = q => { const y = q.top + q.height / 2; if (y < lo || y > hi) return false; return [.1, .5, .9].every(k => { const e = document.elementFromPoint(q.left + q.width * k, y); return !!e && (it.contains(e) || e.contains(it)) && !(e.closest('form') || e.closest('li.blank')); }); };
  const ctx = it.querySelector(':scope > .ctx'), L = lines(ctx), rows = [...it.querySelectorAll('form.num-row')].filter(f => f.offsetParent && f.querySelector('input:not(:disabled)'));
  const natural = f => { const p = f.style.position; f.style.position = 'static'; const t = f.getBoundingClientRect(); f.style.position = p; return t; };
  const box = f => { const li = f.closest('li.blank'); return li && getComputedStyle(li).position === 'sticky' ? li : f; };   // what is pinned: the row, or its whole step
  const pinned = rows.filter(f => { const e = box(f); return getComputedStyle(e).position === 'sticky' && Math.abs(natural(e).top - e.getBoundingClientRect().top) > 1; });
  const step = f => { const li = f.closest('li'); return (li ? li.querySelector('.lab').firstChild.textContent : (f.querySelector('label') || {}).textContent || '').trim(); };
  const named = f => { const want = step(f), F = box(f).getBoundingClientRect(); return !want || [...box(f).querySelectorAll('label, .lab')].some(e => { const r = e.getBoundingClientRect(); return e.textContent.includes(want) && r.width > 8 && r.height > 8 && r.top >= F.top - 1 && r.bottom <= F.bottom + 1; }); };
  const cover = pinned.flatMap(f => { const F = box(f).getBoundingClientRect(), hit = e => { const r = e.getBoundingClientRect(); return e.offsetParent && !f.contains(e) && r.bottom > F.top + 4 && r.top < F.bottom - 4 && r.right > F.left && r.left < F.right; }; return [...it.querySelectorAll('form.num-row input:not(:disabled), form.num-row .btn.primary')].filter(hit).map(e => e.tagName + ' of ' + step(e.closest('form'))); });
  return { ctxSeen: L.filter(seen).length, ctxLines: L.length, pinned: pinned.map(step), unnamed: pinned.filter(f => !named(f)).map(step), cover, rows: rows.length, top: sc.scrollTop, max: sc.scrollHeight - sc.clientHeight, snap: document.querySelector('#u-sheet') ? document.querySelector('#u-sheet').dataset.snap : '' };
};

const jobs = [];
for (const u of units) for (const [w, h, kb] of WINDOWS) jobs.push([u, w, h, kb]);
async function run([u, w, h, kb]) {
  const id = u.unit, at = `${w}x${h}${kb ? ' (keyboard open)' : ''}`, phone = w < 600, short = h <= 520 && !phone;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: phone });
  await ctx.route(/^(https?|wss?):/, r => r.abort());
  const pg = await ctx.newPage(); await pg.goto('file://' + ROOT + u.out + '#theme=light'); await pg.waitForTimeout(200);
  const hook = await pg.evaluate(() => document.querySelector('#u-stage .u-fig svg').getAttribute('aria-label'));
  const pick = await pg.evaluate(() => { const ids = window.JET_UNIT.skills, S = window.JetSkills; return { num: ids.find(i => S[i].kind !== 'formula'), all: ids, pre: (window.JET_UNIT.pre || []).length }; });
  const states = [['worked', pick.num, 0], ['guided', pick.num, 1], ['alone', pick.num, 2], ['exam', pick.num, 2], ...(pick.pre ? [['review', null, 0]] : [])];
  for (const [name, sk, stage] of states) {
    const seed = sk ? { v: 1, skills: Object.fromEntries(pick.all.map(i => [i, i === sk ? { stage, streak: stage > 1 ? 1 : 0, right: stage, tries: stage, guided: stage ? 1 : 0, mastered: false, seen: [] } : { stage: 2, streak: 3, right: 3, tries: 3, mastered: true, box: 3, due: Date.now() + 9e9, seen: [] }])), done: {} } : null;
    await pg.goto('about:blank'); await pg.goto('file://' + ROOT + u.out + '#theme=light');
    await pg.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('jet-course-skills', JSON.stringify(s)); }, seed);
    await pg.goto('about:blank'); await pg.goto('file://' + ROOT + u.out + (sk && name !== 'exam' ? '#practise' : sk ? '' : '#review')); await pg.waitForTimeout(250);
    /* a problem of several steps on your own (P.multi), the same one in each unit's own skill: the final box alone, and after a miss every step open at once */
    if (name === 'exam') { await pg.evaluate(i => { const S = window.JetSkills[i], g = S.gen; S.gen = (...a) => { let p; for (let k = 0; k < 60; k++) { p = g.apply(S, a); if (p.steps.length > 1) break; } p.multi = true; p.steps.forEach(x => { delete x.key; }); return p; }; location.hash = '#practise'; }, sk); await pg.waitForTimeout(350); }
    const start = pg.locator('.u-part:not([hidden]) .mount > button'); if (await start.count() && await start.first().isVisible()) { await start.first().click(); await pg.waitForTimeout(250); }
    const tag = `${id} ${at} ${name}:`, v = await pg.evaluate(LOOK); if (!v) { ok(false, `${tag} no problem on the page`); continue; }
    if (name === 'exam') ok(v.rows === 1, `${tag} the final box alone (${v.rows})`);
    if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${id}-${w}x${h}-${name}.png` });
    if (!phone) { const s = await pg.evaluate(() => ({ label: (document.querySelector('#u-stage .u-fig svg') || { getAttribute() {} }).getAttribute('aria-label'), px: getComputedStyle(document.querySelector('#u-stage')).visibility === 'hidden' ? 0 : document.querySelector('#u-stage').getBoundingClientRect().width, wide: document.documentElement.scrollWidth <= innerWidth }));
      ok(s.wide && (s.label !== hook || !s.px || (s.px <= w * .36 && s.px >= 300)), `${tag} L3: the unit's own picture, which is not the problem's, takes a third of the window at most, and is left out where that is too narrow to read (${Math.round(s.px)} px)`); }
    ok(v.ctxSeen === v.ctxLines || (v.ctxSeen >= 5 && h < 520), `${tag} L2: the question can be read as the problem opens (${v.ctxSeen} of ${v.ctxLines} lines; sheet ${v.snap})`);
    const pins = async (v, tag) => {
    const seen = [v]; for (let y = 0; y <= v.max; y += Math.max(40, Math.round(h / 8))) { await pg.evaluate(t => { document.querySelector('#u-scroll').scrollTop = t; }, y); seen.push(await pg.evaluate(LOOK)); }
    const most = Math.max(...seen.map(x => x.pinned.length)), un = [...new Set(seen.flatMap(x => x.unnamed))], cov = [...new Set(seen.flatMap(x => x.cover))];
    ok(most <= (short || kb || v.rows > 1 ? 0 : 1), `${tag} L1: ${short || kb ? 'no row is pinned in a short window' : v.rows > 1 ? 'no row is pinned while several are open' : 'at most one row is pinned'} (${most}, ${v.rows} open)`);
    ok(!un.length, `${tag} L1: the pinned row carries its step's name (${un.join('; ')})`);
    ok(!cov.length, `${tag} L1: the pinned row covers no other box or Check (${cov.join('; ')})`);
    }; await pins(v, tag);
    if (name === 'exam') { const box = pg.locator('.u-part:not([hidden]) .item form.final input'); if (!await box.count()) continue; await box.fill(String(await pg.evaluate(() => +(window.__practice.P.ans * 1.37 + 7).toPrecision(5)))); await box.press('Enter'); await pg.waitForTimeout(150);
      const m = await pg.evaluate(LOOK), t2 = `${tag} after a miss,`, f = await pg.evaluate(() => { const fb = [...document.querySelectorAll('.item .fb')].find(e => e.offsetParent), i = document.activeElement, sc = document.querySelector('#u-scroll').getBoundingClientRect(), a = i.getBoundingClientRect(), r = fb ? fb.getBoundingClientRect() : a; return { input: i.matches('.item form input'), box: a.top >= sc.top && a.bottom <= sc.bottom + 1, msg: !!fb && r.top + 20 <= sc.bottom && r.top >= sc.top, steps: [...document.querySelectorAll('.item .chain .lab')].filter(e => { const q = e.getBoundingClientRect(); return q.top >= sc.top + document.querySelector('#u-seg').offsetHeight - 1 && q.bottom <= sc.bottom; }).length }; });
      ok(m.rows > 1, `${t2} every step is open at once (${m.rows})`); ok(f.input && f.box && f.msg && (h < 520 || f.steps > 1), `${t2} the box, its message and a step that came back are on screen (${JSON.stringify(f)})`); if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${id}-${w}x${h}-exam-missed.png` }); await pins(m, t2); }
  }
  await ctx.close();
}
/* an iPhone's keyboard lies over the page and only visualViewport says so: the box being typed in stays above it */
async function keyboard(u) {
  const id = u.unit, tag = `${id} 390x844 with an iPhone's keyboard:`, KB = 336, ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true });
  await ctx.route(/^(https?|wss?):/, r => r.abort());
  await ctx.addInitScript(() => { const v = new EventTarget(); Object.assign(v, { width: innerWidth, height: innerHeight, offsetTop: 0, offsetLeft: 0, scale: 1 }); Object.defineProperty(window, 'visualViewport', { value: v }); window.__kb = h => { v.height = innerHeight - h; v.dispatchEvent(new Event('resize')); }; });
  const pg = await ctx.newPage(); await pg.goto('file://' + ROOT + u.out + '#practise'); await pg.waitForTimeout(400);
  const i = pg.locator('.u-part[data-part="practise"] .item input:not(:disabled)').first(); await i.focus(); await pg.evaluate(k => __kb(k), KB); await pg.waitForTimeout(200);
  if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${id}-iphone-keyboard.png` });
  const r = await i.evaluate((e, k) => { const q = e.getBoundingClientRect(), t = document.elementFromPoint(q.left + 8, q.top + q.height / 2), s = document.querySelector('#u-scroll').getBoundingClientRect(); return { top: q.top, bottom: q.bottom, edge: innerHeight - k, hit: t === e, foot: s.bottom }; }, KB);
  ok(r.hit && r.bottom <= r.edge - 4 && r.foot <= r.edge + 1, `${tag} L2: the box being typed in is above the keyboard (${JSON.stringify(r)})`);
  await pg.evaluate(() => __kb(0)); await pg.waitForTimeout(150); const back = await pg.evaluate(() => innerHeight - document.querySelector('#u-scroll').getBoundingClientRect().bottom);
  ok(Math.abs(back) <= 1, `${tag} L2: the sheet is back at the foot of the window when the keyboard goes (${back})`);
  await ctx.close();
}
/* L4: Tab through each part. The focused control must look different from itself without focus */
async function focus(u, forced) {
  const tag = `${u.unit} 1280x800${forced ? ' forced colours' : ''}:`, ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', forcedColors: forced ? 'active' : 'none' }), pg = await ctx.newPage(), bad = new Set(); let n = 0;
  await ctx.route(/^(https?|wss?):/, r => r.abort());
  for (const h of ['', '#watch', '#practise', '#do']) { await pg.goto('about:blank'); await pg.goto('file://' + ROOT + u.out + h); await pg.waitForTimeout(300);
    if (h === '#do') await pg.evaluate(() => { document.querySelector('#do .model').hidden = false; });
    const seen = new Set();
    for (let k = 0; k < 60; k++) { await pg.keyboard.press('Tab');
      const r = await pg.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const look = () => { const c = getComputedStyle(e); return [c.boxShadow, c.outlineStyle === 'none' || !parseFloat(c.outlineWidth) ? '' : c.outlineStyle + c.outlineWidth + c.outlineColor, c.borderColor + c.borderWidth].join('|'); }; const key = (e.dataset.k9 = e.dataset.k9 || Math.random().toString(36).slice(2)), on = look(); e.blur(); const off = look(); e.focus({ preventScroll: true, focusVisible: true }); return { key, same: on === off, name: `${e.tagName.toLowerCase()}.${e.className} "${(e.getAttribute('aria-label') || e.textContent || e.type || '').trim().slice(0, 24)}"` }; });
      if (!r || seen.has(r.key)) break; seen.add(r.key); n++; if (r.same) bad.add(`${h || 'home'} ${r.name}`); } }
  ok(n > 20 && !bad.size, `${tag} L4: every control shows the focus (${n} tried; ${[...bad].slice(0, 6).join('; ')})`); await ctx.close();
}
/* L13: 1280x800 at 200 % zoom. What has the focus is on screen and clear of the bars: a choice reached by Tab, after a wrong choice (where
   Enter then picks nothing out of sight, and Tab goes to a choice in view), after a wrong number, and as every skill's problem opens */
const CLEAR = () => { const e = document.activeElement; if (!e || e === document.body) return 'nothing has the focus'; const r = [...e.getClientRects()].find(q => q.width > 4) || e.getBoundingClientRect(), x = r.left + Math.min(12, r.width / 2);
  const over = [r.top + 4, Math.min(r.bottom - 4, r.top + 60)].map(y => { const t = document.elementFromPoint(x, y); return !t ? 'off the screen' : e.contains(t) || t.contains(e) ? '' : 'under ' + t.tagName.toLowerCase() + '.' + (t.closest('.u-seg,.cbar') || t).className; }).filter(Boolean); return over.length ? `"${e.textContent.trim().slice(0, 30)}" at ${Math.round(r.top)}: ${over.join(', ')}` : ''; };
async function zoomed(u) {
  const tag = `${u.unit} 640x400:`, ctx = await b.newContext({ viewport: { width: 640, height: 400 }, reducedMotion: 'reduce' }), pg = await ctx.newPage(), bad = [], url = 'file://' + ROOT + u.out; let n = 0; await ctx.route(/^(https?|wss?):/, r => r.abort());
  const see = async (what, wait = 250) => { await pg.waitForTimeout(wait); n++; const r = await pg.evaluate(CLEAR); if (r) { bad.push(`${what}: ${r}`); if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${u.unit}-640-${what.replace(/\W+/g, '-')}.png` }); } };
  await pg.goto(url + '#watch'); await pg.waitForTimeout(400); const S = await pg.evaluate(() => LESSON.steps.map((s, i) => s.ask && { i, n: (s.ask.choices || []).length, ans: s.ask.ans, num: s.ask.num, tol: s.ask.tol, traps: s.ask.traps, guess: !!s.ask.guess }).filter(Boolean));
  for (const s of S) { await pg.evaluate(k => __lesson.go(k), s.i); await pg.waitForTimeout(300);
    if (s.n && !s.guess) { const w = s.ans ? 0 : 1; await pg.locator(`.ask .choices button[data-j="${w}"]`).evaluate(e => e.focus()); if (w) { await pg.keyboard.press('Shift+Tab'); await pg.keyboard.press('Tab'); } else { await pg.keyboard.press('Tab'); await pg.keyboard.press('Shift+Tab'); } await see(`step ${s.i + 1}, a choice`);
      await pg.keyboard.press('Enter'); await see(`step ${s.i + 1}, after a wrong choice`); const on = await pg.evaluate(() => document.activeElement.matches('.choices button')); if (!on) { const twice = await pg.evaluate(() => document.querySelector('.ask .notes').textContent); if (twice) bad.push(`step ${s.i + 1}: the note has the focus and is announced too`); await pg.keyboard.press('Enter'); const done = await pg.evaluate(() => !document.querySelector('.ask .go').hidden); if (done) bad.push(`step ${s.i + 1}: Enter on the note picked an answer`); await pg.keyboard.press('Tab'); await see(`step ${s.i + 1}, Tab from the note`); if (!await pg.evaluate(() => document.activeElement.matches('.choices button:not([aria-disabled])'))) bad.push(`step ${s.i + 1}: Tab from the note does not lead to a choice`); } }
    else if (s.num !== undefined) { const m = await pg.evaluate(([a, miss]) => eval(miss)(a.num, a.tol, a.traps), [s, `(${MISS})`]); await pg.locator('#numIn').fill(m); await pg.locator('#numIn').press('Enter'); await see(`step ${s.i + 1}, after a wrong number`); } }
  /* the resume card lies over the stage: nothing under it takes the focus, forwards or backwards; once it is gone the stage is as before */
  await pg.evaluate(() => __lesson.go(2)); await pg.waitForTimeout(150); await pg.goto('about:blank'); await pg.goto(url + '#watch'); await pg.waitForTimeout(400);
  const card = () => pg.evaluate(() => { const c = document.querySelector('#u-resume'), e = document.activeElement; return { up: !c.hidden, under: !!e && !!e.closest('#u-stage') && !c.contains(e) ? `${e.tagName.toLowerCase()}#${e.id}` : '', inert: document.querySelectorAll('#u-stage [inert], #u-stage[inert]').length }; });
  if (!(await card()).up) bad.push('the resume card did not come up'); else { const hit = new Set();
    for (const k of ['Shift+Tab', 'Tab']) for (let i = 0; i < 40; i++) { await pg.keyboard.press(k); const c = await card(); if (c.under) hit.add(`${c.under} by ${k}`); } n++; if (hit.size) bad.push(`under the resume card the focus lands on ${[...hit].join(', ')}`);
    await pg.locator('#u-resume [data-r="1"]').evaluate(e => e.click()); await pg.waitForTimeout(150); const c = await card(); if (c.up || c.inert) bad.push(`the card is answered, but the stage is still shut (${JSON.stringify(c)})`); }
  const ids = await pg.evaluate(() => [...JET_UNIT.skills, ...JET_UNIT.deep || []].map(i => [i, !!JetSkills[i].depth])); let named = 0;
  for (const [id, deep] of ids) { await pg.evaluate(([all, id]) => { const d = { stage: 2, streak: 3, right: 3, tries: 3, mastered: true, box: 3, due: Date.now() + 9e9, seen: [] }; localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, skills: Object.fromEntries(all.map(i => [i, i === id ? { stage: 2, streak: 0, right: 2, tries: 2, guided: 1, mastered: false, seen: [] } : d])), done: {} })); }, [ids.map(x => x[0]), id]);
    await pg.goto('about:blank'); await pg.goto(url + (deep ? '#deep' : '#practise')); await pg.waitForTimeout(200); await pg.locator(`button[data-s="${id}"]`).first().evaluate(e => e.click()); await see(`${id} opens`);
    const q = await pg.evaluate(() => { const it = [...document.querySelectorAll('.item')].find(e => e.offsetParent), g = document.querySelector('#u-seg'), lo = g.getBoundingClientRect().bottom, m = it.querySelector(':scope > .meta').getBoundingClientRect(), c = it.querySelector(':scope > .ctx').getBoundingClientRect(); return { fits: c.bottom - m.top <= innerHeight - lo - 17, name: Math.round(m.top - lo) }; }); if (q.fits) { named++; if (q.name < 0) bad.push(`${id}: its name fits above the question, but is ${-q.name} px under the bar`); } }
  const least = ids.length + S.reduce((k, s) => k + (s.n && !s.guess ? 2 : s.num !== undefined ? 1 : 0), 0); ok(n >= least && !bad.length, `${tag} L13: what has the focus is on screen, clear of the bars (${n} looked at, ${named} problems open with the skill's name; ${bad.length} not: ${bad.slice(0, 8).join('; ')})`); await ctx.close(); }
/* a number that is a plain miss for this answer: outside its tolerance and 1 %, no rounding of it, near no named slip and no soft message. In the page */
const MISS = (ans, tol, traps) => [1.37, .73, 1.61, .58, 2.3, .41].map(f => String(+((ans || 1) * f).toPrecision(5))).find(t => { const v = +t, d = Math.abs(v - ans); return d > tol && d > .01 * Math.abs(ans) && !LP.isRounding(v, ans) && !LP.fewFigures(t, v, ans) && !LP.nearestTrap(v, traps || [], tol); }) || '';
/* L5: the calculator, in Practise and in the Watch */
async function calculator(u) {
  const tag = `${u.unit} 1280x800:`, ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }), pg = await ctx.newPage(); await ctx.route(/^(https?|wss?):/, r => r.abort());
  const inView = (q, i) => pg.evaluate(([q, i]) => { const v = s => { const e = [...document.querySelectorAll(s)].find(x => x.offsetParent); if (!e) return 'none'; const r = e.getBoundingClientRect(); for (const y of [r.top + 6, r.bottom - 6]) { const t = document.elementFromPoint(r.left + 12, y); if (!t || !(e.contains(t) || t.contains(e))) return `covered or off at ${Math.round(y)}`; } return ''; }; const c = [...document.querySelectorAll('.panel.calc')].find(x => x.getClientRects().length), C = c && c.getBoundingClientRect(); return [v(q), v(i), !c ? 'closed' : C.top < 0 || C.bottom > innerHeight || C.left < 0 ? 'calculator cut' : '']; }, [q, i]);
  await pg.goto('file://' + ROOT + u.out + '#practise'); await pg.waitForTimeout(300); const P = '.u-part[data-part="practise"] ';
  const box = pg.locator(P + '.item input:not(:disabled)').first();
  const m = await box.evaluate((e, miss) => { const p = window.__practice.P, li = e.closest('li[data-i]'), s = li && p.steps[+li.dataset.i], mid = s && s !== p.steps[p.steps.length - 1]; return p.expr ? '1' : eval(miss)(s ? s.v : p.ans, mid ? s.tol || (s.unit === '°' ? .2 : 0) : p.tol, [...(p.traps || []), ...(p.steps || []).flatMap(x => x.traps || [])]); }, `(${MISS})`);   // a formula box: 1 is no formula of the question's
  await box.fill(m); await box.press('Enter'); await pg.waitForTimeout(150);
  const said = await pg.locator(P + '.item .fb').first().evaluate(e => (e.classList.contains('bad') ? '' : 'not a miss: ') + e.textContent.trim()); ok(m && /Check (your working|this step’s calculation|it line by line)/.test(said) && !/^not a miss/.test(said), `${tag} L5: ${m} in Practise is a plain miss ("${said.slice(0, 90)}")`);
  const sel = await box.evaluate(e => [document.activeElement === e, e.value.length, e.selectionEnd - e.selectionStart]); ok(sel[0] && sel[1] && sel[2] === sel[1], `${tag} L5: after a miss the old text is selected (${sel})`);
  await pg.locator(P + '.tool[data-t="calc"]').click(); await pg.waitForTimeout(300); if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${u.unit}-calc-practise.png` });
  const a = await inView(P + '.item > .ctx', P + '.item input:not(:disabled)'); ok(a.every(x => !x), `${tag} L5: Practise's question and its box stay in view beside the calculator (${a})`);
  await pg.goto('about:blank'); await pg.goto('file://' + ROOT + u.out + '#watch'); await pg.waitForTimeout(300); const n = await pg.evaluate(() => LESSON.steps.findIndex(s => s.ask && s.ask.num !== undefined && s.ask.calc !== false));
  if (n >= 0) { await pg.evaluate(k => __lesson.go(k), n); await pg.waitForTimeout(400); const q = pg.locator('.u-lesson .ask form input:visible').first(); const m = await pg.evaluate(([k, miss]) => { const a = LESSON.steps[k].ask; return eval(miss)(a.num, a.tol, a.traps); }, [n, `(${MISS})`]); await q.fill(m); await q.press('Enter'); await pg.waitForTimeout(120);
    const said = await pg.locator('.u-lesson .ask .fb').first().evaluate(e => (e.classList.contains('bad') ? '' : 'not a miss: ') + e.textContent.trim()); ok(m && /^(Not yet\W+)?Check your working on the scratch pad/.test(said), `${tag} L5: ${m} in the Watch is a plain miss ("${said.slice(0, 90)}")`);
    const z = await q.evaluate(e => [document.activeElement === e, e.value.length, e.selectionEnd - e.selectionStart]); ok(z[0] && z[1] && z[2] === z[1], `${tag} L5: after a miss in the Watch the old text is selected (${z})`);
    const t = pg.locator('.u-lesson .ask .tool[data-t="calc"]:visible'); if (await t.count()) { await t.click(); await pg.waitForTimeout(300); if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${u.unit}-calc-watch.png` });
    const w = await inView('.u-lesson .ask h2', '.u-lesson .ask form input'); ok(w.every(x => !x), `${tag} L5: the Watch's question and its box stay in view beside the calculator, step ${n + 1} (${w})`); } }
  await ctx.close();
}
/* L6: every Watch step, answered right */
async function steps(u, w, h) {
  const tag = `${u.unit} ${w}x${h}:`, ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), pg = await ctx.newPage(), cut = [], quiet = [], twice = new Set(); await ctx.route(/^(https?|wss?):/, r => r.abort());
  const ids = async at => { for (const d of await pg.evaluate(() => { const m = {}; document.querySelectorAll('[id]').forEach(e => { m[e.id] = (m[e.id] || 0) + 1; }); return Object.keys(m).filter(k => m[k] > 1); })) twice.add(`${d} (${at})`); };
  for (const r of ['', '#review', '#practise', '#do', '#watch']) { await pg.goto('about:blank'); await pg.goto('file://' + ROOT + u.out + r); await pg.waitForTimeout(250); await ids(r || 'home'); }
  const n = await pg.evaluate(() => LESSON.steps.length); let longN = 0;
  for (let i = 0; i < n; i++) { await pg.evaluate(k => __lesson.go(k), i); await pg.waitForTimeout(120);
    const a = await pg.evaluate(k => { const a = LESSON.steps[k].ask; return a && { n: a.num, i: a.ans, f: a.expr || a.formula }; }, i);
    if (a) { const inp = pg.locator('.u-lesson .ask form input:visible').first(), ch = pg.locator('.u-lesson .ask .choices button:visible'); if (await inp.count()) { await inp.fill(String(a.n ?? a.f ?? '')); await inp.press('Enter'); } else if (await ch.count()) await ch.nth(+a.i || 0).click(); await pg.waitForTimeout(200); }
    const r = await pg.evaluate(() => { const s = [...document.querySelectorAll('#u-ws .pic svg')].find(e => e.getClientRects().length), G = document.querySelector('#u-stage').getBoundingClientRect(), out = []; if (s) { const S = getComputedStyle(s).overflow === 'visible' ? G : s.getBoundingClientRect(), L = Math.max(G.left, S.left), R = Math.min(G.right, S.right); for (const e of s.querySelectorAll('text')) { const q = e.getBoundingClientRect(), t = e.textContent.trim(); if (t && q.width > 2 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && (q.left < L - 1.5 || q.right > R + 1.5)) out.push(`${t} (${Math.round(q.left - L)}, ${Math.round(R - q.right)})`); } }
      const c = document.querySelector('#cap'), more = c && c.getClientRects().length && c.scrollHeight - c.clientHeight - c.scrollTop > 4, m = c && getComputedStyle(c.closest('.u-cap'), '::after'); return { out, more, cue: m && m.content !== 'none' ? parseFloat(m.width) : 0 }; });
    if (r.out.length) cut.push(`step ${i + 1}: ${r.out.join(', ')}`); if (r.more) { longN++; if (r.cue < 10) quiet.push(`step ${i + 1}: ${r.cue} px`); } }
  ok(!cut.length, `${tag} L6: no label is cut at the picture's edge (${cut.join('; ')})`);
  ok(!quiet.length, `${tag} L6: a caption with more to read shows a mark of 10 px or more (${longN} long; ${quiet.slice(0, 5).join('; ')})`);
  ok(!twice.size, `${tag} L6: no id is used twice (${[...twice].join('; ')})`); await ctx.close();
}
/* until the sheet has stood still for 12 frames (at the wanted height's name, when one is given); whatever it does, the check that follows measures it */
const still = (pg, snap) => pg.waitForFunction(s => { const e = document.querySelector('.u-sheet'), h = Math.round(e.getBoundingClientRect().top * 2), w = window.__still || (window.__still = { h, n: 0 }); w.n = w.h === h && (!s || e.dataset.snap === s) ? w.n + 1 : 0; w.h = h; if (w.n < 12) return false; window.__still = null; return true; }, snap, { polling: 'raf', timeout: 8000 }).catch(() => {});
/* L2: a picture in the phone's strip above the question has room for its labels; one that has not leaves the sheet at full height,
   and the handle then shows it large. Every problem Practise and Review open with, and the first of each skill */
async function strip(u) {
  const tag = `${u.unit} 390x844:`, ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true }), pg = await ctx.newPage(), bad = [], seen = []; await ctx.route(/^(https?|wss?):/, r => r.abort());
  const BELOW = 'Sheet below the picture. Press to change', AT = { peek: 'Sheet at peek. Press to change', half: 'Sheet at half height. Press to change', full: 'Sheet at full height. Press to change' }, name = () => pg.locator('#u-handle').getAttribute('aria-label');
  const look = async at => { const r = await pg.evaluate(() => { const sh = document.querySelector('.u-sheet'), top = sh.getBoundingClientRect().top, s = document.querySelector('#u-stage .u-fig svg'), nopic = document.body.classList.contains('u-nopic'); if (!s || nopic) return { snap: sh.dataset.snap, own: false };
      const T = [...s.querySelectorAll('text')].filter(t => t.textContent.trim() && t.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map(t => { const r = t.getBoundingClientRect(); return { w: t.textContent.trim(), l: r.left + 1, r: r.right - 1, t: r.top + r.height * .22, b: r.bottom - r.height * .22 }; }), hit = new Set();
      for (const e of s.querySelectorAll('line,path,polyline')) { if (e.closest('defs') || getComputedStyle(e).stroke === 'none' || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue; const n = e.getTotalLength(), m = e.getScreenCTM(); for (let d = 0; d <= n; d += Math.max(.5, n / 300)) { const p = e.getPointAtLength(d).matrixTransform(m), h = T.find(t => p.x > t.l && p.x < t.r && p.y > t.t && p.y < t.b); if (h) hit.add(h.w); } }
      return { snap: sh.dataset.snap, own: true, top: Math.round(top), hit: [...hit] }; }); const says = await name(); ok(says === (r.own && r.snap === 'half' ? BELOW : AT[r.snap]), `${tag} ${at}: the handle says where the sheet is ("${says}", ${r.snap}${r.own ? ', a picture of its own' : ''})`); seen.push(`${at} ${r.snap}`); if (r.own && r.snap === 'half' && r.hit.length) bad.push(`${at}: ${r.hit.join(', ')}`); return r; };
  let full = null, strips = 0;
  for (const h of ['#practise', '#review']) { await pg.goto('about:blank'); await pg.goto('file://' + ROOT + u.out + h); await pg.waitForTimeout(450); const go = pg.locator('.u-part:not([hidden]) .mount > button'); if (await go.count() && await go.first().isVisible()) { await go.first().click(); await pg.waitForTimeout(350); } if (!await pg.locator(`.u-part[data-part="${h.slice(1)}"] .item`).count()) continue; const r = await look(h); if (r.own && r.snap === 'full') full = full || h;
    if (r.own && r.snap === 'half') { strips++; await pg.locator('#u-handle').click(); await still(pg); const a = await name(); await pg.locator('#u-handle').click(); await still(pg); const c = await name(); ok(a === AT.full && c === BELOW, `${tag} ${h}: pressed twice, the handle says full height, then below the picture ("${a}", "${c}")`);
      await pg.evaluate(() => { location.hash = '#watch'; }); await still(pg); const w = await name(), s = await pg.evaluate(() => document.querySelector('.u-sheet').dataset.snap); await pg.evaluate(h => { location.hash = h; }, h); await still(pg); const k = await name(); ok(w === AT[s] && k === BELOW, `${tag} ${h}: on the Watch it says its own height again, and back here below the picture ("${w}", "${k}")`); }
    if (h === '#practise') { const J = pg.locator('.u-part[data-part="practise"] button[data-s]'), n = await J.count(); ok(n > 1, `${tag} L2: every skill is looked at (${n})`); for (let i = 1; i < n; i++) { await J.nth(i).evaluate(e => e.click()); await pg.waitForTimeout(350); await look(`skill ${i + 1}`); } } }
  if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${u.unit}-strip-review.png` });
  ok(!bad.length, `${tag} L2: no label touches a line in the strip above a question (${bad.join('; ') || seen.join(', ')})`);
  if (['t1'].includes(u.unit)) ok(strips > 0, `${tag} the strip was seen (${strips})`);
  if (full) { await pg.goto('about:blank'); await pg.goto('file://' + ROOT + u.out + full); await still(pg, 'full'); await pg.locator('#u-handle').click(); await still(pg); const r = await pg.evaluate(() => innerHeight - document.querySelector('.u-sheet').getBoundingClientRect().height); ok(Math.abs(r - 422) < 3, `${tag} L2: the handle then shows the picture at half the window (${Math.round(r)} px)`); { const a = await name(); ok(a === AT.half, `${tag} and it says half height ("${a}")`); } if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${u.unit}-strip-pulled.png` }); }
  await ctx.close();
}
/* L8: the labels of the picture on the stage never lie on one another, whatever width its column has: on the home, in Review and
   Practise as they open, and in Do before the prediction and at both ends and the middle of its slider */
async function labels(u, w, h) {
  const tag = `${u.unit} ${w}x${h}:`, ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 600 }), pg = await ctx.newPage(), bad = [], n = []; await ctx.route(/^(https?|wss?):/, r => r.abort());
  const look = async at => { const r = await pg.evaluate(() => { const st = document.querySelector('#u-stage'); if (getComputedStyle(st).visibility === 'hidden') return null; const s = [...st.querySelectorAll('.pic svg, .u-fig svg')].find(e => e.getClientRects().length && !e.parentElement.closest('svg')); if (!s) return null;
      const seen = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }), T = [...s.querySelectorAll('text, foreignObject *')].filter(e => (e.matches('text') || [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) && e.textContent.trim() && !e.closest('defs') && seen(e)).map(e => { const q = e.getBoundingClientRect(); return { e, t: e.textContent.trim().replace(/\s+/g, ' ').slice(0, 30), l: q.left + 1, r: q.right - 1, u: q.top + q.height * .2, d: q.bottom - q.height * .2 }; }).filter(q => q.r > q.l && q.d > q.u);
      const hit = []; T.forEach((a, i) => T.slice(i + 1).forEach(c => { if (a.e.contains(c.e) || c.e.contains(a.e)) return; if (Math.min(a.r, c.r) > Math.max(a.l, c.l) && Math.min(a.d, c.d) > Math.max(a.u, c.u)) hit.push(`"${a.t}" on "${c.t}"`); })); return { n: T.length, hit }; }); n.push(`${at} ${r ? r.n : 'none'}`); if (r && r.hit.length) bad.push(`${at}: ${r.hit.join(', ')}`); };
  for (const r of ['', '#review', '#practise', '#do']) { await pg.goto('about:blank'); await pg.goto('file://' + ROOT + u.out + r); await pg.waitForTimeout(450); if (r && !await pg.evaluate(p => { const e = document.querySelector(`.u-part[data-part="${p}"]`); return !!e && !e.hidden; }, r.slice(1))) continue;
    await look(r.slice(1) || 'home'); if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${u.unit}-${w}-labels-${r.slice(1) || 'home'}.png` });
    if (r === '#do') for (const k of [0, .5, 1]) { const on = await pg.evaluate(k => { const m = document.querySelector('#do .model'), g = m && m.querySelector('input[type=range]'); if (!g) return false; m.hidden = false; g.value = +g.min + k * (g.max - g.min); g.dispatchEvent(new Event('input', { bubbles: true })); return true; }, k); if (!on) break; await pg.waitForTimeout(150); await look(`do at ${k * 100} %`); } }
  await pg.goto('about:blank'); await pg.goto('file://' + ROOT + u.out); await pg.waitForTimeout(350); for (const r of ['#review', '#watch', '']) { await pg.evaluate(h => { location.hash = h; }, r); await pg.waitForTimeout(450); await look(`${r.slice(1) || 'home'}, from inside the page`); }
  ok(!bad.length, `${tag} L8: no two labels of the stage's picture lie on one another (${bad.join('; ') || n.join(', ')})`); await ctx.close();
}
/* L9: a picture may arrange itself another way in another width (m1's opening picture), so its frame must follow a resize, on the
   home, in Review and in the Watch: wide past every switch, back, narrow, back */
async function resized(u) {
  const box = pg => pg.evaluate(() => { const s = [...document.querySelectorAll('#u-stage svg')].find(e => e.getClientRects().length); return s ? s.getAttribute('viewBox') : 'none'; }), bad = []; let n = 0;
  const at = async (r, w, h) => { const pg = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); await pg.goto('file://' + ROOT + u.out + r); await pg.waitForTimeout(600); return pg; };
  for (const r of ['', '#review', '#watch']) { const pg = await at(r, 1280, 800);
    for (const [w, h] of [[2300, 1000], [1280, 800], [960, 800], [1280, 800], [1280, 500]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(1100); const q = await at(r, w, h), [x, y] = [await box(pg), await box(q)]; await q.close(); n++;
      const X = x.split(' ').map(Number), Y = y.split(' ').map(Number); if (X.length !== Y.length || X.some((v, i) => Math.abs(v - Y[i]) > 6)) bad.push(`${r || 'home'} at ${w}x${h}: ${x}, opened there ${y}`); }
    await pg.close(); }
  ok(!bad.length, `${u.unit} L9: the picture is framed again when the window is resized (${bad.join('; ') || n + ' sizes'})`);
  /* a phone turned with Watch open, both ways: the picture shows the same labels as a page opened that way up, in the same frame, none under 14 px, and the stage's edge cuts none */
  const seen = pg => pg.evaluate(() => { const s = [...document.querySelectorAll('#u-stage svg')].find(e => e.getClientRects().length && !e.parentElement.closest('svg')), F = document.querySelector('#u-stage').getBoundingClientRect(), V = s.getBoundingClientRect(), P = getComputedStyle(s).overflow === 'visible' ? F : V;
    const T = [...s.querySelectorAll('text')].filter(e => e.getClientRects().length && e.textContent.trim() && e.checkVisibility({ visibilityProperty: true, opacityProperty: true })), name = e => e.textContent.trim().replace(/\s+/g, ' ');
    const px = e => { const m = e.getScreenCTM(); return parseFloat(getComputedStyle(e).fontSize) * Math.hypot(m.a, m.b); };
    return { vb: s.getAttribute('viewBox').split(' ').map(Number), small: T.filter(e => px(e) < 13.9).map(e => `${name(e)} ${px(e).toFixed(1)} px`), labels: T.map(name).sort(), cut: T.filter(e => { const q = e.getBoundingClientRect(), t = q.height * .2; return q.left < Math.max(F.left, P.left) - 1 || q.right > Math.min(F.right, P.right) + 1 || q.top + t < Math.max(F.top, P.top) - 1 || q.bottom - t > Math.min(F.bottom, P.bottom) + 1; }).map(name) }; });
  const turn = []; for (const [w, h, x, y] of [[430, 932], [412, 915], [393, 852], [390, 844], [360, 740]].flatMap(([a, c]) => [[a, c, c, a], [c, a, a, c]])) { const pg = await at('#watch', w, h), q = await at('#watch', x, y); await pg.setViewportSize({ width: x, height: y }); await pg.waitForTimeout(1300); const g = await seen(pg), o = await seen(q); await pg.close(); await q.close();
    const gone = o.labels.filter(t => !g.labels.includes(t)), way = `${w}x${h} to ${x}x${y}`; if (gone.length) turn.push(`${way}: missing ${gone.join(', ')}`); if (g.small.length) turn.push(`${way}: under 14 px ${g.small.join(', ')}`); if (g.cut.length) turn.push(`${way}: cut off ${g.cut.join(', ')}`); if (g.vb.some((v, i) => Math.abs(v - o.vb[i]) > 6)) turn.push(`${way}: frame ${g.vb}, opened that way ${o.vb}`); }
  ok(!turn.length, `${u.unit} L9: a phone turned with Watch open keeps its picture whole (${turn.join('; ') || 'both ways'})`);
  /* the rules for the picture itself stop at the picture: an svg planted inside it keeps its own size and cuts what leaves it; the picture does not */
  { const bad = []; for (const [w, h] of [[390, 844], [844, 390], [932, 430], [1280, 800]]) { const pg = await at('#watch', w, h);
      const out = await pg.evaluate(() => { const s = [...document.querySelectorAll('.u-watchstage .pic > svg')].find(e => e.getClientRects().length), N = 'http://www.w3.org/2000/svg', mk = (p, n, a) => { const e = document.createElementNS(N, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
        const [x, y, W, H] = s.getAttribute('viewBox').split(' ').map(Number), q = W / 8, n = mk(s, 'svg', { x: x + W / 2 - q, y: y + H / 2 - q / 2, width: q, height: q, viewBox: '0 0 10 10' }), r = mk(n, 'rect', { x: 0, y: 0, width: 20, height: 10, 'pointer-events': 'all' });
        const c = getComputedStyle(n), b = r.getBoundingClientRect(), hit = f => document.elementFromPoint(b.left + b.width * f, b.top + b.height / 2) === r, bad = [];
        if (!hit(.25)) bad.push('the planted svg is not on top'); if (hit(.75)) bad.push('what leaves the planted svg is not cut'); if ([c.width, c.height, c.maxWidth, c.maxHeight].some(v => /%/.test(v))) bad.push(`the planted svg gets the picture's size (${c.width} x ${c.height})`);
        if (getComputedStyle(s).overflow !== 'visible') bad.push('the picture cuts its labels'); n.remove(); return bad; }); if (out.length) bad.push(`${w}x${h}: ${out.join(', ')}`); await pg.close(); }
    ok(!bad.length, `${u.unit} L9: an svg inside a Watch picture keeps its size and its clipping (${bad.join('; ') || '4 sizes'})`); }
  /* a phone with the browser's bars shown: the picture is small, its words are not. No two of its labels lie on each other, wherever it is shown */
  { const on = [], sizes = [[360, 640], [375, 667], [390, 664], [390, 750], [430, 740]]; let seen = 0; for (const [w, h] of sizes) for (const r of ['', '#review', '#practise', '#watch']) { const pg = await at(r, w, h); await pg.waitForTimeout(600);
      const out = await pg.evaluate(() => { const s = [...document.querySelectorAll('#u-stage svg')].find(e => e.getClientRects().length && !e.parentElement.closest('svg')); if (!s) return null;
        const T = [...s.querySelectorAll('text')].filter(e => e.textContent.trim() && e.getClientRects().length && e.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map(e => [e.textContent.trim(), e.getBoundingClientRect()]);
        return T.flatMap(([a, x], i) => T.slice(i + 1).flatMap(([b, y]) => { const v = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top), u = Math.min(x.right, y.right) - Math.max(x.left, y.left); return v > 6 && u > 2 ? [`"${a}" on "${b}" by ${v.toFixed(0)} px`] : []; })); });
      if (out) seen++; if (out && out.length) on.push(`${w}x${h} ${r || 'home'}: ${out.join(', ')}`); await pg.close(); }
    ok(seen >= sizes.length * 2 && !on.length, `${u.unit} L9: on a small upright phone no picture label lies on another (${on.join('; ') || `${seen} pictures: home, Review, Practise, Watch`})`); }
  /* on a small upright phone (what Safari leaves with its bars shown, and less) these openings hide no label in Watch, and words that stand on an object do not run off it */
  if (['f1', 'c1', 'm1'].includes(u.unit)) { const low = []; for (const [w, h] of [[360, 640], [360, 740], [360, 800], [390, 766], ...[375, 390].flatMap(w => [640, 664, 667, 680, 690, 700].map(h => [w, h]))]) { const pg = await at('#watch', w, h); await pg.waitForTimeout(500);
      const out = await pg.evaluate(() => { const s = [...document.querySelectorAll('#u-stage svg')].find(e => e.getClientRects().length), T = [...s.querySelectorAll('text')].filter(e => e.getClientRects().length); return [...T.filter(e => e.classList.contains('u-off')).map(e => e.textContent.trim() + ' hidden'),
        ...T.filter(e => e.dataset.on && !e.classList.contains('u-off')).filter(e => { const o = [...s.querySelectorAll('[data-obj]')].find(x => x.dataset.obj === e.dataset.on && x.getClientRects().length), a = e.getBoundingClientRect(), b = o.getBoundingClientRect(); return a.left < b.left - 1 || a.right > b.right + 1; }).map(e => e.textContent.trim() + ' runs off its ' + e.dataset.on)]; }); if (out.length) low.push(`${w}x${h}: ${out.join(', ')}`); await pg.close(); }
    ok(!low.length, `${u.unit} L9: on a small upright phone Watch shows every label, each on its object (${low.join('; ') || '16 sizes'})`); }
}
/* L10: labels made larger to stay readable must not leave what they name. A picture tags an object with data-obj="name" and its labels
   with data-on="name" (it stands on the object) or data-by="name" (beside it). On the screen, as painted: an "on" label lies on its
   object with nine tenths of its letters' box; a "by" label is within 32 px of it, or twice its own height in a large picture, and not on it; and no label, tagged or not, lies on an object that is not its
   own (one object inside another counts as both). A "by" label is nearer to its own object than to any other, and no two tagged labels touch. An opening picture must carry tags. fault: true moves one tagged label away first */
const strays = (pg, fault = false) => pg.evaluate(fault => {
  const st = document.querySelector('#u-stage'); if (getComputedStyle(st).visibility === 'hidden') return { hidden: true, tags: 0, out: [] }; const svg = [...st.querySelectorAll('svg')].find(e => e.getClientRects().length && !e.parentElement.closest('svg')); if (!svg) return null;
  const seen = e => e.getClientRects().length && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }), T = [...svg.querySelectorAll('text, foreignObject')].filter(e => !e.closest('defs') && e.textContent.trim() && seen(e)), O = [...svg.querySelectorAll('[data-obj]')].filter(seen), out = [];
  const tagged = T.filter(e => e.dataset.on || e.dataset.by); if (fault && tagged[0]) tagged[0].style.translate = '0 400px';
  const css = document.createElement('style'); css.textContent = '#u-stage,#u-stage *{pointer-events:none!important}#u-stage [data-obj],#u-stage [data-obj] *{pointer-events:visiblePainted!important}#u-stage text{pointer-events:none!important}'; document.head.append(css);
  const box = e => { const q = e.getBoundingClientRect(), v = e.tagName === 'text' ? .22 : .1; return { l: q.left + 1, r: q.right - 1, t: q.top + q.height * v, b: q.bottom - q.height * v }; };
  for (const e of T) { const b = box(e), name = e.textContent.trim().replace(/\s+/g, ' ').slice(0, 34), own = e.dataset.on || e.dataset.by, on = new Map(); let n = 0;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 4; j++) { n++; const at = new Set(document.elementsFromPoint(b.l + (b.r - b.l) * i / 12, b.t + (b.b - b.t) * j / 4).filter(x => svg.contains(x)).flatMap(x => { const a = []; for (let p = x.closest('[data-obj]'); p; p = p.parentElement.closest('[data-obj]')) a.push(p.dataset.obj); return a; })); at.forEach(o => on.set(o, (on.get(o) || 0) + 1)); }
    if (own && !O.some(o => o.dataset.obj === own)) { out.push(`"${name}" names ${own}, which is not on the picture`); continue; }
    if (e.dataset.on && (on.get(own) || 0) < .9 * n) out.push(`"${name}" is off its ${own} (${Math.round(100 * (on.get(own) || 0) / n)} % on it)`);
    if (e.dataset.by) { const d = Math.min(...O.filter(o => o.dataset.obj === own).map(o => { const q = o.getBoundingClientRect(); return Math.hypot(Math.max(0, q.left - b.r, b.l - q.right), Math.max(0, q.top - b.b, b.t - q.bottom)); })); if (d > Math.max(32, 2 * (b.b - b.t) / .56)) out.push(`"${name}" is ${Math.round(d)} px from its ${own}`); }
    if (e.dataset.by && (on.get(own) || 0) > .06 * n) out.push(`"${name}" lies on its own ${own} (${Math.round(100 * on.get(own) / n)} %), not beside it`);
    const gapTo = o => Math.min(...O.filter(x => x.dataset.obj === o).map(x => { const q = x.getBoundingClientRect(); return Math.hypot(Math.max(0, q.left - b.r, b.l - q.right), Math.max(0, q.top - b.b, b.t - q.bottom)); }));
    const home = new Set([own]); O.filter(o => o.dataset.obj === own).forEach(o => { for (let p = o; p; p = p.parentElement && p.parentElement.closest('[data-obj]')) home.add(p.dataset.obj); }); for (let p = e.closest('[data-obj]'); p; p = p.parentElement.closest('[data-obj]')) home.add(p.dataset.obj);
    if (e.dataset.by) { const d = gapTo(own); new Set(O.map(o => o.dataset.obj)).forEach(o => { if (!home.has(o) && gapTo(o) < d - .5) out.push(`"${name}" is nearer to the ${o} (${Math.round(gapTo(o))} px) than to its ${own} (${Math.round(d)} px)`); }); }
    if (own) for (const f of tagged) { if (f === e || T.indexOf(f) < T.indexOf(e)) continue; const c = box(f); if (Math.min(b.r, c.r) - Math.max(b.l, c.l) > 0 && Math.min(b.b, c.b) - Math.max(b.t, c.t) > 0) out.push(`"${name}" lies on "${f.textContent.trim().slice(0, 34)}"`); }
    on.forEach((k, o) => { if (!home.has(o) && k > .06 * n) out.push(`"${name}" lies on the ${o} (${Math.round(100 * k / n)} %)`); }); }
  css.remove(); return { tags: tagged.length, out }; }, fault);
async function belongs(u) {
  const bad = [], n = []; let caught = null;
  for (const [w, h] of [[900, 800], [930, 800], [960, 800], [1024, 800], [1100, 800], [1280, 800], [1024, 500], [932, 430], [932, 370], [620, 800]]) for (const r of ['#review', '#practise', '#watch']) { const pg = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); await pg.goto('file://' + ROOT + u.out + r); await pg.waitForTimeout(500);
    const hook = await pg.evaluate(() => document.body.classList.contains('u-nopic')), q = await strays(pg);
    if (q && q.hidden) { if (w !== 620) bad.push(`${r} at ${w}x${h}: the stage is hidden`); await pg.close(); continue; }   // 620 stands for 600 to 899 px, where the player hides the stage in Review and Practise; nowhere else
    if (hook && !(q && q.tags)) bad.push(`${r} at ${w}x${h}: the opening picture carries no tags`); else if (q) { n.push(q.tags); if (q.out.length) bad.push(`${r} at ${w}x${h}: ${q.out.join(', ')}`); }
    if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${u.unit}-${w}x${h}-belongs-${r.slice(1)}.png` });
    if (hook && !caught && q && q.tags) caught = await strays(pg, true); await pg.close(); }
  ok(!bad.length, `${u.unit} L10: in a narrow column and a low window every label stays with the thing it names (${bad.join('; ') || n.join(' ') + ' tagged labels'})`);
  /* Watch opened from Review or Practise, whose column is narrow (on an upright phone: whose sheet is higher), draws its picture as large and in the
     same frame as Watch opened on its own does: the numbers are the frame, then the picture's width and height */
  for (const [w, h] of [[1024, 800], [932, 370], [390, 844], [430, 932]]) { const vb = async from => { const pg = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); await pg.goto('file://' + ROOT + u.out + (from || '#watch')); await pg.waitForTimeout(500); if (from) await pg.evaluate(() => { location.hash = '#watch'; }); await pg.waitForTimeout(1200);
      const v = await pg.evaluate(() => { const s = [...document.querySelectorAll('#u-stage svg')].find(e => e.getClientRects().length); return [[...s.getAttribute('viewBox').split(' ').map(Number), s.clientWidth, s.clientHeight].map(Math.round).join(' '), [...s.querySelectorAll('text.u-off')].map(t => t.textContent.trim()).join(', ')].join(' hidden: '); }); await pg.close(); return v; };
    const own = await vb(''), got = [await vb('#review'), await vb('#practise')]; const same = g => { const [a, x] = g.split(' hidden: '), [c, y] = own.split(' hidden: '), n = c.split(' '); return x === y && a.split(' ').every((v, i) => Math.abs(v - n[i]) <= 4); }; ok(got.every(same), `${u.unit} ${w}x${h} L10: Watch opened from Review or Practise has the frame of Watch opened on its own (${own}${got.every(same) ? '' : '; got ' + got.join(' and ')})`); }
  /* and the player never moves a tagged label, not even for a moment while Watch opens and starts to play (slowed, so the moment is seen) */
  const moved = new Set(); for (let k = 0; k < 6; k++) { const pg = await b.newPage({ viewport: { width: 1100, height: 800 } }), cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: k % 3 * 3 + 1 });
    await pg.addInitScript(() => { window.MOVED = {}; const go = () => { document.querySelectorAll('#u-stage text[data-on], #u-stage text[data-by]').forEach(t => { if (t.dataset.uy && t.getClientRects().length) window.MOVED[t.textContent.trim()] = 1; }); requestAnimationFrame(go); }; requestAnimationFrame(go); });
    await pg.goto('file://' + ROOT + u.out); await pg.waitForTimeout(600); await pg.evaluate(() => { location.hash = '#watch'; }); await pg.waitForTimeout(600); await pg.evaluate(() => { const p = [...document.querySelectorAll('button')].find(e => /Play/.test(e.textContent) && e.getClientRects().length); if (p) p.click(); }); await pg.waitForTimeout(2500);
    (await pg.evaluate(() => Object.keys(window.MOVED))).forEach(t => moved.add(t)); await pg.close(); }
  ok(!moved.size, `${u.unit} L10: the player leaves every tagged label where it is drawn (${[...moved].join(', ') || 'none moved'})`);
  ok(caught && caught.out.length, `${u.unit} L10: the check catches a label moved off its object (${caught && caught.out[0]})`);
}
const W = 3, more = units.flatMap(u => [() => resized(u), () => belongs(u), () => focus(u), () => focus(u, true), () => zoomed(u), () => calculator(u), () => strip(u), ...[[390, 844], [1024, 768], [1280, 800], [1366, 768], [932, 430], [932, 370]].map(([w, h]) => () => labels(u, w, h)), () => steps(u, 390, 844), () => steps(u, 640, 400), () => steps(u, 1280, 800)]);
await Promise.all(Array.from({ length: W }, async () => { while (jobs.length) await run(jobs.shift()); }));
for (const u of units) more.push(() => keyboard(u));
await Promise.all(Array.from({ length: W }, async () => { while (more.length) await more.shift()(); }));
await b.close();
console.log(`layout: ${units.length} unit(s): ${passes} passed, ${fails} failed`); process.exitCode = fails ? 1 : 0;
