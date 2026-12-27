// The full learner copy of c1 as one markdown table, for the owner's sign-off (plan v2: copy freeze).
//   node modules/03-cycle-and-performance/lessons/c1/test/copy.mjs > modules/03-cycle-and-performance/lessons/c1/copy.md
// Watch: every step's narration, "explained again", question, choices, hints, feedback and the end card; picture
// descriptions; the unit page's text; and, for practice, every problem type once (seeded), with its labels, hints,
// trap messages and sense checks. Numbers are filled in, as the learner sees them.
import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
const cell = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
const rows = []; const row = (where, what, text) => { if (cell(text)) rows.push(`| ${where} | ${what} | ${cell(text)} |`); };
try {
  const { page } = await open(b, BASE, UNIT + 'watch.html?mute'); await page.waitForFunction(() => window.__lesson);
  const W = await page.evaluate(() => { const L = window.LESSON; return { title: L.title, ch: L.chapters, recap: L.recap, B: window.__lesson.B.map(b => ({ find: b.find, say: b.say, more: b.more, ask: b.ask && { q: b.ask.q, choices: b.ask.choices, hints: b.ask.hints, traps: (b.ask.traps || []).map(t => t[1]), why: b.ask.why, whyNot: b.ask.whyNot }, card: b.card, pic: (b.pic || '').match(/aria-label="([^"]*)"/)?.[1], done: (b.pic || '').match(/data-label-done="([^"]*)"/)?.[1] })) }; });
  row('Watch', 'title', W.title); (W.ch || []).forEach((c, i) => row('Watch', `chapter ${i + 1}`, c));
  W.B.forEach((s, i) => { const w = `Watch step ${i + 1}`; row(w, 'prompt before the tap', s.find); row(w, 'narration', s.say); row(w, 'explained again', s.more); row(w, 'picture description', s.pic); row(w, 'picture description (answered)', s.done);
    if (s.ask) { row(w, 'question', s.ask.q); (s.ask.choices || []).forEach((c, j) => row(w, `choice ${j + 1}`, c)); (s.ask.hints || []).forEach((h, j) => row(w, `hint ${j + 1}`, h)); s.ask.traps.forEach(t => row(w, 'wrong-answer feedback', t)); (s.ask.whyNot || []).forEach(t => row(w, 'wrong-choice feedback', t)); row(w, 'answer feedback', s.ask.why); }
    if (s.card) { row(w, 'end card', `${s.card.kick}: ${s.card.title}. ${s.card.body} [${s.card.cta?.label}]`); } });
  (W.recap || []).forEach((r, i) => row('Watch', `recap ${i + 1}`, r));
  const u = await open(b, BASE, UNIT + 'index.html'); await u.page.waitForTimeout(500);
  await u.page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
  const U = await u.page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main th, main td, main dt, main dd, main summary, header p, header h1')].filter(e => !e.closest('.mount, #do .mount, table td table') && e.innerText.trim() && !e.querySelector('p, li')).map(e => [e.tagName.toLowerCase(), e.innerText]));
  U.forEach(([t, x]) => row('Unit page', t, x));
  const told = new Set(U.map(x => cell(x[1]))), tell = (w, what, list) => { for (const t of list) for (const l of String(t).split('\n')) if (/[A-Za-z]{2}/.test(l) && !told.has(cell(l))) { told.add(cell(l)); row(w, what, l); } };
  /* the missions, on the built page: the only place they are. A mission row says "Builds the …" before and "You built the …" after */
  { const { buildUnit } = await import('../../../../../tools/build-units.mjs'), html = buildUnit(UNIT.replace(/\/$/, '')).html, c = await b.newContext({ reducedMotion: 'reduce' }), p = await c.newPage(), at = BASE + 'modules/03-cycle-and-performance/units/c1.html'; await c.route(/^http/, r => r.request().url().split('#')[0] === at ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }) : r.abort());
    await p.goto(at); await p.waitForSelector('#u-home .fun-ms', { state: 'attached' }); const read = () => p.evaluate(() => [...document.querySelectorAll('.fun-card, .fun-stage, #u-home .fun-mi, .fun-toast')].flatMap(e => [e.innerText, ...[...e.querySelectorAll('[aria-label]')].map(x => x.getAttribute('aria-label'))])), save = f => p.evaluate(f).then(() => p.waitForTimeout(150));
    tell('Missions · none finished', 'text', await read()); await save(() => { Object.assign(JetPractice.skill('c1.net'), { right: 3, tries: 3, stage: 2 }); JetPractice.mark('c1.watch'); }); tell('Missions · some finished', 'text', await read());
    await save(() => { for (const m of JetFun.made.list) m.key.startsWith('c1.') ? Object.assign(JetPractice.skill(m.key), { right: 3, tries: 3, stage: 2 }) : JetPractice.mark('c1.' + m.key); JetPractice.mark('c1.check'); }); tell('Missions · all finished', 'text', [...await read(), await p.innerText('#u-primary')]);
    for (const n of [0, 1, 2]) { await p.evaluate(() => localStorage.clear()); await p.goto('about:blank'); await p.goto(at); await save(`Object.assign(JetPractice.skill('c1.net'), { right: ${n}, tries: ${n} }); location.hash = '#practise'`); const s = p.locator('#practise .mount > button'); if (await s.count()) await s.click(); await p.waitForTimeout(100);
      await p.evaluate(async () => { for (let k = 0; k < 8 && document.querySelector('#practise .item > .go').hidden; k++) { const { P } = __practice, i = [...document.querySelectorAll('#practise .item form input:not(:disabled)')].find(e => e.getClientRects().length && !e.closest('.panel')), li = i.closest('li.blank'); i.value = String(+(li ? P.steps[+li.dataset.i].v : P.ans).toPrecision(8)); i.closest('form').requestSubmit(); await new Promise(r => setTimeout(r, 20)); } });
      tell(`Missions · right answer ${n + 1}`, 'text', await p.evaluate(() => [document.querySelector('.fun-now')?.innerText || '', ...[...document.querySelectorAll('#practise .item :is(.fun-n, .fun-note), #practise .item > :is(.go, .fun-more)')].map(e => e.innerText)])); }
    /* the opening, line by line, and its card; then the 3D part (fun/throw3d.js) as it opens and after each thing found */
    const O = await p.evaluate(() => JetOpen.page || {}); (O.lines || []).forEach((l, i) => row('Opening', `sentence ${i + 1}`, l.text || l.say || l)); await c.close(); }
  await u.page.click('#do .mount button'); const D = await u.page.evaluate(() => document.querySelector('#do .mount').innerText); row('Unit page · Do', 'task text', D.split('\n').slice(0, 12).join(' '));
  const S = await u.page.evaluate(() => { const out = [], seen = new Set(), rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    for (const id of Object.keys(window.JetSkills).filter(k => k.startsWith('c1.'))) { const sk = window.JetSkills[id]; for (let i = 0; i < 40; i++) { const p = sk.gen(rng(i * 7919 + 1)); const key = id + ':' + (p.m || p.ask) + ':' + (p.ctx || '').slice(0, 40).replace(/[\d.,]+/g, '#'); if (seen.has(key)) continue; seen.add(key);
      out.push({ id, title: sk.title, m: p.m, ctx: p.ctx, ask: p.ask, steps: (p.steps || []).map(s => [s.label, s.show, (s.traps || []).map(t => t[1])]), hints: p.hints, traps: (p.traps || []).map(t => t[1]), sense: p.sense, work: p.work, show: p.show }); } } return out; });
  const doneTitle = new Set();
  for (const p of S) { const w = `Practise · ${p.id}${p.m ? ' (' + p.m + ')' : ''}`; if (!doneTitle.has(p.id)) { doneTitle.add(p.id); row(`Practise · ${p.id}`, 'skill title', p.title); }
    row(w, 'problem (sample numbers)', p.ctx); row(w, 'asks for', p.ask); p.steps.forEach(([l, s, t]) => { row(w, 'step', l); row(w, 'step working', s); t.forEach(x => row(w, 'step wrong-answer feedback', x)); });
    (p.hints || []).forEach(h => row(w, 'hint', h)); [...new Set(p.traps)].forEach(t => row(w, 'wrong-answer feedback', t)); row(w, 'sense check', p.sense); (p.work || []).forEach(x => row(w, 'worked line', x)); row(w, 'answer shown', p.show); }
} finally { await b.close(); srv.close(); }
console.log(`# c1 learner copy (for the owner's sign-off)\n\nGenerated by \`test/copy.mjs\` from the built unit: every word a learner sees or hears, with the numbers filled in. Practice problems show one seeded sample per type; the numbers change each time, the words do not.\n\n| Where | What | Text |\n|---|---|---|\n${rows.join('\n')}`);
