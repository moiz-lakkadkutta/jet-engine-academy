/* A skill missed in Review leads to the lesson that teaches it, and a screen reader's headings lead to the skill and the question.
     node kit/lesson/test/links.mjs [unit ...]
   On each built unit page, opened as a file (1280 px) and over http (390 px):
     1  every skill its Review asks has an address, of a page that exists and is not this one
     2  a miss names the unit with a link, and the message at the end links every missed skill; the links are those addresses
     3  one of them is clicked and the page it opens is the right one (the first skill that names no lesson of its own, if there is one)
     4  a skill's own address stays; a skill of a unit that is not registered, or of this very unit, gets none
   On each unit's authored page and the review page: 1 and 4.
   Headings, as Chrome gives them to a screen reader (its accessibility tree: role, name and level):
     5  Check, Practise (every skill) and Exam depth: the part, one level below it the skill's name and the question, below that the worked solution
     6  Watch: the part, one level below it the question, the same once it is answered, then "What you can do now"
     7  the review page: the page, "Review 1 of N", the question, the worked solution; no level is ever skipped on the way down
   QA_VIEWPORT 390 | 1280 checks that width alone (the lessons gate runs once for each); without it, both.
   Last line: "links: N passed, M failed". */
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), C = createRequire(import.meta.url)(ROOT + 'kit/course/course.js'), want = process.argv.slice(2);
const units = (await import('./units.mjs')).pick(want);
if (!units.length) { console.log(`FAIL no built unit named ${want.join(', ')}`); process.exit(1); }
{ const no = units.filter(u => !C.UNITS[u.unit]); if (no.length) { console.log(no.map(u => `FAIL ${u.unit} is not in kit/course/course.js: register it first`).join('\n')); process.exit(1); } }
let fails = 0, passes = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const HTTP = `http://127.0.0.1:${srv.address().port}/`, FILE = 'file://' + ROOT;
const b = await chromium.launch(), page = async (w, h) => { const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 600 }); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); return [ctx, await ctx.newPage()]; };
/* the address as a path in the repo, or null for a place outside it or a file that is not there */
const inRepo = (href, base) => { if (!href || !href.startsWith(base)) return null; const p = decodeURIComponent(href.slice(base.length)).split(/[?#]/)[0]; return fs.existsSync(ROOT + p) && fs.statSync(ROOT + p).isFile() ? p : null; };
const unitAt = p => (/\/(?:lessons|units)\/([a-z]\d+)(?:\/|\.html)/.exec('/' + p) || [])[1];
const AUTHORED = new Set(Object.values(C.UNITS).map(x => x.page.replace(/units\/([^/]+)\.html$/, 'lessons/$1/index.html')));
const BACKS = ids => { const S = window.JetSkills; return ids.map(i => [i, S[i] ? S[i].back || null : 'not loaded', S[i] ? S[i].title : '']); };
/* planted skills: an address of its own, an unregistered unit, this unit */
const PLANT = here => { const g = () => ({ ans: 1, tol: .1, traps: [], steps: [] }), t = {}; t['t1.zzown'] = { title: 'a', gen: g, back: 'docs/lessons/index.html' }; t['q9.zz'] = { title: 'b', gen: g }; if (here) t[here + '.zz'] = { title: 'c', gen: g }; window.JetSkillsRT.add(t); return Object.fromEntries(Object.keys(t).map(k => [k, window.JetSkills[k].back || null])); };
const planted = (P, base, here, tag) => { ok(inRepo(P['t1.zzown'], base) === 'docs/lessons/index.html', `${tag} a skill's own address stays (${P['t1.zzown']})`); ok(P['q9.zz'] === null, `${tag} no address for a unit that is not registered (${P['q9.zz']})`); if (here) ok(P[here + '.zz'] === null, `${tag} no address to the page the learner is on (${P[here + '.zz']})`); };
const addresses = (list, base, here, tag) => list.forEach(([id, href]) => { const p = inRepo(href, base); ok(!!p && unitAt(p) !== here, `${tag} ${id} has the address of a page that exists, not this one (${href})`); ok(!AUTHORED.has(p), `${tag} ${id} leads to the page learners open, not to a unit's authored page (${href})`); });

async function built(u, base, w, h) {
  const tag = `${u.unit} ${base === FILE ? 'as a file' : 'over http'} ${w}x${h}:`, [ctx, pg] = await page(w, h); await pg.goto(base + u.out + '#review'); await pg.waitForTimeout(250);
  const pre = await pg.evaluate(() => window.JET_UNIT.pre || []), list = await pg.evaluate(BACKS, pre); addresses(list, base, u.unit, tag);
  if (pre.length) {
    const start = pg.locator('.u-part:not([hidden]) .mount > button').first(); if (await start.count() && await start.isVisible()) await start.click(); const item = pg.locator('.u-part:not([hidden]) .item');
    for (const [id, href, title] of list) { await pg.waitForFunction(i => window.__practice && window.__practice.id === i, id); let told = null;
      for (let k = 0; k < 3 && !(await item.locator('> .go').isVisible()); k++) { const box = item.locator('form.num-row input:not(:disabled)').filter({ visible: true }).last(); await box.fill(String(987654321 + k * 1e8)); await box.press('Enter'); await pg.waitForTimeout(80);
        told = told || await pg.evaluate(() => { const e = [...document.querySelectorAll('.u-part:not([hidden]) .u-teach')].pop(); return e && { text: e.textContent.trim(), href: (e.querySelector('a') || {}).href }; }); }
      ok(told && told.href === href && told.text === `Taught in unit ${id.split('.')[0]}: ${title}.`, `${tag} a miss in ${id} links to its lesson (${JSON.stringify(told)})`); const sol = item.locator('[data-t=sol]'); if (await sol.isVisible()) await sol.click(); await item.locator('> .go').click(); await pg.waitForTimeout(80); }
    const end = await pg.evaluate(() => [...document.querySelectorAll('.u-part:not([hidden]) .doneall .ctx a')].map(a => [a.textContent, a.href])), text = await pg.evaluate(() => document.querySelector('.u-part:not([hidden]) .doneall .ctx').textContent);
    ok(/look back at/.test(text) && JSON.stringify(end) === JSON.stringify(list.map(x => [x[2], x[1]])), `${tag} the end links every missed skill (${JSON.stringify(end)}; ${text.slice(-120)})`);
    const src = fs.readFileSync(ROOT + 'docs/lessons/foundations/skills.js', 'utf8'), pick = list.find(x => !src.includes(`S['${x[0]}']`)) || list[0], U = pick[0].split('.')[0];
    const a = pg.locator('.u-part:not([hidden]) .doneall .ctx a', { hasText: pick[2] }); if (await a.count()) { await a.first().click(); await pg.waitForLoadState('load'); await pg.waitForTimeout(250); }
    const at = inRepo(pg.url(), base), seen = await pg.evaluate(() => document.title + ' | ' + [...document.querySelectorAll('h1, .uid, header .tag')].map(e => e.textContent).join(' | ')); ok(at && at === inRepo(pick[1], base) && new RegExp(`\\b${U}\\b`).test(seen), `${tag} a click on "${pick[2]}" opens a page of ${U} (${at}: ${seen.slice(0, 80)})`); }
  await pg.goto('about:blank'); await pg.goto(base + u.out); planted(await pg.evaluate(PLANT, u.unit), base, u.unit, tag); await ctx.close();
}
async function authored(p, here, base) {
  const tag = `${p} ${base === FILE ? 'as a file' : 'over http'}:`, [ctx, pg] = await page(1280, 800); await pg.goto(base + p); await pg.waitForFunction(() => window.JetSkills && window.JetSkillsRT);
  /* the review page: every skill of a registered unit */
  const ids = here ? (/\bPRE = \[([^\]]*)\]/.exec(fs.readFileSync(ROOT + p, 'utf8')) || [, ''])[1].split(',').map(s => s.trim().replace(/'/g, '')).filter(Boolean) : units.flatMap(u => C.UNITS[u.unit].skills.concat(C.UNITS[u.unit].deep));
  addresses(await pg.evaluate(BACKS, ids), base, here, tag); planted(await pg.evaluate(PLANT, here), base, here, tag); await ctx.close();
}
/* the headings in reading order, [level, name]; a skipped level on the way down is an error whatever the names are */
const CDP = new WeakMap(), heads = async pg => { if (!CDP.has(pg)) CDP.set(pg, await pg.context().newCDPSession(pg)); const { nodes } = await CDP.get(pg).send('Accessibility.getFullAXTree'), by = new Map(nodes.map(n => [n.nodeId, n])), out = [];
  const walk = n => { if (!n) return; if (!n.ignored && n.role && n.role.value === 'heading') out.push([(n.properties || []).find(p => p.name === 'level')?.value.value, String(n.name?.value || '').replace(/\s+/g, ' ').trim()]); (n.childIds || []).forEach(c => walk(by.get(c))); }; walk(nodes[0]); return out; };
/* the words a screen reader should say. Text hidden from it (a drawn matrix) is left out only when the same wrapper says it in words: hidden without words, it stays expected, so the heading fails */
const text = (pg, html) => pg.evaluate(h => { const d = document.createElement('div'); d.innerHTML = h; const said = e => { const c = e.cloneNode(true); c.querySelectorAll('[aria-hidden=true]').forEach(x => x.remove()); return c.textContent.trim(); }; [...d.querySelectorAll('[aria-hidden=true]')].filter(e => !e.textContent.trim() || e.parentElement !== d && said(e.parentElement)).forEach(e => e.remove()); return d.textContent.replace(/\s+/g, ' ').trim(); }, html), squash = s => s.replace(/\s+/g, '');
/* want: [level, name], a name of null is any. own: part 5 may hold a lesson's own sections to read, between the part's heading and the skill's: level 3, each
   with a name. They are left out of the comparison and printed; no level may be skipped anywhere, among them either */
const judge = (all, want, own) => { const at = own ? all.findIndex(([, n], i) => i && squash(n) === squash(want[1][1])) : -1, left = at > 1 && all.slice(1, at).every(([l, n]) => l === 3 && n) ? all.slice(1, at) : [], H = left.length ? [all[0], ...all.slice(at)] : all;
  return { left, good: all.every(([l], i) => !i || l <= all[i - 1][0] + 1) && H.length === want.length && want.every(([l, n], i) => H[i][0] === l && (n === null || squash(H[i][1]) === squash(n))) }; };
{ const W = [[2, null], [3, 'Skill'], [3, 'Question?']], P5 = [2, 'Part 5'], A = [3, '1. Text'], B = [3, '2. Text'], S = W[1], Q = W[2], yes = (h, o = true) => judge(h, W, o).good;
  ok(yes([P5, S, Q]) && yes([P5, A, B, S, Q]) && yes([P5, S, Q], false), 'headings: a part with and without sections to read is right');
  for (const [what, h, o] of [['an empty heading before the skill', [P5, A, [3, ''], S, Q]], ['a level-4 heading before the skill', [P5, A, [4, 'Deeper'], S, Q]], ['a level-2 heading before the skill', [P5, A, [2, 'Part'], S, Q]], ['a skipped level before the skill', [[1, 'Top'], A, S, Q]], ['a heading between the skill and its question', [P5, A, S, B, Q]], ['a heading after the question', [P5, A, S, Q, B]], ['no heading for the skill', [P5, A, B, Q]], ['no heading for the question', [P5, A, S]], ['sections in another part', [P5, A, S, Q], false]]) ok(!yes(h, o), `headings, a planted fault is found: ${what}`); }
const same = (H, want, tag, own) => { const { good, left } = judge(H, want, own); if (left.length) console.log(`  ${tag} the lesson's own sections before the skill, not compared: ${left.map(([l, n]) => `${l} ${n}`).join(' | ')}`);
  ok(good, `${tag} the headings are ${want.map(([l, n]) => `${l} ${(n || 'the part').slice(0, 30)}`).join(' > ')} (${H.map(([l, n]) => `${l} ${n.slice(0, 40)}`).join(' > ') || 'none'})`); };
const solve = async (pg, P) => { const item = pg.locator(P + '.item'); for (let k = 0; k < 4 && !await item.locator('[data-t=sol]').isVisible(); k++) { const box = item.locator('form.num-row input:not(:disabled)').filter({ visible: true }).last(); await box.fill(await pg.evaluate(() => !!window.__practice.P.expr) ? String(k + 2) : String(987654321 + k * 1e8)); await box.press('Enter'); await pg.waitForTimeout(80); } await item.locator('[data-t=sol]').click(); await pg.waitForTimeout(80); };
async function headings(u, base, w, h) {
  const [ctx, pg] = await page(w, h), P = '.u-part:not([hidden]) '; await pg.goto(base + u.out); const parts = await pg.evaluate(() => [['review', window.JET_UNIT.pre], ['practise', window.JET_UNIT.skills.filter(i => !window.JetSkills[i].depth)], ['deep', window.JET_UNIT.skills.concat(window.JET_UNIT.deep || []).filter((i, k, a) => window.JetSkills[i].depth && a.indexOf(i) === k)]].filter(x => (x[1] || []).length));
  ok(parts.some(x => x[0] === 'practise'), `${u.unit}: it has a Practise`);
  for (const [part, ids] of parts) { await pg.goto('about:blank'); await pg.goto(base + u.out + '#' + part); await pg.waitForTimeout(250); const start = pg.locator(P + '.mount > button').first(); if (await start.count() && await start.isVisible()) { await start.click(); await pg.waitForTimeout(80); }
    for (const id of part === 'review' ? ids.slice(0, 1) : ids) { const tag = `${u.unit} ${w} ${part} ${id}:`; if (part !== 'review') { await pg.locator(`${P}button[data-s="${id}"]`).click(); await pg.waitForTimeout(80); }
      const at = await pg.evaluate(() => ({ id: window.__practice.id, title: window.JetSkills[window.__practice.id].title, q: window.__practice.P.ctx })), want = [[2, null], [3, await text(pg, at.title)], [3, await text(pg, at.q)]]; if (part !== 'review') ok(at.id === id, `${tag} the skill is on screen (${at.id})`);
      same(await heads(pg), want, tag, part === 'deep'); if (id === ids[0]) { await solve(pg, P); same(await heads(pg), [...want, [4, 'Worked solution']], `${tag} with the worked solution`, part === 'deep'); } } }
  if (await pg.evaluate(() => !!document.querySelector('.u-part[data-part=watch] .u-lesson'))) { await pg.goto('about:blank'); await pg.goto(base + u.out + '#watch'); await pg.waitForTimeout(400); const tag = `${u.unit} ${w} watch:`, A = '.u-lesson .ask:has(#askq)', q = pg.locator('#askq'); let asked = 0;
    for (let i = 0; i < 60 && !await pg.locator('#lesson-main > .end').isVisible(); i++) { if (await q.isVisible() && !await pg.locator(A + ' .go').isVisible()) { const want = [[2, null], [3, await q.textContent()]]; if (!asked) same(await heads(pg), want, `${tag} a question`);
        for (let k = 0; k < 10 && !await pg.locator(A + ' .go').isVisible(); k++) { const c = pg.locator(A + ' .choices button:not([aria-disabled=true])'), sol = pg.locator('.ask [data-t=sol]'); if (await c.count()) await c.first().click(); else if (await sol.isVisible()) await sol.click(); else { await pg.locator('#numIn').fill(String(987654321 + k * 1e8)); await pg.locator('#numIn').press('Enter'); } await pg.waitForTimeout(120); }
        if (!asked++) same(await heads(pg), want, `${tag} the question, answered`); await pg.locator(A + ' .go').click(); await pg.waitForTimeout(450);   /* the page drops a second tap at the same spot within 0.4 s, and each dropped tap starts the 0.4 s again */ } else await pg.locator('#next').click(); await pg.waitForTimeout(120); }
    ok(asked > 0, `${tag} a question was reached (${asked})`); same(await heads(pg), [[2, null], [3, 'What you can do now']], `${tag} the end`); }
  await ctx.close();
}
async function reviewHeads(base, w, h) {
  const [ctx, pg] = await page(w, h); await pg.goto(base + C.REVIEW_PAGE); await pg.evaluate(ids => localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, skills: Object.fromEntries(ids.map(i => [i, { stage: 2, streak: 3, right: 3, tries: 3, mastered: true, box: 1, due: Date.now() - 1e6, seen: [] }])), done: {} })), units.map(u => C.UNITS[u.unit].skills[0])); await pg.goto('about:blank'); await pg.goto(base + C.REVIEW_PAGE); await pg.waitForTimeout(250);
  const want = [[1, 'Review'], [2, `Review 1 of ${units.length}`], [3, await text(pg, await pg.evaluate(() => window.__practice.P.ctx))]]; same(await heads(pg), want, `review page ${w}:`); await solve(pg, ''); same(await heads(pg), [...want, [4, 'Worked solution']], `review page ${w}, with the worked solution:`); await ctx.close();
}
const VP = process.env.QA_VIEWPORT, AT = [[FILE, 1280, 800], [HTTP, 390, 844]].filter(z => !VP || z[1] === +VP); ok(AT.length > 0, `QA_VIEWPORT is 390 or 1280 (${VP}): nothing was tested`);
const jobs = [...units.flatMap(u => AT.map(z => () => built(u, ...z))), ...units.flatMap(u => AT.map(z => () => authored(u.src + '/index.html', u.unit, z[0]))), ...AT.map(z => () => authored(C.REVIEW_PAGE, null, z[0])), ...units.flatMap(u => AT.map(z => () => headings(u, ...z))), ...AT.map(z => () => reviewHeads(...z))];
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { ok(false, String(e.message).split('\n').slice(0, 2).join(' ')); } } }));
await b.close(); srv.close(); console.log(`links: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
