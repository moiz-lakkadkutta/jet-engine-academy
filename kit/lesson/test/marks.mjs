/* The progress marks on each built unit page: a circle for each type of problem (half filled = done) on the question card, a ring for each skill on
   the home and in "Your progress", and Practise's words on the home.
     node kit/lesson/test/marks.mjs [unit ...]        QA_VIEWPORT 390 checks the phone widths 360, 390 and 590, 1280 that width; without it, all four
   For each unit:
     1  nothing practised: no rings, and the row counts the skills only. Watch done and nothing practised: the words, still no rings
     2  one problem finished, Watch not: the words and the rings are there. The row does not overflow, its rings are on one line, and where the
        words take two lines no dot is seen at the end of the first or the start of the second; on one line the dot is seen. The text always has it
     3  a ring shows the types done and the clean answers in a row, of all the skill needs; a mastered skill is a full disc with a tick
     4  the question card: half circles = types done, all circles = all types, also right after a clean answer, without a reload
     5  marks and rings are hidden from screen readers, and the words beside them are the words from before the marks
     6  every skill mastered: the first half of the words, no rings on the home, a full disc for each skill in "Your progress"
     7  a mark and its background differ enough to see (3 to 1), in the light and the dark theme
   Last line: "marks: N passed, M failed". */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const units = (await import('./units.mjs')).pick(process.argv.slice(2)), V = process.env.QA_VIEWPORT, WIDTHS = { '': [360, 390, 590, 1280], 390: [360, 390, 590], 1280: [1280] }[V || ''] || [];
let pass = 0, fail = 0; const ok = (c, m, got) => { if (c) pass++; else { fail++; console.log(`FAIL ${m}${got === undefined ? '' : ' · got ' + JSON.stringify(got)}`); } };
ok(WIDTHS.length > 0 && units.length > 0, `QA_VIEWPORT is 390 or 1280 (${V}): nothing was tested`);
const srv = await new Promise(res => { const s = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => res(s)); });
const BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();

/* in the page: what the home, the card and "Your progress" show, against JetPractice's own counts */
const HOME = () => { const row = document.querySelector('.u-prow[href="#practise"]'), sl = row.querySelector('.sl'), box = row.getBoundingClientRect(), cut = sl.getBoundingClientRect(), halves = [...sl.querySelectorAll('.two > span')], dot = sl.querySelector('.dot'), d = dot && dot.getBoundingClientRect();
  const texts = h => { const w = document.createTreeWalker(h, 4), o = []; while (w.nextNode()) { if (w.currentNode.parentElement.closest('.dot')) continue; const r = document.createRange(); r.selectNodeContents(w.currentNode); o.push(...r.getClientRects()); } return o; };
  const rows = halves.map(h => texts(h)), rings = [...row.querySelectorAll('.pring')], tops = new Set(rings.map(r => Math.round(r.getBoundingClientRect().top)));   // a ring that stands lower than the others counts as a line of its own
  return { text: sl.textContent, two: rows.length === 2 && rows[1][0].top > rows[0][0].bottom - 2, whole: rows.every(r => r.length === 1), starts: rows.map(r => Math.round(r[0].left - cut.left)),
    /* the dot is seen unless its middle lies in the strip that the line's own box cuts off */
    dot: !!d && d.width > 0 && (getComputedStyle(sl).overflowX === 'visible' || (d.left + d.right) / 2 > cut.left && (d.left + d.right) / 2 < cut.right),
    over: [...rings, ...rows.flat()].some(e => { const r = e.getBoundingClientRect ? e.getBoundingClientRect() : e; return r.right > box.right + .5 || r.left < box.left - .5; }) || document.documentElement.scrollWidth > innerWidth,
    rings: rings.length, lines: tops.size, hidden: rings.every(r => r.getAttribute('aria-hidden') === 'true') }; };
const RINGS = sel => { const P = window.JetPractice; return window.JET_UNIT.skills.map((id, i) => { const r = document.querySelectorAll(sel)[i], s = P.skill(id), t = P.types(id), n = t.all > 1 ? t.all : 0; if (!r) return { id, none: true };
  return { id, p: +r.style.getPropertyValue('--p'), want: s.mastered ? 1 : ((n ? t.done : 0) + s.streak) / (n + 3), full: r.classList.contains('full'), tick: r.textContent, mastered: !!s.mastered }; }); };
const CARD = () => { const m = document.querySelector('#practise .item .meta'), td = m && m.querySelector('.todo:not(.solved)'); if (!td) return null; const all = td.querySelectorAll('.pm').length;
  return { half: td.querySelectorAll('.pm.half').length, all, text: td.textContent, shown: !td.hidden, beside: (a => { const [x, y] = ['.streaklab', '.streak'].map(q => m.querySelector(q).getBoundingClientRect()); return Math.abs(x.top + x.bottom - y.top - y.bottom) < 12; })(), hidden: !all || td.querySelector('.pmarks').getAttribute('aria-hidden') === 'true' }; };
const ringsOK = (r, m) => ok(r.length && r.every(x => !x.none && Math.abs(x.p - x.want) < .002 && x.full === x.mastered && x.tick === (x.mastered ? '✓' : '')), m, r);

async function marks(u, w) {
  const tag = `${u.unit} @${w}:`, ctx = await b.newContext({ viewport: { width: w, height: w < 600 ? 844 : 800 }, reducedMotion: 'reduce', colorScheme: 'light' }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await ctx.route(x => !x.href.startsWith(BASE), r => r.abort());
  const go = async (h = '') => { await p.goto('about:blank'); await p.goto(BASE + u.out + '?mute' + h); await p.waitForSelector(h ? '#u-seg' : '.u-prow', { state: h ? 'attached' : 'visible' }); await p.waitForTimeout(150); };
  /* set(what): the store as a learner's answers leave it, saved by the page itself */
  const set = (f, a) => p.evaluate(([f, a]) => { const P = window.JetPractice, S = window.JET_UNIT.skills; new Function('P', 'S', 'a', f)(P, S, a); P.mark('marks.test'); }, [f, a]);
  await go(); const n = await p.evaluate(() => window.JET_UNIT.skills.length), types = await p.evaluate(() => window.JET_UNIT.skills.map(i => JetPractice.types(i).all)), sum = types.filter(x => x > 1).reduce((a, x) => a + x, 0);
  let h = await p.evaluate(HOME); ok(h.rings === 0 && h.text.startsWith(`${n} skills`) && !/mastered|types/.test(h.text), `${tag} nothing practised: no rings, the skills counted`, h);
  await set(`P.mark(window.JET_UNIT.id + '.watch')`); await go(); h = await p.evaluate(HOME); ok(h.rings === 0 && h.text.startsWith(`0 of ${n} skills mastered`), `${tag} Watch done, nothing practised: the words, no rings`, h);
  /* one problem finished, Watch not done */
  await p.evaluate(() => localStorage.clear()); await go(); await set(`P.skill(S[0]).tries = 1; P.skill(S[0]).stage = 1;`); await go(); h = await p.evaluate(HOME);
  const line = (m, d) => `${m} of ${n} skills mastered${sum ? ` · ${d} of ${sum} problem types done` : ''}`, look = (h, m, want) => { ok(h.text === want, `${tag} ${m}: the words`, h.text); ok(h.rings === n && h.lines === 1 && !h.over && h.hidden, `${tag} ${m}: a ring a skill, on one line, inside the row`, h);
    if (sum) ok(h.whole && (h.two ? !h.dot && h.starts[0] === h.starts[1] : h.dot), `${tag} ${m}: each half whole; the dot only between two halves on one line`, h); };
  look(h, 'first problem finished', line(0, 0)); if (sum && w === 590) ok(!h.two, `${tag} wide enough for one line, so the dot between the halves is checked`, h); ringsOK(await p.evaluate(RINGS, '.u-prow .pring'), `${tag} first problem finished: empty rings`);
  /* a learner on the way: the first skill mastered, the others with some types done and answers in a row */
  await set(`S.forEach((id, i) => { const s = P.skill(id); s.tries = 3; s.stage = 2; s.streak = i % 3; if (!i) Object.assign(s, { mastered: true, streak: 3, box: 0, due: Date.now() + 864e5 }); });`);
  const done = await p.evaluate(() => { const K = {}; window.JET_UNIT.skills.forEach((id, i) => { const k = new Set(); let z = 5 + i; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647; for (let j = 0; j < 80; j++) { const q = JetSkills[id].gen(rnd, { solo: true }); if (q.kind && q.kind !== 'one') k.add(q.kind); } K[id] = [...k]; const s = JetPractice.skill(id); s.cleanK = i ? K[id].slice(0, Math.ceil(K[id].length / 2)) : K[id]; }); JetPractice.mark('marks.test'); return window.JET_UNIT.skills.map(i => JetPractice.types(i)).filter(t => t.all > 1).reduce((a, t) => a + t.done, 0); });
  await go(); h = await p.evaluate(HOME); look(h, 'on the way', line(1, done)); await set(`P.skill(S[0]).cleanK = [];`); await go(); look(await p.evaluate(HOME), 'mastered before types were counted: its types are done', line(1, done)); ringsOK(await p.evaluate(RINGS, '.u-prow .pring'), `${tag} on the way: each ring shows what its skill has`);
  ringsOK(await p.evaluate(RINGS, '#gate .skills .pring'), `${tag} "Your progress": the same rings (the page's #gate list calls P.ring(id) before each skill's title)`);
  const off = await p.evaluate(() => { document.querySelector('#u-gate-d').open = true; return [...document.querySelectorAll('#gate .skills .pring')].map(r => { const t = document.createRange(); t.selectNodeContents(r.nextSibling); const a = r.getBoundingClientRect(), c = t.getClientRects()[0]; return +((a.top + a.bottom - c.top - c.bottom) / 2).toFixed(1); }); }); ok(off.length === n && off.every(x => Math.abs(x) <= 2) && Math.max(...off) - Math.min(...off) < .6, `${tag} "Your progress": every ring, empty or full, at the same height beside its name`, off);
  const g = await p.evaluate(() => [...document.querySelectorAll('#gate .skills li')].map(li => { const c = li.cloneNode(true); c.querySelectorAll('[aria-hidden="true"]').forEach(e => e.remove()); return c.firstElementChild.textContent; }).slice(0, window.JET_UNIT.skills.length)), T = await p.evaluate(() => window.JET_UNIT.skills.map(i => { const e = document.createElement('i'); e.innerHTML = JetSkills[i].title; return e.textContent + ': '; }));
  ok(JSON.stringify(g) === JSON.stringify(T), `${tag} "Your progress": a screen reader gets the skill's name, as before`, g);
  if (w === 390) for (const theme of ['light', 'dark']) { await p.emulateMedia({ colorScheme: theme }); await p.waitForTimeout(60); const c = await p.evaluate(() => { const L = s => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = s; x.fillRect(0, 0, 1, 1); const v = [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map(a => (a /= 255) <= .03928 ? a / 12.92 : ((a + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
    const r = document.querySelector('.u-prow .pring:not(.full)'), f = document.querySelector('.u-prow .pring.full'), hole = L(getComputedStyle(r, '::after').backgroundColor), cs = getComputedStyle(r.closest('.t')), k = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05), e = document.createElement('i'); e.style.color = 'var(--ink)'; r.parentElement.append(e); const ink = L(getComputedStyle(e).color); e.remove(); return { filled: k(ink, hole), tick: k(L(getComputedStyle(f).color), ink) }; }); ok(c.filled >= 3 && c.tick >= 4.5, `${tag} ${theme}: the filled part and the tick are clear`, c); }
  await p.emulateMedia({ colorScheme: 'light' });
  /* the question card, before and right after a clean answer on your own, on a skill with several types */
  const k = types.findIndex(t => t > 1), id = k >= 0 && await p.evaluate(i => window.JET_UNIT.skills[i], k);
  if (id) { await set(`S.forEach(i => { const s = P.skill(i); if (i === a) Object.assign(s, { mastered: false, box: -1, streak: 0, stage: 2, cleanK: [], seen: [], owed: [] }); else Object.assign(s, { mastered: true, streak: 3, stage: 2, box: 0, due: Date.now() + 864e5 }); });`, id); await go('#practise');
    const start = p.locator('#practise .mount > button, #practise .start').first(); if (!(await p.locator('#practise .item').count()) && await start.isVisible()) await start.click(); await p.waitForSelector('#practise .item .meta');
    let gained = false; const same = async m => { const c = await p.evaluate(CARD), t = await p.evaluate(i => JetPractice.types(i), id); ok(c && c.shown && c.half === t.done && c.all === t.all && c.hidden && c.beside, `${tag} ${m}: half circles = types done, circles = types, and the circles for clean answers stand beside their label`, { c, t }); ok(c && c.text === `Types of problem done: ${t.done} of ${t.all}`, `${tag} ${m}: the words are the old ones`, c); return t.done; };
    let was = await same('the card'); for (let i = 0; i < 4 && !gained; i++) { const P = await p.evaluate(() => ({ expr: __practice.P.expr, ans: __practice.P.ans, judge: [].concat(__practice.P.judge || []).map(q => q.ans) })), box = p.locator('#practise .item form.final input').first();
      await box.fill(String(P.expr ?? P.ans)); await box.press('Enter'); await p.waitForTimeout(120); for (const [n, a] of P.judge.entries()) await p.locator(`#practise .jq[data-n="${n}"] button`).nth(a).click(); await p.waitForSelector('#practise .item > .go', { state: 'visible' });
      const now = await same(`right after answer ${i + 1}`); gained = now > was; was = now; if (!gained) { await p.click('#practise .item > .go'); await p.waitForTimeout(150); } }
    ok(gained, `${tag} a clean answer filled a circle on the open card`); }
  /* all mastered */
  await go(); await set(`S.forEach(i => Object.assign(P.skill(i), { mastered: true, streak: 3, stage: 2, box: 0, due: Date.now() + 864e5, tries: 9 }));`); await go(); h = await p.evaluate(HOME);
  ok(h.text === `${n} of ${n} skills mastered` && h.rings === 0, `${tag} all mastered: the first half alone, no rings`, h); ringsOK(await p.evaluate(RINGS, '#gate .skills .pring'), `${tag} all mastered: full discs with a tick in "Your progress"`);
  ok(!errs.length, `${tag} no page errors`, errs); await ctx.close();
}
for (const u of units) for (const w of WIDTHS) await marks(u, w).catch(e => ok(false, `${u.unit} @${w}: ran to the end`, String(e.message).split('\n')[0]));
await b.close(); srv.close(); console.log(`marks: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
