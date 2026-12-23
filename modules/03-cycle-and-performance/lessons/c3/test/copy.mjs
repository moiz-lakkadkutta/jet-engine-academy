// The full learner copy of c3 as one markdown table, for the owner's sign-off (plan v2: copy freeze).
//   node modules/03-cycle-and-performance/lessons/c3/test/copy.mjs > modules/03-cycle-and-performance/lessons/c3/copy.md
// Watch: every step's narration, "explained again", question, choices, hints, feedback and the end card; the words in
// each picture, wide, narrow and on a short phone, and its description; the unit page's text; and, for practice, every problem type once (seeded), with its labels, hints,
// trap messages and sense checks. Numbers are filled in, as the learner sees them.
import { serve, open, chromium, UNIT } from './serve.mjs';
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
const cell = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
const rows = []; const row = (where, what, text) => { if (cell(text)) rows.push(`| ${where} | ${what} | ${cell(text)} |`); };
try {
  const { page } = await open(b, BASE, UNIT + 'watch.html?mute'); await page.waitForFunction(() => window.__lesson);
  const W = await page.evaluate(() => { const L = window.LESSON; return { title: L.title, ch: L.chapters, recap: L.recap, B: window.__lesson.B.map(b => ({ say: b.say, words: [...new Set([...new DOMParser().parseFromString(`<div>${[b.pic, b.picNarrow].filter(x => typeof x === 'string').join('')}</div>`, 'text/html').querySelectorAll('svg text')].map(t => t.textContent.trim()).filter(Boolean))].join(' · '), more: b.more, ask: b.ask && { q: b.ask.q, choices: b.ask.choices, hints: b.ask.hints, traps: (b.ask.traps || []).map(t => t[1]), why: b.ask.why, whyNot: b.ask.whyNot }, card: b.card, pic: (b.pic || '').match(/aria-label="([^"]*)"/)?.[1], done: (b.pic || '').match(/data-label-done="([^"]*)"/)?.[1] })) }; });
  /* a short phone has drawings of its own (pics/short.js), chosen by the window's height */
  const { page: sp } = await open(b, BASE, UNIT + 'watch.html?mute', { width: 360, height: 640 }); await sp.waitForFunction(() => window.__lesson);
  const low = await sp.evaluate(() => window.__lesson.B.map(b => [...new Set([...new DOMParser().parseFromString(`<div>${b.picNarrow || ''}</div>`, 'text/html').querySelectorAll('svg text')].map(t => t.textContent.trim()).filter(Boolean))].join(' · ')));
  row('Watch', 'title', W.title); (W.ch || []).forEach((c, i) => row('Watch', `chapter ${i + 1}`, c));
  W.B.forEach((s, i) => { const w = `Watch step ${i + 1}`; row(w, 'narration', s.say); row(w, 'explained again', s.more); row(w, 'words in the picture', s.words); row(w, 'words in the picture, short phone', low[i]); row(w, 'picture description', s.pic); row(w, 'picture description (answered)', s.done);
    if (s.ask) { row(w, 'question', s.ask.q); (s.ask.choices || []).forEach((c, j) => row(w, `choice ${j + 1}`, c)); (s.ask.hints || []).forEach((h, j) => row(w, `hint ${j + 1}`, h)); s.ask.traps.forEach(t => row(w, 'wrong-answer feedback', t)); (s.ask.whyNot || []).forEach(t => row(w, 'wrong-choice feedback', t)); row(w, 'answer feedback', s.ask.why); }
    if (s.card) { row(w, 'end card', `${s.card.kick}: ${s.card.title}. ${s.card.body} [${s.card.cta?.label}]`); } });
  (W.recap || []).forEach((r, i) => row('Watch', `recap ${i + 1}`, r));
  /* the page's own random draws are seeded, so the table is the same every time it is made */
  const seed = () => { let a = 11; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const u = await open(b, BASE, UNIT + 'index.html'); await u.page.waitForTimeout(500);
  await u.page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
  const U = await u.page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main th, main td, main dt, main dd, main summary, header p, header h1')].filter(e => !e.closest('.mount, #do .mount, table td table') && e.innerText.trim() && !e.querySelector('p, li')).map(e => [e.tagName.toLowerCase(), e.innerText]));
  U.forEach(([t, x]) => row('Unit page', t, x));
  await u.page.click('#do .mount button'); const D = await u.page.evaluate(() => document.querySelector('#do .mount').innerText); row('Unit page · Do', 'task text', D.split('\n').slice(0, 12).join(' '));
  /* the steps, their hints, worked lines, replies and end card come from the page as it is played with a prediction of 300 cm */
  { const T = await u.page.evaluate(async () => { const out = [], $ = q => document.querySelector(q), txt = e => e ? e.innerText : '', wait = ms => new Promise(r => setTimeout(r, ms)), send = async (q, v) => { const i = $(q); i.value = v; i.form.requestSubmit(); await wait(40); };
      await send('#dpred', '300'); const right = [C3.fanOf(300).m, C3.VjGoal, C3.mGoal, null, C3.ANS], wrong = [[C3.W2 * 300 / 282, C3.W2 / (300 / 282) ** 2, 1.13], [C3.V0 * 2 / .85, 1.353, C3.V0 / .85, C3.V0 * .85, C3.VjGoal - C3.V0], [C3.F / C3.VjGoal, .4783, C3.F / C3.V0], null, [341.4, 256.3, 1.1003, 1.2106, 3.103, 413.3, 310.3, 310, 312]];
      for (let i = 0; i < 5; i++) { const h = $('#dhand' + i), f = '#dhand' + i + 'f', w = `step ${i + 1}`;
        if (!wrong[i]) { out.push([w, 'question', txt(h)]); const B = [...document.querySelectorAll('.hand .judge button')]; B.forEach((b, k) => out.push([w, `choice ${k + 1}`, txt(b)])); B[1].click(); out.push([w, 'wrong-choice feedback', txt($(f))]); B[0].click(); out.push([w, 'answer feedback', txt($(f))]); await wait(40); continue; }
        const form = h.form; out.push([w, 'heading', txt([...document.querySelectorAll('.hand h3')].pop())], [w, 'numbers beside it', [...document.querySelectorAll('.hand .givens')].pop().innerText.replace(/\n+/g, ' · ')], [w, 'question', txt(form.querySelector('label'))]); form.querySelector('.hint').click(); out.push([w, 'hint', txt($(f))]);
        for (const v of wrong[i]) { await send('#dhand' + i, String(+v.toPrecision(5))); const b = $(f + ' .show'); out.push([w, 'wrong-answer feedback', txt($(f)).replace('Show me this step', '')]); if (b && !out.some(x => x[0] === w && x[1] === 'worked line')) { b.click(); out.push([w, 'worked line', txt($(f))]); } }
        await send('#dhand' + i, String(+right[i].toPrecision(5))); out.push([w, 'answer feedback', txt($(f))]); }
      out.push(['live fan', 'heading and task', txt($('.model .dh')) + ' ' + txt($('.model .ctx'))]); for (const v of [310, 330]) { await send('#dans', String(v)); out.push(['live fan', 'wrong-answer feedback', txt($('#dfb'))]); } await send('#dans', '311'); out.push(['live fan', 'answer feedback', txt($('#dfb'))], ['explain', 'question', txt($('#whyq'))]);
      const B = [...document.querySelectorAll('.whyq button')]; B.forEach((b, k) => out.push(['explain', `choice ${k + 1}`, txt(b)])); for (const k of [0, 2, 1]) { B[k].click(); out.push(['explain', k === 1 ? 'answer feedback' : 'wrong-choice feedback', txt($('.whyq .fbw'))]); } out.push(['end', 'end card', txt($('#do .endcard'))]); return out; });
    T.forEach(([w, k, t]) => row(`Unit page · Do · ${w}`, k, t)); row('Unit home', 'fifth row', 'Exam depth: Optional, for engineering students'); }
  await u.page.addInitScript(seed); await u.page.reload(); await u.page.waitForFunction(() => window.JetSkills && window.JetSkills['c3.thermal'] && window.C3P);
  const S = await u.page.evaluate(() => { const out = [], seen = new Set(), said = new Set(), nn = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/[\d.,]+/g, '#'), all = q => [q.ctx, q.ask, ...(q.hints || []), ...(q.steps || []).map(s => s.label), q.sense, ...(q.traps || []).map(t => t[1]), ...(q.steps || []).flatMap(s => (s.traps || []).map(t => t[1]))].filter(Boolean), rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    for (const id of Object.keys(window.JetSkills).filter(k => k.startsWith('c3.'))) { const sk = window.JetSkills[id]; for (let i = 0; i < 400; i++) { const p = sk.gen(rng(i * 7919 + 1)); const key = id + ':' + (p.m || p.ask) + ':' + (p.ctx || '').slice(0, 40).replace(/[\d.,]+/g, '#'); const more = all(p).filter(t => !said.has(id + nn(t))); more.forEach(t => said.add(id + nn(t)));
      if (seen.has(key)) { if (more.length) out.push({ id, m: p.m, other: more }); continue; } if (i >= 40) { if (more.length) out.push({ id, m: p.m, other: more }); continue; } seen.add(key);
      out.push({ id, title: sk.title, m: p.m, ctx: p.ctx, ask: p.ask, steps: (p.steps || []).map(s => [s.label, s.show, (s.traps || []).map(t => t[1])]), hints: p.hints, traps: (p.traps || []).map(t => t[1]), sense: p.sense, work: p.work, show: p.show }); } } return out; });
  const doneTitle = new Set();
  for (const p of S) { const w = `Practise · ${p.id}${p.m ? ' (' + p.m + ')' : ''}`; if (!doneTitle.has(p.id)) { doneTitle.add(p.id); row(`Practise · ${p.id}`, 'skill title', p.title); }
    if (p.other) { p.other.forEach(t => row(w, 'other wording (another problem)', t)); continue; }
    row(w, 'problem (sample numbers)', p.ctx); row(w, 'asks for', p.ask); p.steps.forEach(([l, s, t]) => { row(w, 'step', l); row(w, 'step working', s); t.forEach(x => row(w, 'step wrong-answer feedback', x)); });
    (p.hints || []).forEach(h => row(w, 'hint', h)); [...new Set(p.traps)].forEach(t => row(w, 'wrong-answer feedback', t)); row(w, 'sense check', p.sense); (p.work || []).forEach(x => row(w, 'worked line', x)); row(w, 'answer shown', p.show); }
} finally { await b.close(); srv.close(); }
console.log(`# c3 learner copy (for the owner's sign-off)\n\nGenerated by \`test/copy.mjs\` from the built unit: every word a learner sees or hears, with the numbers filled in. Practice problems show one seeded sample per type; the numbers change each time, the words do not.\n\n| Where | What | Text |\n|---|---|---|\n${rows.join('\n')}`);
