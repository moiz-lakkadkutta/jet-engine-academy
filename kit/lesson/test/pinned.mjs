/* The answer row that stays at the sheet's foot never hides what is asked when a problem opens.
     node kit/lesson/test/pinned.mjs [unit ...]      SHOTS=<folder> saves a picture of every case that fails or does not fit
   Every skill of the built units, the optional ones (JET_UNIT.deep) too, as a worked example, guided and on its own, at four window sizes: the longest question and, for a
   formula, the longest worked example above it (not a random first problem); as Practise opens, and a worked example again with the intro unfolded.
     1  the question's lines and its given values stand clear of the row, below the parts control
     2  where they cannot all fit, the question's first line is on screen; those cases are listed at the end
     3  a step or first line shown before the box is whole or below the edge, never cut by the row, and can be scrolled into view
     4  a problem with no pinned row (several boxes open at once), drawn from its skill's button, opens with its question's first line on screen; the focus is in the
        first box where that is whole on screen too, else on the question, and Tab brings the box into view, above a phone's keyboard
        too. Marked with boxes empty or wrong, the first such box has the focus and is on screen with its message
   Last line: "pinned: N passed, M failed". */
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), want = process.argv.slice(2), SHOTS = process.env.SHOTS || '';
const units = (await import('./units.mjs')).pick(want);
if (!units.length) { console.log(`FAIL no built unit named ${want.join(', ')}`); process.exit(1); }
const SIZES = [[1366, 768], [1280, 800], [1024, 768], [390, 844]];
let fails = 0, passes = 0, marked = 0, closed = 0; const tight = [], ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const b = await chromium.launch();

/* the skill serves only its longest problem, and for a formula the longest worked example that can stand above it */
const LONGEST = ([id, stage]) => { const S = window.JetSkills[id], g = S.gen, tx = h => String(h || '').replace(/<[^>]+>/g, '').length, f = S.kind === 'formula', by = {};
  const ask = p => tx(p.ctx) + (p.givens || []).length * 40, ex = p => tx(p.ctx) + (p.work || []).reduce((n, w) => n + Math.max(40, tx(w)), 0), len = p => f ? ask(p) : ask(p) + (stage ? 0 : p.steps.slice(0, -1).reduce((n, s) => n + tx(s.label) + tx(s.show) + 12, 0));
  let z = 7; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647, o = stage > 1 ? { solo: true } : {}; for (let k = 0; k < 400; k++) { const p = g.call(S, rnd, o); if (!by[p.variant] || len(p) > len(by[p.variant])) by[p.variant] = p; }
  const some = Object.values(by), hard = some.filter(p => !p.easy), all = hard.length > 1 ? hard : some; let P = all.reduce((a, p) => len(p) > len(a) ? p : a), E = null;
  if (f && !stage) { let best = -1; for (const p of all) for (const e of all) if (e.variant !== p.variant && (!p.m || e.m === p.m || !all.some(x => x.m === p.m && x.variant !== p.variant)) && ask(p) + ex(e) > best) { best = ask(p) + ex(e); P = p; E = e; } }
  S.gen = (r, o) => ({ ...(E && !(o && 'solo' in o) ? E : P) });   /* the page asks for the worked example without saying who it is for */ return P.variant; };
const SEE = () => { const it = [...document.querySelectorAll('.u-part:not([hidden]) .item')].find(e => e.offsetParent), sc = document.querySelector('#u-scroll'), S = sc.getBoundingClientRect(), seg = document.querySelector('#u-seg'), lo = S.top + (seg.offsetParent ? seg.offsetHeight : 0), vis = e => e.offsetParent && e.getBoundingClientRect().height > 2;
  const row = [...it.querySelectorAll('form.num-row')].filter(f => vis(f) && f.querySelector('input:not(:disabled)')).map(f => { const li = f.closest('li.blank'); return li && getComputedStyle(li).position === 'sticky' ? li : f; }).find(e => getComputedStyle(e).position === 'sticky');
  const seen = e => { const r = e.getBoundingClientRect(); return r.top >= lo - 1 && r.bottom <= Math.min(S.bottom, innerHeight, visualViewport.height) + 1; }, act = document.activeElement;
  if (!row) { const r = document.createRange(); r.selectNodeContents(it.querySelector(':scope > .ctx')); const q = [...r.getClientRects()].find(q => q.width > 4 && q.height > 6), box = [...it.querySelectorAll('.blank input, form.final input')].find(e => vis(e) && !e.disabled), li = act.closest('li.blank'), note = [...(li ? li.querySelectorAll('.stepfb, .fb') : [])].filter(vis);
    return { variant: window.__practice.P.variant, row: false, first: q.top >= lo - 1 && q.bottom <= Math.min(S.bottom, innerHeight) + 1, at: Math.round(q.top - lo), boxSeen: !!box && seen(box), onBox: act === box, onQ: act === it.querySelector(':scope > .ctx'), actSeen: seen(act), note: note.some(seen), mark: !!it.querySelector('.markall'), any: !!box }; }
  const lines = e => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].filter(q => q.width > 4 && q.height > 6); }, R = row.getBoundingClientRect(), edge = Math.min(R.top, S.bottom, innerHeight);
  const Q = [...lines(it.querySelector(':scope > .ctx')), ...[...it.querySelectorAll('.givens li')].filter(vis).map(e => e.getBoundingClientRect())], top = Math.min(...Q.map(q => q.top)), end = Math.max(...Q.map(q => q.bottom)), room = Math.min(S.bottom, innerHeight) - R.height - lo;
  const steps = [...it.querySelectorAll('.chain li.done, :scope > .start, :scope > .how')].filter(vis), cut = steps.filter(e => { const r = e.getBoundingClientRect(); return r.top < edge - 1 && r.bottom > edge + 1; }).map(e => e.textContent.slice(0, 40)), t0 = sc.scrollTop;
  const lost = steps.filter(e => { const r = e.getBoundingClientRect(), g = e.style.position; sc.scrollTop += Math.max(r.bottom - (Math.min(S.bottom, innerHeight) - R.height) + 4, 0); const a = e.getBoundingClientRect(), x = row.getBoundingClientRect(); const bad = a.bottom > x.top + 1 && a.top < x.bottom; sc.scrollTop = t0; return bad; }).map(e => e.textContent.slice(0, 40));
  return { variant: window.__practice.P.variant, row: true, hid: Q.filter(q => q.bottom > edge + 1 || q.top < lo - 1).length, of: Q.length, first: Q[0].top >= lo - 1 && Q[0].bottom <= edge + 1, fits: end - top <= room - 16, need: Math.round(end - top), room: Math.round(room), cut, lost }; };

/* a new problem of the skill. Its button brings an open problem back, so the skill moves on first, as after an answer in another tab */
const anew = (pg, id) => pg.evaluate(i => { window.JetPractice.skill(i).right++; document.querySelector(`button[data-s="${i}"]`).click(); }, id);

/* several boxes open at once: no row is pinned */
async function open(pg, id, t, w, h) {
  await anew(pg, id); await pg.waitForTimeout(150); const s = await pg.evaluate(SEE);   /* drawn anew, as Next draws it: the part itself opens at its heading */ if (s.row) return s;   /* Exam depth opens at its top with the row not pinned yet; its new problem has one, and gets every check of a pinned row */
  if (SHOTS) await pg.screenshot({ path: `${SHOTS}/open-${t.replace(/\W+/g, '-')}.png` });
  ok(s.first, `${t} no pinned row, and the question's first line is on screen (${s.at} px below the parts control)`);
  ok(s.boxSeen ? s.onBox : s.onQ, `${t} the focus is in the first box where that is on screen, else on the question (box on screen: ${s.boxSeen}; focus in it: ${s.onBox}, on the question: ${s.onQ})`);
  if (!s.onBox) { await pg.keyboard.press('Tab'); if (await pg.evaluate(() => document.activeElement.matches('.item button.how'))) await pg.keyboard.press('Tab'); }   /* a guided step's "Show how" stands before its box */ await pg.waitForTimeout(60); let x = await pg.evaluate(SEE); ok(x.onBox && x.actSeen, `${t} ${s.onBox ? 'the first box' : 'Tab leads to the first box, which'} is on screen (${x.onBox}, ${x.actSeen})`);
  if (w < 600) { await pg.evaluate(() => window.__kb(300)); await pg.waitForTimeout(150); await pg.keyboard.type('1'); await pg.waitForTimeout(60); x = await pg.evaluate(SEE); ok(x.onBox && x.actSeen, `${t} with the keyboard up, the box typed in is on screen above it (${x.onBox}, ${x.actSeen})`); await pg.keyboard.press('Backspace'); await pg.evaluate(() => window.__kb(0)); await pg.waitForTimeout(150); }
  if (!s.mark) return; const mark = pg.locator('.u-part:not([hidden]) .item .markall'), boxes = pg.locator('.u-part:not([hidden]) .item .chain li.blank input');
  await mark.click(); await pg.waitForTimeout(80); x = await pg.evaluate(SEE); ok(x.onBox && x.actSeen && x.note, `${t} marked empty, the first empty box has the focus and is on screen with the message (${x.onBox}, ${x.actSeen}, ${x.note})`);
  for (let i = 0, n = await boxes.count(); i < n; i++) await boxes.nth(i).fill('98765'); await mark.click(); await pg.waitForTimeout(80); x = await pg.evaluate(SEE); ok(x.onBox && x.actSeen && x.note, `${t} marked wrong, the first wrong box has the focus and is on screen with its message (${x.onBox}, ${x.actSeen}, ${x.note})`);
  /* every box right to 2 figures only, marked, then marked again unchanged: nothing new is said, and the box with the focus is on screen */
  marked++; const two = await pg.evaluate(() => [...document.querySelectorAll('.u-part:not([hidden]) .item .chain li.blank')].map(l => String(+(+window.__practice.P.steps[+l.dataset.i].v).toPrecision(2))));
  for (let i = 0; i < two.length; i++) await boxes.nth(i).fill(two[i]); await mark.click(); await pg.waitForTimeout(80); if (!await pg.evaluate(() => /^Close/.test([...document.querySelectorAll('.u-part:not([hidden]) .item .fb')].find(e => e.offsetParent)?.textContent.trim() || ''))) return; closed++;
  await mark.click(); await pg.waitForTimeout(80); x = await pg.evaluate(SEE); ok(x.onBox && x.actSeen, `${t} close, then marked again unchanged: the first open box has the focus and is on screen (${x.onBox}, ${x.actSeen})`);
  await boxes.last().press('Enter'); await pg.waitForTimeout(80); x = await pg.evaluate(SEE); const stay = await boxes.last().evaluate(e => e === document.activeElement); ok(stay && x.actSeen, `${t} close, then Enter again in the last box: the focus stays there, on screen (${stay}, ${x.actSeen})`); }

async function run(u, w, h) {
  const phone = w < 600, ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: process.env.MOTION || 'reduce', hasTouch: phone }), pg = await ctx.newPage(), url = 'file://' + ROOT + u.out; await ctx.route(/^(https?|wss?):/, r => r.abort());
  /* a phone's keyboard lies over the page and only visualViewport says so (as in layout.mjs) */
  if (phone) await ctx.addInitScript(() => { const v = new EventTarget(); Object.assign(v, { width: innerWidth, height: innerHeight, offsetTop: 0, offsetLeft: 0, scale: 1 }); Object.defineProperty(window, 'visualViewport', { value: v }); window.__kb = h => { v.height = innerHeight - h; v.dispatchEvent(new Event('resize')); }; });
  await pg.goto(url); const skills = await pg.evaluate(() => [...window.JET_UNIT.skills, ...window.JET_UNIT.deep || []].map(i => [i, window.JetSkills[i].kind === 'formula', !!window.JetSkills[i].depth]));
  for (const [id, formula, depth] of skills) for (const stage of [0, 1, 2]) { const tag = `${u.unit} ${w}x${h} ${id} ${['worked example', 'guided', 'on your own'][stage]}`;
    await pg.evaluate(([all, id, stage]) => { localStorage.clear(); const done = { stage: 2, streak: 3, right: 3, tries: 3, mastered: true, box: 3, due: Date.now() + 9e9, seen: [] }; localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, skills: Object.fromEntries(all.map(i => [i, i === id ? { stage, streak: 0, right: stage, tries: stage, guided: stage ? 1 : 0, mastered: false, seen: [] } : done])), done: {} })); }, [skills.map(s => s[0]), id, stage]);
    await pg.goto('about:blank'); await pg.goto(url); const wanted = await pg.evaluate(LONGEST, [id, stage]); await pg.evaluate(d => { location.hash = d ? '#deep' : '#practise'; }, depth); await pg.waitForTimeout(120);
    const start = pg.locator('.u-part:not([hidden]) .mount > button'); if (await start.count() && await start.first().isVisible()) { await start.first().click(); await pg.waitForTimeout(80); }
    for (const intro of stage ? [false] : [false, true]) {
      if (intro) { const more = pg.locator('.u-part:not([hidden]) .u-more[aria-expanded="false"]'); if (!await more.count() || !await more.first().isVisible()) continue; await more.first().click(); await anew(pg, id).catch(() => {}); await pg.waitForTimeout(80); }
      let s = await pg.evaluate(SEE); for (let k = 0; k < 4 && s.variant !== wanted; k++) { await anew(pg, id).catch(() => {}); await pg.waitForTimeout(80); s = await pg.evaluate(SEE); }
      const t = `${tag}${intro ? ', intro unfolded' : ''}:`; if (s.variant !== wanted) { ok(false, `${t} its longest problem is shown (${s.variant}, not ${wanted})`); continue; } if (!s.row) { const n = s.any && !intro && await open(pg, id, t, w, h); if (!n) continue; s = n; }
      const good = s.fits ? !s.hid : s.first; if (!s.fits) tight.push(`${t} ${s.need} px of question for ${s.room} px`);
      ok(good, `${t} ${s.fits ? `the whole question is clear of the pinned row (${s.hid} of ${s.of} lines hidden)` : `the question does not fit (${s.need} px for ${s.room}), so its first line is on screen`}`);
      ok(!s.cut.length && !s.lost.length, `${t} no step is cut by the pinned row (${s.cut.join('; ')}), and each can be scrolled clear of it (${s.lost.join('; ')})`);
      if (SHOTS && (!good || !s.fits || s.cut.length)) await pg.screenshot({ path: `${SHOTS}/${tag.replace(/\W+/g, '-')}${intro ? '-intro' : ''}.png` }); } }
  await ctx.close();
}
const jobs = units.flatMap(u => SIZES.map(z => [u, ...z]));
await Promise.all(Array.from({ length: 8 }, async () => { while (jobs.length) { const j = jobs.shift(); try { await run(...j); } catch (e) { ok(false, `${j[0].unit} ${j[1]}x${j[2]}: ${String(e.message).split('\n')[0]}`); } } }));
if (marked) ok(closed > 0, `at least one problem marked all together gave a close note to mark again (${closed} of ${marked})`);
await b.close(); if (tight.length) console.log(`does not fit whole, first line on screen:\n  ${tight.join('\n  ')}`);
console.log(`pinned: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
