/* Jet Engine Academy · practice engine (plan v2 §3 to §5). Loaded after player.js and skills.js.
   JetPractice.ladder(el, ids, opts)   worked → guided → alone; mastered after 3 clean in a row alone
   JetPractice.review(el, opts)        every mastered skill that is due, mixed; spaced 1, 3, 10, 30, 60 days
   JetPractice.check(el, ids, opts)    one item each, alone (prerequisite check); reports misses
   JetPractice.design(el, cfg)         a goal-set task on a live model: predict, then test, then answer
   State: localStorage 'jet-lessons-practice'. For testing, #days=N in the URL moves the clock N days on.

   Stages. Numbers: 0 worked (all but the last step done), 1 guided (the step labels are the plan; each step's
   working is behind "Show how", which counts as a hint), 2 on your own (one answer; a problem marked multi
   asks for every step, labels only, as an exam does). Formulas: 0 a different formula worked line by line,
   then yours with its first line given; 1 first line given; 2 on your own.
   Feedback. Every step is checked against its own slips and the common ones (×1,000, ×60, sign, ×2).
   A rounded form of the answer is "close" and costs nothing. A problem with judge asks a verdict after the number. */
(function () {
'use strict';
const LP = window.LP, SK = window.JetSkills;
const KEY = 'jet-lessons-practice', GAPS = [1, 3, 10, 30, 60], NEED = 3, DAY = 864e5;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sig = (v, n = 4) => { if (!Number.isFinite(v)) return '–'; if (v === 0) return '0'; const d = Math.max(0, Math.min(6, n - 1 - Math.floor(Math.log10(Math.abs(v))))); return (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-GB', { maximumFractionDigits: d }); };
const now = () => Date.now() + (+(location.hash.match(/days=(-?\d+)/) || [])[1] || 0) * DAY;
const load = () => { try { return Object.assign({ skills: {}, done: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { skills: {}, done: {} }; } };
const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode: progress lasts for this page only */ } };
let ST = load();
const sk = id => ST.skills[id] || (ST.skills[id] = { stage: 0, streak: 0, mastered: false, box: -1, due: 0, right: 0, tries: 0 });
const listeners = new Set();
const changed = () => { save(ST); listeners.forEach(f => f()); };
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const seed = () => (Math.random() * 2 ** 31) | 0;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const STAGE = ['Worked example', 'Guided', 'On your own'];
const dots = n => `<span aria-hidden="true">${'●'.repeat(n)}${'○'.repeat(NEED - n)}</span><span class="sr">${n} of ${NEED}</span>`;

/* slips every step can show: a value off by a factor a learner commonly drops */
const COMMON = v => [[v * 1000, 'A factor of 1,000 too big: check kJ against J (1 kJ = 1,000 J).'], [v / 1000, 'A factor of 1,000 too small: the work in kJ/kg needs × 1,000 to become J/kg.'],
  [v * 60, '60 times too big: rpm is per minute; divide by 60 s/min.'], [v / 60, '60 times too small: check rpm against rev/s.'], [-v, 'Right size, wrong sign: check which way the swirl is counted.'], [v * 2, 'Twice too big: diameter used where the radius belongs?'], [v / 2, 'Half: radius used where the diameter belongs?']];

/* one problem, rendered at a stage; calls done({ ok, clean, stage }) once and shows the sentence it returns */
function item(el, id, stage, done, meta) {
  const S = SK[id], formula = S.kind === 'formula', P = S.gen(mulberry(seed()), { first: stage < 2 });
  window.__practice = { id, P, stage };   // for the browser checks
  const multi = !formula && stage >= 2 && !!P.multi;
  const n = formula ? 0 : P.steps.length;
  const chain = !formula && (stage < 2 || multi), solo = !chain;
  const filled = !chain ? n : stage === 0 ? n - 1 : 0;           // worked: all but the last; guided and exam: none
  const hideHow = chain && stage >= 1;                              // guided and exam: the step label is the plan, the working is a hint
  const st = { strokes: [], text: '', calc: '', hints: 0, wrong: 0, sol: false };
  const vals = (P.givens || []).map(([k, v, u]) => [k, v, u]);
  const lab = s => `${esc(s.label)}${s.unit ? ' in ' + esc(s.unit) : ''}`;
  const live = i => multi || i === filled;
  const stepRow = (s, i) => i < filled
    ? `<li class="done"><span class="lab">${s.label}</span><span class="sh">${s.show}</span><span class="val">= ${sig(s.v)} ${s.unit}</span></li>`
    : `<li class="blank" data-i="${i}"><span class="lab">${s.label}</span><span class="sh">${!hideHow && i === filled ? s.show : hideHow ? `<button type="button" class="how" data-how="${i}" ${live(i) ? '' : 'disabled'}>Show how</button>` : ''}</span><form class="num-row"><input inputmode="decimal" aria-label="${lab(s)}" ${live(i) ? '' : 'disabled'}> <span>${s.unit}</span> <button class="btn primary" type="submit" aria-label="Check ${esc(s.label)}" ${live(i) ? '' : 'disabled'}>Check</button></form></li>`;
  // formulas: a different formula worked line by line at stage 0; the first line of yours at stages 0 and 1
  let ex = null; if (formula && stage === 0) { for (let i = 0; i < 12 && (!ex || ex.expr === P.expr); i++) ex = S.gen(mulberry(seed()), {}); }
  const start = formula && stage < 2 && P.work ? `<p class="start">Start from: ${P.work[0]}</p>` : '';
  const stageName = formula ? ['Formula · worked example first', 'Formula · first line given', 'Formula · on your own'][Math.min(stage, 2)] : multi ? 'Exam: every step, on your own' : STAGE[Math.min(stage, 2)];
  el.innerHTML = `<div class="item">
    <p class="meta">${meta || ''}<span class="stage s${Math.min(stage, 2)}">${stageName}</span></p>
    ${ex ? `<div class="worked"><p class="kick">Worked example</p><p>${ex.ctx}</p><ol>${(ex.work || [ex.show]).map(w => `<li>${w}</li>`).join('')}</ol><p class="how">Method: write what you know as an equation, then do the same thing to both sides until the quantity asked for stands alone.</p></div><p class="kick">Now you</p>` : ''}
    <p class="ctx">${P.ctx}</p>
    ${vals.length ? `<ul class="givens">${vals.map(([k, v, u]) => `<li>${k} = <strong>${sig(v, 5)}</strong> ${u}</li>`).join('')}</ul>` : ''}
    ${chain ? `<ol class="chain">${P.steps.map(stepRow).join('')}</ol>`
      : formula ? `${start}<form class="num-row formula final"><label>${P.ask}</label> <input spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="Your formula for ${esc(P.ask.replace(/\s*=\s*$/, ''))}"> <button class="btn primary" type="submit">Check</button></form>${LP.formulaHelp(P.vars)}`
      : `<form class="num-row final"><label>${P.ask} =</label> <input inputmode="decimal" aria-label="${esc(P.ask)}${P.unit && !P.unit.startsWith('(') ? ' in ' + esc(P.unit) : ''}"> <span>${P.unit}</span> <button class="btn primary" type="submit">Check</button></form>`}
    ${formula ? '' : '<p class="prec">Give 3 significant figures or more; keep full precision until the last step.</p>'}
    <div class="judge" hidden></div>
    <p class="fb" hidden aria-live="polite"></p>
    <button class="btn primary go" hidden>Next ›</button>
    <div class="row2"><button class="tool" data-t="pad" aria-expanded="false">✎ Scratch pad</button>${formula ? '' : '<button class="tool" data-t="calc" aria-expanded="false">Calculator</button>'}<button class="tool" data-t="hint">Hint 1 of ${P.hints.length}</button><button class="tool" data-t="sol" hidden>Show worked solution</button></div>
    <ol class="hints" hidden aria-live="polite"></ol>
    <div class="panels"><div class="panel pad" hidden></div><div class="panel calc" hidden></div></div>
    <div class="solution" hidden></div>
  </div>`;
  const $ = s => el.querySelector(s), fb = $('.fb'), go = $('.go');
  if (formula) LP.bindSymkeys(el, $('form.final input'));
  const say = (html, bad) => { fb.hidden = false; fb.classList.toggle('bad', !!bad); fb.innerHTML = html; requestAnimationFrame(() => fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); };
  const solution = () => {
    const box = $('.solution'); box.hidden = false;
    box.innerHTML = formula ? `<p><strong>Worked</strong></p><ol>${(P.work || []).map(w => `<li>${w}</li>`).join('')}</ol><p>${P.show}</p>`
      : `<p><strong>Worked solution</strong></p><ol class="chain">${P.steps.map(s => `<li class="done"><span class="lab">${s.label}</span><span class="sh">${s.show}</span><span class="val">= ${sig(s.v)} ${s.unit}</span></li>`).join('')}</ol><p class="sense"><strong>Sense check.</strong> ${P.sense}</p>`;
  };
  let over = false;
  const end = ok => {
    if (over) return; over = true;
    el.querySelectorAll('input, form button, .judge button, .how').forEach(x => { x.disabled = true; });
    solution(); go.hidden = false;
    const note = done({ ok, clean: ok && st.hints === 0 && st.wrong === 0 && !st.sol, stage: Math.min(stage, 2), sol: st.sol });
    if (note) fb.insertAdjacentHTML('beforeend', `<span class="note">${note}</span>`);
    go.focus({ preventScroll: true }); requestAnimationFrame(() => go.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  };
  const wrong = msg => { st.wrong++; say(`<strong>Not yet.</strong> ${msg} Try again.`, true); if (st.wrong >= 2) $('[data-t=sol]').hidden = false; };
  const CLOSE = 'Close: that is the answer rounded. Give at least 3 significant figures, and keep full precision until the last step.';
  // checks a typed value against a target; null when right, otherwise { msg, close }
  const judgeNum = (raw, ans, tol, traps) => {
    let v = LP.num(raw, ans); if (P.absOK) v = Math.abs(v);
    if (!Number.isFinite(v)) return { skip: true };
    if (Math.abs(v - ans) <= tol) return null;
    const t = LP.nearestTrap(v, [...(traps || []), ...COMMON(ans)].filter(([x]) => Math.abs(x - ans) > tol), tol);
    if (t) return { msg: t[1] };
    if (LP.isRounding(v, ans)) return { msg: CLOSE, close: true };
    return { msg: Math.abs(v - ans) <= Math.abs(ans) * 0.03 ? 'Near, but not a rounding of the answer: look for a small slip in one step.' : 'Check each step, units included.' };
  };
  const miss = m => m.close ? say(`<strong>${m.msg}</strong> This one does not count against you.`, true) : wrong(m.msg);
  // after the number, a verdict (pass or fail): a wrong verdict costs a retry
  const verdictThen = () => {
    if (!P.judge) return end(true);
    const j = $('.judge'); j.hidden = false;
    j.innerHTML = `<p><strong>${P.judge.q}</strong></p><div class="choices" role="group">${P.judge.choices.map((c, k) => `<button type="button" data-j="${k}">${c}</button>`).join('')}</div>`;
    j.querySelectorAll('button').forEach(b => b.onclick = () => {
      if (+b.dataset.j === P.judge.ans) { say(st.wrong || st.hints ? '<strong>Right.</strong>' : '<strong>Right, number and verdict.</strong>'); return end(true); }
      st.wrong++; b.disabled = true; say('<strong>Not that verdict.</strong> Compare your number with 0.72: at or above passes, below fails.', true);
    });
    j.querySelector('button').focus({ preventScroll: true }); requestAnimationFrame(() => j.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  };
  if (solo && formula) $('form.final').onsubmit = e => {
    e.preventDefault(); const src = $('form.final input').value.trim(); if (!src) return;
    let ok; try { ok = LP.formulaMatch(src, P.expr, P.vars); } catch (err) { return say(`<strong>${esc(LP.formulaHint(src) || err.message + '.')}</strong> Use only ${Object.keys(P.vars).map(LP.prettyVar).join(', ')}, numbers, + − × ÷ ^ and brackets. This one does not count against you.`, true); }
    if (ok) { say((st.wrong ? '<strong>Right.</strong>' : '<strong>Right, first time.</strong>') + (ok === 'loose' ? ' ' + LP.LOOSE : '')); return end(true); }
    const t = (P.traps || []).find(([f]) => { try { return LP.sameFormula(src, f, P.vars); } catch (err) { return false; } });
    wrong(t ? t[1] : 'Check it line by line on the scratch pad: write the first line, then do one thing to both sides at a time.');
  };
  else if (solo) $('form.final').onsubmit = e => {
    e.preventDefault();
    const m = judgeNum($('form.final input').value, P.ans, P.tol, P.traps); if (m && m.skip) return;
    if (!m) { if (!P.judge) say(st.wrong || st.hints ? '<strong>Right.</strong>' : '<strong>Right, first time.</strong>'); return verdictThen(); }
    miss(m);
  };
  else el.querySelectorAll('.chain .blank form').forEach(f => f.onsubmit = e => {
    e.preventDefault();
    const li = f.closest('li'), i = +li.dataset.i, s = P.steps[i], inp = f.querySelector('input');
    const last = i === n - 1, tol = last ? P.tol : Math.max(Math.abs(s.v) * 0.01, 1e-9);
    const m = judgeNum(inp.value, s.v, tol, last ? P.traps : s.traps); if (m && m.skip) return;
    if (m) return miss(m);
    li.classList.replace('blank', 'done'); li.querySelector('.sh').innerHTML = s.show; f.outerHTML = `<span class="val">= ${sig(s.v)} ${s.unit}</span>`;
    fb.hidden = true;
    if (!el.querySelector('.chain li.blank')) { if (!P.judge) say('<strong>Right.</strong>'); return verdictThen(); }
    if (multi) { el.querySelector('.chain li.blank input')?.focus(); return; }
    const nx = el.querySelector(`.chain li[data-i="${i + 1}"]`);
    if (!hideHow) nx.querySelector('.sh').innerHTML = P.steps[i + 1].show;
    nx.querySelectorAll('input, button').forEach(x => { x.disabled = false; });
    nx.querySelector('input').focus();
  });
  el.querySelectorAll('.how').forEach(b => b.onclick = () => { st.hints++; const i = +b.dataset.how; b.parentElement.innerHTML = P.steps[i].show; el.querySelector(`.chain li[data-i="${i}"] input`)?.focus(); });
  const activeInput = () => el.querySelector('.blank input:not(:disabled), form.final input');
  const padEl = $('.pad'), calcEl = $('.calc'), hintsEl = $('.hints');
  LP.escClose(el);
  el.querySelectorAll('.tool').forEach(t => t.onclick = () => {
    const k = t.dataset.t;
    if (k === 'hint') { st.hints++; hintsEl.hidden = false; hintsEl.innerHTML = P.hints.slice(0, st.hints).map(h => `<li>${h}</li>`).join(''); t.textContent = st.hints >= P.hints.length ? 'No more hints' : `Hint ${st.hints + 1} of ${P.hints.length}`; t.disabled = st.hints >= P.hints.length; requestAnimationFrame(() => hintsEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); return; }
    if (k === 'sol') { st.sol = true; say('<strong>Worked solution below.</strong> Read it, then try a fresh one.', true); return end(false); }
    const p = k === 'pad' ? padEl : calcEl, open = p.hidden;
    p.hidden = !open; t.setAttribute('aria-expanded', String(open));
    if (open) { k === 'pad' ? LP.padPanel(p, st) : LP.calcPanel(p, st, { vals }, activeInput()); if (k === 'calc') p.querySelector('input').focus({ preventScroll: true }); requestAnimationFrame(() => p.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); }
    $('.panels').classList.toggle('two', !padEl.hidden && !calcEl.hidden);
  });
  // a new item: its top comes into view and focus goes to the first answer box
  el.scrollIntoView({ block: 'start', behavior: el.dataset.started ? 'smooth' : 'auto' });
  el.dataset.started = '1';
  activeInput()?.focus({ preventScroll: true });
  return go;
}

/* grading: the ladder and the review boxes. Returns a sentence that tells the learner what changed. */
const days = n => `${n} day${n === 1 ? '' : 's'}`;
function grade(id, r, inReview) {
  const s = sk(id); s.tries++; if (r.ok) s.right++;
  const formula = SK[id].kind === 'formula';
  let note = '';
  if (inReview) {
    if (r.clean) { s.box = Math.min(s.box + 1, GAPS.length - 1); note = `Still mastered. Next review in ${days(GAPS[s.box])}.`; s.last = 'held'; }
    else if (r.ok) { s.box = 0; note = 'Right, with help: still mastered, and it comes back tomorrow for another look.'; s.last = 'helped'; }
    else { s.box = 0; s.stage = 1; s.streak = 0; s.mastered = false; s.last = 'faded'; note = `This skill goes back to ${formula ? 'formulas with the first line given' : 'guided practice'} for a few problems. That is how review works: it finds what has faded.`; }
    s.due = now() + GAPS[Math.max(0, s.box)] * DAY;
  } else if (r.stage < 2) { if (r.ok) { s.stage = r.stage + 1; note = r.stage === 0 ? (formula ? 'Next one: the first line is given, the rest is yours.' : 'Next one: guided. The step names are the plan; “Show how” reveals a step if you need it.') : 'Next one: on your own. Three clean answers in a row master the skill.'; } }
  else if (r.clean) {
    s.streak++;
    if (s.streak >= NEED && !s.mastered) { s.mastered = true; s.box = 0; s.due = now() + GAPS[0] * DAY; note = `<strong>Skill mastered ✓</strong> ${dots(NEED)} It comes back for review tomorrow.`; }
    else note = `${dots(s.streak)} ${s.streak} of ${NEED} clean in a row.`;
  }
  else if (r.ok) { const had = s.streak; s.streak = Math.max(0, s.streak - 1); note = had ? `Right, but with a hint or a retry, so one ● comes off: ${dots(s.streak)}.` : `Right, with a hint or a retry. The streak starts on your next clean answer: ${dots(0)}.`; }
  else { s.streak = 0; s.stage = 1; note = 'Read the worked solution. The next one is guided again, then back on your own.'; }
  changed();
  return note;
}

function ladder(el, ids, opts = {}) {
  let cur = null;
  const run = () => {
    const id = cur && !sk(cur).mastered ? cur : ids.find(i => !sk(i).mastered);
    if (!id) { el.innerHTML = `<div class="item doneall"><p class="ctx"><strong>All ${ids.length} skills ${opts.name ? 'in ' + opts.name + ' ' : ''}mastered.</strong> Each one comes back for review in 1, 3, 10 and 30 days.</p>${opts.next ? `<p><a class="btn primary" href="${opts.next.href}">${opts.next.label}</a></p>` : ''}</div>`; el.querySelector('a.btn')?.focus({ preventScroll: true }); opts.onDone?.(); return; }
    cur = id;
    const s = sk(id), k = ids.indexOf(id);
    const meta = `<span>Skill ${k + 1} of ${ids.length}: <strong>${SK[id].title}</strong></span><span class="streak" role="img" aria-label="${s.streak} of ${NEED} clean answers in a row on your own" title="Clean answers in a row on your own">${'●'.repeat(s.streak)}${'○'.repeat(NEED - s.streak)}</span>`;
    const go = item(el, id, s.stage, r => { const note = grade(id, r, false); const z = sk(id), sp = el.querySelector('.streak'); if (sp) { sp.textContent = '●'.repeat(z.streak) + '○'.repeat(NEED - z.streak); sp.setAttribute('aria-label', `${z.streak} of ${NEED} clean answers in a row on your own`); } return note; }, meta);
    // any skill, in any order
    const nav = document.createElement('nav'); nav.className = 'skillnav'; nav.setAttribute('aria-label', 'Choose a skill');
    nav.innerHTML = `<span>Jump to skill:</span>${ids.map((x, j) => `<button type="button" data-s="${x}" aria-current="${x === id}" aria-label="Skill ${j + 1}: ${esc(SK[x].title)}${sk(x).mastered ? ', mastered' : ''}">${j + 1}${sk(x).mastered ? ' ✓' : ''}</button>`).join('')}`;
    el.querySelector('.item').appendChild(nav);
    nav.querySelectorAll('button').forEach(b => b.onclick = () => { cur = b.dataset.s; if (sk(cur).mastered) { const z = sk(cur); z.mastered = false; z.streak = 0; z.stage = 2; changed(); } run(); });
    go.onclick = run;
  };
  run();
}

const dueList = () => Object.keys(ST.skills).filter(id => SK[id] && ST.skills[id].mastered && ST.skills[id].due <= now());
function review(el, opts = {}) {
  const q = shuffle(dueList()).slice(0, opts.max || 8); let k = 0;
  const log = [];
  const run = () => {
    if (k >= q.length) {
      const next = Object.values(ST.skills).filter(s => s.mastered).map(s => s.due).sort((a, b) => a - b)[0];
      const faded = log.filter(([, r]) => r === 'faded').map(([id]) => SK[id].title), held = log.length - faded.length;
      el.innerHTML = `<div class="item doneall"><p class="ctx">${q.length ? `<strong>Review done: ${q.length} item${q.length > 1 ? 's' : ''}.</strong> ${held} held. ${faded.length ? `Back to practice: ${faded.join(', ')}. Its unit page has the ladder.` : ''} ` : '<strong>Nothing due.</strong> '}${next ? `Next review in ${days(Math.max(1, Math.round((next - now()) / DAY)))}.` : 'Master a skill and it will come back here.'}</p>${opts.back ? `<p><a class="btn primary" href="${opts.back.href}">${opts.back.label}</a></p>` : ''}</div>`;
      opts.onDone?.(); return;
    }
    const id = q[k];
    // mixed and unlabelled: choosing the method is part of the review
    const go = item(el, id, 2, r => { const note = grade(id, r, true); log.push([id, sk(id).last]); return note; }, `<span>Review ${k + 1} of ${q.length}</span>`);
    go.onclick = () => { k++; run(); };
  };
  run();
}

function check(el, ids, opts = {}) {
  let k = 0; const missed = [];
  const run = () => {
    if (k >= ids.length) {
      ST.done[opts.key || 'check'] = true; changed();
      el.innerHTML = `<div class="item doneall"><p class="ctx" tabindex="-1">${missed.length ? `<strong>Right first time: ${ids.length - missed.length} of ${ids.length}.</strong> You got there on the retries. If any felt shaky, a quick look back helps: ${missed.map(id => SK[id].back ? `<a href="${SK[id].back}">${SK[id].title}</a>` : SK[id].title).join(', ')}.` : `<strong>All ${ids.length} right first time.</strong> You have what this unit builds on.`}</p>${opts.next ? `<p><a class="btn primary" href="${opts.next.href}">${opts.next.label}</a></p>` : ''}</div>`;
      el.querySelector('.ctx').focus();
      opts.onDone?.(missed); return;
    }
    const id = ids[k];
    const go = item(el, id, 2, r => { if (!r.ok || !r.clean) missed.push(id); }, `<span>Check ${k + 1} of ${ids.length} · <strong>${SK[id].title}</strong></span>`);
    go.onclick = () => { k++; run(); };
  };
  run();
}

/* a design task: predict first (the model stays hidden), then test on the live model, then answer and explain */
function design(el, c) {
  el.innerHTML = `<div class="item design">
    <p class="ctx">${c.brief}</p>
    <form class="num-row predict"><label>${c.predict || 'Your prediction'} =</label> <input inputmode="decimal" aria-label="Your prediction in ${esc(c.unit)}"> <span>${c.unit}</span> <button class="btn primary" type="submit">Lock in my prediction</button></form>
    <p class="fbp" aria-live="polite"></p>
    <div class="model" hidden>
      <div class="dz"><div class="dpic"></div><div class="dread"></div></div>
      <div class="slider"><label for="dsl">${c.slider.label}</label> <button type="button" class="mini" data-d="-1" aria-label="${c.slider.step} ${c.slider.unit} slower">−${c.slider.step}</button><input id="dsl" type="range" min="${c.slider.min}" max="${c.slider.max}" step="${c.slider.step}" value="${c.slider.value}"><button type="button" class="mini" data-d="1" aria-label="${c.slider.step} ${c.slider.unit} faster">+${c.slider.step}</button> <output for="dsl"></output></div>
      <p class="sum" aria-live="polite"></p>
      <form class="num-row final"><label>${c.ask} =</label> <input inputmode="decimal" aria-label="${esc(c.ask)} in ${esc(c.unit)}"> <span>${c.unit}</span> <button class="btn primary" type="submit">Check</button></form>
      <p class="fb" hidden aria-live="polite"></p>
      <div class="why" hidden></div>
    </div>
  </div>`;
  const $ = s => el.querySelector(s), rng = $('input[type=range]'), out = $('output'), fb = $('.fb');
  let pred = null, sumT = 0;
  const draw = () => {
    const x = +rng.value, m = c.model(x), txt = `${LP.f(x)} ${c.slider.unit}`;
    out.textContent = txt; rng.setAttribute('aria-valuetext', `${txt}: ${m.summary || ''}`);
    $('.dpic').innerHTML = m.svg; $('.dread').innerHTML = m.rows.map(([k, v, u, ok]) => `<div class="rd ${ok === undefined ? '' : ok ? 'ok' : 'no'}"><span>${k}</span><strong>${v}</strong> ${u}</div>`).join('');
    clearTimeout(sumT); sumT = setTimeout(() => { if (document.activeElement !== rng) $('.sum').textContent = `${txt}: ${m.summary || ''}`; }, 600);   // the slider already speaks its value text
  };
  $('form.predict').onsubmit = e => {
    e.preventDefault(); const v = LP.num($('form.predict input').value, c.answer); if (!Number.isFinite(v)) return;
    pred = v; $('form.predict').querySelectorAll('input, button').forEach(x => { x.disabled = true; });
    $('.fbp').innerHTML = `<strong>Prediction locked: ${LP.f(v)} ${c.unit}.</strong> ${c.afterPredict || 'Now test it on the model.'}`;
    $('.model').hidden = false; draw(); rng.focus({ preventScroll: true }); requestAnimationFrame(() => $('.model').scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  };
  rng.oninput = draw;
  el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { rng.value = +rng.value + b.dataset.d * c.slider.step; draw(); });
  $('form.final').onsubmit = e => {
    e.preventDefault(); const v = LP.num($('form.final input').value, c.answer); if (!Number.isFinite(v)) return;
    fb.hidden = false;
    if (v >= c.lo && v <= c.hi) {
      fb.classList.remove('bad');
      const off = Math.abs(pred - c.answer), pnote = off <= 50 ? `Your prediction, ${LP.f(pred)} ${c.unit}, was within 50 ${c.unit}: well reasoned.` : `Your prediction was ${LP.f(pred)} ${c.unit}, ${LP.f(off)} ${c.unit} out. ${c.predictWhy || ''}`;
      fb.innerHTML = `<strong>Right.</strong> ${pnote}`;
      $('form.final').querySelectorAll('input, button').forEach(x => { x.disabled = true; });
      const w = $('.why'); w.hidden = false;
      w.innerHTML = `<p><strong>${c.explain.q}</strong></p><div class="choices judge" role="group">${c.explain.choices.map((t, k) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div><p class="fbw" aria-live="polite"></p>`;
      w.querySelectorAll('button').forEach(b => b.onclick = () => {
        if (+b.dataset.k !== c.explain.ans) { b.disabled = true; w.querySelector('.fbw').innerHTML = `<strong>Not that one.</strong> ${(c.explain.whyNot || [])[+b.dataset.k] || ''}`; return; }
        w.querySelectorAll('button').forEach(x => { x.disabled = true; });
        w.querySelector('.fbw').innerHTML = `<strong>Yes.</strong> ${c.why}`;
        ST.done[c.key] = true; changed();
      });
      w.querySelector('button').focus({ preventScroll: true }); requestAnimationFrame(() => w.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    } else { fb.classList.add('bad'); fb.innerHTML = `<strong>Not yet.</strong> ${v < c.lo ? c.low : c.high}`; }
  };
  $('form.predict input').focus({ preventScroll: true });
}

window.JetPractice = {
  ladder, review, check, design,
  state: () => ST, skill: sk, due: dueList, on: f => listeners.add(f),
  mark: k => { ST.done[k] = true; changed(); },
  reset: () => { ST = { skills: {}, done: {} }; changed(); }
};
})();
