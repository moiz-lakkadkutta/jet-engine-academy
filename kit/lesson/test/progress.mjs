/* Stored progress on the lesson pages (plan P2, hook 2): practice.js reads and writes through JetCourse.skills, so a unit's
   built page, its authored page, the review page and the hub all share one store.
     node kit/lesson/test/progress.mjs <unit>        QA_VIEWPORT 390 | 1280 (default 1280)
   Checks: Review done with its last right answer; a learner with only the old jet-lessons-practice; another unit's skill (t1.dT) due; the hub's "N to review" equal
   to the number on the unit page, the authored page and the lessons list; reset; two tabs, a review answered in both
   among them; storage off.
   Last line: "progress <unit> @<vp>: N passed, M failed". */
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), require = createRequire(import.meta.url);
const J = require(path.join(ROOT, 'kit/course/course.js')), F = require(path.join(ROOT, 'kit/course/fixtures/progress.js'));
const { chromium } = await import(pathToFileURL(path.join(ROOT, 'tools/qa/node_modules/playwright/index.mjs')).href);
const id = process.argv[2], W = process.env.QA_VIEWPORT === '390' ? 390 : 1280, tag = `${id} @${W}`;
const U = (await import('./units.mjs')).pick(process.argv.slice(2)).find(u => u.unit === id);
if (!U) { console.error(`QA_NO_UNIT: no built unit "${id}" in tools/pages.json "units"`); process.exit(2); }
const BUILT = U.out, AUTHORED = J.UNITS[id].page.replace(/units\/.*$/, `lessons/${id}/index.html`), OWN = J.UNITS[id].skills[0];
let pass = 0, fail = 0;
const ok = (c, m, got) => { if (c) { pass++; console.log(`ok    ${tag} ${m}`); } else { fail++; console.log(`FAIL  ${tag} ${m}${got === undefined ? '' : '  · got ' + JSON.stringify(got)}`); } };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webm': 'audio/webm', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const at = p => `http://127.0.0.1:${srv.address().port}/${p}`, K = J.KEYS, NOW = Date.now();
const b = await chromium.launch(), errs = [];
const context = async (storage, init) => { const c = await b.newContext({ viewport: { width: W, height: W === 390 ? 844 : 800 } });
  await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());   // the authored pages' web fonts: not needed here
  if (init) await c.addInitScript(init);
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  if (storage) { await p.goto(at('LICENSE-none')); await p.evaluate(s => { for (const k in s) localStorage.setItem(k, s[k]); }, storage); }
  return { c, p }; };
const go = async (p, u) => { await p.goto('about:blank'); await p.goto(at(u)); await p.waitForTimeout(250); };
const stored = p => p.evaluate(k => { const r = localStorage.getItem(k); return r ? JSON.parse(r) : null; }, K.skills);
const num = async (p, sel) => { const l = p.locator(sel).first(); if (!(await l.count()) || !(await l.isVisible())) return null; const m = /^(\d+) (to review|due)/.exec((await l.innerText()).replace(/\s+/g, ' ').trim()); return m ? +m[1] : null; };
try {
  /* 1. a learner with only the old store: m1.euler and f1.spin due, and f1.tip, which is old and never counted; this unit's first skill and t1.dT added, both due */
  const old = F.prototypeStore(NOW), due = { stage: 2, streak: 3, mastered: true, box: 0, due: NOW - F.DAY, right: 4, tries: 4 };
  old.skills[OWN] = Object.assign({}, old.skills[OWN] || due, { due: NOW - F.DAY }); old.skills['t1.dT'] = due;
  const N = Object.entries(old.skills).filter(([i, s]) => s.mastered && s.due <= NOW && !J.isOld(i)).length, text = JSON.stringify(old);
  let { c, p } = await context({ [K.practice]: text });
  await go(p, BUILT);
  ok(await p.evaluate(i => JetPractice.skill(i).mastered === true, OWN), `old progress: ${OWN} is still mastered on the built page`);
  let st = await stored(p);
  ok(st && st.skills[OWN] && st.skills[OWN].unit === id && st.skills['t1.dT'] && st.skills['t1.dT'].unit === 't1', 'old progress: carried into jet-course-skills, t1.dT included', st && Object.keys(st.skills));

  /* 2. one number everywhere */
  const n = { unit: await num(p, '.u-due') };
  await go(p, 'index.html'); n.hub = await num(p, '#review');
  await go(p, AUTHORED); n.authored = await num(p, '#due');
  await go(p, 'docs/lessons/index.html'); n.list = await num(p, '#due');
  await go(p, J.REVIEW_PAGE); n.review = await p.evaluate(() => { const m = /Review 1 of (\d+)/.exec(document.body.innerText); return m ? +m[1] : null; });
  ok(n.hub === N, `the hub counts every due skill (${N})`, n);
  ok(n.unit === n.hub, 'the built unit page shows the hub\'s number', n);
  ok(n.authored === n.hub && n.list === n.hub && n.review === n.hub, 'the authored page, the lessons list and the review page show it too', n);

  /* 3. an answer on the built page: saved in the new store, seen by the hub and the authored page; the old text is untouched */
  await go(p, BUILT);
  await p.evaluate(i => { const s = JetPractice.skill(i); s.tries++; s.right++; s.box = 1; s.due = Date.now() + 3 * 864e5; JetPractice.mark('m1.check'); }, OWN);
  st = await stored(p);
  ok(st && st.skills[OWN] && st.skills[OWN].box === 1 && st.skills[OWN].tries === old.skills[OWN].tries + 1, 'an answer is saved in jet-course-skills', st && st.skills[OWN]);
  ok(await p.evaluate(k => localStorage.getItem(k), K.practice) === text, 'the old store is never written again');
  await go(p, 'index.html'); ok(await num(p, '#review') === N - 1, 'the hub\'s number goes down by one', await num(p, '#review'));
  await go(p, AUTHORED); ok(await p.evaluate(i => JetPractice.skill(i).box, OWN) === 1, 'the authored page has the answer');

  /* 4. two tabs: this one saves an old copy; the other tab's later answer stays */
  await go(p, BUILT);
  const q = await c.newPage(); await go(q, BUILT);
  await q.evaluate(() => { const s = JetPractice.skill('t1.dT'); s.tries += 5; s.due = Date.now() + 9 * 864e5; JetPractice.mark('m1.check'); });
  await p.evaluate(() => JetPractice.mark('m1.check'));
  st = await stored(p); ok(st && st.skills['t1.dT'].tries === 9, 'two tabs: the later answer is kept', st && st.skills['t1.dT']); await q.close();

  /* 4b. one review, answered in two tabs. The second page was opened before the first one answered: whatever it answers, the
     first result stands (both have one new answer, so the number of answers alone cannot tell them apart) */
  /* the draws are fixed (each review page has its own seed), so every run is the same. A skill with problems of several steps is answered again
     until a first miss has brought its steps back, at most 12 rounds: the answer box has moved into the last step then, and the second miss is typed there, as a learner's would be */
  let back = 0, SEED = 0; const several = await p.evaluate(i => { const g = JetSkills[i].gen; let z = 7; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 300; k++) { const q = g(rnd, { solo: true }); if (q.multi && q.steps.length > 1 && !q.steps.some(s => s.key)) return true; } return false; }, OWN);
  await c.addInitScript(() => { const n = +(/[?&]draw=(\d+)/.exec(location.search) || [])[1]; if (n) { let z = n * 7919; Math.random = () => (z = z * 16807 % 2147483647) / 2147483647; } });
  const review = pg => go(pg, `${J.REVIEW_PAGE}?draw=${++SEED}`);
  for (let round = 0; round < 12 && (!round || several && !back); round++) for (const first of ['right', 'wrong']) {
    await go(p, BUILT); await p.evaluate(([i, d]) => { const s = JetPractice.skill(i); Object.assign(s, { stage: 2, streak: 3, mastered: true, box: 1, due: Date.now() - d, tries: (s.tries || 0) + 1 }); Object.entries(JetPractice.state().skills).forEach(([k, z]) => { if (k !== i) { z.due = Date.now() + 9 * d; z.tries = (z.tries || 0) + 1; } }); JetPractice.mark('m1.check'); }, [OWN, F.DAY]);
    const t2 = await c.newPage(); await review(p); await review(t2);
    const reply = async (pg, right) => { const P = await pg.evaluate(() => ({ expr: __practice.P.expr, ans: __practice.P.ans, judge: [].concat(__practice.P.judge || []).map(q => q.ans) })), box = pg.locator('.item form.final input'), send = async v => { await box.fill(v); await box.press('Enter'); await pg.waitForTimeout(150); };
      if (right) { await send(String(P.expr ?? P.ans)); for (const [n, k] of P.judge.entries()) await pg.locator(`.jq[data-n="${n}"] button`).nth(k).click(); }
      else { const [v1, v2] = P.expr ? ['1', '2'] : ['987654', '123456']; await send(v1);
        if (await box.isVisible()) await send(v2);
        else { const step = pg.locator('.item .chain form.num-row input:visible').last(); await step.fill(v2); await step.press('Enter'); await pg.waitForTimeout(150); back++; }
        await pg.click('.item [data-t=sol]'); }
      await pg.locator('.item > .go').waitFor({ state: 'visible' }); };
    await reply(p, first === 'right'); const one = (await stored(p)).skills[OWN]; await reply(t2, first !== 'right'); const two = (await stored(p)).skills[OWN];
    ok(one.mastered === (first === 'right') && two.mastered === one.mastered && two.box === one.box && two.due === one.due && two.tries === one.tries + 1, `two tabs: a review answered ${first} in one stands when the other, opened before it, answers too`, { one: [one.mastered, one.box, one.tries], two: [two.mastered, two.box, two.tries] });
    await t2.close(); }
  if (several) ok(back > 0, `two tabs: ${OWN} has problems of several steps, and a first miss brought them back (${back} times)`);

  /* 4c. Review is done with its last right answer, not with the press on "Next problem" after it: the same mark, message, missed skills and
     counts, pressed or not, and after a reload. Each page with a Review; the last question right at once, and on the second try. The draws are fixed.
     When the last question's skill has problems of several steps, the second try is repeated until a miss has brought the steps back (at most 12 draws): each is answered then */
  const DRAW = () => { window.__ev = []; addEventListener('jet:complete', e => window.__ev.push(e.detail.part)); const n = +(/[?&]draw=(\d+)/.exec(location.search) || [])[1]; if (n) { let z = n * 7919; Math.random = () => (z = z * 16807 % 2147483647) / 2147483647; } };
  for (const [page, what, first] of [[BUILT, 'the built page', 'right'], [BUILT, 'the built page', 'second'], [AUTHORED, 'the authored page', 'second']]) { let met = false, many = false; for (let draw = 1; draw <= 12 && (draw === 1 || many && !met); draw++) {
    const w = `${what}, the last question ${first === 'right' ? 'right at once' : 'right on the second try'}${draw > 1 ? `, draw ${draw}` : ''}:`, R = await context(null, DRAW), pg = R.p; await go(pg, `${page}?draw=${draw}#review`);
    const pre = await pg.evaluate(k => (window.JET_UNIT ? window.JET_UNIT.pre || [] : null), 0) ?? (await pg.locator('#check .mount > button').count() ? ['?'] : []); if (!pre.length) { await R.c.close(); break; }
    const host = page === BUILT ? '.u-part[data-part="review"]' : '#check', item = pg.locator(`${host} .item`), start = pg.locator(`${host} .mount > button`).first(), key = `${id}.check`; if (await start.count() && await start.isVisible()) await start.click();
    const send = async v => { const box = item.locator('form.final input'); await box.fill(v); await box.press('Enter'); await pg.waitForTimeout(80); }, isDone = async () => { const x = await stored(pg); return !!(x && x.done[key]); };
    const of = +/of (\d+)/.exec(await item.locator('.meta').innerText())[1]; let early = false, half = false, last = '';
    for (let k = 1; k <= of; k++) { const P = await pg.evaluate(() => ({ v: String(__practice.P.expr ?? __practice.P.ans), judge: [].concat(__practice.P.judge || []).map(q => q.ans), title: JetSkills[__practice.id].title })); last = P.title;
      if (k === of && first === 'second') { await send('987654321'); half = half || await isDone();
        many = await pg.evaluate(() => { const g = JetSkills[__practice.id].gen; let z = 7; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 300; k++) { const q = g(rnd, { solo: true }); if (q.multi && q.steps.length > 1 && !q.steps.some(s => s.key)) return true; } return false; }); }
      if (await item.locator('form.final input').isVisible()) await send(P.v);
      else { met = true; const V = await pg.evaluate(() => __practice.P.steps.map(s => String(s.v))), open = item.locator('.chain li.blank input:not(:disabled)').locator('visible=true');
        for (let n = 0; n < V.length && await open.count(); n++) { half = half || await isDone(); const i = await open.first().evaluate(e => { const li = e.closest('li'); return [...li.parentElement.children].indexOf(li); }); await open.first().fill(V[i]); await open.first().press('Enter'); await pg.waitForTimeout(80); } }
      for (const [n, j] of P.judge.entries()) { half = half || await isDone(); await item.locator(`.jq[data-n="${n}"] button`).nth(j).click(); }
      if (k < of) { early = early || await isDone(); await item.locator('> .go').click(); await pg.waitForTimeout(80); } }
    ok(!early && !half, `${w} not done before its last right answer`, { early, half });
    const at0 = await stored(pg), go0 = (await item.locator('> .go').innerText()).trim(), tick = () => pg.evaluate(() => { const a = document.querySelector('#u-seg a[data-part="review"]'); return !a || a.classList.contains('done'); });
    ok(!!at0 && at0.done[key] === true && await tick(), `${w} done, with its tick, before "Next problem" is pressed`, at0 && at0.done); ok(go0 === 'Next problem', `${w} the button keeps its words`, go0);
    const twin = await R.c.newPage(); await go(twin, page + '#review'); const left = await twin.evaluate(k => ({ done: JetPractice.state().done[k] === true, parts: window.JetUnit ? window.JetUnit.status().done.review : true }), key); await twin.close();
    ok(left.done && left.parts, `${w} left without the press, a new visit finds it done`, left);
    await item.locator('> .go').click(); await pg.waitForTimeout(150); const at1 = await stored(pg), msg = (await pg.locator(`${host} .doneall .ctx`).innerText()).replace(/\s+/g, ' '), ev = await pg.evaluate(() => window.__ev.filter(x => x === 'review').length), cut = o => JSON.stringify([o && o.done, o && o.skills]);
    ok(cut(at1) === cut(at0), `${w} the press changes nothing in what is stored`, [at0, at1]); ok(page !== BUILT || ev === 1, `${w} the course hears of it once`, ev);
    ok(first === 'right' ? msg.startsWith(`All ${of} right on the first try.`) : msg.startsWith(`Right on the first try: ${of - 1} of ${of}.`) && msg.split(last).length === 2, `${w} the message at the end counts the answers and names the missed skill once`, msg);
    await go(pg, page + '#review'); ok(await isDone() && await tick() && cut(await stored(pg)) === cut(at0), `${w} the same after a reload`); await R.c.close(); }
    if (first === 'second' && many) ok(met, `${what}: the last question has problems of several steps, and a miss brought them back`); }

  /* 5a. "Reset my progress for all units" on the page: the second press of the same button never confirms it (Enter twice, a held
     Enter, a double click), and leaving the button puts the question away. Only the separate confirm button resets */
  for (const [page, what] of [[BUILT, 'the built page'], [AUTHORED, 'the authored page']]) {
    await go(p, page); await p.evaluate(() => { let e = document.querySelector('#reset'); for (; e; e = e.parentElement) if (e.tagName === 'DETAILS') e.open = true; });
    const R = p.locator('#reset'), YES = p.locator('#reset-yes'), kept = async () => Object.keys((await stored(p)).skills).length > 0, word = (await R.innerText()).trim();
    await R.focus(); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
    ok(await kept(), `${what}: Enter twice on the reset button keeps the progress`);
    if (!(await kept())) continue;
    ok(await YES.count() === 1 && await YES.isVisible() && await R.getAttribute('aria-expanded') === 'true' && await R.evaluate(e => e === document.activeElement), `${what}: a separate confirm button shows, and focus stays where it was`);
    await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(50);
    ok(await YES.count() === 0 && (await R.innerText()).trim() === word && await R.getAttribute('aria-expanded') === 'false', `${what}: leaving the button puts the confirm button away`);
    await R.dblclick(); await p.waitForTimeout(250); ok(await kept(), `${what}: a double click keeps the progress`);
    await p.evaluate(() => document.activeElement.blur()); ok(await YES.count() === 0, `${what}: the confirm button goes when focus goes`);
  }
  /* by keyboard, then (on a store filled again) by mouse: the confirm button does reset */
  for (const how of ['keyboard', 'mouse']) {
    await p.evaluate(([k, t]) => localStorage.setItem(k, t), [K.skills, JSON.stringify({ skills: { [OWN]: due }, done: {} })]); await go(p, BUILT);
    await p.evaluate(() => { let e = document.querySelector('#reset'); for (; e; e = e.parentElement) if (e.tagName === 'DETAILS') e.open = true; });
    if (how === 'mouse') { await p.click('#reset'); await p.click('#reset-yes', { timeout: 2000 }).catch(() => {}); } else { await p.focus('#reset'); for (const k of ['Enter', 'Tab', 'Enter']) await p.keyboard.press(k); }
    await p.waitForTimeout(400); st = await stored(p); ok(st && !Object.keys(st.skills).length, `the confirm button resets, by ${how}`, st && Object.keys(st.skills));
  }

  /* 5. reset: everything goes, and the old store does not bring it back */
  await p.evaluate(() => JetPractice.reset());
  st = await stored(p); ok(st && !Object.keys(st.skills).length && !Object.keys(st.done).length, 'reset empties the store', st && { skills: Object.keys(st.skills), done: Object.keys(st.done) });
  await go(p, BUILT); ok(await p.evaluate(() => !Object.values(JetPractice.state().skills).some(s => s.mastered || s.tries) && !Object.keys(JetPractice.state().done).length), 'reset holds after a reload');
  await go(p, 'index.html'); ok(await num(p, '#review') === null && await p.locator('#primary').isVisible(), 'after a reset the hub has nothing to review', await num(p, '#review'));
  await c.close();

  /* 6. storage off: progress lasts for the page, with the notice */
  ({ c, p } = await context(null, () => { Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('blocked', 'SecurityError'); } }); }));
  await go(p, BUILT);
  await p.evaluate(i => { Object.assign(JetPractice.skill(i), { stage: 2, streak: 3, mastered: true, box: 0, due: Date.now() - 1, tries: 3 }); JetPractice.mark('m1.check'); }, OWN);
  ok(await p.evaluate(i => JetPractice.skill(i).mastered && JetPractice.state().done['m1.check'] === true && JetPractice.due().includes(i), OWN), 'storage off: progress works until the page closes');
  ok(/can’t be saved in this browser/.test(await p.evaluate(() => [...document.querySelectorAll('.notice')].map(x => x.textContent).join(' '))), 'storage off: the notice shows');
  await c.close();
  ok(!errs.length, 'no page errors', errs.slice(0, 3));
} catch (e) { fail++; console.log(`FAIL  ${tag} stopped: ${e.message.split('\n')[0]}`); }
finally { await b.close(); srv.close(); }
console.log(`progress ${tag}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
