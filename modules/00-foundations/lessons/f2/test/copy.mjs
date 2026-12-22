// The full learner copy of f2 as one markdown table, for the owner's sign-off (plan v2: copy freeze).
//   node modules/00-foundations/lessons/f2/test/copy.mjs > modules/00-foundations/lessons/f2/copy.md
// Watch: every step's narration, "explained again", question, choices, hints, feedback and the end card; picture
// descriptions; the unit page's text; and, for practice, every problem type once (seeded), with its labels, hints,
// trap messages and sense checks. Numbers are filled in, as the learner sees them.
import { serve, open, chromium, UNIT } from './serve.mjs';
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
const cell = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
const rows = []; const row = (where, what, text) => { if (cell(text)) rows.push(`| ${where} | ${what} | ${cell(text)} |`); };
try {
  const { page } = await open(b, BASE, UNIT + 'watch.html?mute'); await page.waitForFunction(() => window.__lesson);
  const W = await page.evaluate(() => { const L = window.LESSON; return { title: L.title, ch: L.chapters, recap: L.recap, B: window.__lesson.B.map(b => ({ say: b.say, more: b.more, ask: b.ask && { q: b.ask.q, choices: b.ask.choices, hints: b.ask.hints, traps: (b.ask.traps || []).map(t => t[1]), why: b.ask.why, whyNot: b.ask.whyNot }, card: b.card, pic: (b.pic || '').match(/aria-label="([^"]*)"/)?.[1], done: (b.pic || '').match(/data-label-done="([^"]*)"/)?.[1] })) }; });
  row('Watch', 'title', W.title); (W.ch || []).forEach((c, i) => row('Watch', `chapter ${i + 1}`, c));
  W.B.forEach((s, i) => { const w = `Watch step ${i + 1}`; row(w, 'narration', s.say); row(w, 'explained again', s.more); row(w, 'picture description', s.pic); row(w, 'picture description (answered)', s.done);
    if (s.ask) { row(w, 'question', s.ask.q); (s.ask.choices || []).forEach((c, j) => row(w, `choice ${j + 1}`, c)); (s.ask.hints || []).forEach((h, j) => row(w, `hint ${j + 1}`, h)); s.ask.traps.forEach(t => row(w, 'wrong-answer feedback', t)); (s.ask.whyNot || []).forEach(t => row(w, 'wrong-choice feedback', t)); row(w, 'answer feedback', s.ask.why); }
    if (s.card) { row(w, 'end card', `${s.card.kick}: ${s.card.title}. ${s.card.body} [${s.card.cta?.label}]`); } });
  (W.recap || []).forEach((r, i) => row('Watch', `recap ${i + 1}`, r));
  const u = await open(b, BASE, UNIT + 'index.html'); await u.page.waitForTimeout(500);
  await u.page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
  const U = await u.page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main th, main td, main dt, main dd, main summary, header p, header h1')].filter(e => !e.closest('.mount, #do .mount, table td table') && e.innerText.trim() && !e.querySelector('p, li')).map(e => [e.tagName.toLowerCase(), e.innerText]));
  U.forEach(([t, x]) => row('Unit page', t, x));
  await u.page.click('#do .mount button'); const D = await u.page.evaluate(() => document.querySelector('#do .mount').innerText); row('Unit page · Do', 'task text', D.split('\n').slice(0, 12).join(' '));
  const S = await u.page.evaluate(() => { const out = [], seen = new Set(), rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    for (const id of Object.keys(window.JetSkills).filter(k => k.startsWith('f2.'))) { const sk = window.JetSkills[id]; for (let i = 0; i < 40; i++) { const p = sk.gen(rng(i * 7919 + 1)); const key = id + ':' + (p.m || p.ask) + ':' + (p.ctx || '').slice(0, 40).replace(/[\d.,]+/g, '#'); if (seen.has(key)) continue; seen.add(key);
      out.push({ id, title: sk.title, m: p.m, ctx: p.ctx, ask: p.ask, steps: (p.steps || []).map(s => [s.label, s.show, (s.traps || []).map(t => t[1])]), hints: p.hints, traps: (p.traps || []).map(t => t[1]), sense: p.sense, work: p.work, show: p.show }); } } return out; });
  const doneTitle = new Set();
  for (const p of S) { const w = `Practise · ${p.id}${p.m ? ' (' + p.m + ')' : ''}`; if (!doneTitle.has(p.id)) { doneTitle.add(p.id); row(`Practise · ${p.id}`, 'skill title', p.title); }
    row(w, 'problem (sample numbers)', p.ctx); row(w, 'asks for', p.ask); p.steps.forEach(([l, s, t]) => { row(w, 'step', l); row(w, 'step working', s); t.forEach(x => row(w, 'step wrong-answer feedback', x)); });
    (p.hints || []).forEach(h => row(w, 'hint', h)); [...new Set(p.traps)].forEach(t => row(w, 'wrong-answer feedback', t)); row(w, 'sense check', p.sense); (p.work || []).forEach(x => row(w, 'worked line', x)); row(w, 'answer shown', p.show); }
} finally { await b.close(); srv.close(); }
console.log(`# f2 learner copy (for the owner's sign-off)\n\nGenerated by \`test/copy.mjs\` from the built unit: every word a learner sees or hears, with the numbers filled in. Practice problems show one seeded sample per type; the numbers change each time, the words do not.\n\n## Change notes\n\nLearner text changed since the version of ${CHANGED_SINCE}. The Watch is unchanged.\n\n| Where | Old | New |\n|---|---|---|\n${CHANGED.map(r => `| ${r.map(cell).join(' | ')} |`).join('\n')}\n\n## All learner text\n\n| Where | What | Text |\n|---|---|---|\n${rows.join('\n')}`);
