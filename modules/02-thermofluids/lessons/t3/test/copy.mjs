// The full learner copy of t3 as one markdown table, for the owner's sign-off (plan v2: copy freeze).
//   node modules/02-thermofluids/lessons/t3/test/copy.mjs > modules/02-thermofluids/lessons/t3/copy.md
// Watch: every step's narration, "explained again", question, choices, hints, feedback and the end card; the words in
// each picture, wide and narrow, and its description; the unit page's text; and, for practice, every problem type once (seeded), with its labels, hints,
// trap messages and sense checks. Numbers are filled in, as the learner sees them.
import { serve, open, chromium, UNIT } from './serve.mjs';
const { srv, BASE } = await serve(), b = await chromium.launch();
const cell = t => String(t ?? '').replace(/<(br|\/?p|\/?small|\/?details|\/?summary)\b[^>]*>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
const rows = []; const row = (where, what, text) => { if (cell(text)) rows.push(`| ${where} | ${what} | ${cell(text)} |`); };
try {
  const { page } = await open(b, BASE, UNIT + 'watch.html?mute'); await page.waitForFunction(() => window.__lesson);
  const W = await page.evaluate(() => { const L = window.LESSON; return { title: L.title, ch: L.chapters, recap: L.recap, B: window.__lesson.B.map(b => ({ say: b.say, words: [...new Set([...new DOMParser().parseFromString(`<div>${[b.pic, b.picNarrow].filter(x => typeof x === 'string').join('')}</div>`, 'text/html').querySelectorAll('svg text')].map(t => t.textContent.trim()).filter(Boolean))].join(' · '), more: b.more, ask: b.ask && { q: b.ask.q, choices: b.ask.choices, hints: b.ask.hints, traps: (b.ask.traps || []).map(t => t[1]), why: b.ask.why, whyNot: b.ask.whyNot }, card: b.card, pic: (b.pic || '').match(/aria-label="([^"]*)"/)?.[1], done: (b.pic || '').match(/data-label-done="([^"]*)"/)?.[1] })) }; });
  row('Watch', 'title', W.title); (W.ch || []).forEach((c, i) => row('Watch', `chapter ${i + 1}`, c));
  W.B.forEach((s, i) => { const w = `Watch step ${i + 1}`; row(w, 'narration', s.say); row(w, 'explained again', s.more); row(w, 'words in the picture', s.words); row(w, 'picture description', s.pic); row(w, 'picture description (answered)', s.done);
    if (s.ask) { row(w, i === 8 ? 'exit question' : 'question', s.ask.q); (s.ask.choices || []).forEach((c, j) => row(w, `choice ${j + 1}`, c)); (s.ask.hints || []).forEach((h, j) => row(w, `hint ${j + 1}`, h)); s.ask.traps.forEach(t => row(w, 'wrong-answer feedback', t)); (s.ask.whyNot || []).forEach(t => row(w, 'wrong-choice feedback', t)); row(w, 'answer feedback', s.ask.why); }
    if (s.card) { row(w, 'end card', `${s.card.kick}: ${s.card.title}. ${s.card.body} [${s.card.cta?.label}]`); } });
  (W.recap || []).forEach((r, i) => row('Watch', `recap ${i + 1}`, r));
  /* the page's own random draws are seeded, so the table is the same every time it is made */
  const seed = () => { let a = 11; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const u = await open(b, BASE, UNIT + 'index.html'); await u.page.waitForTimeout(500);
  await u.page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
  const U = await u.page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main th, main td, main dt, main dd, main summary, header p, header h1')].filter(e => !e.closest('.mount, #do .mount, table td table') && e.innerText.trim() && !e.querySelector('p, li')).map(e => [e.tagName.toLowerCase(), e.innerText]));
  U.forEach(([t, x]) => row('Unit page', t, x));
  await u.page.click('#do .mount button'); const D = await u.page.evaluate(() => document.querySelector('#do .mount').innerText); row('Unit page · Do', 'task text', D.split('\n').slice(0, 12).join(' '));
  /* the Do's own replies: every prediction, every named mistake in the two hand steps, wrong and right numbers of rows, the why question, both endings */
  { const said = new Set(), put = (what, x) => { x = x.replace(/\s+/g, ' ').trim(); const k = x.replace(/[\d.,]+/g, '#'); if (x && !said.has(k)) { said.add(k); row('Unit page · Do', what, x); } }, p = u.page, txt = q => p.$eval(q, e => e.textContent), enter = async (q, v) => { await p.fill(q, v); await p.press(q, 'Enter'); };
    for (const v of ['x', '2.5', '9', '0', '3', '5', '8']) { await p.evaluate(() => localStorage.clear()); await p.reload(); await p.click('#do .mount button'); put('words in the picture, before the prediction', await p.$$eval('.dpic svg text', x => x.map(e => e.textContent).join(' · '))); put('picture description, before the prediction', await p.$eval('.dpic svg', e => e.getAttribute('aria-label'))); await enter('#dpred', v); put('reply to a prediction', await txt('#dfbp')); if (!/^[0358]$/.test(v)) continue;
      const story = v === '0'; put('hand check', await txt('.hand .ctx')); if (story) { put('link', await txt('#dpeek')); await p.click('#dpeek'); put('hand check, densities opened by the link', await txt('.hand .ctx')); }
      const H = await p.evaluate(v => { const H = T3.hand(T3.handAt(+v)); return { rho: [H.rho.v, Object.values(H.rho.wrong)], ratio: [H.ratio.v, Object.values(H.ratio.wrong)] }; }, v);
      const why = async () => { await enter('#dans', '3'); put('best number of rows: right', await txt('#dfb')); put('why question', await txt('#whyq')); for (const b of await p.$$eval('.whyq button', x => x.map(e => e.textContent))) put('why question, choice', b); };
      if (story) { await why(); await p.click('.whyq button[data-k="1"]'); put('ending, calculations still to do', await txt('.whyq p.ctx')); }
      for (const [id, k] of [['dens', 'rho'], ['dratio', 'ratio']]) { put('hand step', await txt('#' + id + 'l')); if (v === '5') { for (const x of [...H[k][1], H[k][0] * 1.02, 77]) { await enter('#' + id, String(+x.toPrecision(6))); put('hand step, wrong-answer feedback', await txt('#' + id + 'fb')); } await p.click('.hand .show:visible'); put('hand step, shown', await txt('#' + id + 'fb')); }
        await enter('#' + id, H[k][0].toPrecision(4)); put('hand step, right', await txt('#' + id + 'fb')); }
      if (!story) { put('box', await txt('#dansl')); for (const x of ['x', '9', '2', '5']) { await enter('#dans', x); put('best number of rows: reply', await txt('#dfb')); } await why(); for (const k of [0, 2, 1]) { await p.click(`.whyq button[data-k="${k}"]`); put('why question, reply', await p.$eval('.fbw', e => e.innerHTML)); } }
      put('ending', await p.$eval('.endcard p', e => e.textContent)); }
    /* the best row found through the link, the why question still open */
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.click('#do .mount button'); await enter('#dpred', '5'); await p.click('#dpeek'); await enter('#dans', '3'); for (const [id, k] of [['dens', 'rho'], ['dratio', 'ratio']]) await enter('#' + id, await p.evaluate(k => T3.hand(5)[k].v.toPrecision(4), k)); put('hand step, right, one step left', await txt('#dratiofb'));
    await p.evaluate(() => localStorage.clear()); }
  await u.page.addInitScript(seed); await u.page.reload(); await u.page.waitForFunction(() => window.JetSkills && window.JetSkills['t3.mass'] && window.T3P);
  const S = await u.page.evaluate(() => { const out = [], seen = new Set(), said = new Set(), nn = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/[\d.,]+/g, '#'), all = q => [q.ctx, q.ask, ...(q.hints || []), ...(q.steps || []).map(s => s.label), q.sense, ...(q.traps || []).map(t => t[1]), ...(q.steps || []).flatMap(s => (s.traps || []).map(t => t[1]))].filter(Boolean), rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    for (const id of Object.keys(window.JetSkills).filter(k => k.startsWith('t3.'))) { const sk = window.JetSkills[id]; for (let i = 0; i < 400; i++) { const p = sk.gen(rng(i * 7919 + 1)); const key = id + ':' + (p.m || p.ask) + ':' + (p.ctx || '').slice(0, 40).replace(/[\d.,]+/g, '#'); const more = all(p).filter(t => !said.has(id + nn(t))); more.forEach(t => said.add(id + nn(t)));
      if (seen.has(key)) { if (more.length) out.push({ id, m: p.m, other: more }); continue; } if (i >= 40) { if (more.length) out.push({ id, m: p.m, other: more }); continue; } seen.add(key);
      out.push({ id, title: sk.title, m: p.m, ctx: p.ctx, ask: p.ask, steps: (p.steps || []).map(s => [s.label, s.show, (s.traps || []).map(t => t[1])]), hints: p.hints, traps: (p.traps || []).map(t => t[1]), sense: p.sense, work: p.work, show: p.show }); } } return out; });
  const doneTitle = new Set();
  for (const p of S) { const w = `Practise · ${p.id}${p.m ? ' (' + p.m + ')' : ''}`; if (!doneTitle.has(p.id)) { doneTitle.add(p.id); row(`Practise · ${p.id}`, 'skill title', p.title); }
    if (p.other) { p.other.forEach(t => row(w, 'other wording (another problem)', t)); continue; }
    row(w, 'problem (sample numbers)', p.ctx); row(w, 'asks for', p.ask); p.steps.forEach(([l, s, t]) => { row(w, 'step', l); row(w, 'step working', s); t.forEach(x => row(w, 'step wrong-answer feedback', x)); });
    (p.hints || []).forEach(h => row(w, 'hint', h)); [...new Set(p.traps)].forEach(t => row(w, 'wrong-answer feedback', t)); row(w, 'sense check', p.sense); (p.work || []).forEach(x => row(w, 'worked line', x)); row(w, 'answer shown', p.show); }
} finally { await b.close(); srv.close(); }
console.log(`# t3 learner copy (for the owner's sign-off)\n\nGenerated by \`test/copy.mjs\` from the unit's pages: every word a learner sees or hears, with the numbers filled in. Practice problems show one seeded sample per type; the numbers change each time, the words do not.\n\n| Where | What | Text |\n|---|---|---|\n${rows.join('\n')}`);
