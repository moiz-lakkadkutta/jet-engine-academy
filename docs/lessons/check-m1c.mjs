// m1's persona-panel failure classes (docs/lessons/testing/m1-panel.md, 22 rounds) as static checks with stable codes.
// docs/lessons/check.mjs runs them on every v2 unit: lessonClasses on the Watch steps, skillClasses on 300 problems of
// each skill, unitClasses on the unit page. Each returns failures as [code, step or null, what, value, tried].
// The numbers after each class are the panel findings it comes from. A class that needs a browser or a reader is in
// MANUAL (printed by the lessons gate, tools/qa/lessons.mjs). A code is never renumbered: retire one, never reuse it.
export const M1C = {
  'M1C-01': { name: 'answer shown before it is asked (#2, #61, #81, #93, #113, #209, #250)', fix: 'do not print the answer (or a 3-figure number equal to it that is not a given) in the context, question, hints, trap messages, verdict text, board or picture before the answer; a picture label revealed after the answer has class q1' },
  'M1C-02': { name: 'verdict disagrees with its number, or flips with rounding (#60, #125, #192, #198)', fix: 'the verdict\'s right choice must agree with the value it judges, also at 3 significant figures: redraw values that land on the limit' },
  'M1C-03': { name: 'a slip on a marked step would be marked right (#103, #123, #141, #272)', fix: 'a step trap must lie outside the step\'s tolerance (also typed to 3 figures), and two different mistakes on a key step must not give the same 3-figure value' },
  'M1C-04': { name: 'formula pool too thin, so mastery comes from memory (#55, #222, #266, #271)', fix: 'a formula skill needs at least 8 items, and every method (m) at least 3 that are not marked easy' },
  'M1C-05': { name: 'the same problem comes back in practice (#17, #107, #251)', fix: 'widen the draw: at least 290 of 300 seeds must give a different problem' },
  'M1C-06': { name: 'a wrong choice is unexplained, or a choice question has no hint (#42, #129, #143)', fix: 'give whyNot one entry per choice, non-empty for every wrong one; a choice question that is not a guess has hints' },
  'M1C-07': { name: 'a symbol is used but not in the unit\'s key (#28, #46, #68, #77)', fix: 'add the symbol to the unit page\'s <details id="key"> (Symbols and words used in this unit)' },
  'M1C-08': { name: 'number formatting (#45, #206, #215)', fix: 'no exponent notation, a real minus sign (−) before a number, no double spaces and no "::" in shown text' },
  'M1C-09': { name: 'narration or a label the voice or a reader misreads (#19, #45, #142, #158)', fix: 'teach LP.spoken the symbol (Greek letters, subscripts, ², ³, ṁ, ⁻, √, ≤, ≥ must be spoken as words), and write a product in a picture label without "·"' },
  'M1C-10': { name: 'Explain again repeats the narration (#88, #118)', fix: 'Explain again (more) says it another way: no sentence of the narration repeated' },
  'M1C-11': { name: 'a lesson link points at a part of the page that is not there (#21, #41, #44)', fix: 'the #fragment of back, next.href, keyHref or a card button names an id on the target page' },
  'M1C-12': { name: 'banned words and notation (#22, #47, #67, #99, #133, #147, #262)', fix: 'use the course\'s words (kit/reference/GLOSSARY.md): no stall outside the key, streak, in a row, nought, sideways, first time, "(s)", slip (but slip factor), dropped, upside down, or T₀₁-style totals (use Tt₁, Pt₁)' },
  'M1C-13': { name: 'the sense check\'s range contradicts the answer (#10, #49, #74)', fix: 'a sense line\'s "A to B <unit>" range must contain the answer: widen the range or narrow the draw' },
  'M1C-14': { name: 'the same trap twice (#271)', fix: 'list each mistake once (same value and same message)' },
  'M1C-15': { name: 'one quantity printed at two precisions (#92, #225, #236, #253, #267)', fix: 'print a given the same way in the context and in the givens list (e.g. 0.90 in both)' }
};

/* steps the lessons gate cannot check; tools/qa/lessons.mjs prints them after its jobs */
export const MANUAL = [
  'Frames: open Watch at 390 and 1280 and look at every step\'s picture (labels readable, nothing clipped, picture and question on one screen).',
  'Design score: a design review gives the unit page and Watch at least 8/10 on hierarchy, consistency and polish (kit/DESIGN.md §13).',
  'Keyboard pass: Watch, Practise, Do and Review by keyboard alone (Tab order, focus visible, Space/Enter, Escape closes sheets).',
  'Layout under the control bar and in short windows (1280×800, 640×400, 390×844): question, picture and Next on screen (panel #1, #43, #62, #89, #117).',
  'Screen reader flow: focus targets, aria-describedby and live regions after each answer (panel #63, #96, #157, #184, #191).',
  'Answer parsing and the mastery ladder: commas, rounding, 2-figure answers, worked → guided → own, review (panel #15, #34, #53, #134, #161).',
  'Physical realism and the pass/fail mix of the generators, sampled (panel #9, #73, #104, #131, #182, #254): owner decision.',
  'Wording, idioms and narration by ear (panel P7 rounds; "U minus" heard as "you minus").'
];

const strip = t => String(t ?? '').replace(/<[^>]+>/g, ' ');
const plain = t => String(t ?? '').replace(/<[^>]+>/g, '');   // as rendered: a tag adds no space (r<sub>tip</sub>)
const NUMRE = /(?<![A-Za-z_\d.,₀-₉])\d{1,3}(?:,\d{3})+(?:\.\d+)?(?!\d)|(?<![A-Za-z_\d.,₀-₉])\d+(?:\.\d+)?(?!\d)/g;
const toks = t => [...strip(t).matchAll(NUMRE)].map(m => m[0]);
const val = tok => +tok.replace(/,/g, '');
const dec = tok => (tok.split('.')[1] || '').length;
const near = (tok, v) => Math.abs(val(tok) - Math.abs(v)) <= 0.5 * 10 ** -dec(tok) + 1e-9;
const sigs = tok => tok.replace(/[,.]/g, '').replace(/^0+/, '').length;
const sf3 = v => v === 0 ? 0 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
const stepTolOf = s => s.tol ? s.tol : s.tol4 ? 6e-4 : s.unit === '°' ? 0.2 : Math.max(Math.abs(s.v) * 0.01, 1e-9);
const msgs = tr => (tr || []).map(t => t[1]);
const nsp = t => strip(t).replace(/\s+/g, '').replace(/[·×*]/g, '');
const esc = s => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
/* a picture's words before the answer: elements with class q1 appear only once the question is answered */
const beforeAnswer = svg => { let out = '', depth = 0; for (const m of String(svg || '').matchAll(/<[^>]+>|[^<]+/g)) { const t = m[0];
  if (depth) { if (/^<\//.test(t)) depth--; else if (!/\/>$/.test(t) && /^<[a-z]/i.test(t)) depth++; continue; }
  if (/^<[a-z][^>]*\bclass="[^"]*\bq1\b/i.test(t)) { if (!/\/>$/.test(t)) depth = 1; continue; } out += t; } return out; };
const picWords = pic => [...String(pic || '').matchAll(/<text[^>]*>([^<]*)<\/text>|aria-label="([^"]*)"/g)].map(m => m[1] ?? m[2]).join(' | ');
/* M1C-12: the words the panel banned, and where each may still appear */
const BANNED = [['stall', /\bstall(?:s|ed|ing)?\b/i, 'key'], ['streak', /\bstreak/i], ['in a row', /\bin a row\b/i], ['nought', /\bnought\b/i], ['sideways', /\bsideways\b/i],
  ['first time', /\bfirst time\b/i], ['(s)', /\w\(s\)/], ['slip', /\bslip(?:s|ped)?\b(?! factor)/i], ['dropped', /\bdrop(?:ped|s)?\b/i], ['upside down', /\bupside down\b/i],
  ['T₀₁-style total', /[TPp]₀[₁₂₃]|\b[TPp]0[123]\b/, 'bridge']];
const banned = (t, allow = []) => BANNED.filter(([, re, ok]) => !allow.includes(ok) && re.test(t)).map(([w, re]) => [w, (t.match(new RegExp('.{0,30}' + re.source + '.{0,20}', re.flags.replace('g', ''))) || [''])[0]]);
const FORMAT = [['exponent notation', /\d(?:\.\d+)?e[+-]?\d/i], ['ASCII minus before a number', /(?:^|[\s(=,:])-\d/], ['double space', / {2}/], ['"::"', /::/]];
const unspeakable = /[Ͱ-Ͽ₀-₉²³ṁ⁻√≤≥]/g;
const greek = /[α-ωΔΨΦΣ]/g;
/* symbols of a text: Greek letters, and the bases of subscripted symbols (Vθ₂ → Vθ, Tt₁ → Tt) */
const symbols = t => { const s = new Set(); for (const m of t.matchAll(greek)) s.add(m[0]);
  for (const m of t.matchAll(/(?<![A-Za-zα-ωΔ])(?:[A-Za-zα-ωΔ]{1,2}|Δh)θ?[₀-₉]+/g)) { const b = m[0].replace(/[₀-₉]+$/, ''); if (!/^(UV|ωr|σW|RT|UVθ)/.test(b)) s.add(b); } return s; };
export const inKey = (sym, keyText) => /^[α-ωΔΨΦΣ]$/.test(sym) ? keyText.includes(sym) : new RegExp(`(?<![A-Za-z])${esc(sym)}(?![a-z])`).test(keyText);

/* the unit page's key (<details id="key">) as text, or null when the page has none */
export const keyOf = html => { const m = /<details[^>]*\bid="key"[^>]*>([\s\S]*?)<\/details>/.exec(html || ''); return m ? strip(m[1]) : null; };
const visible = html => strip(String(html || '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, ''));

/* Watch steps. u: { keyText, pageOf(file) → html|null } */
export function lessonClasses(L, ctx, u = {}) {
  const LP = ctx.LP, out = [], F = (code, i, what, value, tried) => out.push([code, i, what, value, tried]);
  const shownSyms = new Set();
  L.steps.forEach((s, i) => {
    const a = s.ask;
    const raw = [s.say, s.more, a && a.q, a && a.why, ...(a?.choices || []), ...(a?.whyNot || []), ...(a?.hints || []), ...msgs(a?.traps), ...(s.card ? [s.card.kick, s.card.title, s.card.big, s.card.body] : [])].filter(Boolean), shown = raw.map(strip), shownPlain = raw.map(plain);
    shown.forEach(t => symbols(t).forEach(x => shownSyms.add(x)));
    for (const t of shownPlain) for (const [w, re] of FORMAT) if (re.test(t)) F('M1C-08', i, w, (t.match(new RegExp('.{0,25}' + re.source + '.{0,15}', re.flags)) || [t])[0], 'say, more, ask, card');
    for (const t of shown) for (const [w, hit] of banned(t)) F('M1C-12', i, `banned word "${w}"`, hit, 'say, more, ask, card');
    if (a && a.num !== undefined) {
      const forms = [...new Set([0, 1, 2].map(k => LP.f(a.num, k)).filter(t => t.replace(/\D/g, '').length >= 2))];
      const where = { picture: picWords(beforeAnswer(s.pic)), 'phone picture': picWords(beforeAnswer(s.picNarrow)), 'previous phone picture': i ? picWords(beforeAnswer(L.steps[i - 1].picNarrow)) : '', 'previous picture': i ? picWords(beforeAnswer(L.steps[i - 1].pic)) : '', board: JSON.stringify(s.eq || ''), 'eqAt board': JSON.stringify(s.eqAt || ''), say: s.say, question: a.q, hints: (a.hints || []).join(' '), more: s.more || '' };
      for (const [w, t] of Object.entries(where)) for (const fm of forms) if (new RegExp(`(?<![\\d.,])${esc(fm)}(?![\\d])`).test(t)) F('M1C-01', i, `the answer is shown in the ${w} before it is asked`, fm, `LP.f(ask.num, 0..2) in ${w}`);
    }
    if (a && a.choices) {
      a.choices.forEach((c, j) => { if (j !== a.ans && !(a.whyNot && a.whyNot[j])) F('M1C-06', i, `wrong choice ${j + 1} has no whyNot`, c, 'ask.whyNot'); });
      if (a.whyNot && a.whyNot.length !== a.choices.length) F('M1C-06', i, 'whyNot does not have one entry per choice', `${a.whyNot.length} whyNot, ${a.choices.length} choices`, 'ask.whyNot');
      if (!a.guess && !a.hints?.length) F('M1C-06', i, 'a choice question that is not a guess has no hint', a.q, 'ask.hints');
    }
    const left = LP.spoken(s.say || '').match(unspeakable);
    if (left) F('M1C-09', i, 'the spoken narration keeps symbols the voice cannot say', [...new Set(left)].join(''), 'LP.spoken(say)');
    if (s.pic && !(i > 0 && L.steps[i - 1].pic === s.pic)) { const t = picWords(s.pic), m = /(?<![A-Za-z])[A-Za-zα-ωΔ][₀-₉θ]*\s*·\s*[A-Za-zα-ωΔ][₀-₉θ]*(?![A-Za-z])/.exec(t); if (m) F('M1C-09', i, 'a picture label writes a product with "·"', m[0], 'pic <text>'); }
    if (s.more) { const ss = new Set(LP.sentences(s.say || '').map(x => x.toLowerCase().trim())); for (const m of LP.sentences(s.more)) if (ss.has(m.toLowerCase().trim())) F('M1C-10', i, 'Explain again repeats a sentence of the narration', m, 'LP.sentences(more) vs say'); }
  });
  for (const t of [...(L.recap || []), L.title, L.tag, ...(L.chapters || [])].filter(Boolean).map(strip)) for (const [w, hit] of banned(t)) F('M1C-12', null, `banned word "${w}"`, hit, 'recap, title, chapters');
  if (u.keyText != null) for (const x of shownSyms) if (!inKey(x, u.keyText)) F('M1C-07', null, 'symbol used in Watch but not in the unit\'s key', x, 'index.html <details id="key">');
  /* link fragments */
  const hrefs = [['back', L.back], ['next.href', L.next?.href], ['keyHref', L.keyHref], ...L.steps.map((s, i) => [`step ${i + 1} card cta`, s.card?.cta?.href, i])];
  for (const [k, h, i] of hrefs) { if (!h || !/#./.test(h) || /^[a-z]+:/i.test(h)) continue; const [file, frag] = h.split('#'), html = u.pageOf && u.pageOf(file || 'watch.html'); if (html != null && !new RegExp(`\\bid="${esc(frag)}"`).test(html)) F('M1C-11', i ?? null, `${k}: #${frag} is not an id on ${file || 'watch.html'}`, h, file || 'watch.html'); }
  return out;
}

/* the unit page (index.html): banned words in visible text, stall only inside the key */
export function unitClasses(html) {
  /* notation crosswalk tables (this course vs each textbook) may show T₀₁-style totals */
  const out = [], body = String(html || '').replace(/<details[^>]*\bid="key"[^>]*>[\s\S]*?<\/details>/, ''), keyed = keyOf(html) || '';
  for (const [w, hit] of banned(visible(body.replace(/<table[\s\S]*?<\/table>/g, ''))).concat(banned(visible((body.match(/<table[\s\S]*?<\/table>/g) || []).join(' ')), ['bridge']))) out.push(['M1C-12', null, `banned word "${w}" on the unit page`, hit, 'index.html visible text']);
  for (const [w, hit] of banned(keyed.replace(/[^\n]*continuity-ok[^\n]*/g, ''), ['key', 'bridge'])) out.push(['M1C-12', null, `banned word "${w}" in the key`, hit, 'index.html <details id="key">']);
  return out;
}

/* one skill: sample = its problems over 300 seeds. u: { keyText, sig } */
export function skillClasses(id, k, sample, ctx, u = {}) {
  /* one line per class and skill: the first case, and how many of the seeds show it */
  const first = new Map(), F = (code, what, value, tried) => { const e = first.get(code); if (e) { e.seeds.add(tried); return; } first.set(code, { what, value, tried, seeds: new Set([tried]) }); };
  const sig = u.sig || ctx.JetSkillsRT.sig;
  const ctxs = new Set(), pool = {};
  sample.forEach((p, n) => {
    const seed = `seed ${n + 1}`;
    ctxs.add(strip(p.ctx) + (p.expr || ''));
    const raw = [p.ctx, p.ask, ...(p.hints || []), ...(p.hints1 || []), ...msgs(p.traps), p.sense, p.show, ...(p.work || []),
      ...(p.steps || []).flatMap(s => [s.label, s.show, ...msgs(s.traps)]), ...[].concat(p.judge || []).flatMap(j => [j.q, ...(j.choices || []), j.hint]),
      ...(p.givens || []).map(g => g[3] ?? '')].filter(Boolean), shown = raw.map(strip), shownPlain = raw.map(plain);
    for (const t of shownPlain) for (const [w, re] of FORMAT) if (re.test(t)) F('M1C-08', w, (t.match(new RegExp('.{0,25}' + re.source + '.{0,15}', re.flags)) || [t])[0], seed);
    for (const t of shown) for (const [w, hit] of banned(t)) F('M1C-12', `banned word "${w}"`, hit, seed);
    if (u.keyText != null) for (const t of shown) for (const x of symbols(t)) if (!inKey(x, u.keyText)) F('M1C-07', 'symbol used in practice but not in the unit\'s key', x, seed);
    if (k.kind === 'formula') {
      (pool[p.m] = pool[p.m] || {})[p.variant] = !!p.easy;
      const rhs = nsp(String(p.show).split(/[.;](\s|$)/)[0].split('=').slice(1).join('='));
      for (const t of [...(p.hints || []), ...(p.hints1 || []), ...msgs(p.traps), p.ctx]) if (rhs.length > 3 && nsp(t).includes(rhs)) F('M1C-01', 'the formula answer is written in a hint, trap message or the context', strip(t).slice(0, 80), seed);
      return;
    }
    /* M1C-01: a 3-figure number equal to the answer that is not one of the givens */
    const gv = (p.givens || []).map(g => g[1]);
    for (const [w, t] of [['context', p.ctx], ['question', p.ask], ...(p.hints || []).map(h => ['hint', h]), ...msgs(p.traps).map(m => ['trap message', m]), ...[].concat(p.judge || []).flatMap(j => [['verdict question', j.q], ['verdict hint', j.hint || '']])]) {
      const leak = toks(t).find(tok => sigs(tok) >= 3 && near(tok, p.ans) && !gv.some(g => near(tok, g)));
      if (leak) F('M1C-01', `the answer is shown in the ${w}`, leak, `${seed}, answer ${p.ans}`);
    }
    /* M1C-02: verdicts */
    for (const j of [].concat(p.judge || [])) {
      const m = /([^\s(:]+)\s*([≤≥<>])\s*(\d+(?:\.\d+)?)/.exec((j.choices || [])[0] || ''); if (!m) continue;
      const [, sym, op, ts] = m, t = +ts;
      const v = String(p.ask).includes(sym) ? p.ans : ((p.steps || []).filter(s => new RegExp(`(^|\\s)${esc(sym)}$`).test(s.label)).pop() || {}).v;
      if (v === undefined) continue;
      const holds = x => ({ '≤': x <= t, '≥': x >= t, '<': x < t, '>': x > t })[op];
      if (holds(v) !== (j.ans === 0)) F('M1C-02', 'the verdict\'s right choice disagrees with the value', `${sym} = ${v} ${op} ${t}, right choice ${j.ans + 1}`, seed);
      else if (holds(+v.toPrecision(3)) !== holds(v)) F('M1C-02', 'the verdict flips when the value is rounded to 3 figures', `${sym} = ${v} vs ${t}`, seed);
    }
    /* M1C-03: step traps of multi-box problems */
    if (p.multi) for (const st of p.steps || []) {
      const tol = stepTolOf(st), tr = st.traps || [];
      for (const [t, msg] of tr) if (Math.abs(t - st.v) <= tol || Math.abs(+t.toPrecision(3) - st.v) <= tol) F('M1C-03', `step "${st.label}": a slip is inside the step's tolerance`, `${msg} (${t} vs ${st.v} ± ${tol})`, seed);
      if (st.key && tr.some(([a, ma], i) => tr.some(([b, mb], j) => j > i && ma !== mb && Math.abs(a - b) < 2 * sf3(st.v) && Math.abs(a - st.v) > sf3(st.v)))) F('M1C-03', `key step "${st.label}": two different mistakes give the same 3-figure value`, st.label, seed);
    }
    /* M1C-13: sense range */
    if (p.sense) for (const m of strip(p.sense).matchAll(/(\d[\d,.]*)\s*(?:to|–)\s*(\d[\d,.]*)\s*([^\s.,;)]+)/g)) {
      if (m[3] !== p.unit) continue;
      const lo = val(m[1]), hi = val(m[2]);
      if (p.ans < lo - p.tol || p.ans > hi + p.tol) F('M1C-13', 'the answer lies outside the sense line\'s range', `answer ${sig(p.ans)} ${p.unit} vs "${m[0]}"`, seed);
    }
    /* M1C-14: the same trap twice */
    const fl = p.traps || [];
    const dup = fl.find(([a, ma], i) => fl.some(([b, mb], j) => j > i && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a)) && ma === mb));
    if (dup) F('M1C-14', 'a trap is listed twice', dup[1], seed);
    /* M1C-15: a given printed one way in the list and another in the context */
    const ct = toks(p.ctx);
    for (const g of p.givens || []) {
      const d = g[3] ?? sig(g[1], 5);
      const other = /\./.test(d) && ct.find(tok => tok !== d && /\./.test(tok) && val(tok) === val(d.replace('−', '-')));   // the same value with its zeros dropped: 0.9 for 0.90
      if (other) F('M1C-15', `given ${g[0]} is ${d} in the list but ${other} in the context`, `${g[0]}: ${d} / ${other}`, seed);
    }
  });
  if (k.kind !== 'formula' && sample.length >= 300 && ctxs.size < 290) F('M1C-05', 'too many repeated problems', `${ctxs.size} different of ${sample.length}`, `${sample.length} seeds`);
  if (k.kind === 'formula' && sample.length) {
    const items = Object.values(pool).reduce((n, v) => n + Object.keys(v).length, 0);
    if (items < 8) F('M1C-04', 'formula pool too small', `${items} items`, `${sample.length} seeds`);
    for (const [m, v] of Object.entries(pool)) { const hard = Object.values(v).filter(e => !e).length; if (hard < 3) F('M1C-04', `method ${m} has fewer than 3 items that are not easy`, `${hard} items`, `${sample.length} seeds`); }
  }
  return [...first].map(([code, e]) => [code, e.what, e.value, e.seeds.size > 1 ? `${e.tried}; ${e.seeds.size} seeds or cases in all` : e.tried]);
}
