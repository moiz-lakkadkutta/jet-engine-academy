/* The ways into a unit and out of it, by clicking: each one lands on the page learners open (JetCourse.UNITS[].page, the built page),
   never on the unit's authored page, and progress made on the authored page is there.
     node kit/lesson/test/doors.mjs [unit ...]        QA_VIEWPORT 390 | 1280 checks that width alone; without it, both
   For each unit, opened as files, over http, and hosted (the hub and the module on claude.ai, the rest on the course's address, all
   served from this repository):
     1  progress made on the authored page shows on the built page and in the hub's "N to review" (the same store, unchanged)
     2  hub → review sheet → Review; a miss → the unit's Practise; Back → the module, at the concept; the unit → the hub
     3  the unit's "N to review" → Review
     4  the module's concept card → the unit, where the module has one (a module without one is named in a note)
     5  m1: the units list, the link at the top of Review, and the old addresses (docs/lessons/turbo/m1/)
   Last line: "doors: N passed, M failed". */
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), J = createRequire(import.meta.url)(ROOT + 'kit/course/course.js'), units = (await import('./units.mjs')).pick(process.argv.slice(2));
let pass = 0, fail = 0; const ok = (c, m, got) => { if (c) pass++; else { fail++; console.log(`FAIL ${m}${got === undefined ? '' : ' · got ' + JSON.stringify(got)}`); } };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webm': 'audio/webm' };
const fileOf = p => { const f = path.join(ROOT, path.normalize(decodeURIComponent(p))); return f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile() ? f : null; };
const srv = http.createServer((q, r) => { const f = fileOf(new URL(q.url, 'http://x').pathname); if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const HOST = 'https://claude.ai/', MODES = [['as a file', 'file://' + ROOT, 'file://' + ROOT], ['over http', `http://127.0.0.1:${srv.address().port}/`, `http://127.0.0.1:${srv.address().port}/`], ['hosted', HOST, J.BASE]];
const WIDTHS = [390, 1280].filter(w => !process.env.QA_VIEWPORT || w === +process.env.QA_VIEWPORT); ok(WIDTHS.length > 0, `QA_VIEWPORT is 390 or 1280 (${process.env.QA_VIEWPORT}): nothing was tested`);
const b = await chromium.launch(), DAY = 864e5, noted = new Set();

async function doors(u, w, [mode, from, site]) {
  const id = u.unit, X = J.UNITS[id], tag = `${id} ${mode} @${w}:`, mod = J.page(J.concept(id).module), own = X.skills[0], authored = u.src + '/index.html', errs = [];
  const c = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 800 }, reducedMotion: 'reduce' });
  await c.route(/^https:\/\/fonts\./, r => r.abort());
  if (mode === 'hosted') for (const base of [from, site]) await c.route(url => url.href.startsWith(base), r => { const f = fileOf(new URL(r.request().url()).href.slice(base.length).split(/[?#]/)[0]); return f ? r.fulfill({ path: f, contentType: TYPES[path.extname(f)] }) : r.fulfill({ status: 404, body: '' }); });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  const go = async (pg, url) => { await pg.goto('about:blank'); await pg.goto(url); await pg.waitForTimeout(250); };
  const at = async (pg, base, want, what, route) => { await pg.waitForURL(url => url.href.startsWith(base + want), { timeout: 20000 }).catch(() => {}); await pg.waitForLoadState(); const url = pg.url(), r = await pg.evaluate(() => document.body.dataset.route || null);
    ok(url.split(/[?#]/)[0] === base + want && (route === undefined || r === route), `${tag} ${what} opens ${want}${route ? ', ' + route : ''}`, [url.slice(0, 160), r]); };
  const follow = async (loc, what) => { const n = await loc.count(), seen = n && await loc.first().isVisible(); ok(seen, `${tag} ${what}: the link is there`); if (seen) await loc.first().click(); return seen; };
  const newTab = () => mode === 'hosted' ? c.waitForEvent('page', { timeout: 20000 }).catch(() => null) : null;   // a link on a hosted page opens in a new tab
  const count = async (pg, sel) => { const l = pg.locator(sel).first(); return await l.count() && await l.isVisible() ? +(/^\s*(\d+)/.exec(await l.innerText()) || [])[1] : null; };

  /* 1. on the authored page: one skill mastered and due, another mastered for later, the warm-up and the Watch done */
  await go(p, site + authored);
  await p.evaluate(([i, own, later, D]) => { const P = JetPractice, m = { stage: 2, streak: 3, mastered: true, right: 3, tries: 3 }; Object.assign(P.skill(own), m, { box: 0, due: Date.now() - D }); Object.assign(P.skill(later), m, { box: 1, due: Date.now() + 3 * D }); P.mark(i + '.check'); P.mark(i + '.watch'); }, [id, own, X.skills[1], DAY]);
  const store = () => p.evaluate(k => localStorage.getItem(k), J.KEYS.skills), was = await store(), status = () => p.evaluate(i => JetCourse.unitStatus(i), id), s0 = await status();
  await go(p, site + X.page); const s1 = await status();
  ok(s0.state === 'in-progress' && s0.mastered === 2 && s0.due === 1 && JSON.stringify(s1) === JSON.stringify(s0), `${tag} progress made on the authored page is on the built page`, [s0, s1]);
  ok(await p.evaluate(([a, z, i]) => JetPractice.skill(a).mastered && JetPractice.skill(z).box === 1 && JetPractice.state().done[i + '.check'] === true && JetPractice.state().done[i + '.watch'] === true, [own, X.skills[1], id]), `${tag} its skills and its finished parts are kept`);
  ok(await store() === was, `${tag} opening the built page leaves what is stored as it was`);
  /* 3. */
  ok(await count(p, '.u-due') === 1, `${tag} the unit says 1 to review`, await count(p, '.u-due'));
  if (await follow(p.locator('.u-due a'), 'the unit\'s "to review"')) await at(p, site, J.REVIEW_PAGE, 'the unit\'s "to review"');

  /* 2. the hub: hosted, it is another site with a store of its own, so the same progress is put there */
  await go(p, from + 'index.html'); if (from !== site) { await p.evaluate(([k, v]) => localStorage.setItem(k, v), [J.KEYS.skills, was]); await go(p, from + 'index.html'); }
  ok(await p.evaluate(() => JetCourse.mode()) === (mode === 'hosted' ? 'hosted' : 'relative'), `${tag} the hub's link mode`);
  ok(await count(p, '#review') === 1, `${tag} the hub counts it: 1 to review`, await count(p, '#review'));
  await p.click('#review'); const [tab] = await Promise.all([newTab(), follow(p.locator('#jrs-start'), 'hub, Start review')]), q = tab || p;
  await at(q, site, J.REVIEW_PAGE, 'hub, Start review');
  /* a miss: wrong twice, then the worked solution; the end links the skill to its unit's Practise */
  await q.waitForFunction(() => window.__practice && window.__practice.P); const item = q.locator('.item');
  for (const v of await q.evaluate(() => __practice.P.expr) ? ['1', '2'] : ['987654', '123456']) { const box = item.locator('form.final input'); await box.fill(v); await box.press('Enter'); await q.waitForTimeout(150); }
  await q.click('.item [data-t=sol]'); await item.locator('> .go').click();
  if (await follow(q.locator('.doneall .ctx a'), 'Review, a missed skill')) { await at(q, site, X.page, 'Review, a missed skill', 'practise'); ok(await q.locator('#practise .mount').isVisible(), `${tag} Practise shows`); }
  if (await follow(q.locator('#u-back'), 'Back')) { await at(q, site, mod.path, 'Back'); ok(new RegExp(`[#&](c=)?${id}(&|$)`).test(new URL(q.url()).hash), `${tag} Back opens the module at the concept`, new URL(q.url()).hash); }
  await go(q, site + X.page); if (w === 390) await q.click('#u-more');
  if (await follow(w === 390 ? q.locator('#u-menu a').first() : q.locator('#u-hub'), 'unit, to the hub')) await at(q, site, 'index.html', 'unit, to the hub');
  if (tab) await tab.close();

  /* 4. */
  if (id === 'm1' || /\.unitHref\(c\.id/.test(fs.readFileSync(fileOf(mod.path), 'utf8'))) { await go(p, from + mod.path + '#c=' + id); const card = p.locator(`.ucard a[data-unit="${id}"]`);
    await card.waitFor({ state: 'attached', timeout: 20000 }).catch(() => {}); await card.scrollIntoViewIfNeeded().catch(() => {}); const [t] = await Promise.all([newTab(), follow(card, 'module, the concept card')]); await at(t || p, site, X.page, 'module, the concept card', 'home'); if (t) await t.close(); }
  else noted.add(`${id}: ${mod.path} has no concept card, so the module does not link to the unit`);

  /* 5. */
  if (id === 'm1') {
    await go(p, site + 'docs/lessons/index.html'); if (await follow(p.locator('a', { hasText: 'One equation runs every fan' }), 'the units list')) await at(p, site, X.page, 'the units list', 'home');
    await go(p, site + J.REVIEW_PAGE); if (await follow(p.locator('.top a', { hasText: 'm1 unit' }), 'Review, "m1 unit"')) await at(p, site, X.page, 'Review, "m1 unit"', 'home');
    await go(p, site + 'docs/lessons/turbo/m1/index.html#practise'); await at(p, site, X.page, 'the old address, #practise', 'practise');
    await go(p, site + 'docs/lessons/turbo/m1/watch.html#step=5'); await at(p, site, X.page, 'the old Watch address, #step=5', 'watch');
    const n = (await p.locator('#count').innerText()).trim(); ok(/^5\s*\//.test(n), `${tag} the old Watch address opens its step`, n);
  }
  ok(!errs.length, `${tag} no page errors`, errs.slice(0, 3)); await c.close();
}
const jobs = units.flatMap(u => WIDTHS.flatMap(w => MODES.map(m => async () => { try { await doors(u, w, m); } catch (e) { ok(false, `${u.unit} ${m[0]} @${w}: stopped: ${String(e.message).split('\n')[0]}`); } })));
await Promise.all(Array.from({ length: 3 }, async () => { while (jobs.length) await jobs.shift()(); }));
await b.close(); srv.close(); [...noted].sort().forEach(n => console.log('note: ' + n));
console.log(`doors: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
