// The full learner copy of f2 as one markdown table, for the owner's sign-off (plan v2: copy freeze).
//   node modules/00-foundations/lessons/f2/test/copy.mjs > modules/00-foundations/lessons/f2/copy.md
// Watch: every step's narration, "explained again", question, choices, hints, feedback and the end card; picture
// descriptions; the unit page's text; the Do, played through every kind of answer; and, for practice, every wording of every
// problem type. Numbers are filled in, as the learner sees them. test/copy-complete.mjs checks that nothing is missing.
import { serve, open, chromium, UNIT } from './serve.mjs';
import { skills, rng, cell, norm } from './practice-texts.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
/* learner text changed after the first copy.md, for the owner: [where, old, new] */
const CHANGED_SINCE = '4ae3ada', CHANGED = [
  [
    "Practise · f2.rate, fuel flow",
    "a small engine burns a tenth of that or a little more.",
    "a small engine burns about 0.06 to 0.2 kg."
  ],
  [
    "Practise · f2.rate, spool-up",
    "Small rotors speed up by thousands of rpm each second. A big power-station rotor gains only a few.",
    "An airliner engine’s core gains about 375 to 1,250 rpm each second, and small rotors gain 1,500 or more. A big power-station rotor gains only about 3 to 12."
  ],
  [
    "Practise · f2.rate, warming",
    "Hot metal in an engine can warm by tens of kelvin each second. That is why starts and power changes use up its life.",
    "A turbine disc’s rim warms by about 1 to 5 K each second; a blade, a liner or a brake disc by about 8 to 160. In an engine, fast warming uses up the metal’s life."
  ],
  [
    "Practise · f2.rate, climb",
    "A light aircraft climbs at a few metres per second, an airliner or a business jet at 10 to 20.",
    "An airliner climbs at about 9 to 16 m/s. (A light propeller aircraft: 2.5 to 5. A business jet: 14 to 22. A helicopter: 4 to 8.)"
  ],
  [
    "Practise · f2.chain, fuel per km",
    "One airliner engine burns a few kilograms for each kilometre. A small engine burns around one or less.",
    "One airliner engine burns about 2 to 5 kg for each kilometre. A small engine burns about 0.3 to 2.5 kg."
  ],
  [
    "Practise · f2.chain, cooling",
    "Air cools by around 6 or 7 K for each kilometre. An airliner climbs about a kilometre in a minute or two, so expect a few kelvin a minute.",
    "In a light aircraft or a balloon, expect about 0.8 to 3 K each minute. A jet climbs faster, so expect about 2.5 to 10."
  ],
  [
    "Practise · f2.chain, tip speed",
    "Rotor tips can gain speed at a rate near that in a big slow rotor, and far above it in a small fast one.",
    "A helicopter’s rotor tips gain about 2 to 10 m/s each second, and the tips of an engine’s fan or a small wheel about 13 to 280."
  ],
  [
    "The Do, picture",
    "✗ dry before home",
    "✗ dry 205 km from home (the number is that flight’s own)"
  ],
  [
    "Practise, working lines with an in-between value",
    "9,600 kg − 2,643 kg = 6,958 kg",
    "9,600 kg − 2,642.5 kg = 6,958 kg, for example: enough figures that the printed line gives the printed result"
  ]
];
const rows = []; const row = (where, what, text) => { if (cell(text)) rows.push(`| ${where} | ${what} | ${cell(text)} |`); };
try {
  const { page } = await open(b, BASE, UNIT + 'watch.html?mute'); await page.waitForFunction(() => window.__lesson);
  const W = await page.evaluate(() => { const L = window.LESSON; return { title: L.title, ch: L.chapters, recap: L.recap, back: L.backLabel, B: window.__lesson.B.map(b => ({ say: b.say, more: b.more, ask: b.ask && { q: b.ask.q, box: b.ask.placeholder, choices: b.ask.choices, hints: b.ask.hints, traps: (b.ask.traps || []).map(t => t[1]), why: b.ask.why, whyNot: b.ask.whyNot }, card: b.card, words: [...new DOMParser().parseFromString(b.pic || '', 'text/html').querySelectorAll('text')].map(t => t.textContent.trim()).filter(Boolean), pic: (b.pic || '').match(/aria-label="([^"]*)"/)?.[1], done: (b.pic || '').match(/data-label-done="([^"]*)"/)?.[1] })) }; });
  row('Watch', 'title', W.title); (W.ch || []).forEach((c, i) => row('Watch', `chapter ${i + 1}`, c));
  row('Watch', 'link back', W.back);
  /* the board beside or under the picture, whole, as the player draws it */
  for (let i = 0; i < W.B.length; i++) { await page.evaluate(i => __lesson.go(i), i); await page.waitForTimeout(250); W.B[i].board = await page.evaluate(() => { const e = document.querySelector('#eq'); return e.closest('.off') ? '' : e.innerText; }); }
  W.B.forEach((s, i) => { const w = `Watch step ${i + 1}`; row(w, 'narration', s.say); row(w, 'explained again', s.more); row(w, 'picture description', s.pic); row(w, 'picture description (answered)', s.done); row(w, 'words in the picture', [...new Set(s.words)].join(' · '));
    row(w, 'board', s.board);
    if (s.ask) { row(w, 'question', s.ask.q); row(w, 'answer box', s.ask.box); (s.ask.choices || []).forEach((c, j) => row(w, `choice ${j + 1}`, c)); (s.ask.hints || []).forEach((h, j) => row(w, `hint ${j + 1}`, h)); s.ask.traps.forEach(t => row(w, 'wrong-answer feedback', t)); (s.ask.whyNot || []).forEach(t => row(w, 'wrong-choice feedback', t)); row(w, 'answer feedback', s.ask.why); }
    if (s.card) { row(w, 'end card', `${s.card.kick}: ${s.card.title}. ${s.card.body} [${s.card.cta?.label}]`); } });
  (W.recap || []).forEach((r, i) => row('Watch', `recap ${i + 1}`, r));
  const u = await open(b, BASE, UNIT + 'index.html'); await u.page.waitForTimeout(500);
  await u.page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
  const U = await u.page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main th, main td, main dt, main dd, main summary, header p, header h1')].filter(e => !e.closest('.mount, #do .mount, table td table') && e.innerText.trim() && !e.querySelector('p, li')).map(e => [e.tagName.toLowerCase(), e.innerText]));
  row('Unit page', 'link for keyboard users', await u.page.evaluate(() => document.querySelector('a.skip').textContent)); U.forEach(([t, x]) => row('Unit page', t, x));
  /* the unit page as it reads later: some skills mastered, all mastered with the Do passed, and a review due */
  const IDS = Object.keys(skills()), told = new Set(U.map(x => norm(x[1]))), tell = (w, what, list) => { for (const t of list) for (const l of t.split('\n')) if (/[A-Za-z]{2}/.test(l) && !told.has(norm(l))) { told.add(norm(l)); row(w, what, l); } };
  for (const [name, n, due, done] of [['some skills mastered', 3, 9e8, {}], ['all mastered', 6, 9e8, { 'f2.check': true, 'f2.design': true }], ['a review due', 6, -9e8, { 'f2.check': true, 'f2.design': true }]]) {
    await u.page.evaluate(([ids, n, due, done]) => localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, done, skills: Object.fromEntries(ids.slice(0, n).map(i => [i, { stage: 2, streak: 3, right: 3, tries: 3, counted: 3, clean: 3, mastered: true, box: 1, due: Date.now() + due, seen: [] }])) })), [IDS, n, due, done]);
    await u.page.goto('about:blank'); await u.page.goto(BASE + UNIT + 'index.html'); await u.page.waitForTimeout(500); tell(`Unit page · ${name}`, 'text', await u.page.evaluate(() => [document.querySelector('main').innerText])); }
  await u.page.evaluate(() => { document.querySelector('#gate').hidden = false; document.querySelector('#reset').click(); }); tell('Unit page · reset', 'after the first press', [await u.page.evaluate(() => document.querySelector('main').innerText)]);
  /* the Do, played: each prediction in a fresh page, each answer in turn, the right one last, then the reason */
  const look = () => u.page.evaluate(() => { const d = document.querySelector('#do .mount'), a = [...d.querySelectorAll('[aria-label]')].filter(e => e.getClientRects().length).map(e => e.getAttribute('aria-label')); return [d.innerText, ...[...d.querySelectorAll('svg text')].map(t => t.textContent.trim()), ...a]; });
  const { ANS, HALF } = await u.page.evaluate(() => ({ ANS: F2.Q.T_ANS, HALF: Math.round(F2.Q.T_HALF) }));
  for (const [pred, answers] of [[ANS + 2, ['soon', '3', '25', '100', ANS - 1, ANS + 1, ANS + 12, HALF, '290', '900']], [ANS - 60, []], [ANS + 60, []], [HALF, []]]) {
    await u.page.evaluate(([ids, all]) => { localStorage.clear(); if (all) localStorage.setItem('jet-course-skills', JSON.stringify({ v: 1, done: {}, skills: Object.fromEntries(ids.map(i => [i, { stage: 2, streak: 3, right: 3, tries: 3, mastered: true, box: 1, due: Date.now() + 9e8, seen: [] }])) })); }, [IDS, pred === HALF]);   // the last one with every skill mastered: the other end card
    await u.page.goto('about:blank'); await u.page.goto(BASE + UNIT + 'index.html'); await u.page.waitForTimeout(400); await u.page.click('#do .mount button'); tell('The Do', 'task', await look());
    await u.page.fill('#dpred', 'soon'); await u.page.press('#dpred', 'Enter'); tell('The Do', 'prediction', await look()); await u.page.fill('#dpred', String(pred)); await u.page.press('#dpred', 'Enter'); await u.page.waitForTimeout(100); tell('The Do', `prediction ${pred} saved`, await look());
    for (const a of answers) { await u.page.fill('#dans', String(a)); await u.page.press('#dans', 'Enter'); await u.page.waitForTimeout(750); tell('The Do', `answer “${a}”`, await look()); }
    await u.page.fill('#dans', String(ANS)); await u.page.press('#dans', 'Enter'); await u.page.waitForTimeout(750); tell('The Do', `answer ${ANS}, prediction ${pred}`, await look());
    for (const k of answers.length ? [0, 2, 1] : [1]) { await u.page.click(`#do .whyq button[data-k="${k}"]`); await u.page.waitForTimeout(150); tell('The Do', `reason ${k + 1}`, await look()); } }
  /* practice: drawn until 20,000 draws of a skill bring no new wording; then sorted by type and words, so the draw only picks the
     sample numbers. A wording that several types share is listed under each. */
  for (const [id, sk] of Object.entries(skills())) { row(`Practise · ${id}`, 'skill title', sk.title); const types = new Map(); let quiet = 0;
    for (let i = 0; quiet < 20000; i++) { const p = sk.gen(rng(i * 7919 + 1), i % 4 ? {} : { first: true }), k = p.m ? `${p.m} ${p.ask} ${p.show}` : p.kind; quiet++; if (!types.has(k)) types.set(k, { p, seen: new Map() }); const T = types.get(k);
      const say = (n, what, t) => { const q = `${n}${what}|${norm(t)}`; if (cell(t) && !T.seen.has(q)) { T.seen.set(q, [what, t]); quiet = 0; } };
      say(0, 'problem (sample numbers)', p.ctx); (p.givens || []).forEach(g => say(1, 'given', g[2] ? `${g[0]} (${g[2]})` : g[0])); say(2, 'asks for', p.unit ? `${p.ask} (${p.unit})` : p.ask);
      (p.steps || []).forEach(s => { say(3, 'step', s.unit ? `${s.label} (${s.unit})` : s.label); say(4, 'step working (sample numbers)', s.show); (s.traps || []).forEach(t => say(5, 'step wrong-answer feedback', t[1])); });
      [...(p.hints || []), ...(p.hints1 || [])].forEach(h => say(6, 'hint', h)); (p.traps || []).forEach(t => say(7, 'wrong-answer feedback', t[1])); say(8, 'sense check', p.sense); (p.work || []).forEach(x => say(9, 'worked line', x)); say(9, 'x answer shown', p.show); }
    [...types].sort(([a], [b]) => a < b ? -1 : 1).forEach(([k, T], i) => [...T.seen].sort(([a], [b]) => a < b ? -1 : 1).forEach(([, [what, t]]) => row(`Practise · ${id}, type ${i + 1}`, what.replace(/^x /, ''), t))); }
} finally { await b.close(); srv.close(); }
console.log(`# f2 learner copy (for the owner's sign-off)\n\nGenerated by \`test/copy.mjs\` from the built unit: every word a learner sees or hears, with the numbers filled in. For practice, every wording of every problem type is listed, with sample numbers: the numbers change each time, the words do not. The course player\'s own words (Check, Hint, Continue and the like) are the same in every unit and are not listed here. On the board, a fraction is listed as its top, then its bottom.\n\n## Change notes\n\nLearner text changed since the version of ${CHANGED_SINCE}. The Watch is unchanged.\n\n| Where | Old | New |\n|---|---|---|\n${CHANGED.map(r => `| ${r.map(cell).join(' | ')} |`).join('\n')}\n\n## All learner text\n\n| Where | What | Text |\n|---|---|---|\n${rows.join('\n')}`);
