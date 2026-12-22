// The full learner copy of m2 as one markdown table, for the owner's sign-off (plan v2: copy freeze).
//   node modules/05-turbomachinery/lessons/m2/test/copy.mjs > modules/05-turbomachinery/lessons/m2/copy.md
// Watch: every step's narration, "explained again", question, choices, hints, feedback and the end card; picture
// descriptions; the unit page's text; and, for practice, every problem type once (seeded), with its labels, hints,
// trap messages and sense checks. Numbers are filled in, as the learner sees them. Also the equation boards, the labels in the
// pictures, the sources, and everything the Do can say (each miss, the right answer, the closing question).
// DRAFT: wordings the owner has not approved yet; their rows are marked.
import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
const cell = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
const DRAFT = ['we assume it leaves with none', 'so its own reaction is lower', 'Unit m1 and many books call them 2 and 3', 'Flow angles from φ, ψ and R', 'measured as static enthalpy', 'Predict first, on paper.', 'An angle’s tangent is the swirl', 'Work the fan tip', 'split the work between more stages', 'rounded up to a whole stage', 'You did not need the', 'Keep at least 4 figures until the last step.', 'That uses the temperature. Euler'], drafted = new Set();
const rows = []; const row = (where, what, text) => { const c = cell(text), d = DRAFT.filter(x => c.includes(x)); d.forEach(x => drafted.add(x)); if (c) rows.push(`| ${where} | ${what}${d.length ? ' **(draft, owner decides)**' : ''} | ${c} |`); };
try {
  const { page } = await open(b, BASE, UNIT + 'watch.html?mute'); await page.waitForFunction(() => window.__lesson);
  const W = await page.evaluate(() => { const L = window.LESSON; return { title: L.title, ch: L.chapters, recap: L.recap, B: window.__lesson.B.map(b => ({ say: b.say, more: b.more, ask: b.ask && { q: b.ask.q, choices: b.ask.choices, hints: b.ask.hints, traps: (b.ask.traps || []).map(t => t[1]), why: b.ask.why, whyNot: b.ask.whyNot }, card: b.card, pic: (b.pic || '').match(/aria-label="([^"]*)"/)?.[1], done: (b.pic || '').match(/data-label-done="([^"]*)"/)?.[1],
    labels: [...new DOMParser().parseFromString(b.pic || '', 'text/html').querySelectorAll('svg text')].map(t => t.textContent.trim()).filter((t, i, a) => t && a.indexOf(t) === i),
    boards: [...Object.values(b.eqAt || {}), b.eq].filter(Boolean).map(e => { const it = x => typeof x === 'string' ? x.split('|')[1] : Array.isArray(x) ? x.map(it).join(' ') : x && x.f ? `(${it(x.f[0])}) ÷ (${it(x.f[1])})` : JSON.stringify(x); return e.map(it).join(' = '); }).filter((t, i, a) => a.indexOf(t) === i) })), sources: L.sources }; });
  row('Watch', 'title', W.title); (W.ch || []).forEach((c, i) => row('Watch', `chapter ${i + 1}`, c));
  W.B.forEach((s, i) => { const w = `Watch step ${i + 1}`; row(w, 'narration', s.say); row(w, 'explained again', s.more); row(w, 'picture description', s.pic); row(w, 'picture description (answered)', s.done); row(w, 'labels in the picture', s.labels.join(' · ')); row(w, 'board', s.boards.join(' · then · '));
    if (s.ask) { row(w, 'question', s.ask.q); (s.ask.choices || []).forEach((c, j) => row(w, `choice ${j + 1}`, c)); (s.ask.hints || []).forEach((h, j) => row(w, `hint ${j + 1}`, h)); s.ask.traps.forEach(t => row(w, 'wrong-answer feedback', t)); (s.ask.whyNot || []).forEach(t => row(w, 'wrong-choice feedback', t)); row(w, 'answer feedback', s.ask.why); }
    if (s.card) { row(w, 'end card', `${s.card.kick}: ${s.card.title}. ${s.card.body} [${s.card.cta?.label}]`); } });
  (W.sources || []).forEach((r, i) => row('Watch', `source ${i + 1}`, r));
  (W.recap || []).forEach((r, i) => row('Watch', `recap ${i + 1}`, r));
  const u = await open(b, BASE, UNIT + 'index.html'); await u.page.waitForTimeout(500);
  await u.page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
  const U = await u.page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main th, main td, main dt, main dd, main summary, header p, header h1')].filter(e => !e.closest('.mount, #do .mount, table td table') && e.innerText.trim() && !e.querySelector('p, li')).map(e => [e.tagName.toLowerCase(), e.innerText]));
  U.forEach(([t, x]) => row('Unit page', t, x));
  await u.page.click('#do .mount button'); const D = await u.page.evaluate(() => document.querySelector('#do .mount').innerText); row('Unit page · Do', 'task text', D);
  { const pg = u.page, DO = 'Unit page · Do', T = s => pg.evaluate(s => { const e = document.querySelector('#do ' + s); return e && !e.hidden ? e.innerText : ''; }, s), said = new Set(), once = (what, t) => { if (t && !said.has(t)) { said.add(t); row(DO, what, t); } };
    const send = async (f, a, v1, c, v2) => { await pg.fill(a, v1); await pg.fill(c, v2); await pg.click(`#do form.${f} button[type=submit]`); };
    for (const [a, r] of [['', '400'], ['2.5', '400'], ['2', ''], ['2', '0.4'], ['2', '4000'], ['2', '400']]) { await send('predict', '#dpn', a, '#dpr', r); once('after the prediction', await T('.fbp')); }
    row(DO, 'model: labels and buttons', await pg.evaluate(() => [...document.querySelectorAll('#do .model .lab, #do .model label, #do .model button')].map(e => e.getAttribute('aria-label') || e.innerText).join(' · ')));
    row(DO, 'labels in the picture', await pg.evaluate(() => [...document.querySelectorAll('#do .dpic svg text')].map(t => t.textContent.trim()).join(' · ')));
    for (const [n, r] of [[1, 410], [2, 370], [2, 410], [2, 460]]) { await pg.evaluate(([n, r]) => { document.querySelector(`#do .stg button[data-n="${n}"]`).click(); const s = document.querySelector('#dsl'); s.value = r; s.dispatchEvent(new Event('input', { bubbles: true })); }, [n, r]); await pg.waitForTimeout(700); const at = `read-out at ${n} × ${r} mm`; once(at, await T('.live')); once(at, await T('.dread')); once(at, await T('.sum')); }
    const best = String(await pg.evaluate(() => M2.bestR));
    for (const [a, r] of [['', best], ['2.5', best], ['2', ''], ['1', '430'], ['3', '400'], ['3', '480'], ['2', '460'], ['2', '375'], ['2', '400'], ['2', best]]) { await send('final', '#dan', a, '#dar', r); once(`feedback to ${a || 'no'} stages, ${r || 'no'} mm`, await T('.fb')); }
    once('closing question', await T('.whyq')); for (const k of [0, 2, 1]) { await pg.click(`#do .whyq button[data-k="${k}"]`); once(k === 1 ? 'closing question, right answer' : 'closing question, wrong answer', await T('.fbw')); } once('end card', await T('.endcard')); }
  const S = await u.page.evaluate(() => { const out = [], seen = new Set(), rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    for (const id of Object.keys(window.JetSkills).filter(k => k.startsWith('m2.'))) { const sk = window.JetSkills[id]; for (let i = 0; i < 40; i++) { const p = sk.gen(rng(i * 7919 + 1)); const key = id + ':' + (p.m || p.ask) + ':' + (p.ctx || '').replace(/[\d.,]+/g, '#') + ':' + (p.ask || ''); if (seen.has(key)) continue; seen.add(key);
      out.push({ id, title: sk.title, m: p.m, ctx: p.ctx, ask: p.ask, steps: (p.steps || []).map(s => [s.label, s.show, (s.traps || []).map(t => t[1])]), hints: p.hints, traps: (p.traps || []).map(t => t[1]), sense: p.sense, work: p.work, show: p.show }); } } return out; });
  const doneTitle = new Set();
  for (const p of S) { const w = `Practise · ${p.id}${p.m ? ' (' + p.m + ')' : ''}`; if (!doneTitle.has(p.id)) { doneTitle.add(p.id); row(`Practise · ${p.id}`, 'skill title', p.title); }
    row(w, 'problem (sample numbers)', p.ctx); row(w, 'asks for', p.ask); p.steps.forEach(([l, s, t]) => { row(w, 'step', l); row(w, 'step working', s); t.forEach(x => row(w, 'step wrong-answer feedback', x)); });
    (p.hints || []).forEach(h => row(w, 'hint', h)); [...new Set(p.traps)].forEach(t => row(w, 'wrong-answer feedback', t)); row(w, 'sense check', p.sense); (p.work || []).forEach(x => row(w, 'worked line', x)); row(w, 'answer shown', p.show); }
} finally { await b.close(); srv.close(); }
const lost = DRAFT.filter(x => !drafted.has(x)); if (lost.length) { console.error('draft wordings not found: ' + lost.join('; ')); process.exitCode = 1; }
console.log(`# m2 learner copy (for the owner's sign-off)\n\nGenerated by \`test/copy.mjs\` from the built unit: every word a learner sees or hears, with the numbers filled in. Practice problems show one seeded sample per type; the numbers change each time, the words do not. Rows marked **(draft, owner decides)** hold wording from the first copy review, or added after it, that the owner has not approved yet.\n\n| Where | What | Text |\n|---|---|---|\n${rows.join('\n')}`);
