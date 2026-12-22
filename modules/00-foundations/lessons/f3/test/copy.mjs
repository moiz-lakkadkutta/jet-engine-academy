// The full learner copy of f3 as one markdown table, for the owner's sign-off (plan v2: copy freeze).
//   node modules/00-foundations/lessons/f3/test/copy.mjs > modules/00-foundations/lessons/f3/copy.md
// Watch: every step's narration, "explained again", question, choices, hints, feedback and the end card; picture
// descriptions; the unit page's text; and, for practice, every problem type once (seeded), with its labels, hints,
// trap messages and sense checks. Numbers are filled in, as the learner sees them.
import { byHand } from './do.mjs';
import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
const cell = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
const rows = [], once = new Set(); const row = (where, what, text) => { if (!cell(text)) return; const r = `| ${where} | ${what} | ${cell(text)} |`; if (/^Practise/.test(where)) { if (once.has(r)) return; once.add(r); } rows.push(r); };   // in Practise a text is listed once for each skill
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
  await u.page.click('#do .mount button'); const D = await u.page.evaluate(() => { const e = document.querySelector('#do .mount .dpic'), h = e.innerHTML; e.innerHTML = ''; const t = document.querySelector('#do .mount').innerText; e.innerHTML = h; return t; }); row('Unit page · Do', 'task text', D.split('\n').slice(0, 14).join(' '));
  row('Unit page · Do', 'picture description', await u.page.getAttribute('#do .dpic.before svg', 'aria-label')); await u.page.fill('#dpred', '90'); await u.page.press('#dpred', 'Enter'); row('Unit page · Do', 'after the prediction', await u.page.innerText('#dfbp')); row('Unit page · Do', 'by hand', await u.page.innerText('#do .hand > .ctx'));
  for (const h of await u.page.evaluate(() => F3DO.HAND)) { row('Unit page · Do', 'value by hand', `${h.lab} ${h.unit}`); h.hints.forEach(x => row('Unit page · Do', 'hint', x)); h.traps.forEach(t => row('Unit page · Do', `feedback on ${+t[0].toPrecision(4)}`, t[1])); row('Unit page · Do', 'answer feedback', h.how); }
  await byHand(u.page); row('Unit page · Do', 'the model opens', await u.page.innerText('#dfbp'));
  for (const v of [90, 45, 117, 63, 30, -27, 153, 207]) { await u.page.fill('#dans', String(v)); await u.page.press('#dans', 'Enter'); row('Unit page · Do', `feedback on ${v}°`, await u.page.innerText('#dfb')); }
  row('Unit page · Do', 'the reason, question', await u.page.innerText('#whyq')); for (const k of [0, 2, 1]) { row('Unit page · Do', `reason ${k + 1}`, await u.page.innerText(`#do .whyq button[data-k="${k}"]`)); await u.page.click(`#do .whyq button[data-k="${k}"]`); row('Unit page · Do', 'feedback on it', await u.page.innerText('#do .fbw')); }
  row('Unit page · Do', 'worked solution', await u.page.innerText('#do .solution'));
  const S = await u.page.evaluate(() => { const out = [], seen = new Set(), rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    for (const id of Object.keys(window.JetSkills).filter(k => k.startsWith('f3.'))) { const sk = window.JetSkills[id]; for (let i = 0; i < 20000; i++) { const p = sk.gen(rng(i * 7919 + 1)); const key = id + ':' + p.variant + ':' + (sk.kind === 'formula' ? '' : (p.ctx || '').replace(/[\d.,]+/g, '#') + (p.sense || '') + [...(p.traps || []), ...(p.steps || []).flatMap(s => s.traps || [])].map(t => t[1]).sort().join()); if (seen.has(key)) continue; seen.add(key);
      out.push({ id, title: sk.title, m: p.m, ctx: p.ctx, ask: p.ask, steps: (p.steps || []).map(s => [s.label, s.show, (s.traps || []).map(t => t[1])]), hints: p.hints, traps: (p.traps || []).map(t => t[1]), sense: p.sense, work: p.work, show: p.show, method: p.method, miss: p.methodMiss }); } } return out; });
  const doneTitle = new Set();
  for (const p of S) { const w = `Practise · ${p.id}${p.m ? ' (' + p.m + ')' : ''}`; if (!doneTitle.has(p.id)) { doneTitle.add(p.id); row(`Practise · ${p.id}`, 'skill title', p.title); }
    row(w, 'problem (sample numbers)', p.ctx); row(w, 'asks for', p.ask); p.steps.forEach(([l, s, t]) => { row(w, 'step', l); row(w, 'step working', s); t.forEach(x => row(w, 'step wrong-answer feedback', x)); });
    (p.hints || []).forEach(h => row(w, 'hint', h)); [...new Set(p.traps)].forEach(t => row(w, 'wrong-answer feedback', t)); row(w, 'sense check', p.sense); row(w, 'method line (from the next player update)', p.method); row(w, 'line after an unnamed miss (from the next player update)', p.miss); (p.work || []).forEach(x => row(w, 'worked line', x)); row(w, 'answer shown', p.show); }
} finally { await b.close(); srv.close(); }
console.log(`# f3 learner copy (for the owner's sign-off)\n\nGenerated by \`test/copy.mjs\` from the built unit: every word a learner sees or hears, with the numbers filled in. Practice problems show one seeded sample per type; the numbers change each time, the words do not.\n\n## Notes for the owner\n\nThe brief’s title says “sideways”, which the course’s word rule bans. The working title is “Push it down, it moves to the side”. Other ideas:\n\n- The shaft that will not move straight\n- Push down, move across\n- Find the push that is not turned\n\n## All learner text\n\n| Where | What | Text |\n|---|---|---|\n${rows.join('\n')}`);
